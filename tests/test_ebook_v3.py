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
        with self.browser.new_page(viewport={'width': 1280, 'height': 850}) as page:
            # Game 1 (p5): CIA Shield Catcher Arena
            page.goto(BUNDLE_URI + '#page=5')
            page.locator('[data-game-start="cia"]').click()
            page.locator('#game-cia-defender [data-opt-val="C"]').click()
            self.assertIn('تم الصد', page.locator('#game-cia-fb').inner_text())
            self.assertIn('١/٦', page.locator('[data-game-score="cia"]').inner_text())
            page.locator('#game-cia-card').scroll_into_view_if_needed()
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'v4_game1_cia.png'))

            # Game 2 (p8): 3x3 Lab Infection Containment Grid
            page.goto(BUNDLE_URI + '#page=8')
            page.locator('[data-game-start="malware"]').click()
            page.locator('#game-malware-radar [data-opt-val="isolate"]').click()
            self.assertIn('احتواء', page.locator('#game-radar-fb').inner_text())
            page.locator('#game-radar-card').scroll_into_view_if_needed()
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'v4_game2_lab.png'))

            # Game 3 (p10): Phishing Hunter Swipe & Stamp Desk
            page.goto(BUNDLE_URI + '#page=10')
            page.locator('[data-game-start="phishing"]').click()
            page.locator('#game-phishing-hunter [data-opt-val="phish"]').click()
            self.assertIn('دقيق', page.locator('#game-phish-fb').inner_text())
            page.locator('#game-phish-card').scroll_into_view_if_needed()
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'v4_game3_stamp.png'))

            # Game 4 (p11): Firewall & EDR Packet Highway
            page.goto(BUNDLE_URI + '#page=11')
            page.locator('[data-game-start="firewall"]').click()
            page.locator('#game-firewall-guard [data-opt-val="allow"]').click()
            self.assertIn('صائب', page.locator('#game-fw-fb').inner_text())
            page.locator('#game-fw-card').scroll_into_view_if_needed()
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'v4_game4_highway.png'))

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


if __name__ == '__main__':
    unittest.main()
