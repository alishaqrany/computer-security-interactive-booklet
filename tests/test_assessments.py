# -*- coding: utf-8 -*-
"""Task 5 TDD test: quizzes hide answers before submit, scoring, localStorage reload persistence, review jump."""
import os
import pathlib
import unittest
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_HTML = os.path.join(ROOT, 'src', 'index.html')


def file_url(path, fragment=''):
    return pathlib.Path(path).resolve().as_uri() + fragment


class TestAssessments(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls._pw = sync_playwright().start()
        cls.browser = cls._pw.chromium.launch()

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls._pw.stop()

    def test_answers_hidden_before_check_and_review_jump_works(self):
        page = self.browser.new_page()
        try:
            page.goto(file_url(INDEX_HTML, '#page=6&quiz=u1'))
            self.assertGreater(page.locator('#quiz-u1 [data-quiz-submit="u1"]').count(), 0)
            # Explanation text must NOT be visible before checking (includes hidden Q4 model rubric)
            self.assertEqual(page.locator('#quiz-u1 .feedback-note:visible').count(), 0)
            # Answer all 3 items correctly (false, index 1, index 1)
            page.locator('input[name="u1q1"][value="false"]').check()
            page.locator('input[name="u1q2"][value="1"]').check()
            page.locator('input[name="u1q3"][value="1"]').check()
            page.locator('#quiz-u1 button[data-quiz-submit="u1"]').click()
            self.assertIn('3 / 3', page.locator('#quiz-u1-summary').inner_text())
            self.assertGreater(page.locator('#quiz-u1 .feedback-note').count(), 0)

            # Persistence across reload
            page.reload()
            page.wait_for_function('document.querySelector("[data-book-page][data-active=\\"true\\"]")?.dataset.bookPage === "6"')
            self.assertIn('3 / 3', page.locator('#quiz-u1-summary').inner_text())

            # Review jump navigates straight to page 4
            page.locator('#quiz-u1 [data-goto="4"]').first.click()
            page.wait_for_function('document.querySelector("[data-book-page][data-active=\\"true\\"]")?.dataset.bookPage === "4"')
            self.assertEqual(page.locator('[data-book-page][data-active="true"]').get_attribute('data-book-page'), '4')
        finally:
            page.close()

    def test_final_exam_scores_all_9_objective_items(self):
        page = self.browser.new_page()
        try:
            page.goto(file_url(INDEX_HTML, '#page=14&quiz=final'))
            self.assertGreater(page.locator('#quiz-final [data-quiz-submit="final"]').count(), 0)
            answers = {
                'fq1': '2', 'fq2': '0', 'fq3': '1', 'fq4': '1', 'fq5': '1',
                'fq6': 'true', 'fq7': 'false', 'fq8': 'false', 'fq9': 'false',
            }
            for qid, val in answers.items():
                page.locator(f'input[name="{qid}"][value="{val}"]').check()
            page.locator('#quiz-final button[data-quiz-submit="final"]').click()
            self.assertIn('9 / 9', page.locator('#quiz-final-summary').inner_text())
            self.assertIn('100', page.locator('#quiz-final-summary').inner_text())
        finally:
            page.close()


if __name__ == '__main__':
    unittest.main()
