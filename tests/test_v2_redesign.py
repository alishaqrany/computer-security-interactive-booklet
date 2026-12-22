# -*- coding: utf-8 -*-
"""v2 visual & structural checks: Cobalt/Teal palette, zero Word spec table on cover, zero [...] bracket chrome, restored labs/Q4s."""
import os
import pathlib
import unittest
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_HTML = os.path.join(ROOT, 'src', 'index.html')
TOKENS_CSS = os.path.join(ROOT, 'src', 'styles', 'tokens.css')
BUNDLE_HTML = os.path.join(ROOT, 'dist', 'الكتيب-التفاعلي-أمن-الحاسب.html')


def file_url(path, fragment=''):
    return pathlib.Path(path).resolve().as_uri() + fragment


class TestV2Redesign(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls._pw = sync_playwright().start()
        cls.browser = cls._pw.chromium.launch()

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls._pw.stop()

    def test_no_murky_black_or_word_spec_cover(self):
        with open(TOKENS_CSS, 'r', encoding='utf-8') as f:
            css = f.read().lower()
        self.assertNotIn('#133a2e', css, 'Legacy murky dark-green token must be removed')
        self.assertIn('#1246a6', css, 'Royal lapis primary token missing')
        self.assertIn('#0b7a68', css, 'Malachite teal token missing')

        page = self.browser.new_page(viewport={'width': 1440, 'height': 900})
        try:
            page.goto(file_url(INDEX_HTML, '#page=1'))
            p1_text = page.locator('[data-book-page="1"]').inner_text()
            self.assertNotIn('مواصفة الكتيب التفاعلي', p1_text, 'Word planning spec table must not appear on cover')
            self.assertEqual(page.locator('[data-book-page="1"] .cover-art-frame img').count(), 1)
            self.assertEqual(page.locator('[data-book-page="1"] .cover-logo').count(), 2)
            self.assertEqual(page.locator('[data-book-page="1"] .unit-card').count(), 0)
            self.assertEqual(page.locator('[data-book-page="1"] .cover-eyebrow').count(), 0)
            self.assertEqual(page.locator('[data-book-page="1"] .cover-inst').count(), 0)
            self.assertEqual(page.locator('[data-book-page="1"] .cover-tagline').count(), 0)
            self.assertEqual(page.locator('[data-book-page="1"] .cover-actions button').count(), 1)
            self.assertNotIn('طلاب', p1_text)
            self.assertNotIn('١٥ صفحة', p1_text)
            self.assertNotIn('الفئة المستهدفة', p1_text)
            self.assertIn('الفرقة الرابعة حاسب آلي', p1_text)

            # Page 2 must NOT contain literal [...] bracket placeholders
            page.goto(file_url(INDEX_HTML, '#page=2'))
            p2_text = page.locator('[data-book-page="2"]').inner_text()
            for bad in ('[شكل توضيحي مدمج]', '[مختبر تفاعلي حي]', '[نشاط تطبيقي]', '[تقويم بنائي]'):
                self.assertNotIn(bad, p2_text, f'Literal bracket label left on Page 2: {bad}')

            # Single unified book footer (no .page-footer-note visible on screen)
            self.assertEqual(page.locator('.print-running-footer:visible').count(), 0)
        finally:
            page.close()

    def test_restored_spec_items_present_and_interactive(self):
        page = self.browser.new_page(viewport={'width': 1440, 'height': 900})
        try:
            # P3 pre-diagnostic
            page.goto(file_url(INDEX_HTML, '#page=3'))
            self.assertEqual(page.locator('#lab-pre-diagnostic [data-pd="pd1"]').count(), 2)
            # P4 interactive SVG domains + CIA triad
            page.goto(file_url(INDEX_HTML, '#page=4'))
            self.assertEqual(page.locator('#svg-domains-wrap svg').count(), 1)
            self.assertEqual(page.locator('#svg-cia-wrap [data-cia-node]').count(), 3)
            # P5 5-scenario drag/tap match + 90s visual theater
            page.goto(file_url(INDEX_HTML, '#page=5'))
            self.assertEqual(page.locator('#lab-cia-dragmatch [data-dm-card]').count(), 5)
            # P6 Q4 restored
            page.goto(file_url(INDEX_HTML, '#page=6'))
            self.assertEqual(page.locator('#short-u1s4').count(), 1)
            # P7 7-class SVG + 3-way comparator
            page.goto(file_url(INDEX_HTML, '#page=7'))
            self.assertEqual(page.locator('#svg-malware-wrap [data-mw-node]').count(), 7)
            self.assertEqual(page.locator('#lab-malware-cmp [data-cmp]').count(), 3)
            # P8 Q4 restored
            page.goto(file_url(INDEX_HTML, '#page=8'))
            self.assertEqual(page.locator('#short-u2s4').count(), 1)
            # P10 worked example + Q4 restored
            page.goto(file_url(INDEX_HTML, '#page=10'))
            self.assertIn('مثال تشخيصي محلول', page.locator('[data-book-page="10"]').inner_text())
            self.assertEqual(page.locator('#short-u3s4').count(), 1)
            # P12 120s walkthrough (TOTP/TLS/FW) + RTL 3-2-1 SVG
            page.goto(file_url(INDEX_HTML, '#page=12'))
            self.assertEqual(page.locator('#lab-u4-walkthrough [data-wtab]').count(), 3)
            self.assertEqual(page.locator('#svg-backup-wrap svg').count(), 1)
            # P13 Q3/Q4 + interactive checklist
            page.goto(file_url(INDEX_HTML, '#page=13'))
            self.assertEqual(page.locator('#short-u4s3').count(), 1)
            self.assertEqual(page.locator('#short-u4s4').count(), 1)
            self.assertEqual(page.locator('#lab-readiness [data-rc]').count(), 5)
        finally:
            page.close()

    def test_tab_arrow_keys_do_not_flip_pages_and_aria_state(self):
        page = self.browser.new_page(viewport={'width': 1440, 'height': 900})
        try:
            # Pressing ArrowLeft inside focused CIA tab moves tab without flipping page 4 -> 5
            page.goto(file_url(INDEX_HTML, '#page=4'))
            page.locator('#cia-tab-c').focus()
            page.keyboard.press('ArrowLeft')
            self.assertEqual(page.locator('[data-book-page][data-active="true"]').get_attribute('data-book-page'), '4')
            self.assertEqual(page.locator('#cia-tab-i').get_attribute('aria-selected'), 'true')

            # Page 3 preDiagnostic buttons expose aria-pressed
            page.goto(file_url(INDEX_HTML, '#page=3'))
            btn = page.locator('[data-pd="pd1"][data-val="yes"]')
            self.assertEqual(btn.get_attribute('aria-pressed'), 'false')
            btn.click()
            self.assertEqual(btn.get_attribute('aria-pressed'), 'true')

            # Page 8 incident simulation output has no literal [...] brackets
            page.goto(file_url(INDEX_HTML, '#page=8'))
            page.locator('#incident-sim-btn').click()
            txt = page.locator('#incident-feedback').inner_text()
            self.assertNotIn('[', txt)
            self.assertNotIn(']', txt)

            # Page 12 walkthrough tablist has proper tabpanel & arrow-key isolation
            page.goto(file_url(INDEX_HTML, '#page=12'))
            self.assertEqual(page.locator('#u4w-body').get_attribute('role'), 'tabpanel')
            page.locator('#u4w-tab-totp').focus()
            page.keyboard.press('ArrowLeft')
            self.assertEqual(page.locator('[data-book-page][data-active="true"]').get_attribute('data-book-page'), '12')
            self.assertEqual(page.locator('#u4w-tab-tls').get_attribute('aria-selected'), 'true')
        finally:
            page.close()

    def test_anti_slop_and_bidi_hygiene(self):
        page = self.browser.new_page(viewport={'width': 1440, 'height': 900})
        try:
            page.goto(file_url(INDEX_HTML, '#page=1'))
            # Cover must stay minimal without eyebrow/unit-card clutter
            self.assertEqual(page.locator('[data-book-page="1"] .cover-eyebrow').count(), 0)
            self.assertEqual(page.locator('[data-book-page="1"] .unit-card').count(), 0)

            # Unit hero tag must not be a pill bubble
            page.goto(file_url(INDEX_HTML, '#page=4'))
            tag_style = page.locator('[data-book-page="4"] .unit-tag').evaluate(
                'el => { const cs = getComputedStyle(el); return { radius: cs.borderTopLeftRadius, border: cs.borderTopWidth }; }'
            )
            self.assertEqual(tag_style['border'], '0px')

            # Zero middle dots, meta-jargon, glued و+ASCII, or direct <bdi> flex children across all 15 pages
            toc_text = page.locator('#toc-desktop').inner_text()
            for glued in ('وCIA', 'وFirewall', 'وVPN', 'و3-2-1', 'وDKIM', 'وMitM'):
                self.assertNotIn(glued, toc_text, f'Glued Arabic-Latin token in TOC: {glued}')

            bad_phrases = ('بديل فيديو أوفلاين', 'موثقة وفق', 'رحلة تطبيقية متكاملة', 'دليل قاطع', 'الخطوات المثلى', '·')
            for p_num in range(1, 16):
                page.goto(file_url(INDEX_HTML, f'#page={p_num}'))
                txt = page.locator(f'[data-book-page="{p_num}"]').inner_text()
                for bp in bad_phrases:
                    self.assertNotIn(bp, txt, f'AI-slop phrase {bp!r} found on page {p_num}')
                direct_bdi = page.locator(
                    f'[data-book-page="{p_num}"] .panel-head > bdi, '
                    f'[data-book-page="{p_num}"] .subhead > bdi, '
                    f'[data-book-page="{p_num}"] figcaption > bdi'
                ).count()
                self.assertEqual(direct_bdi, 0, f'Direct <bdi> flex child causes paren gaps on page {p_num}')

            # Quiz reset clears shortItems textarea & hides model answer
            page.goto(file_url(INDEX_HTML, '#page=6'))
            page.locator('#short-u1s4').fill('test draft')
            page.locator('[data-short-reveal="u1s4"]').click()
            self.assertTrue(page.locator('#short-fb-u1s4').is_visible())
            page.locator('[data-quiz-reset="u1"]').click()
            self.assertEqual(page.locator('#short-u1s4').input_value(), '')
            self.assertFalse(page.locator('#short-fb-u1s4').is_visible())

            # Zero filler subtitle on storyboard and zero filler intro on Page 14
            page.goto(file_url(INDEX_HTML, '#page=5'))
            self.assertNotIn('أربعة مشاهد متسلسلة', page.locator('[data-book-page="5"]').inner_text())
            page.goto(file_url(INDEX_HTML, '#page=14'))
            self.assertNotIn('يقيس هذا التقويم', page.locator('[data-book-page="14"]').inner_text())
        finally:
            page.close()

    def test_desktop_sidebar_collapsible_and_no_scrollbar_at_720p(self):
        page = self.browser.new_page(viewport={'width': 1280, 'height': 720})
        try:
            page.goto(file_url(INDEX_HTML, '#page=1'))
            page.wait_for_timeout(100)
            # Sidebar must fit all 15 pages with zero vertical scrollbar on a 720p laptop screen
            sb_metrics = page.locator('#toc-sidebar').evaluate(
                'el => ({ sh: el.scrollHeight, ch: el.clientHeight, text: el.innerText })'
            )
            self.assertLessEqual(
                sb_metrics['sh'],
                sb_metrics['ch'] + 2,
                f"Sidebar overflows at 1280x720: scrollHeight={sb_metrics['sh']} > clientHeight={sb_metrics['ch']}"
            )
            self.assertNotIn('١٥ ص', sb_metrics['text'])
            self.assertNotIn('✓', sb_metrics['text'])

            # Collapses via header button and re-expands cleanly
            self.assertEqual(page.locator('#app-shell').get_attribute('data-sidebar'), 'open')
            self.assertEqual(page.locator('#drawer-open').get_attribute('aria-expanded'), 'true')
            page.locator('#drawer-open').click()
            self.assertEqual(page.locator('#app-shell').get_attribute('data-sidebar'), 'collapsed')
            self.assertEqual(page.locator('#drawer-open').get_attribute('aria-expanded'), 'false')
            self.assertFalse(page.locator('#toc-sidebar').is_visible())
            main_w = page.locator('#main-content').evaluate('el => el.getBoundingClientRect().width')
            self.assertGreater(main_w, 900, f'Main reader collapsed to {main_w}px when sidebar hidden!')

            page.locator('#drawer-open').click()
            self.assertEqual(page.locator('#app-shell').get_attribute('data-sidebar'), 'open')
            self.assertTrue(page.locator('#toc-sidebar').is_visible())

            # Collapses via internal sidebar collapse button too
            page.locator('#toc-collapse').click()
            self.assertEqual(page.locator('#app-shell').get_attribute('data-sidebar'), 'collapsed')
        finally:
            page.close()


if __name__ == '__main__':
    unittest.main()
