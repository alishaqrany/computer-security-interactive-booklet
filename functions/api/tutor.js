/**
 * Cloudflare Pages Function: POST /api/tutor (with OPTIONS CORS preflight).
 * Supports same-origin (*.pages.dev), GitHub Pages, and local file:// (Origin: null).
 */
import { GoogleGenAI } from '@google/genai';
import {
  buildSystemInstruction,
  extractPageRefs,
  normalizeCitations,
} from '../_lib/booklet_context.js';

const MAX_BODY_BYTES = 12 * 1024;
const MAX_MESSAGE_CHARS = 600;
const MAX_HISTORY_TURNS = 6;
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const MODEL_ID = 'gemini-4-hydrogen';

const ALLOWED_EXACT_ORIGINS = new Set([
  'https://sec-booklet.pages.dev',
  'https://alishaqrany.github.io',
]);

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (origin === 'null') return true; // Local file:// origin
  if (ALLOWED_EXACT_ORIGINS.has(origin)) return true;
  try {
    const parsed = new URL(origin);
    if (parsed.protocol === 'https:' && parsed.hostname.endsWith('.sec-booklet.pages.dev')) {
      return true;
    }
    if (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function buildCorsHeaders(origin) {
  const allowValue = !origin || origin === 'null' ? '*' : (isAllowedOrigin(origin) ? origin : 'https://sec-booklet.pages.dev');
  return {
    'Access-Control-Allow-Origin': allowValue,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

function jsonResponse(payload, status, origin) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...buildCorsHeaders(origin),
    },
  });
}

function sanitizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];
  const clean = [];
  for (const item of rawHistory) {
    if (!item || typeof item !== 'object') continue;
    const role = item.role === 'model' || item.role === 'assistant' ? 'model' : item.role === 'user' ? 'user' : null;
    const text = typeof item.text === 'string' ? item.text.trim().slice(0, MAX_MESSAGE_CHARS) : '';
    if (!role || !text) continue;
    clean.push({ role, content: text });
  }
  return clean.slice(-MAX_HISTORY_TURNS);
}

function extractReplyText(interaction) {
  if (!interaction || typeof interaction !== 'object') return '';
  if (Array.isArray(interaction.outputs)) {
    const parts = [];
    for (const out of interaction.outputs) {
      if (!out || typeof out !== 'object') continue;
      if (out.type === 'text' && typeof out.text === 'string' && out.text.trim()) {
        parts.push(out.text.trim());
      } else if (typeof out.content === 'string' && out.content.trim()) {
        parts.push(out.content.trim());
      }
    }
    if (parts.length > 0) return parts.join('\n\n');
  }
  if (typeof interaction.text === 'string' && interaction.text.trim()) {
    return interaction.text.trim();
  }
  return '';
}

/**
 * Factory creating Cloudflare Pages OPTIONS & POST handlers.
 * Accepts optional client factory for unit testing.
 * @param {{ createClient?: (apiKey: string) => any }} [opts]
 */
export function createTutorHandler(opts = {}) {
  const rateBuckets = new Map();

  function isRateLimited(ipKey, now) {
    const windowStart = now - RATE_LIMIT_WINDOW_MS;
    const timestamps = (rateBuckets.get(ipKey) || []).filter((t) => t > windowStart);
    if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
      rateBuckets.set(ipKey, timestamps);
      return true;
    }
    timestamps.push(now);
    rateBuckets.set(ipKey, timestamps);
    if (rateBuckets.size > 500) {
      for (const [k, list] of rateBuckets.entries()) {
        if (list.length === 0 || list[list.length - 1] <= windowStart) {
          rateBuckets.delete(k);
        }
      }
    }
    return false;
  }

  async function onRequestOptions(context) {
    const origin = context.request.headers.get('Origin') || '';
    if (origin && !isAllowedOrigin(origin)) {
      return new Response(null, { status: 403 });
    }
    return new Response(null, {
      status: 204,
      headers: buildCorsHeaders(origin),
    });
  }

  async function onRequestPost(context) {
    const { request, env = {} } = context;
    const origin = request.headers.get('Origin') || '';
    if (origin && !isAllowedOrigin(origin)) {
      return jsonResponse({ error: 'مصدر الطلب غير مصرح به.' }, 403, origin);
    }

    const declaredLength = Number(request.headers.get('Content-Length') || '0');
    if (declaredLength > MAX_BODY_BYTES) {
      return jsonResponse({ error: 'حجم الطلب أكبر من الحد المسموح.' }, 413, origin);
    }

    let rawText;
    try {
      rawText = await request.text();
    } catch {
      return jsonResponse({ error: 'تعذرت قراءة بيانات الطلب.' }, 400, origin);
    }
    if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
      return jsonResponse({ error: 'حجم الطلب أكبر من الحد المسموح.' }, 413, origin);
    }

    let body;
    try {
      body = JSON.parse(rawText);
    } catch {
      return jsonResponse({ error: 'صيغة JSON غير صالحة.' }, 400, origin);
    }

    if (!body || typeof body !== 'object') {
      return jsonResponse({ error: 'بيانات الطلب غير مكتملة.' }, 400, origin);
    }

    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) {
      return jsonResponse({ error: 'يرجى كتابة سؤالك أولاً.' }, 400, origin);
    }
    if (message.length > MAX_MESSAGE_CHARS) {
      return jsonResponse({ error: `السؤال طويل جداً؛ الحد الأقصى ${MAX_MESSAGE_CHARS} حرفاً.` }, 400, origin);
    }

    const rawPage = Number(body.currentPage);
    const currentPage = Number.isInteger(rawPage) && rawPage >= 1 && rawPage <= 15 ? rawPage : 1;

    const ipKey = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (isRateLimited(ipKey, Date.now())) {
      return jsonResponse(
        { error: 'تجاوزت الحد المؤقت للأسئلة؛ انتظر دقائق قليلة ثم أعد المحاولة.' },
        429,
        origin
      );
    }

    const apiKey = typeof env.GEMINI_API_KEY === 'string' ? env.GEMINI_API_KEY.trim() : '';
    if (!apiKey) {
      return jsonResponse({ error: 'المساعد السحابي غير مفعّل بعد على الخادم.' }, 503, origin);
    }

    const sanitizedHistory = sanitizeHistory(body.history);
    const input = [
      ...sanitizedHistory,
      { role: 'user', content: message },
    ];

    try {
      const ai = opts.createClient ? opts.createClient(apiKey) : new GoogleGenAI({ apiKey });
      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        input,
        system_instruction: buildSystemInstruction(currentPage),
        tools: [{ type: 'google_search' }],
        store: false,
        generation_config: {
          max_output_tokens: 600,
          temperature: 0.3,
        },
      });

      const reply = extractReplyText(interaction);
      if (!reply) {
        return jsonResponse({ error: 'لم يتمكن المساعد من توليد إجابة مناسبة الآن.' }, 502, origin);
      }

      const citations = normalizeCitations(interaction);
      const pageRefs = extractPageRefs(reply);
      return jsonResponse({ reply, citations, pageRefs, mode: 'online' }, 200, origin);
    } catch {
      return jsonResponse(
        { error: 'حدث خطأ مؤقت أثناء الاتصال بخدمة الذكاء الاصطناعي.' },
        502,
        origin
      );
    }
  }

  return { onRequestOptions, onRequestPost };
}

const defaultHandlers = createTutorHandler();
export const onRequestOptions = defaultHandlers.onRequestOptions;
export const onRequestPost = defaultHandlers.onRequestPost;
