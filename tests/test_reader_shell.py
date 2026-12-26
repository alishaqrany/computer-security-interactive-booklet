# -*- coding: utf-8 -*-
"""Task 2 TDD test: RTL HTML5 reader shell, theme toggle, drawer, router, keyboard & responsive tables."""
import os
import pathlib
import unittest
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_HTML = os.path.join(ROOT, 'src', 'index.html')


def file_url(path, fragment=''):
    return pathlib.Path(path).resolve().as_uri() + fragment


class TestReaderShell(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if not os.path.isfile(INDEX_HTML):
            return
        cls._pw = sync_playwright().start()
        cls.browser = cls._pw.chromium.launch()

    @classmethod
    def tearDownClass(cls):
        if hasattr(cls, 'browser'):
            cls.browser.close()
        if hasattr(cls, '_pw'):
            cls._pw.stop()

    def setUp(self):
        if not os.path.isfile(INDEX_HTML):
            self.fail(f'Missing {INDEX_HTML}')

    def test_rtl_direction_and_meta(self):
        page = self.browser.new_page(viewport={'width': 1440, 'height': 900})
        try:
            page.goto(file_url(INDEX_HTML))
            self.assertEqual(page.locator('html').get_attribute('dir'), 'rtl')
            self.assertEqual(page.locator('html').get_attribute('lang'), 'ar')
            self.assertEqual(page.locator('meta[name="color-scheme"]').get_attribute('content'), 'light')
            self.assertTrue(page.evaluate('() => typeof window.BOOKLET_HOOKS?.registerAssistant === "function"'))
            self.assertEqual(page.locator('[data-book-page]').count(), 15)
        finally:
            page.close()

    def test_keyboard_rtl_navigation_and_hash_router(self):
        page = self.browser.new_page(viewport={'width': 1440, 'height': 900})
        try:
            page.goto(file_url(INDEX_HTML))
            # Page 1 active initially
            self.assertEqual(page.locator('[data-book-page][data-active="true"]').get_attribute('data-book-page'), '1')
            # RTL: ArrowLeft advances forward (1 -> 2)
            page.keyboard.press('ArrowLeft')
            page.wait_for_function('document.querySelector("[data-book-page][data-active=\\"true\\"]")?.dataset.bookPage === "2"')
            self.assertEqual(page.locator('[data-book-page][data-active="true"]').get_attribute('data-book-page'), '2')
            # RTL: ArrowRight goes backward (2 -> 1)
            page.keyboard.press('ArrowRight')
            page.wait_for_function('document.querySelector("[data-book-page][data-active=\\"true\\"]")?.dataset.bookPage === "1"')
            self.assertEqual(page.locator('[data-book-page][data-active="true"]').get_attribute('data-book-page'), '1')
            # Deep-link hash navigation
            page.goto(file_url(INDEX_HTML, '#page=5&lab=sha256'))
            page.wait_for_function('document.querySelector("[data-book-page][data-active=\\"true\\"]")?.dataset.bookPage === "5"')
            self.assertEqual(page.locator('[data-book-page][data-active="true"]').get_attribute('data-book-page'), '5')
        finally:
            page.close()

    def test_theme_toggle_and_font_scale_in_settings(self):
        page = self.browser.new_page(viewport={'width': 1440, 'height': 900})
        try:
            page.goto(file_url(INDEX_HTML))
            page.get_by_role('button', name='إعدادات القراءة').click()
            self.assertTrue(page.locator('#settings-dialog').evaluate('el => el.open'))
            page.locator('input[name="theme-mode"][value="dark"]').check()
            self.assertEqual(page.locator('meta[name="color-scheme"]').get_attribute('content'), 'dark')
            page.locator('button[data-font-scale="115"]').click()
            self.assertEqual(page.locator('html').evaluate('el => el.style.fontSize'), '115%')
            # Switch pager style editorial <-> minimal and verify persistence across reload
            self.assertEqual(page.locator('#pager-bar').get_attribute('data-pager-style'), 'editorial')
            page.locator('input[name="pager-style"][value="minimal"]').check()
            self.assertEqual(page.locator('#pager-bar').get_attribute('data-pager-style'), 'minimal')
            page.keyboard.press('Escape')
            page.wait_for_timeout(100)
            self.assertFalse(page.locator('#settings-dialog').evaluate('el => el.open'))
            page.goto(file_url(INDEX_HTML, '#page=13'))
            page.reload()
            page.wait_for_function('document.querySelector("[data-book-page][data-active=\\"true\\"]")?.dataset.bookPage === "13"')
            self.assertEqual(page.locator('#pager-bar').get_attribute('data-pager-style'), 'minimal')
            self.assertEqual(page.locator('#pager-info').inner_text().strip(), '١٣ / ١٥')
            self.assertEqual(page.locator('#pager-prev-title').inner_text().strip(), 'النسخ الاحتياطي')
            self.assertEqual(page.locator('#pager-next-title').inner_text().strip(), 'التقويم الشامل')
            self.assertFalse(page.locator('#pager-prev-title').is_visible())
            page.get_by_role('button', name='إعدادات القراءة').click()
            page.locator('input[name="pager-style"][value="editorial"]').check()
            page.keyboard.press('Escape')
            page.wait_for_timeout(100)
            self.assertTrue(page.locator('#pager-prev-title').is_visible())
            self.assertTrue(page.locator('#pager-next-title').is_visible())
        finally:
            page.close()

    def test_mobile_drawer_and_no_horizontal_overflow(self):
        page = self.browser.new_page(viewport={'width': 360, 'height': 740})
        try:
            page.goto(file_url(INDEX_HTML, '#page=4'))
            page.wait_for_timeout(150)
            overflow = page.evaluate('() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1')
            self.assertFalse(overflow, 'Horizontal overflow detected at 360px viewport')
            page.get_by_role('button', name='الفهرس', exact=True).click()
            page.wait_for_timeout(200)
            self.assertTrue(page.locator('#toc-drawer').evaluate('el => el.open'))
            page.keyboard.press('Escape')
            page.wait_for_timeout(300)
            self.assertFalse(page.locator('#toc-drawer').evaluate('el => el.open'))
        finally:
            page.close()

    def test_light_default_under_dark_os_and_manual_theme_persistence(self):
        context = self.browser.new_context(viewport={'width': 1440, 'height': 900}, color_scheme='dark')
        page = context.new_page()
        try:
            page.goto(file_url(INDEX_HTML))
            page.evaluate('() => localStorage.clear()')
            page.reload()
            self.assertEqual(page.locator('meta[name="color-scheme"]').get_attribute('content'), 'light')
            self.assertTrue(page.locator('input[name="theme-mode"][value="light"]').is_checked())
            bg = page.evaluate('() => getComputedStyle(document.body).backgroundColor')
            self.assertEqual(bg, 'rgb(246, 242, 234)')

            page.get_by_role('button', name='إعدادات القراءة').click()
            page.locator('input[name="theme-mode"][value="dark"]').check()
            self.assertEqual(page.locator('meta[name="color-scheme"]').get_attribute('content'), 'dark')
            bg = page.evaluate('() => getComputedStyle(document.body).backgroundColor')
            self.assertEqual(bg, 'rgb(13, 20, 34)')
            page.reload()
            self.assertEqual(page.locator('meta[name="color-scheme"]').get_attribute('content'), 'dark')
            self.assertTrue(page.locator('input[name="theme-mode"][value="dark"]').is_checked())

            page.get_by_role('button', name='إعدادات القراءة').click()
            page.locator('input[name="theme-mode"][value="system"]').check()
            self.assertEqual(page.locator('meta[name="color-scheme"]').get_attribute('content'), 'light dark')
            self.assertEqual(page.evaluate('() => localStorage.getItem("color-scheme")'), 'system')
            bg = page.evaluate('() => getComputedStyle(document.body).backgroundColor')
            self.assertEqual(bg, 'rgb(13, 20, 34)')
            page.reload()
            self.assertEqual(page.locator('meta[name="color-scheme"]').get_attribute('content'), 'light dark')
            self.assertTrue(page.locator('input[name="theme-mode"][value="system"]').is_checked())

            page.get_by_role('button', name='إعدادات القراءة').click()
            page.locator('input[name="theme-mode"][value="light"]').check()
            self.assertEqual(page.locator('meta[name="color-scheme"]').get_attribute('content'), 'light')
            bg = page.evaluate('() => getComputedStyle(document.body).backgroundColor')
            self.assertEqual(bg, 'rgb(246, 242, 234)')
            page.reload()
            self.assertEqual(page.locator('meta[name="color-scheme"]').get_attribute('content'), 'light')
            self.assertTrue(page.locator('input[name="theme-mode"][value="light"]').is_checked())
        finally:
            context.close()


if __name__ == '__main__':
    unittest.main()
