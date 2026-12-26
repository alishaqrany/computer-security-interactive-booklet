# -*- coding: utf-8 -*-
"""Subset Windows Dubai TTF fonts into compact Arabic+Latin WOFF2 files with full OpenType shaping."""
import os
import sys
from fontTools.subset import main as subset_main

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, 'assets', 'fonts')
os.makedirs(OUT_DIR, exist_ok=True)

UNICODES = ','.join([
    'U+0020-007E',  # Basic Latin, ASCII digits, punctuation
    'U+00A0-00FF',  # Latin-1 Supplement
    'U+0600-06FF',  # Arabic core, diacritics, Arabic-Indic digits, punctuation
    'U+0750-077F',  # Arabic Supplement
    'U+08A0-08FF',  # Arabic Extended-A
    'U+FB50-FDFF',  # Arabic Presentation Forms-A
    'U+FE70-FEFF',  # Arabic Presentation Forms-B
    'U+2000-206F',  # General Punctuation (RLM, LRM, NBSP, dashes, quotes, ellipsis)
    'U+2190-21FF',  # Arrows
    'U+2200-22FF',  # Math operators
    'U+25A0-25FF',  # Geometric shapes
    'U+2600-26FF',  # Misc symbols
    'U+2700-27BF',  # Dingbats (checkmarks, cross)
])

FONTS = [
    (r'C:\Windows\Fonts\DUBAI-REGULAR.TTF', os.path.join(OUT_DIR, 'dubai-regular.woff2')),
    (r'C:\Windows\Fonts\DUBAI-MEDIUM.TTF', os.path.join(OUT_DIR, 'dubai-medium.woff2')),
    (r'C:\Windows\Fonts\DUBAI-BOLD.TTF', os.path.join(OUT_DIR, 'dubai-bold.woff2')),
]


def main():
    for src, dst in FONTS:
        if not os.path.isfile(src):
            raise FileNotFoundError(f'Missing system font: {src}')
        args = [
            src,
            f'--unicodes={UNICODES}',
            '--flavor=woff2',
            '--layout-features=*',
            '--no-hinting',
            '--desubroutinize',
            f'--output-file={dst}',
        ]
        subset_main(args)
        kb = os.path.getsize(dst) / 1024
        orig_kb = os.path.getsize(src) / 1024
        print(f'WOFF2: {os.path.basename(dst)}  {kb:.1f} KB (from {orig_kb:.1f} KB)')


if __name__ == '__main__':
    main()
