# -*- coding: utf-8 -*-
"""Task 7 TDD test: Companion Interactive PDF (exact 15 pages, GoTo links, AcroForm fields, QR images, clean copy)."""
import os
import unittest
import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDF_PATH = os.path.join(ROOT, 'dist', 'الكتيب-التفاعلي-أمن-الحاسب.pdf')


class TestPdfIntegrity(unittest.TestCase):
    def test_pdf_exists_and_exact_15_pages(self):
        self.assertTrue(os.path.isfile(PDF_PATH), f'Missing {PDF_PATH}')
        with pymupdf.open(PDF_PATH) as doc:
            self.assertEqual(len(doc), 15, f'Expected 15 pages, got {len(doc)}')

    def test_internal_goto_links_and_acroform_widgets(self):
        self.assertTrue(os.path.isfile(PDF_PATH))
        goto_count = 0
        widget_count = 0
        with pymupdf.open(PDF_PATH) as doc:
            for p_idx, page in enumerate(doc):
                for ln in page.get_links():
                    if ln.get('kind') == pymupdf.LINK_GOTO:
                        target = ln.get('page', -1)
                        self.assertTrue(0 <= target < 15, f'Bad GOTO target {target} on page {p_idx + 1}')
                        goto_count += 1
                widgets = list(page.widgets() or [])
                widget_count += len(widgets)
            full_text = '\n'.join(p.get_text('text') for p in doc)
        self.assertGreaterEqual(goto_count, 30, f'Expected rich internal GOTO links, found {goto_count}')
        self.assertGreaterEqual(widget_count, 10, f'Expected fillable AcroForm fields, found {widget_count}')
        self.assertNotIn('الدبلوم المهني', full_text)
        self.assertNotIn('حاسب الى', full_text)
        self.assertNotIn('وتحتيه خط', full_text)

    def test_qr_images_embedded_on_linked_pages(self):
        self.assertTrue(os.path.isfile(PDF_PATH))
        with pymupdf.open(PDF_PATH) as doc:
            for p_num in (1, 2, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14):
                imgs = doc[p_num - 1].get_images()
                self.assertGreaterEqual(len(imgs), 1, f'Page {p_num} missing embedded QR/image')


if __name__ == '__main__':
    unittest.main()
