# -*- coding: utf-8 -*-
"""Task 4 TDD test: Phishing 5-hotspot lab, Vishing simulator, Password Entropy calculator, Firewall/EDR toggle, 3-2-1 validator."""
import os
import pathlib
import unittest
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_HTML = os.path.join(ROOT, 'src', 'index.html')


def file_url(path, fragment=''):
    return pathlib.Path(path).resolve().as_uri() + fragment


class TestLabsU3U4(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls._pw = sync_playwright().start()
        cls.browser = cls._pw.chromium.launch()

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls._pw.stop()

    def test_phishing_5_hotspots_and_vishing_decision(self):
        page = self.browser.new_page()
        try:
            page.goto(file_url(INDEX_HTML, '#page=10&lab=phishing'))
            self.assertEqual(page.locator('#lab-phishing [data-flag]').count(), 5)
            for key in ('sender', 'greeting', 'urgency', 'url', 'secret'):
                page.locator(f'#lab-phishing [data-flag="{key}"]').click()
            self.assertIn('5/5', page.locator('#phishing-score').inner_text())
            self.assertIn('أتممت', page.locator('#phishing-feedback').inner_text())

            page.locator('#lab-vishing [data-vchoice="give"]').click()
            self.assertIn('خطأ', page.locator('#vishing-feedback').inner_text())
            page.locator('#lab-vishing [data-vchoice="hangup"]').click()
            self.assertIn('صواب', page.locator('#vishing-feedback').inner_text())
        finally:
            page.close()

    def test_password_entropy_calculator_values(self):
        page = self.browser.new_page()
        try:
            page.goto(file_url(INDEX_HTML, '#page=11&lab=entropy'))
            self.assertTrue(page.evaluate('typeof window.BookletLabsU3U4?.calculateEntropy === "function"'))
            weak = page.evaluate('window.BookletLabsU3U4.calculateEntropy("12345678")')
            strong = page.evaluate('window.BookletLabsU3U4.calculateEntropy("Minia#Sec2026!Lab")')
            self.assertLess(weak['bits'], 32)
            self.assertGreaterEqual(strong['bits'], 80)
            page.fill('#pw-input', 'Minia#Sec2026!Lab')
            self.assertIn('قوية', page.locator('#pw-result').inner_text())
        finally:
            page.close()

    def test_firewall_edr_toggle_and_backup_321_validator(self):
        page = self.browser.new_page()
        try:
            page.goto(file_url(INDEX_HTML, '#page=11'))
            self.assertGreater(page.locator('#lab-fw-edr [data-threat]').count(), 0)
            page.locator('#lab-fw-edr [data-threat="portscan"]').click()
            self.assertIn('Firewall', page.locator('#fw-edr-result').inner_text())
            page.locator('#lab-fw-edr [data-threat="usb_malware"]').click()
            self.assertIn('EDR', page.locator('#fw-edr-result').inner_text())

            page.goto(file_url(INDEX_HTML, '#page=12&lab=backup321'))
            page.select_option('#bk-copies', '3')
            page.select_option('#bk-media', '2')
            page.locator('#bk-offsite').uncheck()
            self.assertIn('خارج الموقع', page.locator('#bk-result').inner_text())
            page.locator('#bk-offsite').check()
            self.assertIn('مكتملة', page.locator('#bk-result').inner_text())
        finally:
            page.close()


if __name__ == '__main__':
    unittest.main()
