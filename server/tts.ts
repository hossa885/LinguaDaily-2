import { GoogleGenAI } from '@google/genai';
import { isSupportedTargetLang } from './translator.ts';

const MAX_TTS_CACHE = 300;
const ttsCache = new Map<string, string>();
const inFlight = new Map<string, Promise<TtsResult>>();

const TTS_MODELS = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'] as const;
const modelCooldownUntil = new Map<string, number>();

let ttsAiClient: GoogleGenAI | null = null;

function getTtsClient(): GoogleGenAI | null {
  const apiKey = process.env['GEMINI_API_KEY'];
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  if (!ttsAiClient) {
    // speechMetadata and speechConfig require v1beta (SDK 3.0+ defaults to v1).
    ttsAiClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return ttsAiClient;
}

const LANGUAGE_HINTS: Record<string, string> = {
  af: 'Afrikaans',
  sq: 'Albanian',
  ar: 'Arabic',
  hy: 'Armenian',
  az: 'Azerbaijani',
  be: 'Belarusian',
  bs: 'Bosnian',
  bg: 'Bulgarian',
  zh: 'Mandarin Chinese',
  hr: 'Croatian',
  cs: 'Czech',
  da: 'Danish',
  nl: 'Dutch',
  en: 'English',
  et: 'Estonian',
  fi: 'Finnish',
  fr: 'French',
  de: 'German',
  el: 'Greek',
  he: 'Hebrew',
  hi: 'Hindi',
  hu: 'Hungarian',
  id: 'Indonesian',
  ga: 'Irish',
  it: 'Italian',
  ja: 'Japanese',
  kn: 'Kannada',
  kk: 'Kazakh',
  km: 'Khmer',
  ko: 'Korean',
  la: 'Latin',
  lv: 'Latvian',
  lt: 'Lithuanian',
  ne: 'Nepali',
  no: 'Norwegian',
  fa: 'Persian',
  pl: 'Polish',
  pt: 'Portuguese',
  ro: 'Romanian',
  ru: 'Russian',
  sk: 'Slovak',
  sl: 'Slovenian',
  es: 'Spanish',
  sw: 'Swahili',
  sv: 'Swedish',
  tr: 'Turkish',
  uk: 'Ukrainian',
  ur: 'Urdu',
};

export type TtsResult =
  | { ok: true; audioBase64: string; mimeType: string; rateLimited?: false; retryAfterSeconds?: 0 }
  | { ok: false; rateLimited: boolean; retryAfterSeconds: number };

function parseRateLimit(err: unknown): { isRateLimit: boolean; retrySeconds: number } {
  const msg = err instanceof Error ? err.message : String(err);
  const status = (err as { status?: number } | null)?.status;
  const isRateLimit =
    status === 429 ||
    msg.includes('"code":429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('Quota exceeded');

  if (!isRateLimit) return { isRateLimit: false, retrySeconds: 0 };

  const retryDelayMatch = msg.match(/"retryDelay"\s*:\s*"(\d+)s"/);
  const retryInMatch = msg.match(/Please retry in ([\d.]+)s/);
  const parsed = retryDelayMatch
    ? Number(retryDelayMatch[1])
    : retryInMatch
      ? Math.ceil(Number(retryInMatch[1]))
      : 60;

  const retrySeconds = Math.min(65, Math.max(3, Number.isFinite(parsed) ? parsed : 60));
  return { isRateLimit: true, retrySeconds };
}

export async function synthesizeSpeech(params: {
  text: string;
  lang: string;
  female: boolean;
}): Promise<TtsResult> {
  const { text, lang, female } = params;
  if (!isSupportedTargetLang(lang)) {
    return { ok: false, rateLimited: false, retryAfterSeconds: 0 };
  }

  const voiceName = female ? 'Kore' : 'Charon';
  const cacheKey = `${voiceName}|${lang}|${text}`;
  const cached = ttsCache.get(cacheKey);
  if (cached) {
    return { ok: true, audioBase64: cached, mimeType: 'audio/wav' };
  }

  const pending = inFlight.get(cacheKey);
  if (pending) return pending;

  const task = (async (): Promise<TtsResult> => {
    const ttsAi = getTtsClient();
    if (!ttsAi) {
      return { ok: false, rateLimited: false, retryAfterSeconds: 0 };
    }

    const langName = LANGUAGE_HINTS[lang] || lang;
    const now = Date.now();
    let sawRateLimit = false;
    let minRetrySeconds = 60;

    for (const model of TTS_MODELS) {
      const blockedUntil = modelCooldownUntil.get(model) ?? 0;
      if (blockedUntil > now) {
        sawRateLimit = true;
        minRetrySeconds = Math.min(
          minRetrySeconds,
          Math.max(1, Math.ceil((blockedUntil - now) / 1000)),
        );
        continue;
      }

      try {
        const response = await ttsAi.models.generateContent({
          model,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text,
                  speechMetadata: {
                    style: `Natural, warm, authentic human native ${langName} speaker pronouncing clearly at a comfortable learning pace.`,
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        });

        const base64Audio =
          response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) continue;

        if (ttsCache.size >= MAX_TTS_CACHE) {
          const oldestKey = ttsCache.keys().next().value;
          if (oldestKey) ttsCache.delete(oldestKey);
        }
        ttsCache.set(cacheKey, base64Audio);

        return { ok: true, audioBase64: base64Audio, mimeType: 'audio/wav' };
      } catch (err) {
        const { isRateLimit, retrySeconds } = parseRateLimit(err);
        if (isRateLimit) {
          sawRateLimit = true;
          minRetrySeconds = Math.min(minRetrySeconds, retrySeconds);
          modelCooldownUntil.set(model, Date.now() + retrySeconds * 1000);
          continue;
        }
        console.warn(
          `Gemini TTS (${model}) failed:`,
          err instanceof Error ? err.message : String(err),
        );
      }
    }

    return {
      ok: false,
      rateLimited: sawRateLimit,
      retryAfterSeconds: sawRateLimit ? minRetrySeconds : 0,
    };
  })();

  inFlight.set(cacheKey, task);
  try {
    return await task;
  } finally {
    inFlight.delete(cacheKey);
  }
}
