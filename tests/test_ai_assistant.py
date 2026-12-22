# -*- coding: utf-8 -*-
"""Tests for the AI Study Assistant drawer (online mocked API, offline Arabic lexical fallback, RTL, dark mode, print)."""
import json
import os
import pathlib
import unittest
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUNDLE_HTML = os.path.join(ROOT, 'dist', 'الكتيب-التفاعلي-أمن-الحاسب.html')
BUNDLE_URI = pathlib.Path(BUNDLE_HTML).resolve().as_uri()
ARTIFACTS_DIR = os.path.join(ROOT, 'tests', 'artifacts')


class TestAIAssistant(unittest.TestCase):
    def setUp(self):
        os.makedirs(ARTIFACTS_DIR, exist_ok=True)

    def test_drawer_open_escape_and_dynamic_page_chips(self):
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            page = browser.new_page(viewport={'width': 1280, 'height': 800})
            page.goto(BUNDLE_URI + '#page=1')
            page.wait_for_selector('#assistant-open')

            # Hidden initially, zero network pings on load
            self.assertTrue(page.locator('#assistant-panel').is_hidden())
            page.click('#assistant-open')
            self.assertTrue(page.locator('#assistant-panel').is_visible())
            self.assertEqual(page.get_attribute('#assistant-open', 'aria-expanded'), 'true')

            chips_p1 = page.locator('.assistant-chip').all_text_contents()
            self.assertEqual(len(chips_p1), 3)

            # Switch page and verify dynamic suggestion chips update
            page.evaluate('window.BookletRouter.goToPage(4, { instant: true })')
            chips_p4 = page.locator('.assistant-chip').all_text_contents()
            self.assertNotEqual(chips_p1, chips_p4)
            self.assertIn('٤', page.locator('#assistant-context').text_content())

            page.evaluate('window.BookletRouter.goToPage(11, { instant: true })')
            chips_p11 = page.locator('.assistant-chip').all_text_contents()
            self.assertNotEqual(chips_p4, chips_p11)
            self.assertIn('١١', page.locator('#assistant-context').text_content())

            # Escape closes and restores focus to trigger
            page.keyboard.press('Escape')
            self.assertTrue(page.locator('#assistant-panel').is_hidden())
            self.assertEqual(page.evaluate('document.activeElement && document.activeElement.id'), 'assistant-open')
            browser.close()

    def test_mocked_online_api_and_page_jump_chip(self):
        captured = {}

        def handle_tutor(route):
            req = route.request
            if req.method == 'OPTIONS':
                route.fulfill(status=204, headers={'Access-Control-Allow-Origin': '*'})
                return
            captured['payload'] = json.loads(req.post_data or '{}')
            route.fulfill(
                status=200,
                content_type='application/json; charset=utf-8',
                headers={'Access-Control-Allow-Origin': '*'},
                body=json.dumps({
                    'reply': 'دالة SHA-256 تكشف أي تعديل ولو في حرف واحد [ص 5].',
                    'pageRefs': [5],
                    'citations': [{'title': 'NIST CSF 2.0', 'url': 'https://www.nist.gov/cyberframework'}],
                    'mode': 'online',
                }, ensure_ascii=False),
            )

        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            page = browser.new_page(viewport={'width': 1280, 'height': 800})
            page.route('**/api/tutor', handle_tutor)
            page.goto(BUNDLE_URI + '#page=4')
            page.click('#assistant-open')
            page.fill('#assistant-input', 'كيف تحمي SHA-256 الملفات؟')
            page.click('#assistant-send')
            page.wait_for_selector('.assistant-page-chip')

            self.assertIn('message', captured['payload'])
            self.assertEqual(captured['payload']['currentPage'], 4)
            self.assertNotIn('systemInstruction', captured['payload'])
            self.assertEqual(page.get_attribute('#assistant-status', 'data-mode'), 'online')
            self.assertEqual(page.locator('.assistant-citations a').count(), 1)

            # Capture light desktop preview
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'assistant_light_desktop.png'))

            # Clicking page chip navigates directly to page 5
            page.click('.assistant-page-chip')
            self.assertEqual(page.evaluate('window.BookletRouter.getCurrentPage()'), 5)
            browser.close()

    def test_offline_lexical_fallback_zero_console_errors(self):
        errors = []
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            page = browser.new_page(viewport={'width': 1280, 'height': 800})
            page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            page.on('pageerror', lambda e: errors.append(str(e)))
            # Force network abort to simulate offline on file://
            page.route('**/api/tutor', lambda route: route.abort('internetdisconnected'))
            page.goto(BUNDLE_URI + '#page=12')
            page.click('#assistant-open')
            page.fill('#assistant-input', 'اشرح قاعدة 3-2-1 للنسخ الاحتياطي')
            page.click('#assistant-send')
            page.wait_for_selector('.assistant-msg[data-role="assistant"]')

            self.assertEqual(page.get_attribute('#assistant-status', 'data-mode'), 'offline')
            self.assertEqual(page.locator('#assistant-status').text_content().strip(), 'محلي')
            self.assertNotIn('—', page.locator('#assistant-context').text_content())
            self.assertEqual(page.locator('.assistant-msg-note').count(), 0)
            reply_text = page.locator('.assistant-msg[data-role="assistant"] .assistant-msg-text').text_content()
            self.assertIn('3-2-1', reply_text)
            self.assertGreaterEqual(page.locator('.assistant-page-chip').count(), 1)
            browser.close()
        # Filter out expected aborted-fetch browser notice if Chromium logs net::ERR_INTERNET_DISCONNECTED
        real_errors = [e for e in errors if 'ERR_INTERNET_DISCONNECTED' not in e and 'Failed to fetch' not in e]
        self.assertEqual(real_errors, [], f'Unexpected runtime errors: {real_errors}')

    def test_offline_curated_starter_and_full_cover_search(self):
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            page = browser.new_page(viewport={'width': 1280, 'height': 800})
            page.route('**/api/tutor', lambda route: route.abort('internetdisconnected'))
            page.goto(BUNDLE_URI + '#page=1')
            page.click('#assistant-open')

            # Starter chip on cover must return curated 4-unit overview, NOT page 14 garbage
            page.locator('.assistant-chip').first.click()
            page.wait_for_selector('.assistant-msg[data-role="assistant"]')
            reply1 = page.locator('.assistant-msg[data-role="assistant"] .assistant-msg-text').text_content()
            self.assertIn('وحدات', reply1)
            self.assertIn('CIA', reply1)
            self.assertIn('3-2-1', reply1)
            self.assertNotIn('بحث معجمي', page.locator('#assistant-log').text_content())
            self.assertNotIn('—', page.locator('#assistant-context').text_content())

            # Asking about cover metadata returns researcher & supervisor with page 1 chip
            page.fill('#assistant-input', 'من معد الكتيب ومن المشرف؟')
            page.click('#assistant-send')
            page.wait_for_function('document.querySelectorAll(".assistant-msg[data-role=assistant]").length >= 2')
            reply2 = page.locator('.assistant-msg[data-role="assistant"]').nth(1).locator('.assistant-msg-text').text_content()
            self.assertIn('علي شقراني محمود', reply2)
            self.assertIn('وفاء إبراهيم الدسوقي', reply2)
            page_chips = page.locator('.assistant-msg[data-role="assistant"]').nth(1).locator('.assistant-page-chip').all_text_contents()
            self.assertIn('ص ١', page_chips)

            # Capture clean offline dark screenshot
            page.evaluate('document.querySelector("meta[name=color-scheme]").content = "dark"')
            page.wait_for_timeout(250)
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'assistant_offline_clean_dark.png'))
            browser.close()

    def test_dark_mode_mobile_overflow_and_print_hidden(self):
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            # Dark desktop screenshot
            page = browser.new_page(viewport={'width': 1280, 'height': 800})
            page.goto(BUNDLE_URI + '#page=4')
            page.evaluate("""
                document.querySelector('meta[name="color-scheme"]').content = 'dark';
            """)
            page.wait_for_timeout(250)
            page.click('#assistant-open')
            page.screenshot(path=os.path.join(ARTIFACTS_DIR, 'assistant_dark_desktop.png'))

            # Print hides panel & trigger
            page.emulate_media(media='print')
            self.assertEqual(page.evaluate('getComputedStyle(document.getElementById("assistant-open")).display'), 'none')
            self.assertEqual(page.evaluate('getComputedStyle(document.getElementById("assistant-panel")).display'), 'none')
            browser.close()

            # Mobile 360px zero horizontal overflow
            browser = pw.chromium.launch()
            mpage = browser.new_page(viewport={'width': 360, 'height': 740})
            mpage.goto(BUNDLE_URI + '#page=4')
            mpage.click('#assistant-open')
            overflow = mpage.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
            self.assertLessEqual(overflow, 1, f'Mobile horizontal overflow: {overflow}px')
            mpage.screenshot(path=os.path.join(ARTIFACTS_DIR, 'assistant_mobile_360.png'))
            browser.close()


if __name__ == '__main__':
    unittest.main()
