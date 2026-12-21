# -*- coding: utf-8 -*-
"""
Bundle src/index.html + CSS + JS + PNG assets into:
1. dist/الكتيب-التفاعلي-أمن-الحاسب.html (single self-contained offline file)
2. dist/web/index.html (deploy-ready copy for Cloudflare Pages / GitHub Pages)
"""
import base64
import json
import os
import re
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(ROOT, 'src')
DIST_DIR = os.path.join(ROOT, 'dist')
WEB_DIR = os.path.join(DIST_DIR, 'web')
LINKS_JSON = os.path.join(ROOT, 'build', 'links_config.json')

ASSET_MAP = {
    '../assets/logos/logo_minia_univ.png': os.path.join(ROOT, 'assets', 'logos', 'logo_minia_univ.png'),
    '../assets/logos/logo_faculty.png': os.path.join(ROOT, 'assets', 'logos', 'logo_faculty.png'),
    '../assets/diagrams/diag_cia_triad.png': os.path.join(ROOT, 'assets', 'diagrams', 'diag_cia_triad.png'),
    '../assets/diagrams/diag_malware_map.png': os.path.join(ROOT, 'assets', 'diagrams', 'diag_malware_map.png'),
    '../assets/diagrams/diag_backup_321.png': os.path.join(ROOT, 'assets', 'diagrams', 'diag_backup_321.png'),
}


def to_data_uri(path):
    with open(path, 'rb') as f:
        b64 = base64.b64encode(f.read()).decode('ascii')
    return f'data:image/png;base64,{b64}'


def main():
    os.makedirs(WEB_DIR, exist_ok=True)
    with open(LINKS_JSON, 'r', encoding='utf-8') as f:
        cfg = json.load(f)

    with open(os.path.join(SRC_DIR, 'index.html'), 'r', encoding='utf-8') as f:
        html = f.read()

    # Inline CSS stylesheets
    def replace_css(match):
        tag = match.group(0)
        href_m = re.search(r'href="([^"]+)"', tag)
        media_m = re.search(r'media="([^"]+)"', tag)
        rel_path = href_m.group(1).lstrip('./').replace('/', os.sep)
        with open(os.path.join(SRC_DIR, rel_path), 'r', encoding='utf-8') as f:
            css_text = f.read()
        if media_m:
            return f'<style media="{media_m.group(1)}">\n{css_text}\n</style>'
        return f'<style>\n{css_text}\n</style>'

    html = re.sub(r'<link\s+rel="stylesheet"[^>]+/?>', replace_css, html)

    # Inline JS scripts (replace asset paths inside app.js with base64 data URIs)
    asset_uris = {k: to_data_uri(v) for k, v in ASSET_MAP.items()}

    def replace_js(match):
        rel_path = match.group(1).lstrip('./').replace('/', os.sep)
        with open(os.path.join(SRC_DIR, rel_path), 'r', encoding='utf-8') as f:
            js_text = f.read()
        for rel, uri in asset_uris.items():
            js_text = js_text.replace(rel, uri)
        # Prevent accidental closing script tags inside JS strings
        js_text = js_text.replace('</script>', '<\\/script>')
        return f'<script>\n{js_text}\n</script>'

    html = re.sub(r'<script\s+src="([^"]+)"></script>', replace_js, html)

    out_bundle = os.path.join(DIST_DIR, cfg['htmlFileName'])
    out_web = os.path.join(WEB_DIR, 'index.html')
    with open(out_bundle, 'w', encoding='utf-8') as f:
        f.write(html)
    shutil.copyfile(out_bundle, out_web)

    size_kb = os.path.getsize(out_bundle) / 1024
    print(f'Bundled offline HTML5 ({size_kb:.1f} KB): {out_bundle}')
    print(f'Copied web deploy index: {out_web}')


if __name__ == '__main__':
    main()
