# -*- coding: utf-8 -*-
"""Task 6 TDD test: offline single-file HTML5 bundle (0 external CDNs, 0 console errors on file://) and valid QR PNGs."""
import json
import os
import pathlib
import re
import unittest
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LINKS_JSON = os.path.join(ROOT, 'build', 'links_config.json')
BUNDLE_HTML = os.path.join(ROOT, 'dist', 'الكتيب-التفاعلي-أمن-الحاسب.html')
WEB_INDEX = os.path.join(ROOT, 'dist', 'web', 'index.html')
QR_DIR = os.path.join(ROOT, 'assets', 'qr')


class TestBundleAndQr(unittest.TestCase):
    def test_bundle_exists_and_has_no_external_runtime_urls(self):
        self.assertTrue(os.path.isfile(BUNDLE_HTML), f'Missing {BUNDLE_HTML}')
        self.assertTrue(os.path.isfile(WEB_INDEX), f'Missing {WEB_INDEX}')
        with open(BUNDLE_HTML, 'r', encoding='utf-8') as f:
            html = f.read()
        # No external script/link/img sources (references text containing doi/https are fine inside JS data)
        bad_srcs = re.findall(r'<(?:script|link|img)[^>]+(?:src|href)=["\']https?://', html, flags=re.IGNORECASE)
        self.assertEqual(bad_srcs, [], f'External runtime asset refs found: {bad_srcs}')
        self.assertIn('data:image/png;base64,', html)
        self.assertNotIn('../assets/', html)

    def test_qr_images_generated_for_all_routes(self):
        with open(LINKS_JSON, 'r', encoding='utf-8') as f:
            cfg = json.load(f)
        for route in cfg['routes']:
            qr_path = os.path.join(QR_DIR, route['qrFile'])
            self.assertTrue(os.path.isfile(qr_path), f'Missing QR image: {qr_path}')
            with Image.open(qr_path) as im:
                self.assertGreaterEqual(im.width, 200)
                self.assertEqual(im.width, im.height)
                # Ensure high-contrast pure black & white modules exist
                extrema = im.convert('L').getextrema()
                self.assertLess(extrema[0], 30)
                self.assertGreater(extrema[1], 225)

    def test_offline_bundle_runs_zero_console_errors_on_file_origin(self):
        self.assertTrue(os.path.isfile(BUNDLE_HTML))
        errors = []
        failed_reqs = []
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            page = browser.new_page(viewport={'width': 1440, 'height': 900})
            page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('requestfailed', lambda req: failed_reqs.append(req.url))
            page.goto(pathlib.Path(BUNDLE_HTML).resolve().as_uri() + '#page=5&lab=sha256')
            page.wait_for_function('typeof window.sha256Hex === "function"')
            self.assertEqual(
                page.evaluate('window.sha256Hex("abc")'),
                'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
            )
            page.goto(pathlib.Path(BUNDLE_HTML).resolve().as_uri() + '#page=1')
            imgs_ok = page.evaluate('Array.from(document.querySelectorAll("img")).every(i => i.complete && i.naturalWidth > 0)')
            self.assertTrue(imgs_ok, 'Some embedded images failed to decode')
            browser.close()
        self.assertEqual(errors, [], f'Console/page errors: {errors}')
        self.assertEqual(failed_reqs, [], f'Failed requests: {failed_reqs}')


if __name__ == '__main__':
    unittest.main()
