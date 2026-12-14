import { CATALOG_ENTRIES, bundledTranslation, pickNextEntry, type CatalogEntry } from './catalog';
import type { IdiomRecord } from './idioms';
import type { Level, Register } from './languages';

export interface Lesson {
  id: number;
  lang: string;
  langName: string;
  word: string;
  sentence: string;
  sentence2?: string;
  enWord: string;
  enSentence: string;
  enSentence2?: string;
  deWord: string;
  deSentence: string;
  deSentence2?: string;
  arWord: string;
  arSentence: string;
  arSentence2?: string;
  level: Level;
  register: Register;
}

export function lessonKey(lesson: Lesson): string {
  return `${lesson.lang}-${lesson.enWord}-${lesson.level}-${lesson.register}`;
}

export interface StoredProfile {
  language: string | null;
  level: Level;
  register: Register;
  female: boolean;
  usedWords: string[];
  dailyDate: string | null;
  dailyLevel: string | null;
  dailyWord: string | null;
  history: Lesson[];
  idiomHistory: IdiomRecord[];
}

const STORAGE_KEY = 'linguadaily_store_v1';
const MAX_HISTORY = 200;
const MAX_IDIOMS = 400;

export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadStore(): StoredProfile {
  const defaults: StoredProfile = {
    language: null,
    level: 'A1',
    register: 'STANDARD',
    female: true,
    usedWords: [],
    dailyDate: null,
    dailyLevel: null,
    dailyWord: null,
    history: [],
    idiomHistory: [],
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<StoredProfile>;
    return {
      ...defaults,
      ...parsed,
      usedWords: Array.isArray(parsed.usedWords) ? parsed.usedWords : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
      idiomHistory: Array.isArray(parsed.idiomHistory) ? parsed.idiomHistory : [],
    };
  } catch {
    return defaults;
  }
}

export function saveStore(state: StoredProfile): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function resolveDailyEntry(
  store: StoredProfile,
  dateStr = todayIsoDate(),
): { entry: CatalogEntry; nextStore: StoredProfile } {
  if (store.dailyDate === dateStr && store.dailyLevel === store.level && store.dailyWord) {
    const existing = CATALOG_ENTRIES.find((e) => e.word === store.dailyWord);
    if (existing) {
      return { entry: existing, nextStore: store };
    }
  }

  let used = new Set(store.usedWords);
  if (CATALOG_ENTRIES.every((e) => used.has(e.word))) {
    used = new Set();
  }

  const entry = pickNextEntry(store.level, used);
  used.add(entry.word);

  const nextStore: StoredProfile = {
    ...store,
    dailyDate: dateStr,
    dailyLevel: store.level,
    dailyWord: entry.word,
    usedWords: Array.from(used),
  };
  return { entry, nextStore };
}

export function addLessonToHistory(history: Lesson[], lesson: Lesson): Lesson[] {
  const key = lessonKey(lesson);
  const filtered = history.filter((item) => lessonKey(item) !== key);
  return [...filtered, lesson].slice(-MAX_HISTORY);
}

export function addIdiomToHistory(
  idioms: IdiomRecord[],
  record: IdiomRecord,
): IdiomRecord[] {
  const filtered = idioms.filter(
    (item) => !(item.date === record.date && item.lang === record.lang),
  );
  return [...filtered, record]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-MAX_IDIOMS);
}

const clientTranslationCache = new Map<string, string>();

export async function translateWithFallback(
  english: string,
  target: string,
): Promise<string | null> {
  if (target === 'en') return english;

  const bundled = bundledTranslation(english, target);
  if (bundled) return bundled;

  const cacheKey = `${target}|${english}`;
  const mem = clientTranslationCache.get(cacheKey);
  if (mem) return mem;

  try {
    const resp = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: english, target }),
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as { translation?: string };
    if (data.translation) {
      clientTranslationCache.set(cacheKey, data.translation);
      return data.translation;
    }
    return null;
  } catch {
    return null;
  }
}

export interface SecondSentencePayload {
  targetSentence2: string;
  enSentence2: string;
  deSentence2: string;
  arSentence2: string;
}

export async function fetchSecondSentence(params: {
  enWord: string;
  targetWord: string;
  enSentence1: string;
  targetLang: string;
  level: Level;
  register: Register;
}): Promise<SecondSentencePayload> {
  const { enWord, targetWord, enSentence1, targetLang, level, register } = params;

  try {
    const resp = await fetch('/api/example-sentence', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        enWord,
        targetWord,
        enSentence1,
        target: targetLang,
        level,
        register,
      }),
    });
    if (resp.ok) {
      const data = (await resp.json()) as Partial<SecondSentencePayload>;
      if (data.targetSentence2 && data.enSentence2) {
        return {
          targetSentence2: data.targetSentence2,
          enSentence2: data.enSentence2,
          deSentence2: data.deSentence2 || '',
          arSentence2: data.arSentence2 || '',
        };
      }
    }
  } catch {
    // Fall back to deterministic second sentence below
  }

  const fallbackEn2 = `Can you use "${enWord}" in another everyday conversation?`;
  const [targetSentence2, deSentence2, arSentence2] = await Promise.all([
    targetLang === 'en'
      ? Promise.resolve(fallbackEn2)
      : translateWithFallback(fallbackEn2, targetLang),
    targetLang === 'de'
      ? Promise.resolve(null)
      : translateWithFallback(fallbackEn2, 'de'),
    targetLang === 'ar'
      ? Promise.resolve(null)
      : translateWithFallback(fallbackEn2, 'ar'),
  ]);

  return {
    targetSentence2: targetSentence2 || fallbackEn2,
    enSentence2: fallbackEn2,
    deSentence2: deSentence2 || '',
    arSentence2: arSentence2 || '',
  };
}

