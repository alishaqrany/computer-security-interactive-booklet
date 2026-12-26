# -*- coding: utf-8 -*-
"""
Generate 3 real Arabic-narrated MP4 educational videos + 1 realistic telephone-filtered MP3
vishing call + 3 crisp poster JPGs + media_manifest.json for the Interactive Computer Security Booklet.

Uses:
- edge-tts (Egyptian Arabic neural voices: ar-EG-ShakirNeural & ar-EG-SalmaNeural)
- numpy/scipy (synthetic soft telephone ringtone & alert chime)
- Playwright Chromium + bundled Dubai WOFF2 fonts (100% crisp Arabic/English BiDi frames)
- ffmpeg (h264_mf + aac + xfade + bandpass + libmp3lame + faststart)
"""
import asyncio
import base64
import json
import math
import os
import re
import subprocess
import sys
import wave
import edge_tts
import numpy as np
from playwright.sync_api import sync_playwright

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORK_DIR = os.path.join(ROOT, 'build', '_media_work')
OUT_DIR = os.path.join(ROOT, 'assets', 'media')
FONT_DIR = os.path.join(ROOT, 'assets', 'fonts')
FFMPEG = r'C:\Users\alial\AppData\Local\Programs\Softdeluxe\Free Download Manager\ffmpeg.exe'

VOICE_MALE = 'ar-EG-ShakirNeural'
VOICE_MALE_ALT = 'ar-SA-HamedNeural'
VOICE_FEMALE = 'ar-EG-SalmaNeural'
XFADE_SEC = 0.35
FPS = 15
WIDTH = 960
HEIGHT = 540


def img_uri(rel_path):
    full = os.path.join(ROOT, rel_path.replace('/', os.sep))
    ext = os.path.splitext(full)[1].lower()
    mime = 'image/png' if ext == '.png' else 'image/jpeg'
    with open(full, 'rb') as f:
        return f'data:{mime};base64,{base64.b64encode(f.read()).decode("ascii")}'


def font_uri(filename):
    full = os.path.join(FONT_DIR, filename)
    with open(full, 'rb') as f:
        return f'data:font/woff2;base64,{base64.b64encode(f.read()).decode("ascii")}'


def run_ff(args):
    res = subprocess.run([FFMPEG, '-hide_banner', '-loglevel', 'error', '-y'] + args, capture_output=True, text=True, encoding='utf-8', errors='replace')
    if res.returncode != 0:
        raise RuntimeError(f'ffmpeg failed ({res.returncode}): {res.stderr.strip()}')


def get_audio_duration(path):
    res = subprocess.run([FFMPEG, '-hide_banner', '-i', path], capture_output=True, text=True, encoding='utf-8', errors='replace')
    m = re.search(r'Duration:\s*(\d+):(\d+):(\d+\.\d+)', res.stderr)
    if not m:
        raise RuntimeError(f'Cannot read duration for {path}: {res.stderr}')
    h, mn, s = int(m.group(1)), int(m.group(2)), float(m.group(3))
    return h * 3600 + mn * 60 + s


async def tts_to_mp3(text, out_path, voice=VOICE_MALE, rate='+0%'):
    if os.path.isfile(out_path) and os.path.getsize(out_path) > 4000:
        return
    last_err = None
    for attempt in range(7):
        try:
            comm = edge_tts.Communicate(text=text, voice=voice, rate=rate)
            await comm.save(out_path)
            if os.path.isfile(out_path) and os.path.getsize(out_path) > 1000:
                return
        except Exception as err:
            last_err = err
            print(f'  retry {attempt + 1}/7 for {os.path.basename(out_path)} ({voice}): {type(err).__name__}')
            await asyncio.sleep(2.5 + attempt * 1.5)
    raise last_err


