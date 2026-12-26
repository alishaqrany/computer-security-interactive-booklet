# -*- coding: utf-8 -*-
"""
Bundle src/index.html + CSS (with inlined Dubai WOFF2 fonts) + JS + images + real MP4/MP3 media into:
1. dist/الكتيب-التفاعلي-أمن-الحاسب.html (single self-contained offline file — ALL media embedded as base64)
2. dist/web/index.html (deploy-ready copy for Cloudflare Pages — WOFF2 & images inlined, MP4/MP3 served from
   ./assets/media/ so browsers get fast HTTP Range streaming and iOS Safari seeks cleanly)
"""
import base64
import json
import mimetypes
import os
import re
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(ROOT, 'src')
DIST_DIR = os.path.join(ROOT, 'dist')
WEB_DIR = os.path.join(DIST_DIR, 'web')
WEB_MEDIA_DIR = os.path.join(WEB_DIR, 'assets', 'media')
LINKS_JSON = os.path.join(ROOT, 'build', 'links_config.json')

FONT_MAP = {
    '../assets/fonts/dubai-regular.woff2': os.path.join(ROOT, 'assets', 'fonts', 'dubai-regular.woff2'),
    '../assets/fonts/dubai-medium.woff2': os.path.join(ROOT, 'assets', 'fonts', 'dubai-medium.woff2'),
    '../assets/fonts/dubai-bold.woff2': os.path.join(ROOT, 'assets', 'fonts', 'dubai-bold.woff2'),
}

