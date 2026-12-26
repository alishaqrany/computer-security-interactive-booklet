# -*- coding: utf-8 -*-
"""Interactive E-Book v3.0 tests: 11 illustrations, 6 infographics, 3D flip-cards, 4 games, spread mode, bookmarks, notes, scrubber."""
import os
import pathlib
import unittest
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUNDLE_HTML = os.path.join(ROOT, 'dist', 'الكتيب-التفاعلي-أمن-الحاسب.html')
BUNDLE_URI = pathlib.Path(BUNDLE_HTML).resolve().as_uri()
ARTIFACTS_DIR = os.path.join(ROOT, 'tests', 'artifacts')


class TestEbookV3(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        os.makedirs(ARTIFACTS_DIR, exist_ok=True)
        cls._pw = sync_playwright().start()
        cls.browser = cls._pw.chromium.launch()

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls._pw.stop()

    def test_all_illustrations_and_infographics_loaded(self):
        errors = []
        with self.browser.new_page(viewport={'width': 1440, 'height': 900}) as page:
            page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto(BUNDLE_URI + '#page=1')

            img_info = page.evaluate('''() => {
              const imgs = Array.from(document.querySelectorAll('img'));
              return { total: imgs.length, bad: imgs.filter(i => !i.complete || i.naturalWidth === 0).length };
            }''')
            self.assertGreaterEqual(img_info['total'], 21)  # 2 logos + 5 unit/cover + 6 v3 art + 3 photos + 5 UI screenshots
            self.assertEqual(img_info['bad'], 0)

            self.assertEqual(page.locator('#svg-domains-wrap svg').count(), 1)
            self.assertEqual(page.locator('#svg-cia-wrap svg').count(), 1)
            self.assertEqual(page.locator('#svg-encryption-wrap svg').count(), 1)
            self.assertEqual(page.locator('#svg-malware-wrap svg').count(), 1)
            self.assertEqual(page.locator('#svg-phishing-anatomy-wrap .anatomy-pin').count(), 5)
            self.assertEqual(page.locator('#svg-backup-wrap svg').count(), 1)

            # Toggle encryption infographic tab
            page.goto(BUNDLE_URI + '#page=5')
            page.locator('#enc-tab-asym').click()
            self.assertEqual(page.locator('#enc-tab-asym').get_attribute('aria-selected'), 'true')
            self.assertIn('مفتاح خاص', page.locator('#enc-stage').inner_text())

            # Toggle phishing anatomy marker
            page.goto(BUNDLE_URI + '#page=9')
            page.locator('[data-pin="4"]').click()
            self.assertIn('رابط مموه', page.locator('#anatomy-explain').inner_text())
        self.assertEqual(errors, [])

    def test_four_educational_games_playable_and_score(self):
        errors = []
        with self.browser.new_page(viewport={'width': 1280, 'height': 850}) as page:
            page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            page.on('pageerror', lambda e: errors.append(str(e)))

            # Verify no meta-slop captions remain anywhere in HTML
            page.goto(BUNDLE_URI + '#page=1')
            body_html = page.content()
            for banned in ('لقطة واقعية:', 'لقطة تطبيقية:', 'لقطة فحص حقيقية:', 'مشهد دراسة الحالة:'):
                self.assertNotIn(banned, body_html)

            # Game 1 (p5): Airplane (Qafza shooter) — round 1 answer is lane 1 ('السرية')
            page.goto(BUNDLE_URI + '#page=5')
            page.locator('[data-game-start="cia"]').click()
            page.wait_for_selector('#game-cia-defender canvas')
            page.wait_for_timeout(450)
            page.locator('#game-cia-card').scroll_into_view_if_needed()
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'v5_game1_airplane.png'))
            page.keyboard.press('1')
            page.wait_for_function('document.querySelector("[data-game-score=\\"cia\\"]")?.innerText.includes("١/٦")', timeout=8000)

            # Game 2 (p8): Maze Chase (Qafza maze) — round 1 answer is chamber 1 ('برمجية الفدية')
            page.goto(BUNDLE_URI + '#page=8')
            page.locator('[data-game-start="malware"]').click()
            page.wait_for_selector('#game-malware-radar canvas')
            page.wait_for_timeout(450)
            page.locator('#game-radar-card').scroll_into_view_if_needed()
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'v5_game2_maze.png'))
            page.locator('#game-malware-radar [data-mz-chamber="1"]').click()
            page.wait_for_function('document.querySelector("[data-game-score=\\"malware\\"]")?.innerText.includes("١/٦")', timeout=8000)

            # Game 3 (p10): Penalty Shootout (Qafza penalty) — round 1 answer is corner 3 ('التصيد الصوتي')
            page.goto(BUNDLE_URI + '#page=10')
            page.locator('[data-game-start="phishing"]').click()
            page.wait_for_selector('#game-phishing-hunter canvas')
            page.wait_for_timeout(450)
            page.locator('#game-phish-card').scroll_into_view_if_needed()
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'v5_game3_penalty.png'))
            page.keyboard.press('3')
            page.wait_for_function('document.querySelector("[data-game-score=\\"phishing\\"]")?.innerText.includes("١/٦")', timeout=8000)

            # Game 4 (p11): Turbo Rally Racing (Qafza racing) — round 1 answer is lane 2 ('نفق VPN')
            page.goto(BUNDLE_URI + '#page=11')
            page.locator('[data-game-start="firewall"]').click()
            page.wait_for_selector('#game-firewall-guard canvas')
            page.wait_for_timeout(450)
            page.locator('#game-fw-card').scroll_into_view_if_needed()
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'v5_game4_racing.png'))
            page.keyboard.press('2')
            page.wait_for_function('document.querySelector("[data-game-score=\\"firewall\\"]")?.innerText.includes("١/٦")', timeout=8000)

        self.assertEqual(errors, [])

    def test_tactile_page_turn_corner_and_drag(self):
        with self.browser.new_page(viewport={'width': 1280, 'height': 850}) as page:
            page.goto(BUNDLE_URI + '#page=2')
            # Corner curl ear advances page 2 -> 3
            page.locator('[data-book-page="2"] .page-corner-ear[data-corner-dir="next"]').click()
            page.wait_for_function('window.BookletRouter.getCurrentPage() === 3 && window.scrollY === 0 && !document.querySelector(":active-view-transition")')
            page.wait_for_timeout(150)
            # Mouse drag rightward on empty page surface turns page 3 -> 4
            box = page.locator('[data-book-page="3"] .page-banner').bounding_box()
            y = box['y'] + 10
            page.mouse.move(box['x'] + 40, y)
            page.mouse.down()
            page.mouse.move(box['x'] + 220, y, steps=10)
            page.mouse.up()
            page.wait_for_function('window.BookletRouter.getCurrentPage() === 4')

    def test_flip_cards_spread_mode_bookmarks_notes_scrubber(self):
        with self.browser.new_page(viewport={'width': 1440, 'height': 900}) as page:
            page.goto(BUNDLE_URI + '#page=9')
            card = page.locator('[data-book-page="9"] .flip-card').first
            self.assertEqual(card.get_attribute('aria-pressed'), 'false')
            card.click()
            self.assertEqual(card.get_attribute('aria-pressed'), 'true')
            page.wait_for_timeout(550)
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'v3_p9_infographic_flip.png'))

            # Bookmark + Note persistence
            page.locator('[data-bookmark-btn="9"]').click()
            self.assertEqual(page.locator('[data-bookmark-btn="9"]').get_attribute('aria-pressed'), 'true')
            page.locator('[data-note-btn="9"]').click()
            page.locator('#note-input-9').fill('مراجعة SPF و DKIM')

            # Scrubber jump to page 12
            page.locator('#book-scrubber .scrub-dot[data-page="12"]').click()
            page.wait_for_function('window.BookletRouter.getCurrentPage() === 12')
            self.assertEqual(page.locator('#book-scrubber .scrub-dot[data-page="9"]').get_attribute('data-bookmarked'), 'true')

            # Spread mode displays pair (4, 5) together on 1440px
            page.locator('#btn-spread-toggle').click()
            page.locator('#book-scrubber .scrub-dot[data-page="4"]').click()
            page.wait_for_function('window.BookletRouter.getCurrentPage() === 4 && document.querySelector("[data-book-page=\\"4\\"]").dataset.active === "true" && document.querySelector("[data-book-page=\\"5\\"]").dataset.active === "true"')
            active_pages = page.evaluate('Array.from(document.querySelectorAll("[data-book-page][data-active=\\"true\\"]")).map(e => Number(e.dataset.bookPage))')
            self.assertEqual(active_pages, [4, 5])
            page.wait_for_timeout(350)
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'v3_spread_p4_p5.png'))

            # Reload preserves bookmark, note, and spreadMode
            page.reload()
            page.wait_for_function('window.BookletRouter && window.BookletStorage')
            page.locator('#book-scrubber .scrub-dot[data-page="9"]').click()
            self.assertEqual(page.locator('[data-bookmark-btn="9"]').get_attribute('aria-pressed'), 'true')
            self.assertEqual(page.locator('#note-input-9').input_value(), 'مراجعة SPF و DKIM')

    def test_mobile_polish_lightbox_fullscreen_and_clean_labels(self):
        errors = []
        with self.browser.new_page(viewport={'width': 360, 'height': 780}) as page:
            page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            page.on('pageerror', lambda e: errors.append(str(e)))

            # Check pinch-zoom CSS & hidden mobile scrubber
            page.goto(BUNDLE_URI + '#page=3')
            touch_action = page.evaluate('getComputedStyle(document.querySelector(".book-stage")).touchAction')
            self.assertIn('pinch-zoom', touch_action)
            scrubber_disp = page.evaluate('getComputedStyle(document.getElementById("book-scrubber")).display')
            self.assertEqual(scrubber_disp, 'none')

            # Page 3 clean numbered objectives list (no المستوى / موضع القياس)
            self.assertEqual(page.locator('[data-book-page="3"] .objectives-list li').count(), 10)
            p3_txt = page.locator('[data-book-page="3"]').inner_text()
            self.assertNotIn('موضع القياس', p3_txt)
            self.assertNotIn('المستوى:', p3_txt)
            page.locator('[data-book-page="3"] .objectives-list').scroll_into_view_if_needed()
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'v51_mob_p3_objectives.png'))

            # Page 8 quiz box containment & clean labels
            page.goto(BUNDLE_URI + '#page=8')
            p8_txt = page.locator('[data-book-page="8"]').inner_text()
            self.assertNotIn('اختبر إتقانك للهدف', p8_txt)
            self.assertNotIn('(تطبيقي)', p8_txt)
            ok_boxes = page.evaluate('''() => {
              const items = Array.from(document.querySelectorAll('[data-book-page="8"] .quiz-item'));
              return items.every(it => {
                const st = it.querySelector('.quiz-stem');
                if (!st) return true;
                const a = it.getBoundingClientRect();
                const b = st.getBoundingClientRect();
                return b.top >= a.top - 1 && b.left >= a.left - 1 && b.right <= a.right + 1;
              });
            }''')
            self.assertTrue(ok_boxes, 'Quiz stem escaped its rounded box on mobile 360px')
            page.locator('#quiz-u2').scroll_into_view_if_needed()
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'v51_mob_p8_quiz.png'))

            # Maze fullscreen toggle on mobile
            page.locator('[data-game-start="malware"]').click()
            page.wait_for_selector('#game-malware-radar canvas')
            page.locator('[data-game-fs="malware"]').click()
            page.wait_for_timeout(300)
            self.assertIn('is-fullscreen', page.locator('#game-radar-card').get_attribute('class'))
            self.assertEqual(page.locator('[data-game-fs="malware"]').inner_text().strip(), 'إنهاء التكبير')
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'v51_mob_p8_maze_fs.png'))
            page.keyboard.press('Escape')
            page.wait_for_timeout(150)
            self.assertNotIn('is-fullscreen', page.locator('#game-radar-card').get_attribute('class'))

            # Page 9 raster & SVG lightbox zoom
            page.goto(BUNDLE_URI + '#page=9')
            page.locator('[data-book-page="9"] .screenshot-figure img').first.click()
            self.assertTrue(page.locator('#media-lightbox').evaluate('d => d.open'))
            w1 = page.locator('#lb-stage .lightbox-img').bounding_box()['width']
            page.locator('#lb-zoom-in').click()
            w2 = page.locator('#lb-stage .lightbox-img').bounding_box()['width']
            self.assertGreater(w2, w1)
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'v51_mob_p9_lightbox.png'))
            page.keyboard.press('Escape')
            self.assertFalse(page.locator('#media-lightbox').evaluate('d => d.open'))

            # Page 7 SVG diagram zoom button
            page.goto(BUNDLE_URI + '#page=7')
            page.locator('[data-book-page="7"] .fig-zoom-btn').first.click()
            self.assertTrue(page.locator('#media-lightbox').evaluate('d => d.open'))
            self.assertEqual(page.locator('#lb-stage svg.lightbox-svg').count(), 1)
            page.keyboard.press('Escape')

            # Page 14 & 15 clean labels (no الهدف الإجرائي / المراجع العلمية المعتمدة / مقارنة تقنية)
            page.goto(BUNDLE_URI + '#page=14')
            self.assertNotIn('(الهدف الإجرائي', page.locator('[data-book-page="14"]').inner_text())
            page.goto(BUNDLE_URI + '#page=13')
            self.assertNotIn('(مقارنة تقنية)', page.locator('[data-book-page="13"]').inner_text())
            page.goto(BUNDLE_URI + '#page=15')
            p15_heads = page.locator('[data-book-page="15"] h3.subhead').all_inner_texts()
            self.assertTrue(any(t.strip() == 'المراجع' for t in p15_heads), f'Expected clean المراجع heading, got {p15_heads}')
            page.locator('[data-book-page="15"] h3.subhead').last.scroll_into_view_if_needed()
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'v51_mob_p15_refs.png'))

        self.assertEqual(errors, [])


if __name__ == '__main__':
    unittest.main()
