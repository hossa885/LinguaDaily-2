import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const LANGUAGE_NAMES: Record<string, string> = {
  af: 'Afrikaans',
  sq: 'Albanian',
  ar: 'Arabic',
  hy: 'Armenian',
  az: 'Azerbaijani',
  be: 'Belarusian',
  bs: 'Bosnian',
  bg: 'Bulgarian',
  zh: 'Chinese',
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

const MAX_CACHE_ENTRIES = 1000;
const TIMEOUT_MS = 4000;

const cache = new Map<string, string>();
const idiomCache = new Map<string, { text: string; meaning: string }>();

let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env['GEMINI_API_KEY'];
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

export function isSupportedTargetLang(code: string): boolean {
  return Object.prototype.hasOwnProperty.call(LANGUAGE_NAMES, code);
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

async function fetchWithTimeout(url: string): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 LinguaDaily-Web',
      },
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    return await resp.text();
  } finally {
    clearTimeout(timer);
  }
}

async function translateMyMemory(english: string, target: string): Promise<string | null> {
  try {
    const q = encodeURIComponent(english);
    const pair = encodeURIComponent(`en|${target}`);
    const body = await fetchWithTimeout(
      `https://api.mymemory.translated.net/get?q=${q}&langpair=${pair}`,
    );
    const json = JSON.parse(body) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
    };
    if (json.responseStatus !== 200) return null;
    const text = json.responseData?.translatedText?.trim() || '';
    if (!text || text.toUpperCase().startsWith('MYMEMORY WARNING')) return null;
    return decodeHtmlEntities(text);
  } catch {
    return null;
  }
}

async function translateGoogle(english: string, target: string): Promise<string | null> {
  try {
    const q = encodeURIComponent(english);
    const body = await fetchWithTimeout(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(target)}&dt=t&q=${q}`,
    );
    const json = JSON.parse(body) as unknown[];
    const parts = Array.isArray(json[0]) ? json[0] : [];
    let out = '';
    for (const seg of parts) {
      if (Array.isArray(seg) && typeof seg[0] === 'string') {
        out += seg[0];
      }
    }
    const trimmed = out.trim();
    return trimmed || null;
  } catch {
    return null;
  }
}

async function translateWithGemini(english: string, target: string): Promise<string | null> {
  const ai = getGeminiClient();
  if (!ai) return null;

  const targetName = LANGUAGE_NAMES[target] || target;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Translate the following English text into ${targetName} (${target}). Return only the translated text with no quotes, explanation, or extra commentary:\n\n${english}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
    const text = response.text?.trim() || '';
    return text || null;
  } catch {
    return null;
  }
}

function storeCache(key: string, value: string): void {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    const removeCount = Math.floor(cache.size / 2);
    let i = 0;
    for (const k of cache.keys()) {
      cache.delete(k);
      i++;
      if (i >= removeCount) break;
    }
  }
  cache.set(key, value);
}

export async function translateText(
  english: string,
  target: string,
): Promise<string | null> {
  if (target === 'en') return english;
  if (!isSupportedTargetLang(target)) return null;

  const key = `${target}|${english}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const result =
    (await translateWithGemini(english, target)) ??
    (await translateGoogle(english, target)) ??
    (await translateMyMemory(english, target));

  if (result) {
    storeCache(key, result);
  }
  return result;
}

export async function translateIdiom(
  enText: string,
  enMeaning: string,
  target: string,
): Promise<{ text: string; meaning: string } | null> {
  if (target === 'en') return { text: enText, meaning: enMeaning };
  if (!isSupportedTargetLang(target)) return null;

  const key = `${target}|${enText}`;
  const cached = idiomCache.get(key);
  if (cached) return cached;

  const ai = getGeminiClient();
  const targetName = LANGUAGE_NAMES[target] || target;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Provide the closest natural idiomatic equivalent (or natural idiomatic translation) and its explanation in ${targetName} (${target}) for the English idiom below.\nIdiom: "${enText}"\nMeaning: "${enMeaning}"\nBoth fields must be written in ${targetName}.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              meaning: { type: Type.STRING },
            },
            required: ['text', 'meaning'],
          },
        },
      });
      const raw = (response.text ?? '').trim();
      if (raw) {
        const parsed = JSON.parse(raw) as { text?: string; meaning?: string };
        if (parsed.text?.trim() && parsed.meaning?.trim()) {
          const result = {
            text: parsed.text.trim(),
            meaning: parsed.meaning.trim(),
          };
          idiomCache.set(key, result);
          return result;
        }
      }
    } catch {
      // Fall back to translateText below
    }
  }

  const [t, m] = await Promise.all([
    translateText(enText, target),
    translateText(enMeaning, target),
  ]);
  if (!t || !m) return null;
  const fallbackResult = { text: t, meaning: m };
  idiomCache.set(key, fallbackResult);
  return fallbackResult;
}

export interface SecondSentenceResult {
  targetSentence2: string;
  enSentence2: string;
  deSentence2: string;
  arSentence2: string;
}

const secondSentenceCache = new Map<string, SecondSentenceResult>();

export async function generateSecondSentence(params: {
  enWord: string;
  targetWord: string;
  enSentence1: string;
  targetLang: string;
  level: string;
  register: string;
}): Promise<SecondSentenceResult | null> {
  const { enWord, targetWord, enSentence1, targetLang, level, register } = params;
  if (!isSupportedTargetLang(targetLang)) return null;

  const cacheKey = `${targetLang}|${level}|${register}|${enWord}|${enSentence1}`;
  const cached = secondSentenceCache.get(cacheKey);
  if (cached) return cached;

  const ai = getGeminiClient();
  if (!ai) return null;

  const targetName = LANGUAGE_NAMES[targetLang] || targetLang;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: [
        `Create ONE brand-new, natural example sentence using the word "${enWord}" (translated as "${targetWord}" in ${targetName}).`,
        `Requirements:`,
        `- Target language: ${targetName} (${targetLang})`,
        `- CEFR level: ${level}`,
        `- Speech register/style: ${register}`,
        `- It MUST be a completely different sentence and situation from: "${enSentence1}".`,
        `- Include the word "${targetWord}" naturally in targetSentence2 (inflected naturally if needed).`,
        `- Also provide the matching English translation (enSentence2), German translation (deSentence2), and Arabic translation (arSentence2).`,
      ].join('\n'),
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            targetSentence2: { type: Type.STRING },
            enSentence2: { type: Type.STRING },
            deSentence2: { type: Type.STRING },
            arSentence2: { type: Type.STRING },
          },
          required: ['targetSentence2', 'enSentence2', 'deSentence2', 'arSentence2'],
        },
      },
    });

    const raw = (response.text ?? '').trim();
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SecondSentenceResult>;
    if (
      !parsed.targetSentence2?.trim() ||
      !parsed.enSentence2?.trim()
    ) {
      return null;
    }

    const result: SecondSentenceResult = {
      targetSentence2: parsed.targetSentence2.trim(),
      enSentence2: parsed.enSentence2.trim(),
      deSentence2: (parsed.deSentence2 || '').trim(),
      arSentence2: (parsed.arSentence2 || '').trim(),
    };

    if (secondSentenceCache.size >= MAX_CACHE_ENTRIES) {
      const firstKey = secondSentenceCache.keys().next().value;
      if (firstKey) secondSentenceCache.delete(firstKey);
    }
    secondSentenceCache.set(cacheKey, result);
    return result;
  } catch {
    return null;
  }
}

