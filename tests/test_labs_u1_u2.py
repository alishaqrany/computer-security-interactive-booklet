# -*- coding: utf-8 -*-
"""Task 3 TDD test: pure-JS SHA-256 (NIST test vector on file://), CIA explorer, storyboard, malware, NIST incident drill."""
import os
import pathlib
import unittest
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_HTML = os.path.join(ROOT, 'src', 'index.html')


def file_url(path, fragment=''):
    return pathlib.Path(path).resolve().as_uri() + fragment


class TestLabsU1U2(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls._pw = sync_playwright().start()
        cls.browser = cls._pw.chromium.launch()

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls._pw.stop()

    def test_sha256_nist_vector_and_avalanche_on_file_origin(self):
        page = self.browser.new_page()
        try:
            page.goto(file_url(INDEX_HTML, '#page=5&lab=sha256'))
            page.wait_for_function('typeof window.sha256Hex === "function"')
            abc_hash = page.evaluate('window.sha256Hex("abc")')
            self.assertEqual(
                abc_hash,
                'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
            )
            page.fill('#sha-input-a', 'Minia-2026')
            page.fill('#sha-input-b', 'Minia-2027')
            diff_text = page.locator('#sha-diff-readout').inner_text()
            self.assertIn('%', diff_text)
            pct = float(page.locator('#sha-diff-readout').get_attribute('data-diff-pct'))
            self.assertGreater(pct, 40.0)
        finally:
            page.close()

    def test_cia_explorer_and_storyboard(self):
        page = self.browser.new_page()
        try:
            page.goto(file_url(INDEX_HTML, '#page=4&lab=cia'))
            page.locator('#lab-cia-explorer [data-cia="i"]').click()
            self.assertIn('SHA-256', page.locator('#cia-detail-box').inner_text())
            page.goto(file_url(INDEX_HTML, '#page=5'))
            page.locator('#sb-next-btn').click()
            self.assertIn('2 / 4', page.locator('#sb-counter').inner_text())
        finally:
            page.close()

    def test_malware_explorer_has_7_classes_and_incident_drill(self):
        page = self.browser.new_page()
        try:
            page.goto(file_url(INDEX_HTML, '#page=7&lab=malware'))
            self.assertEqual(page.locator('#lab-malware-explorer [data-malware]').count(), 7)
            page.locator('#lab-malware-explorer [data-malware="rootkit"]').click()
            self.assertIn('Kernel', page.locator('#malware-detail-box').inner_text())

            page.goto(file_url(INDEX_HTML, '#page=8&lab=incident'))
            # Selecting wrong step first (document before isolate) shows corrective feedback
            page.locator('#lab-incident-drill [data-step="document"]').click()
            self.assertIn('خطأ', page.locator('#incident-feedback').inner_text())
            # Now complete in exact NIST order: isolate -> document -> scan -> restore
            for step in ('isolate', 'document', 'scan', 'restore'):
                page.locator(f'#lab-incident-drill [data-step="{step}"]').click()
            self.assertIn('اكتمل', page.locator('#incident-feedback').inner_text())
        finally:
            page.close()


if __name__ == '__main__':
    unittest.main()
