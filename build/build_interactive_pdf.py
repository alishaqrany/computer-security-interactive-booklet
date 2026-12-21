# -*- coding: utf-8 -*-
"""
Build Companion 15-page Interactive PDF v2.0 (Cobalt & Cyber Teal palette).
Includes mandatory zero-overflow print assertion across all 15 .book-page sheets.
"""
import io
import json
import os
import pathlib
import subprocess
import sys

import arabic_reshaper
from bidi.algorithm import get_display
from PIL import Image, ImageDraw, ImageFont
import pymupdf
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LINKS_JSON = os.path.join(ROOT, 'build', 'links_config.json')
QR_DIR = os.path.join(ROOT, 'assets', 'qr')
DIST_DIR = os.path.join(ROOT, 'dist')
RAW_PDF = os.path.join(ROOT, 'build', 'raw_print.pdf')

FONT_BOLD = r'C:\Windows\Fonts\tahomabd.ttf'
FONT_REG = r'C:\Windows\Fonts\tahoma.ttf'

MM_TO_PT = 72.0 / 25.4
PAGE_MARGIN_TOP_MM = 8.0
PAGE_MARGIN_LR_MM = 10.0


def ar_shape(text):
    reshaper = arabic_reshaper.ArabicReshaper(configuration={'delete_harakat': False, 'support_ligatures': True})
    return get_display(reshaper.reshape(text), base_dir='R')


def make_badge_png(text, w_px, h_px, bg='#1D4ED8', fg='#FFFFFF', border='#1D4ED8', font_size=26, bold=True, align='center'):
    img = Image.new('RGBA', (w_px, h_px), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([2, 2, w_px - 3, h_px - 3], radius=10, fill=bg, outline=border, width=3)
    fnt = ImageFont.truetype(FONT_BOLD if bold else FONT_REG, font_size)
    s = ar_shape(text)
    bbox = d.textbbox((0, 0), s, font=fnt)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    if align == 'right':
        x = w_px - 18 - tw - bbox[0]
    else:
        x = (w_px - tw) / 2 - bbox[0]
    y = (h_px - th) / 2 - bbox[1]
    d.text((x, y), s, font=fnt, fill=fg)
    return img


def pil_to_png_bytes(img):
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    return buf.getvalue()


def measure_and_print(bundle_html, raw_pdf_path):
    measure_js = r'''() => {
      const results = [];
      document.querySelectorAll('.book-page').forEach((sec) => {
        const pageNum = Number(sec.dataset.bookPage);
        const sr = sec.getBoundingClientRect();
        const overflowPx = Math.round(sec.scrollHeight - sec.clientHeight);
        const gotos = [];
        sec.querySelectorAll('[data-goto]').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0 && r.bottom <= sr.bottom + 2) {
            gotos.push({
              target: Number(el.dataset.goto),
              rx: (r.left - sr.left) / sr.width,
              ry: (r.top - sr.top) / sr.height,
              rw: r.width / sr.width,
              rh: r.height / sr.height,
            });
          }
        });
        const fields = [];
        sec.querySelectorAll('#activity-a1 select, #activity-a2 input[data-diag], #activity-a3 textarea, #activity-a4 textarea, #case-study-input').forEach((el, idx) => {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0 && r.bottom <= sr.bottom + 2) {
            fields.push({
              name: el.id || `p${pageNum}_f${idx}`,
              kind: el.tagName === 'SELECT' ? 'select' : (el.tagName === 'TEXTAREA' ? 'textarea' : 'text'),
              isDefenseSelect: el.hasAttribute('data-match-def'),
              multiline: el.tagName === 'TEXTAREA',
              rx: (r.left - sr.left) / sr.width,
              ry: (r.top - sr.top) / sr.height,
              rw: r.width / sr.width,
              rh: r.height / sr.height,
            });
          }
        });
        results.push({ pageNum, overflowPx, gotos, fields });
      });
      return results;
    }'''

    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={'width': 718, 'height': 1005})
        page.goto(pathlib.Path(bundle_html).resolve().as_uri() + '#page=1')
        page.wait_for_function('document.querySelectorAll(".book-page").length === 15')
        page.emulate_media(media='print')
        page.wait_for_timeout(250)
        page.evaluate('() => Promise.all(Array.from(document.images).map(i => i.complete ? null : new Promise(r => { i.onload = i.onerror = r; })))')
        layout = page.evaluate(measure_js)
        page.pdf(
            path=raw_pdf_path,
            format='A4',
            print_background=True,
            prefer_css_page_size=True,
        )
        browser.close()
    return layout