ASSET_MAP = {
    '../assets/logos/logo_minia_univ.png': os.path.join(ROOT, 'assets', 'logos', 'logo_minia_univ.png'),
    '../assets/logos/logo_faculty.png': os.path.join(ROOT, 'assets', 'logos', 'logo_faculty.png'),
    '../assets/illustrations/cover_cyber_book.jpg': os.path.join(ROOT, 'assets', 'illustrations', 'cover_cyber_book.jpg'),
    '../assets/illustrations/unit1_cia_lab.jpg': os.path.join(ROOT, 'assets', 'illustrations', 'unit1_cia_lab.jpg'),
    '../assets/illustrations/unit2_malware_shield.jpg': os.path.join(ROOT, 'assets', 'illustrations', 'unit2_malware_shield.jpg'),
    '../assets/illustrations/unit3_phishing_hook.jpg': os.path.join(ROOT, 'assets', 'illustrations', 'unit3_phishing_hook.jpg'),
    '../assets/illustrations/unit4_vault_backup.jpg': os.path.join(ROOT, 'assets', 'illustrations', 'unit4_vault_backup.jpg'),
    '../assets/illustrations/p05_encryption_keys.jpg': os.path.join(ROOT, 'assets', 'illustrations', 'p05_encryption_keys.jpg'),
    '../assets/illustrations/p08_incident_response.jpg': os.path.join(ROOT, 'assets', 'illustrations', 'p08_incident_response.jpg'),
    '../assets/illustrations/p09_social_engineering.jpg': os.path.join(ROOT, 'assets', 'illustrations', 'p09_social_engineering.jpg'),
    '../assets/illustrations/p11_vpn_firewall.jpg': os.path.join(ROOT, 'assets', 'illustrations', 'p11_vpn_firewall.jpg'),
    '../assets/illustrations/p12_backup_321.jpg': os.path.join(ROOT, 'assets', 'illustrations', 'p12_backup_321.jpg'),
    '../assets/illustrations/p14_case_study.jpg': os.path.join(ROOT, 'assets', 'illustrations', 'p14_case_study.jpg'),
    '../assets/photos/photo_server_rack.jpg': os.path.join(ROOT, 'assets', 'photos', 'photo_server_rack.jpg'),
    '../assets/photos/photo_hardware_backup.jpg': os.path.join(ROOT, 'assets', 'photos', 'photo_hardware_backup.jpg'),
    '../assets/screenshots/screen_sha256_terminal.png': os.path.join(ROOT, 'assets', 'screenshots', 'screen_sha256_terminal.png'),
    '../assets/screenshots/screen_phishing_headers.png': os.path.join(ROOT, 'assets', 'screenshots', 'screen_phishing_headers.png'),
    '../assets/screenshots/screen_https_cert.png': os.path.join(ROOT, 'assets', 'screenshots', 'screen_https_cert.png'),
    '../assets/screenshots/screen_windows_firewall.png': os.path.join(ROOT, 'assets', 'screenshots', 'screen_windows_firewall.png'),
    '../assets/screenshots/screen_totp_2fa.png': os.path.join(ROOT, 'assets', 'screenshots', 'screen_totp_2fa.png'),
    '../assets/games/airplane/skyline.png': os.path.join(ROOT, 'assets', 'games', 'airplane', 'skyline.png'),
    '../assets/games/airplane/cloud-ceiling.png': os.path.join(ROOT, 'assets', 'games', 'airplane', 'cloud-ceiling.png'),
    '../assets/games/airplane/cloud-answer.png': os.path.join(ROOT, 'assets', 'games', 'airplane', 'cloud-answer.png'),
    '../assets/games/airplane/cloud-deco.png': os.path.join(ROOT, 'assets', 'games', 'airplane', 'cloud-deco.png'),
    '../assets/games/airplane/plane.png': os.path.join(ROOT, 'assets', 'games', 'airplane', 'plane.png'),
    '../assets/games/maze/wall-brick.png': os.path.join(ROOT, 'assets', 'games', 'maze', 'wall-brick.png'),
    '../assets/games/maze/wall-stone.png': os.path.join(ROOT, 'assets', 'games', 'maze', 'wall-stone.png'),
    '../assets/games/maze/portal-coin.png': os.path.join(ROOT, 'assets', 'games', 'maze', 'portal-coin.png'),
    '../assets/games/maze/chaser-fire-a.png': os.path.join(ROOT, 'assets', 'games', 'maze', 'chaser-fire-a.png'),
    '../assets/games/maze/chaser-fire-b.png': os.path.join(ROOT, 'assets', 'games', 'maze', 'chaser-fire-b.png'),
    '../assets/games/maze/chaser-spike-a.png': os.path.join(ROOT, 'assets', 'games', 'maze', 'chaser-spike-a.png'),
    '../assets/games/maze/chaser-spike-b.png': os.path.join(ROOT, 'assets', 'games', 'maze', 'chaser-spike-b.png'),
    '../assets/games/maze/chaser-bee-a.png': os.path.join(ROOT, 'assets', 'games', 'maze', 'chaser-bee-a.png'),
    '../assets/games/maze/chaser-bee-b.png': os.path.join(ROOT, 'assets', 'games', 'maze', 'chaser-bee-b.png'),
    '../assets/games/robot/idle.png': os.path.join(ROOT, 'assets', 'games', 'robot', 'idle.png'),
    '../assets/games/robot/run0.png': os.path.join(ROOT, 'assets', 'games', 'robot', 'run0.png'),
    '../assets/games/robot/run1.png': os.path.join(ROOT, 'assets', 'games', 'robot', 'run1.png'),
    '../assets/games/robot/jump.png': os.path.join(ROOT, 'assets', 'games', 'robot', 'jump.png'),
    '../assets/games/robot/fall.png': os.path.join(ROOT, 'assets', 'games', 'robot', 'fall.png'),
    '../assets/games/penalty/bg-stadium.jpg': os.path.join(ROOT, 'assets', 'games', 'penalty', 'bg-stadium.jpg'),
    '../assets/games/penalty/ball.png': os.path.join(ROOT, 'assets', 'games', 'penalty', 'ball.png'),
    '../assets/games/penalty/keeper-idle.png': os.path.join(ROOT, 'assets', 'games', 'penalty', 'keeper-idle.png'),
    '../assets/games/penalty/keeper-dive.png': os.path.join(ROOT, 'assets', 'games', 'penalty', 'keeper-dive.png'),
    '../assets/games/racing/bg-rally.jpg': os.path.join(ROOT, 'assets', 'games', 'racing', 'bg-rally.jpg'),
    '../assets/games/racing/car.png': os.path.join(ROOT, 'assets', 'games', 'racing', 'car.png'),
    '../assets/games/racing/cone.png': os.path.join(ROOT, 'assets', 'games', 'racing', 'cone.png'),
    '../assets/games/racing/gate-arch.png': os.path.join(ROOT, 'assets', 'games', 'racing', 'gate-arch.png'),
}