def synth_ringtone_wav(out_path, sr=22050):
    """Two soft realistic dual-tone telephone ring bursts (~1.7s total)."""
    parts = []
    for _ in range(2):
        dur = 0.52
        t = np.linspace(0, dur, int(sr * dur), endpoint=False)
        sig = 0.5 * (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t))
        # Gentle fade in/out
        fade = int(sr * 0.025)
        env = np.ones_like(t)
        env[:fade] = np.linspace(0, 1, fade)
        env[-fade:] = np.linspace(1, 0, fade)
        parts.append(sig * env * 0.30)
        parts.append(np.zeros(int(sr * 0.34)))
    data = np.concatenate(parts)
    pcm = np.clip(data * 32767, -32768, 32767).astype(np.int16)
    with wave.open(out_path, 'wb') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def synth_chime_wav(out_path, sr=22050):
    """Clean gentle two-note warning chime before narrator prompt."""
    dur = 0.55
    t = np.linspace(0, dur, int(sr * dur), endpoint=False)
    n1 = np.sin(2 * np.pi * 587.33 * t) * np.exp(-5.0 * t)
    n2 = np.where(t >= 0.14, np.sin(2 * np.pi * 880.0 * (t - 0.14)) * np.exp(-5.5 * (t - 0.14)), 0.0)
    data = (n1 * 0.25 + n2 * 0.28)
    pcm = np.clip(data * 32767, -32768, 32767).astype(np.int16)
    with wave.open(out_path, 'wb') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def build_scene_html(video_spec, scene, idx, total, fonts_css):
    accent = scene.get('accent', '#1246a6')
    tint = scene.get('tint', '#ebf2ff')
    visual_uri = img_uri(scene['image'])
    chips_html = ''.join(f'<span class="chip">{c}</span>' for c in scene.get('chips', []))
    bullets_html = ''.join(f'<li><span class="dot"></span><span>{b}</span></li>' for b in scene.get('bullets', []))
    img_fit = scene.get('fit', 'cover')
    img_bg = '#ffffff' if img_fit == 'contain' else '#eef2f7'
    step_dots = ''.join(
        f'<span class="sdot{" active" if i == idx else (" done" if i < idx else "")}"></span>'
        for i in range(total)
    )
    return f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<style>
{fonts_css}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: {WIDTH}px;
  height: {HEIGHT}px;
  overflow: hidden;
  font-family: 'Dubai', 'Segoe UI', Tahoma, sans-serif;
  background: #f6f2ea;
  color: #182230;
  direction: rtl;
}}
.frame {{
  position: relative;
  width: {WIDTH}px;
  height: {HEIGHT}px;
  padding: 26px 34px 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: linear-gradient(135deg, #fbf9f4 0%, #f1ede3 100%);
  border-top: 6px solid {accent};
}}
.topbar {{
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #dfd7c8;
}}
.brand {{
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 700;
  color: #0f2e6b;
}}
.brand-badge {{
  padding: 3px 12px;
  border-radius: 999px;
  background: {tint};
  border: 1px solid {accent};
  color: {accent};
  font-size: 14px;
  font-weight: 700;
}}
.step-row {{
  display: flex;
  align-items: center;
  gap: 8px;
}}
.sdot {{
  width: 24px;
  height: 6px;
  border-radius: 999px;
  background: #d5ccbc;
}}
.sdot.done {{ background: #0b7a68; }}
.sdot.active {{ width: 38px; background: {accent}; }}
.counter {{
  font-size: 14px;
  font-weight: 700;
  color: #4e5b6b;
  direction: ltr;
  margin-right: 6px;
}}
.main-grid {{
  flex: 1;
  display: grid;
  grid-template-columns: 1.08fr 0.92fr;
  gap: 24px;
  align-items: center;
  padding: 18px 0 14px;
}}
.copy {{
  display: flex;
  flex-direction: column;
  gap: 12px;
}}
.kicker {{
  font-size: 15px;
  font-weight: 700;
  color: {accent};
}}
h1 {{
  font-size: 31px;
  line-height: 1.24;
  font-weight: 700;
  color: #0f2e6b;
}}
.bullets {{
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 2px;
}}
.bullets li {{
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 18px;
  line-height: 1.42;
  color: #182230;
  font-weight: 500;
}}
.dot {{
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: {accent};
  margin-top: 10px;
  flex-shrink: 0;
}}
.chips {{
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}}
.chip {{
  padding: 4px 12px;
  border-radius: 8px;
  background: #ffffff;
  border: 1.5px solid {accent};
  color: {accent};
  font-family: Consolas, 'Dubai', monospace;
  font-size: 14px;
  font-weight: 700;
  direction: ltr;
}}
.media-card {{
  background: {img_bg};
  border: 1.5px solid #d7cebd;
  border-radius: 16px;
  padding: 10px;
  box-shadow: 0 8px 24px rgba(15, 46, 107, 0.09);
  display: flex;
  flex-direction: column;
  gap: 8px;
}}
.media-card img {{
  width: 100%;
  height: 256px;
  object-fit: {img_fit};
  border-radius: 10px;
  display: block;
}}
.media-cap {{
  text-align: center;
  font-size: 13px;
  font-weight: 700;
  color: #4e5b6b;
}}
.sub-bar {{
  background: #ffffff;
  border: 1px solid #d7cebd;
  border-right: 5px solid {accent};
  border-radius: 10px;
  padding: 10px 16px;
  font-size: 16.5px;
  line-height: 1.45;
  color: #182230;
  font-weight: 500;
  text-align: center;
  margin-bottom: 8px;
}}
</style>
</head>
<body>
  <div class="frame">
    <div class="topbar">
      <div class="brand">
        <span class="brand-badge">{video_spec['badge']}</span>
        <span>{video_spec['series']}</span>
      </div>
      <div class="step-row">
        {step_dots}
        <span class="counter">{idx + 1} / {total}</span>
      </div>
    </div>

    <div class="main-grid">
      <div class="copy">
        <div class="kicker">{scene['kicker']}</div>
        <h1>{scene['title']}</h1>
        <ul class="bullets">{bullets_html}</ul>
        <div class="chips">{chips_html}</div>
      </div>
      <div class="media-card">
        <img src="{visual_uri}" alt="" />
        <div class="media-cap">{scene['img_caption']}</div>
      </div>
    </div>

    <div class="sub-bar">{scene['subtitle']}</div>
  </div>
</body>
</html>"""


VIDEO_SPECS = [
    {
        'id': 'video_cia_triad',
        'badge': 'الوحدة ١',
        'series': 'مثلث الحماية الأساسي (CIA Triad)',
        'out_mp4': 'video_cia_triad.mp4',
        'poster': 'poster_cia_triad.jpg',
        'scenes': [
            {
                'kicker': 'مدخل تطبيقي',
                'title': 'لحظة واحدة داخل معمل الحاسب',
                'bullets': [
                    'حماية سرية درجات الطلاب والملفات الحساسة',
                    'ضمان سلامة النتائج من التعديل غير المصرح به',
                    'إتاحة منصة التسجيل والامتحانات دون انقطاع',
                ],
                'chips': ['Confidentiality', 'Integrity', 'Availability'],
                'image': 'assets/illustrations/unit1_cia_lab.jpg',
                'img_caption': 'ركائز مثلث الحماية في معمل الحاسب',
                'subtitle': 'في معمل الكلية، تتعامل الأنظمة مع ثلاث مهام أساسية: حماية سرية الدرجات، وسلامة نتائج الامتحان، وإتاحة منصة التسجيل طوال اليوم.',
                'tts': 'في معمل الكلية، تتعامل الأنظمة مع ثلاث مهام أساسية: حماية سرية الدرجات، وضمان سلامة نتائج الامتحان، وإتاحة منصة التسجيل طوال اليوم.',
                'accent': '#1246a6',
                'tint': '#ebf2ff',
            },
            {
                'kicker': 'الركيزة الأولى',
                'title': 'اختراق السرية <bdi dir="ltr">(Confidentiality)</bdi>',
                'bullets': [
                    'كشف الملفات عند غياب صلاحيات الوصول',
                    'الحماية بالتشفير المتماثل وغير المتماثل',
                    'تطبيق مصفوفة الصلاحيات حسب الدور الوظيفي',
                ],
                'chips': ['AES-256', 'RSA / ECC', 'RBAC'],
                'image': 'assets/illustrations/p05_encryption_keys.jpg',
                'img_caption': 'مفاتيح التشفير وضبط الصلاحيات',
                'subtitle': 'إذا فتح شخص غير مخوّل مجلداً مشتركاً لغياب صلاحيات الوصول والتشفير، تنكشف البيانات وتُنتهك السرية فوراً.',
                'tts': 'إذا فتح شخص غير مخوّل مجلداً مشتركاً لغياب صلاحيات الوصول والتشفير، تنكشف البيانات وتُنتهك السرية فوراً.',
                'accent': '#1246a6',
                'tint': '#ebf2ff',
            },
            {
                'kicker': 'الركيزة الثانية',
                'title': 'تزوير السلامة <bdi dir="ltr">(Integrity)</bdi>',
                'bullets': [
                    'تغيير رقم واحد يبدّل البصمة الرقمية بالكامل',
                    'خاصية التأثير المتتالي <bdi dir="ltr">(Avalanche Effect)</bdi>',
                    'كشف التلاعب فوراً بالتوقيع الرقمي والتجزئة',
                ],
                'chips': ['SHA-256', 'Digital Signature'],
                'image': 'assets/screenshots/screen_sha256_terminal.png',
                'img_caption': 'اختلاف بصمة SHA-256 عند تعديل حرف واحد',
                'fit': 'contain',
                'subtitle': 'تعديل رقم واحد في ملف الدرجات يغيّر البصمة الرقمية بالكامل فورياً، مما يكشف أي عبث قبل اعتماد النتيجة.',
                'tts': 'تعديل رقم واحد في ملف الدرجات يغيّر البصمة الرقمية بالكامل فوراً، مما يكشف أي عبث قبل اعتماد النتيجة.',
                'accent': '#0b7a68',
                'tint': '#e6f7f2',
            },
            {
                'kicker': 'الركيزة الثالثة',
                'title': 'تعطيل التوافر <bdi dir="ltr">(Availability)</bdi>',
                'bullets': [
                    'إغراق البوابة بملايين الطلبات الوهمية',
                    'توزيع الأحمال بين أكثر من خادم احتياطي',
                    'النسخ الاحتياطي وتصفية هجمات حجب الخدمة',
                ],
                'chips': ['DDoS Mitigation', 'Load Balancing', 'RAID'],
                'image': 'assets/photos/photo_server_rack.jpg',
                'img_caption': 'التكرار الاحتياطي واستمرارية الخوادم',
                'subtitle': 'ملايين الطلبات الوهمية تشلّ البوابة رغم سلامة البيانات؛ والحل توزيع الأحمال والنسخ الاحتياطي وتصفية المرور.',
                'tts': 'ملايين الطلبات الوهمية تشلّ البوابة رغم سلامة البيانات، والحل هو توزيع الأحمال، والنسخ الاحتياطي، وتصفية المرور.',
                'accent': '#a85200',
                'tint': '#fef5e4',
            },
        ],
    },
    {
        'id': 'video_nist_response',
        'badge': 'الوحدة ٢',
        'series': 'بروتوكول الاستجابة الفورية لحادثة فدية (NIST)',
        'out_mp4': 'video_nist_response.mp4',
        'poster': 'poster_nist_response.jpg',
        'scenes': [
            {
                'kicker': 'إدارة الحوادث الأمنية',
                'title': 'ماذا تفعل عند الاشتباه ببرمجية فدية؟',
                'bullets': [
                    'تجنّب الارتباك أو إعادة تشغيل الجهاز عشوائياً',
                    'اتبع تسلسلاً قياسياً من أربع خطوات متتالية',
                    'الهدف: احتواء الانتشار وحفظ الأدلة والاستعادة الآمنة',
                ],
                'chips': ['NIST CSF 2.0', '4 Steps'],
                'image': 'assets/illustrations/unit2_malware_shield.jpg',
                'img_caption': 'احتواء الجهاز المصاب داخل بيئة آمنة',
                'subtitle': 'عند الاشتباه بإصابة جهاز داخل المعمل ببرمجية فدية، تصرّف فوراً وفق أربع خطوات متسلسلة تمنع تضاعف الضرر وتحفظ الأدلة.',
                'tts': 'عند الاشتباه بإصابة جهاز داخل المعمل ببرمجية فدية، تَصَرَّفْ فوراً وفق أربع خطوات متسلسلة تمنع تضاعف الضرر وتحفظ الأدلة.',
                'accent': '#b81d3a',
                'tint': '#fdecef',
            },
            {
                'kicker': 'الخطوة الأولى (١ / ٤)',
                'title': 'العزل الفوري عن الشبكة',
                'bullets': [
                    'افصل اتصال <bdi dir="ltr">Wi-Fi</bdi> وكابل الإنترنت فوراً',
                    'أوقف مجلدات المشاركة الشبكية والأقراص المتصلة',
                    'يمنع تشفير بقية أجهزة المعمل والملفات السحابية',
                ],
                'chips': ['Disconnect LAN', 'Disable Wi-Fi'],
                'image': 'assets/illustrations/p08_incident_response.jpg',
                'img_caption': 'فصل الكابل وعزل الجهاز عن الشبكة',
                'subtitle': 'الخطوة الأولى: افصل الواي فاي وكابل الإنترنت ومجلدات المشاركة فوراً؛ لمنع انتشار البرمجية أو تشفير بقية الأجهزة.',
                'tts': 'الخطوة الأولى: افصل الواي فاي وكابل الإنترنت ومجلدات المشاركة فوراً، لمنع انتشار البرمجية أو تشفير ملفات بقية الأجهزة.',
                'accent': '#b81d3a',
                'tint': '#fdecef',
            },
            {
                'kicker': 'الخطوة الثانية (٢ / ٤)',
                'title': 'عدم الدفع وتوثيق الأدلة',
                'bullets': [
                    'لا تدفع أي فدية مالية مطلقاً؛ لا ضمان لاسترداد الملفات',
                    'التقط صورة لرسالة التهديد وامتدادات الملفات',
                    'دوّن توقيت الإصابة وآخر ملف أو رابط تم فتحه',
                ],
                'chips': ['No Ransom', 'Log Evidence'],
                'image': 'assets/illustrations/p08_incident_response.jpg',
                'img_caption': 'توثيق وقت الإصابة ورسالة التهديد',
                'subtitle': 'الخطوة الثانية: لا تدفع أي فدية مالية أبداً، والتقط صورة لرسالة التهديد مع تدوين وقت الإصابة واسم الملف المشبوه.',
                'tts': 'الخطوة الثانية: لا تدفع أي فدية مالية أبداً، وَالْتَقِطْ صورة لرسالة التهديد مع تدوين وقت الإصابة واسم الملف المشبوه.',
                'accent': '#a85200',
                'tint': '#fef5e4',
            },
            {
                'kicker': 'الخطوة الثالثة (٣ / ٤)',
                'title': 'الفحص والتطهير بالوضع الآمن',
                'bullets': [
                    'أقلع في الوضع الآمن <bdi dir="ltr">(Safe Mode)</bdi>',
                    'افحص النظام بأداة مكافحة أو <bdi dir="ltr">EDR</bdi> محدّثة',
                    'أعد التهيئة بالكامل عند الاشتباه بـ <bdi dir="ltr">Rootkit</bdi>',
                ],
                'chips': ['Safe Mode', 'Antivirus / EDR'],
                'image': 'assets/screenshots/screen_windows_firewall.png',
                'img_caption': 'رصد وعزل العمليات الضارة بأدوات الحماية',
                'fit': 'contain',
                'subtitle': 'الخطوة الثالثة: أقلع في الوضع الآمن وافحص الجهاز بأداة حماية محدّثة، أو أعد تهيئة النظام عند الاشتباه ببرمجيات متخفية في النواة.',
                'tts': 'الخطوة الثالثة: أقلع في الوضع الآمن وافحص الجهاز بأداة حماية محدّثة، أو أعد تهيئة النظام عند الاشتباه ببرمجيات متخفية في النواة.',
                'accent': '#1246a6',
                'tint': '#ebf2ff',
            },
            {
                'kicker': 'الخطوة الرابعة (٤ / ٤)',
                'title': 'الاستعادة وتغيير جميع الأسرار',
                'bullets': [
                    'استرجع الملفات من نسخة احتياطية نظيفة غير متصلة',
                    'غيّر كافة كلمات المرور من جهاز آخر سليم',
                    'فعّل المصادقة الثنائية <bdi dir="ltr">(TOTP)</bdi> وتابع الحسابات',
                ],
                'chips': ['Clean Backup', 'Rotate Passwords', '2FA'],
                'image': 'assets/photos/photo_hardware_backup.jpg',
                'img_caption': 'الاستعادة الآمنة من وسيط خارجي نظيف',
                'subtitle': 'الخطوة الرابعة: استعد ملفاتك من نسخة احتياطية نظيفة غير متصلة، وغيّر كلمات المرور وفعّل المصادقة الثنائية من جهاز سليم.',
                'tts': 'الخطوة الرابعة: استعد ملفاتك من نسخة احتياطية نظيفة غير متصلة، وغيّر كلمات المرور وفعّل المصادقة الثنائية من جهاز سليم.',
                'accent': '#0a7b4e',
                'tint': '#e7f7ee',
            },
        ],
    },
    {
        'id': 'video_u4_defense',
        'badge': 'الوحدة ٤',
        'series': 'طبقات الحماية العملية وتأمين الاتصال',
        'out_mp4': 'video_u4_defense.mp4',
        'poster': 'poster_u4_defense.jpg',
        'scenes': [
            {
                'kicker': 'الدفاع متعدد الطبقات',
                'title': 'طبقات الحماية العملية اليومية',
                'bullets': [
                    'حماية الهوية بكلمات مرور طويلة ومصادقة ثنائية',
                    'حماية الجهاز والشبكة بجدار الحماية وأنظمة <bdi dir="ltr">EDR</bdi>',
                    'تشفير الاتصال العام وتطبيق قاعدة النسخ <bdi dir="ltr">3-2-1</bdi>',
                ],
                'chips': ['Defense in Depth', 'NIST'],
                'image': 'assets/illustrations/p11_vpn_firewall.jpg',
                'img_caption': 'تكامل جدار الحماية ونفق الاتصال المشفّر',
                'subtitle': 'حماية جهازك وحساباتك لا تعتمد على أداة واحدة، بل على طبقات دفاع متكاملة تحمي الهوية، والجهاز، وقناة الاتصال، ونسخك الاحتياطية.',
                'tts': 'حماية جهازك وحساباتك لا تعتمد على أداة واحدة، بل على طبقات دفاع متكاملة تحمي الهوية، والجهاز، وقناة الاتصال، ونسخك الاحتياطية.',
                'accent': '#1246a6',
                'tint': '#ebf2ff',
            },
            {
                'kicker': 'طبقة الهوية (١ / ٣)',
                'title': 'عبارات المرور والمصادقة الثنائية',
                'bullets': [
                    'عبارة مرور فريدة لكل موقع (١٤ خانة فأكثر)',
                    'استخدام مدير كلمات مرور مشفّر بدلاً من التكرار',
                    'تفوّق تطبيقات <bdi dir="ltr">TOTP</bdi> ومفاتيح <bdi dir="ltr">FIDO2</bdi> على <bdi dir="ltr">SMS</bdi>',
                ],
                'chips': ['14+ Chars', 'TOTP', 'FIDO2'],
                'image': 'assets/screenshots/screen_totp_2fa.png',
                'img_caption': 'رمز تحقق موقوت يتجدد كل ٣٠ ثانية',
                'fit': 'contain',
                'subtitle': 'استخدم عبارة مرور فريدة لا تقل عن أربعة عشر حرفاً مع مدير كلمات مرور، وفعّل تطبيق المصادقة الثنائية بدلاً من الرسائل النصية وحدها.',
                'tts': 'استَخْدِمْ عبارة مرور فريدة لا تقل عن أربعة عشر حرفاً مع مدير كلمات مرور، وَفَعِّلْ تطبيق المصادقة الثنائية بدلاً من الرسائل النصية وحدها.',
                'accent': '#0b7a68',
                'tint': '#e6f7f2',
            },
            {
                'kicker': 'طبقة الجهاز والشبكة (٢ / ٣)',
                'title': 'جدار الحماية مقابل مكافح الفيروسات وأنظمة <bdi dir="ltr">EDR</bdi>',
                'bullets': [
                    'جدار الحماية يصفّي المنافذ ويحجب <bdi dir="ltr">3389 / 445</bdi>',
                    'مكافح الفيروسات و<bdi dir="ltr">EDR</bdi> يراقبان العمليات والملفات',
                    'لا يغني أحدهما عن الآخر؛ فكلاهما يكمل طبقة مختلفة',
                ],
                'chips': ['Firewall', 'EDR', 'Port 443'],
                'image': 'assets/screenshots/screen_windows_firewall.png',
                'img_caption': 'قواعد جدار الحماية وعزل الملفات الخبيثة',
                'fit': 'contain',
                'subtitle': 'يراقب جدار الحماية حركة الشبكة ويغلق المنافذ غير الضرورية، بينما يكتشف مكافح الفيروسات السلوك الخبيث داخل ملفات الجهاز ويعزله.',
                'tts': 'يراقب جدار الحماية حركة الشبكة ويغلق المنافذ غير الضرورية، بينما يكتشف مكافح الفيروسات السلوك الخبيث داخل ملفات الجهاز ويعزله.',
                'accent': '#1246a6',
                'tint': '#ebf2ff',
            },
            {
                'kicker': 'طبقة الاتصال والنسخ (٣ / ٣)',
                'title': 'تأمين الشبكات العامة وقاعدة <bdi dir="ltr">(3-2-1)</bdi>',
                'bullets': [
                    'تحقّق من رمز القفل وشهادة <bdi dir="ltr">HTTPS / TLS</bdi> الصالحة',
                    'فعّل <bdi dir="ltr">VPN</bdi> لمنع التنصت على الواي فاي العام',
                    '٣ نسخ على وسيطين مختلفين ونسخة مشفّرة خارج الموقع',
                ],
                'chips': ['HTTPS / TLS', 'VPN', '3-2-1'],
                'image': 'assets/screenshots/screen_https_cert.png',
                'img_caption': 'مقارنة الاتصال المشفّر HTTPS بالاتصال المكشوف HTTP',
                'fit': 'contain',
                'subtitle': 'تحقق من رمز القفل وبروتوكول الاتصال المشفّر، وشغّل شبكة خاصة افتراضية على الواي فاي العام، واحفظ ثلاث نسخ وفق القاعدة الذهبية.',
                'tts': 'تَحَقَّقْ من رمز القفل وبروتوكول الاتصال المشفّر، وَشَغِّلْ شبكة خاصة افتراضية على الواي فاي العام، وَاحْفَظْ ثلاث نسخ من ملفاتك وفق القاعدة الذهبية.',
                'accent': '#0a7b4e',
                'tint': '#e7f7ee',
            },
        ],
    },
]


async def build_all_tts():
    os.makedirs(WORK_DIR, exist_ok=True)
    voice_map = {
        'video_cia_triad': VOICE_MALE,
        'video_nist_response': VOICE_MALE_ALT,
        'video_u4_defense': VOICE_FEMALE,
    }
    for spec in VIDEO_SPECS:
        v = voice_map.get(spec['id'], VOICE_MALE)
        for i, sc in enumerate(spec['scenes']):
            mp3_p = os.path.join(WORK_DIR, f"{spec['id']}_s{i+1}.mp3")
            was_cached = os.path.isfile(mp3_p) and os.path.getsize(mp3_p) > 4000
            await tts_to_mp3(sc['tts'], mp3_p, voice=v, rate='+0%')
            print(f"TTS ok: {os.path.basename(mp3_p)} [{v}] ({get_audio_duration(mp3_p):.2f}s){' (cached)' if was_cached else ''}")
            if not was_cached:
                await asyncio.sleep(1.2)

    # Vishing call audio parts
    v1 = os.path.join(WORK_DIR, 'vishing_caller_1.mp3')
    v2 = os.path.join(WORK_DIR, 'vishing_caller_2.mp3')
    v3 = os.path.join(WORK_DIR, 'vishing_narrator.mp3')
    await tts_to_mp3(
        'السلام عليكم، معك الدعم الفني لبوابة الجامعة؛ رصدنا محاولة دخول غير مصرح بها لحسابك الآن.',
        v1, voice=VOICE_MALE, rate='+0%'
    )
    await asyncio.sleep(1.2)
    await tts_to_mp3(
        'لحماية ملفاتك ومشروع تخرجك فوراً، أرسلنا لك رمز تحقق من ستة أرقام على هاتفك، اقرأه لي حالاً.',
        v2, voice=VOICE_MALE, rate='+0%'
    )
    await asyncio.sleep(1.2)
    await tts_to_mp3(
        'تَوَقَّفْ لَحْظَةً! هذه محاولة تصيد صوتي. ما التصرف الآمن الآن؟ اختر إجابتك أسفل المحاكي.',
        v3, voice=VOICE_FEMALE, rate='+0%'
    )
    print('Vishing TTS parts ok.')


def build_vishing_mp3():
    ring = os.path.join(WORK_DIR, 'ring.wav')
    chime = os.path.join(WORK_DIR, 'chime.wav')
    synth_ringtone_wav(ring)
    synth_chime_wav(chime)

    v1 = os.path.join(WORK_DIR, 'vishing_caller_1.mp3')
    v2 = os.path.join(WORK_DIR, 'vishing_caller_2.mp3')
    v3 = os.path.join(WORK_DIR, 'vishing_narrator.mp3')
    out_mp3 = os.path.join(OUT_DIR, 'audio_vishing_call.mp3')

    # Telephone bandpass filter (300-3400Hz) on caller lines; crisp studio voice on narrator!
    fc = (
        '[0:a]aresample=22050,aformat=channel_layouts=mono[ring];'
        '[1:a]aresample=22050,aformat=channel_layouts=mono,highpass=f=320,lowpass=f=3200,volume=1.18,apad=pad_dur=0.45[c1];'
        '[2:a]aresample=22050,aformat=channel_layouts=mono,highpass=f=320,lowpass=f=3200,volume=1.18,apad=pad_dur=0.40[c2];'
        '[3:a]aresample=22050,aformat=channel_layouts=mono,apad=pad_dur=0.25[ch];'
        '[4:a]aresample=22050,aformat=channel_layouts=mono,volume=1.08[nar];'
        '[ring][c1][c2][ch][nar]concat=n=5:v=0:a=1[out]'
    )
    run_ff([
        '-i', ring, '-i', v1, '-i', v2, '-i', chime, '-i', v3,
        '-filter_complex', fc, '-map', '[out]',
        '-c:a', 'libmp3lame', '-b:a', '48k', '-ac', '1', '-ar', '22050',
        out_mp3,
    ])
    dur = get_audio_duration(out_mp3)
    kb = os.path.getsize(out_mp3) / 1024
    print(f'Built {os.path.basename(out_mp3)}: {dur:.2f}s, {kb:.1f} KB')
    return dur


def render_scene_frames():
    fonts_css = (
        f"@font-face {{ font-family:'Dubai'; font-weight:400; font-style:normal; src:url('{font_uri('dubai-regular.woff2')}') format('woff2'); }}\n"
        f"@font-face {{ font-family:'Dubai'; font-weight:500; font-style:normal; src:url('{font_uri('dubai-medium.woff2')}') format('woff2'); }}\n"
        f"@font-face {{ font-family:'Dubai'; font-weight:700; font-style:normal; src:url('{font_uri('dubai-bold.woff2')}') format('woff2'); }}\n"
    )
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={'width': WIDTH, 'height': HEIGHT}, device_scale_factor=1)
        for spec in VIDEO_SPECS:
            total = len(spec['scenes'])
            for i, sc in enumerate(spec['scenes']):
                html = build_scene_html(spec, sc, i, total, fonts_css)
                page.set_content(html, wait_until='load')
                page.evaluate('() => document.fonts.ready')
                png_p = os.path.join(WORK_DIR, f"{spec['id']}_s{i+1}.png")
                page.screenshot(path=png_p)
                if i == 0:
                    poster_p = os.path.join(OUT_DIR, spec['poster'])
                    page.screenshot(path=poster_p, type='jpeg', quality=82)
            print(f"Rendered {total} frames + poster for {spec['id']}")
        browser.close()


def assemble_video(spec):
    scenes = spec['scenes']
    n = len(scenes)
    durs = []
    pngs = []
    mp3s = []
    pad_tail = 0.55

    for i in range(n):
        png_p = os.path.join(WORK_DIR, f"{spec['id']}_s{i+1}.png")
        mp3_p = os.path.join(WORK_DIR, f"{spec['id']}_s{i+1}.mp3")
        raw_dur = get_audio_duration(mp3_p)
        seg_dur = raw_dur + pad_tail + (XFADE_SEC if i < n - 1 else 0.35)
        durs.append(seg_dur)
        pngs.append(png_p)
        mp3s.append(mp3_p)

    # Calculate chapter start times matching xfade offsets
    chapters = []
    cum = 0.0
    for i in range(n):
        chapters.append(round(cum, 2))
        if i < n - 1:
            cum += durs[i] - XFADE_SEC
    total_dur = cum + durs[-1]

    # Build individual silent scene video clips, then concat? Easier: single ffmpeg filtergraph!
    inputs = []
    for i in range(n):
        inputs += ['-loop', '1', '-t', f'{durs[i]:.3f}', '-framerate', str(FPS), '-i', pngs[i]]
    for i in range(n):
        inputs += ['-i', mp3s[i]]

    fc_parts = []
    # Normalize video streams
    for i in range(n):
        fc_parts.append(f'[{i}:v]format=yuv420p,setsar=1[v{i}]')
    # Chain xfade
    last_v = 'v0'
    offset = 0.0
    for i in range(1, n):
        offset += durs[i - 1] - XFADE_SEC
        out_v = f'vx{i}'
        fc_parts.append(f'[{last_v}][v{i}]xfade=transition=fade:duration={XFADE_SEC}:offset={offset:.3f}[{out_v}]')
        last_v = out_v

    # Animated progress bar along bottom edge (6px tall, sweeps right->left or left->right!)
    fc_parts.append(
        f'[{last_v}]drawbox=x=0:y={HEIGHT-6}:w={WIDTH}:h=6:color=#dfd7c8@0.95:t=fill[vbg]'
    )
    # Use small animated overlay block? drawbox w expression doesn't evaluate `t` in old ffmpeg unless eval=frame!
    # Keep crisp static bar per scene + fast xfade, check if overlay supports t:
    # Actually color source animated via overlay x=W*(1-t/total) is 100% supported in all ffmpeg versions!
    inputs += ['-f', 'lavfi', '-t', f'{total_dur:.3f}', '-i', f'color=c=#1246a6:s={WIDTH}x6:r={FPS}']
    bar_idx = 2 * n
    fc_parts.append(f'[{bar_idx}:v]format=yuv420p[bar]')
    # RTL progress bar grows from right edge toward left!
    fc_parts.append(f"[vbg][bar]overlay=x='{WIDTH}-({WIDTH}*t/{total_dur:.3f})':y={HEIGHT-6}:shortest=1[vout]")

    # Audio padding + exact adelay to match chapter start times
    a_labels = []
    for i in range(n):
        delay_ms = int(round(chapters[i] * 1000))
        lbl = f'a{i}'
        fc_parts.append(
            f'[{n + i}:a]aresample=44100,aformat=channel_layouts=mono,adelay={delay_ms}:all=1[{lbl}]'
        )
        a_labels.append(f'[{lbl}]')
    fc_parts.append(''.join(a_labels) + f'amix=inputs={n}:duration=longest:dropout_transition=0,volume={n:.1f},alimiter=limit=0.95[aout]')

    out_mp4 = os.path.join(OUT_DIR, spec['out_mp4'])
    args = inputs + [
        '-filter_complex', ';'.join(fc_parts),
        '-map', '[vout]', '-map', '[aout]',
        '-t', f'{total_dur:.3f}',
        '-c:v', 'h264_mf', '-b:v', '160k', '-pix_fmt', 'nv12',
        '-c:a', 'aac', '-b:a', '48k', '-ac', '1', '-ar', '44100',
        '-movflags', '+faststart',
        out_mp4,
    ]
    run_ff(args)
    actual_dur = get_audio_duration(out_mp4)
    kb = os.path.getsize(out_mp4) / 1024
    print(f"Built {spec['out_mp4']}: {actual_dur:.2f}s, {kb:.1f} KB, chapters={chapters}")
    return {'file': spec['out_mp4'], 'poster': spec['poster'], 'duration': round(actual_dur, 2), 'chapters': chapters, 'sizeKB': round(kb, 1)}


def main():
    os.makedirs(WORK_DIR, exist_ok=True)
    os.makedirs(OUT_DIR, exist_ok=True)
    print('=== Step 1: Generating Arabic neural TTS ===')
    asyncio.run(build_all_tts())
    print('=== Step 2: Building telephone-filtered Vishing MP3 ===')
    vishing_dur = build_vishing_mp3()
    print('=== Step 3: Rendering crisp RTL scene frames via Chromium ===')
    render_scene_frames()
    print('=== Step 4: Assembling H.264/AAC MP4 videos ===')
    manifest = {
        'vishing': {'file': 'audio_vishing_call.mp3', 'duration': round(vishing_dur, 2), 'sizeKB': round(os.path.getsize(os.path.join(OUT_DIR, 'audio_vishing_call.mp3')) / 1024, 1)},
        'videos': {},
    }
    for spec in VIDEO_SPECS:
        manifest['videos'][spec['id']] = assemble_video(spec)
    m_path = os.path.join(OUT_DIR, 'media_manifest.json')
    with open(m_path, 'w', encoding='utf-8') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print('Manifest written:', m_path)


if __name__ == '__main__':
    main()