def main():
    subprocess.run([sys.executable, os.path.join(ROOT, 'build', 'qr_gen.py')], check=True)
    subprocess.run([sys.executable, os.path.join(ROOT, 'build', 'bundle_html.py')], check=True)

    with open(LINKS_JSON, 'r', encoding='utf-8') as f:
        cfg = json.load(f)
    bundle_html = os.path.join(DIST_DIR, cfg['htmlFileName'])
    out_pdf = os.path.join(DIST_DIR, cfg['pdfFileName'])
    routes_by_page = {r['page']: r for r in cfg['routes']}
    base_url = (cfg.get('baseUrl') or '').strip().rstrip('/')

    layout = measure_and_print(bundle_html, RAW_PDF)
    layout_by_page = {item['pageNum']: item for item in layout}

    # Mandatory zero-overflow print assertion across all 15 sheets
    overflows = [(it['pageNum'], it['overflowPx']) for it in layout if it['overflowPx'] > 4]
    print('PRINT_OVERFLOW_CHECK:', [(it['pageNum'], it['overflowPx']) for it in layout])
    if overflows:
        raise RuntimeError(f'Print overflow detected on pages (page, px): {overflows}')

    doc = pymupdf.open(RAW_PDF)
    if len(doc) != 15:
        doc.close()
        raise RuntimeError(f'Print layout produced {len(doc)} pages instead of exactly 15!')

    pw_pt = doc[0].rect.width
    ph_pt = doc[0].rect.height
    box_x0 = PAGE_MARGIN_LR_MM * MM_TO_PT
    box_y0 = PAGE_MARGIN_TOP_MM * MM_TO_PT
    box_w = pw_pt - 2 * PAGE_MARGIN_LR_MM * MM_TO_PT
    box_h = 266.0 * MM_TO_PT

    # Luminous Cobalt & Cyber Teal navigation badges
    btn_prev_bytes = pil_to_png_bytes(make_badge_png('← السابق', 220, 62, bg='#EFF6FF', fg='#1E3A8A', border='#1D4ED8', font_size=26))
    btn_toc_bytes = pil_to_png_bytes(make_badge_png('الفهرس (ص ٢)', 260, 62, bg='#0F766E', fg='#FFFFFF', border='#0F766E', font_size=25))
    btn_next_bytes = pil_to_png_bytes(make_badge_png('التالي →', 220, 62, bg='#1D4ED8', fg='#FFFFFF', border='#1D4ED8', font_size=26))

    for p_idx in range(15):
        page_num = p_idx + 1
        page = doc[p_idx]

        strip_top = ph_pt - 54.0
        page.draw_line(pymupdf.Point(box_x0, strip_top), pymupdf.Point(pw_pt - box_x0, strip_top), color=(0.72, 0.78, 0.86), width=0.8)

        btn_y0 = strip_top + 11
        btn_y1 = strip_top + 35

        if page_num > 1:
            r_prev = pymupdf.Rect(pw_pt - box_x0 - 76, btn_y0, pw_pt - box_x0, btn_y1)
            page.insert_image(r_prev, stream=btn_prev_bytes)
            page.insert_link({'kind': pymupdf.LINK_GOTO, 'from': r_prev, 'page': p_idx - 1})

        r_toc = pymupdf.Rect(pw_pt - box_x0 - 170, btn_y0, pw_pt - box_x0 - 82, btn_y1)
        page.insert_image(r_toc, stream=btn_toc_bytes)
        page.insert_link({'kind': pymupdf.LINK_GOTO, 'from': r_toc, 'page': 1})

        if page_num < 15:
            r_next = pymupdf.Rect(pw_pt - box_x0 - 252, btn_y0, pw_pt - box_x0 - 176, btn_y1)
            page.insert_image(r_next, stream=btn_next_bytes)
            page.insert_link({'kind': pymupdf.LINK_GOTO, 'from': r_next, 'page': p_idx + 1})

        route = routes_by_page.get(page_num)
        if route:
            qr_path = os.path.join(QR_DIR, route['qrFile'])
            qr_rect = pymupdf.Rect(box_x0, strip_top + 4, box_x0 + 44, strip_top + 48)
            page.insert_image(qr_rect, filename=qr_path)

            cap_txt = f"النسخة التفاعلية: {route['label']}"
            sub_txt = f"رابط مباشر: {route['hash']}" if not base_url else f"امسح أو انقر لفتح المختبر ({route['hash']})"
            cap_bytes = pil_to_png_bytes(make_badge_png(cap_txt, 740, 62, bg='#EFF6FF', fg='#1E3A8A', border='#1D4ED8', font_size=24, align='right'))
            sub_bytes = pil_to_png_bytes(make_badge_png(sub_txt, 740, 44, bg='#FFFFFF', fg='#475569', border='#DCE4EE', font_size=19, bold=False, align='right'))
            r_cap = pymupdf.Rect(box_x0 + 50, strip_top + 7, box_x0 + 275, strip_top + 28)
            r_sub = pymupdf.Rect(box_x0 + 50, strip_top + 30, box_x0 + 275, strip_top + 45)
            page.insert_image(r_cap, stream=cap_bytes)
            page.insert_image(r_sub, stream=sub_bytes)

            if base_url:
                uri = f"{base_url}/{route['hash']}"
                page.insert_link({'kind': pymupdf.LINK_URI, 'from': qr_rect | r_cap | r_sub, 'uri': uri})

        info = layout_by_page.get(page_num, {'gotos': [], 'fields': []})
        for g in info['gotos']:
            target_idx = g['target'] - 1
            if 0 <= target_idx < 15:
                gx0 = box_x0 + g['rx'] * box_w
                gy0 = box_y0 + g['ry'] * box_h
                gx1 = gx0 + g['rw'] * box_w
                gy1 = gy0 + g['rh'] * box_h
                page.insert_link({'kind': pymupdf.LINK_GOTO, 'from': pymupdf.Rect(gx0, gy0, gx1, gy1), 'page': target_idx})

        for f_info in info['fields']:
            fx0 = box_x0 + f_info['rx'] * box_w
            fy0 = box_y0 + f_info['ry'] * box_h
            fx1 = fx0 + max(f_info['rw'] * box_w, 80)
            fy1 = fy0 + max(f_info['rh'] * box_h, 16)
            widget = pymupdf.Widget()
            widget.rect = pymupdf.Rect(fx0, fy0, min(fx1, box_x0 + box_w - 6), min(fy1, strip_top - 4))
            widget.field_name = f_info['name']
            if f_info.get('kind') == 'select':
                widget.field_type = pymupdf.PDF_WIDGET_TYPE_COMBOBOX
                if f_info.get('isDefenseSelect'):
                    widget.choice_values = ['', 'AES + RBAC', 'SHA-256 / Signature', 'Load Balancer / DDoS']
                else:
                    widget.choice_values = ['', 'C - Confidentiality', 'I - Integrity', 'A - Availability']
            else:
                widget.field_type = pymupdf.PDF_WIDGET_TYPE_TEXT
                widget.field_flags = pymupdf.PDF_TX_FIELD_IS_MULTILINE if f_info['multiline'] else 0
            widget.text_font = 'Helv'
            widget.text_fontsize = 8.8
            widget.fill_color = (0.975, 0.988, 1.0)
            widget.border_color = (0.45, 0.56, 0.72)
            widget.border_width = 0.6
            page.add_widget(widget)

    doc.save(out_pdf, garbage=4, deflate=True)
    total_pages = len(doc)
    doc.close()
    if os.path.isfile(RAW_PDF):
        os.remove(RAW_PDF)
    print(f'Saved Interactive PDF ({total_pages} pages, {os.path.getsize(out_pdf)/1024:.1f} KB): {out_pdf}')


if __name__ == '__main__':
    main()