MEDIA_MAP = {
    '../assets/media/video_cia_triad.mp4': os.path.join(ROOT, 'assets', 'media', 'video_cia_triad.mp4'),
    '../assets/media/poster_cia_triad.jpg': os.path.join(ROOT, 'assets', 'media', 'poster_cia_triad.jpg'),
    '../assets/media/video_nist_response.mp4': os.path.join(ROOT, 'assets', 'media', 'video_nist_response.mp4'),
    '../assets/media/poster_nist_response.jpg': os.path.join(ROOT, 'assets', 'media', 'poster_nist_response.jpg'),
    '../assets/media/video_u4_defense.mp4': os.path.join(ROOT, 'assets', 'media', 'video_u4_defense.mp4'),
    '../assets/media/poster_u4_defense.jpg': os.path.join(ROOT, 'assets', 'media', 'poster_u4_defense.jpg'),
    '../assets/media/audio_vishing_call.mp3': os.path.join(ROOT, 'assets', 'media', 'audio_vishing_call.mp3'),
}


def to_data_uri(path):
    ext = os.path.splitext(path)[1].lower()
    mime = {
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.webp': 'image/webp',
        '.woff2': 'font/woff2',
        '.mp4': 'video/mp4',
        '.mp3': 'audio/mpeg',
    }.get(ext) or mimetypes.guess_type(path)[0] or 'application/octet-stream'
    with open(path, 'rb') as f:
        b64 = base64.b64encode(f.read()).decode('ascii')
    return f'data:{mime};base64,{b64}'


def build_html(raw_html, font_uris, asset_uris, media_replacements):
    html = raw_html

    def replace_css(match):
        tag = match.group(0)
        href_m = re.search(r'href="([^"]+)"', tag)
        media_m = re.search(r'media="([^"]+)"', tag)
        rel_path = href_m.group(1).lstrip('./').replace('/', os.sep)
        with open(os.path.join(SRC_DIR, rel_path), 'r', encoding='utf-8') as f:
            css_text = f.read()
        for rel, uri in font_uris.items():
            css_text = css_text.replace(rel, uri)
        if media_m:
            return f'<style media="{media_m.group(1)}">\n{css_text}\n</style>'
        return f'<style>\n{css_text}\n</style>'

    html = re.sub(r'<link\s+rel="stylesheet"[^>]+/?>', replace_css, html)

    def replace_js(match):
        rel_path = match.group(1).lstrip('./').replace('/', os.sep)
        with open(os.path.join(SRC_DIR, rel_path), 'r', encoding='utf-8') as f:
            js_text = f.read()
        for rel, uri in asset_uris.items():
            js_text = js_text.replace(rel, uri)
        for rel, rep in media_replacements.items():
            js_text = js_text.replace(rel, rep)
        js_text = re.sub(r'</script>', r'<\/script>', js_text, flags=re.IGNORECASE)
        return f'<script>\n{js_text}\n</script>'

    html = re.sub(r'<script\s+src="([^"]+)"></script>', replace_js, html)
    return html


def main():
    os.makedirs(WEB_DIR, exist_ok=True)
    os.makedirs(WEB_MEDIA_DIR, exist_ok=True)
    with open(LINKS_JSON, 'r', encoding='utf-8') as f:
        cfg = json.load(f)

    with open(os.path.join(SRC_DIR, 'index.html'), 'r', encoding='utf-8') as f:
        raw_html = f.read()

    font_uris = {k: to_data_uri(v) for k, v in FONT_MAP.items() if os.path.isfile(v)}
    asset_uris = {k: to_data_uri(v) for k, v in ASSET_MAP.items()}

    existing_media = {k: v for k, v in MEDIA_MAP.items() if os.path.isfile(v)}
    offline_media_uris = {k: to_data_uri(v) for k, v in existing_media.items()}
    web_media_paths = {}
    for rel, full in existing_media.items():
        fname = os.path.basename(full)
        shutil.copyfile(full, os.path.join(WEB_MEDIA_DIR, fname))
        web_media_paths[rel] = f'./assets/media/{fname}'

    offline_html = build_html(raw_html, font_uris, asset_uris, offline_media_uris)
    web_html = build_html(raw_html, font_uris, asset_uris, web_media_paths)

    out_bundle = os.path.join(DIST_DIR, cfg['htmlFileName'])
    out_web = os.path.join(WEB_DIR, 'index.html')
    with open(out_bundle, 'w', encoding='utf-8') as f:
        f.write(offline_html)
    with open(out_web, 'w', encoding='utf-8') as f:
        f.write(web_html)

    print(f'Bundled offline HTML5 ({os.path.getsize(out_bundle)/1024:.1f} KB, fonts={len(font_uris)}, media={len(existing_media)}): {out_bundle}')
    print(f'Built web deploy index ({os.path.getsize(out_web)/1024:.1f} KB + external ./assets/media/): {out_web}')


if __name__ == '__main__':
    main()
