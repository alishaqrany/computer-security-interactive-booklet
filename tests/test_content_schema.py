# -*- coding: utf-8 -*-
"""Task 1 TDD test: validates src/data/booklet_content.js and build/links_config.json."""
import json
import os
import subprocess
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_JS = os.path.join(ROOT, 'src', 'data', 'booklet_content.js')
LINKS_JSON = os.path.join(ROOT, 'build', 'links_config.json')

FORBIDDEN = [
    'الدبلوم المهني',
    'حاسب الى',
    'وتحتيه خط',
    'في لتكوين',
    'HTTPS(ج)',
    '(او يفرق',
    'الصائغ',
    'عبدالعاطي',
    'الجار،',
    'Horton',
]


def load_booklet_data():
    script = (
        "const fs = require('fs');"
        "const vm = require('vm');"
        f"const code = fs.readFileSync({json.dumps(DATA_JS)}, 'utf8');"
        "const ctx = { window: {} };"
        "vm.runInNewContext(code, ctx);"
        "process.stdout.write(JSON.stringify(ctx.window.BOOKLET_DATA));"
    )
    res = subprocess.run(['node', '-e', script], capture_output=True, text=True, encoding='utf-8')
    if res.returncode != 0:
        raise AssertionError(f'Failed to evaluate booklet_content.js: {res.stderr}')
    return json.loads(res.stdout)


class TestBookletContentSchema(unittest.TestCase):
    def test_files_exist(self):
        self.assertTrue(os.path.isfile(DATA_JS), f'Missing {DATA_JS}')
        self.assertTrue(os.path.isfile(LINKS_JSON), f'Missing {LINKS_JSON}')

    def test_meta_and_page_count(self):
        data = load_booklet_data()
        meta = data['meta']
        self.assertEqual(meta['pageCount'], 15)
        self.assertEqual(meta['researcher'], 'علي شقراني محمود')
        self.assertIn('وفاء إبراهيم الدسوقي', meta['supervisor'])
        self.assertIn('حاسب آلي', meta['audience'])
        self.assertEqual(len(data['pages']), 15)
        self.assertEqual([p['num'] for p in data['pages']], list(range(1, 16)))

    def test_objectives_mapped_to_assessments(self):
        data = load_booklet_data()
        objectives = data['objectives']
        self.assertEqual(len(objectives), 10)
        covered_obj_ids = set()
        for q_key in ('u1', 'u2', 'u3', 'u4', 'final'):
            quiz = data['quizzes'][q_key]
            for item in quiz['items']:
                for oid in item.get('objectiveIds', []):
                    covered_obj_ids.add(oid)
            if 'objectiveIds' in quiz:
                for oid in quiz['objectiveIds']:
                    covered_obj_ids.add(oid)
        self.assertEqual(covered_obj_ids, set(range(1, 11)), 'Not all 10 objectives are covered by quizzes')

    def test_verified_references_and_no_forbidden_terms(self):
        data = load_booklet_data()
        self.assertEqual(len(data['references']), 7)
        with open(DATA_JS, 'r', encoding='utf-8') as f:
            raw_text = f.read()
        for term in FORBIDDEN:
            self.assertNotIn(term, raw_text, f'Forbidden term found: {term}')
        for required_ref in ('خميس', 'عزمي', 'Clark, R. C., & Mayer', 'Mayer, R. E.', 'NIST', 'Stallings', 'WCAG'):
            self.assertIn(required_ref, raw_text, f'Missing verified reference marker: {required_ref}')

    def test_links_config_routes_valid(self):
        with open(LINKS_JSON, 'r', encoding='utf-8') as f:
            cfg = json.load(f)
        self.assertIn(cfg['mode'], ('local', 'cloudflare_pages', 'github_pages'))
        self.assertTrue(cfg['pdfFileName'].endswith('.pdf'))
        route_pages = [r['page'] for r in cfg['routes']]
        for req_page in (1, 2, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14):
            self.assertIn(req_page, route_pages, f'Missing QR/deep-link route for page {req_page}')
        for r in cfg['routes']:
            self.assertTrue(1 <= r['page'] <= 15)
            self.assertTrue(r['hash'].startswith(f"#page={r['page']}"))
            self.assertTrue(r['qrFile'].endswith('.png'))


if __name__ == '__main__':
    unittest.main()
