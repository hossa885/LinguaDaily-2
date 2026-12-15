import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  CheckCircle2,
  Clock,
  Globe,
  MessageSquareQuote,
  Mic,
  Play,
  Sparkles,
  Square,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import type { NotificationPrefs } from '../lib/notifications';
import {
  ALL_LANGUAGES,
  LEVELS,
  REGISTERS,
  languageNameOf,
  registerLabel,
  type Level,
  type Register,
} from '../data/languages';
import { poolForLevel, textForRegister } from '../data/catalog';
import { bundledIdiomTranslation, idiomForDate, type IdiomRecord } from '../data/idioms';
import {
  todayIsoDate,
  translateWithFallback,
  type Lesson,
} from '../data/dailyWord';
import { evaluatePronunciation, type PronunciationResult } from '../lib/pronunciation';
import { getSpeechRecognitionCtor, type SpeechStep, type WebSpeechEngine } from '../lib/speech';
import { trackUsage } from '../lib/usageTracking';
import { UsageTrackingPanel } from './UsageTrackingPanel';

// ------------------------------------------------------------------ Shared UI

export function GlassCard({
  children,
  onClick,
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  const base =
    'w-full text-left rounded-3xl bg-white/[0.09] border border-white/[0.14] p-5 ' +
    (onClick ? 'cursor-pointer hover:bg-white/[0.13] transition-colors ' : '') +
    className;

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={base}>
        {children}
      </button>
    );
  }
  return <div className={base}>{children}</div>;
}

function PlayCircleButton({
  playing,
  onToggle,
  idleText,
  playingText,
}: {
  playing: boolean;
  onToggle: () => void;
  idleText: string;
  playingText: string;
}) {
  return (
    <div className="flex flex-col items-center py-2">
      <button
        type="button"
        onClick={onToggle}
        aria-label={playing ? 'Stop repeating' : 'Listen on repeat'}
        className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-transform ${
          playing ? 'scale-105' : 'hover:scale-105'
        }`}
        style={{
          background: 'linear-gradient(135deg, #5CE1C6 0%, #3BB3E8 100%)',
        }}
      >
        {playing ? (
          <Square className="w-7 h-7 text-[#14112B] fill-[#14112B]" />
        ) : (
          <Play className="w-8 h-8 text-[#14112B] fill-[#14112B] ml-1" />
        )}
      </button>
      <p className="mt-2.5 text-sm text-white/75">
        {playing ? playingText : idleText}
      </p>
    </div>
  );
}

function TranslationRow({
  code,
  word,
  sentence,
  sentence2,
}: {
  code: string;
  word: string;
  sentence: string;
  sentence2?: string;
}) {
  const isRtl = code.toUpperCase() === 'AR';
  return (
    <div className="flex items-start gap-3 py-2">
      <span className="w-10 h-6 rounded-lg bg-[#7C5CFF]/60 flex items-center justify-center text-xs font-bold text-white shrink-0 mt-0.5">
        {code}
      </span>
      <div
        dir={isRtl ? 'rtl' : undefined}
        lang={isRtl ? 'ar' : undefined}
        className={`min-w-0 flex-1 space-y-0.5 ${isRtl ? 'text-right' : ''}`}
      >
        <div className="text-base font-semibold text-white">{word}</div>
        <div className="text-sm text-white/80">
          {sentence2 ? `1. ${sentence}` : sentence}
        </div>
        {sentence2 && (
          <div className="text-sm text-white/75">2. {sentence2}</div>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ LanguageScreen

export function LanguageScreen({
  initialLanguage,
  initialLevel,
  initialRegister,
  onSubmit,
}: {
  initialLanguage: string | null;
  initialLevel: Level;
  initialRegister: Register;
  onSubmit: (code: string, level: Level, register: Register) => void;
}) {
  const [selected, setSelected] = useState<string>(initialLanguage || '');
  const [level, setLevel] = useState<Level>(initialLevel);
  const [register, setRegister] = useState<Register>(initialRegister);

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-10 pb-16">
      <div className="w-full max-w-md flex flex-col items-center text-center">
        <div
          className="w-28 h-28 rounded-full flex items-center justify-center mb-7 shadow-xl"
          style={{
            background: 'linear-gradient(135deg, #7C5CFF 0%, #FF6FA5 100%)',
          }}
        >
          <Globe className="w-14 h-14 text-white" />
        </div>

        <h1 className="text-4xl font-extrabold text-white tracking-tight">
          LinguaDaily
        </h1>
        <p className="mt-2 text-sm text-white/75 leading-relaxed">
          Learn a new word and sentence every morning and evening. Choose your
          language to begin.
        </p>

        <div className="w-full mt-8 space-y-4 text-left">
          <div>
            <label
              htmlFor="ld-lang-select"
              className="block text-xs font-medium text-white/75 mb-1.5"
            >
              Language
            </label>
            <select
              id="ld-lang-select"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="w-full px-4 py-3.5 rounded-2xl bg-[#1E164B] border border-white/35 text-white text-sm focus:outline-none focus:border-[#5CE1C6]"
            >
              <option value="">Choose a language…</option>
              {ALL_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ld-level-select"
              className="block text-xs font-medium text-white/75 mb-1.5"
            >
              Your language level
            </label>
            <select
              id="ld-level-select"
              value={level}
              onChange={(e) => setLevel(e.target.value as Level)}
              className="w-full px-4 py-3.5 rounded-2xl bg-[#1E164B] border border-white/35 text-white text-sm focus:outline-none focus:border-[#5CE1C6]"
            >
              {LEVELS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ld-register-select"
              className="block text-xs font-medium text-white/75 mb-1.5"
            >
              Style of language
            </label>
            <select
              id="ld-register-select"
              value={register}
              onChange={(e) => setRegister(e.target.value as Register)}
              className="w-full px-4 py-3.5 rounded-2xl bg-[#1E164B] border border-white/35 text-white text-sm focus:outline-none focus:border-[#5CE1C6]"
            >
              {REGISTERS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
            {register !== 'STANDARD' && (
              <p className="mt-1.5 text-xs text-white/65">
                Not every word has a {registerLabel(register).toLowerCase()} variant
                - those lessons use standard language.
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={!selected}
            onClick={() => selected && onSubmit(selected, level, register)}
            className="w-full mt-2 py-3.5 rounded-2xl bg-[#7C5CFF] hover:bg-[#6D4DF0] disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold text-base transition-colors"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ TodayScreen

function joinSpeechParts(...parts: Array<string | undefined>): string {
  return parts
    .map((p) => (p ?? '').trim())
    .filter(Boolean)
    .map((p) => (/[.!?。؟]$/.test(p) ? p : `${p}.`))
    .join(' ');
}

function lessonSteps(lesson: Lesson): SpeechStep[] {
  const steps: SpeechStep[] = [
    {
      text: joinSpeechParts(lesson.word, lesson.sentence, lesson.sentence2),
      lang: lesson.lang,
    },
  ];
  if (lesson.lang !== 'en') {
    steps.push({
      text: joinSpeechParts(lesson.enWord, lesson.enSentence, lesson.enSentence2),
      lang: 'en',
    });
  }
  if (lesson.lang !== 'de' && lesson.deWord) {
    steps.push({
      text: joinSpeechParts(lesson.deWord, lesson.deSentence, lesson.deSentence2),
      lang: 'de',
    });
  }
  if (lesson.lang !== 'ar' && lesson.arWord) {
    steps.push({
      text: joinSpeechParts(lesson.arWord, lesson.arSentence, lesson.arSentence2),
      lang: 'ar',
    });
  }
  return steps;
}

export function TodayScreen({
  languageCode,
  lesson,
  loading,
  error,
  female,
  playing,
  speech,
  notifPrefs,
  notifPermission,
  onSetFemale,
  onChangeLanguage,
  onRetry,
  onMore,
  onUpdateNotifPrefs,
  onRequestNotifPermission,
  onTestNotification,
}: {
  languageCode: string;
  lesson: Lesson | null;
  loading: boolean;
  error: string | null;
  female: boolean;
  playing: boolean;
  speech: WebSpeechEngine;
  notifPrefs: NotificationPrefs;
  notifPermission: NotificationPermission | 'unsupported';
  onSetFemale: (female: boolean) => void;
  onChangeLanguage: () => void;
  onRetry: () => void;
  onMore: () => void;
  onUpdateNotifPrefs: (next: NotificationPrefs) => void;
  onRequestNotifPermission: () => void;
  onTestNotification: () => void;
}) {
  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Your lesson</h1>
          <p className="text-sm text-white/65">A new word, twice a day</p>
        </div>
        <button
          type="button"
          onClick={onChangeLanguage}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/35 text-sm font-medium text-white hover:bg-white/10 transition-colors shrink-0"
        >
          <Globe className="w-4 h-4" />
          <span>{languageNameOf(languageCode)}</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { isFemale: true, label: 'Female voice' },
          { isFemale: false, label: 'Male voice' },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onSetFemale(item.isFemale)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
              female === item.isFemale
                ? 'bg-[#7C5CFF] border-[#7C5CFF] text-white'
                : 'bg-white/5 border-white/20 text-white/80 hover:bg-white/10'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading && !lesson ? (
        <div className="py-16 flex justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-[#5CE1C6] border-t-transparent animate-spin" />
        </div>
      ) : !lesson ? (
        <GlassCard>
          <p className="text-sm text-white">{error || 'Loading...'}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 px-4 py-2 rounded-xl bg-[#7C5CFF] text-sm font-semibold text-white"
          >
            Try again
          </button>
        </GlassCard>
      ) : (
        <>
          <div
            className="rounded-[30px] p-7 shadow-xl"
            style={{
              background:
                'linear-gradient(135deg, #7C5CFF 0%, #B04FD6 55%, #FF6FA5 100%)',
            }}
          >
            <div className="text-xs tracking-[0.18em] uppercase text-white/80 font-semibold">
              {lesson.langName}
            </div>
            <div className="text-xs text-white/80 mt-0.5">
              {lesson.level} · {registerLabel(lesson.register)}
            </div>
            <div className="mt-3 text-4xl sm:text-5xl font-extrabold text-white leading-tight break-words">
              {lesson.word}
            </div>

            <div className="mt-4 space-y-2.5 pt-3.5 border-t border-white/20">
              <p className="text-base sm:text-lg text-white/95 leading-relaxed">
                <span className="font-semibold text-white/75 mr-2">1.</span>
                {lesson.sentence}
              </p>
              {lesson.sentence2 && (
                <p className="text-base sm:text-lg text-white/95 leading-relaxed">
                  <span className="font-semibold text-white/75 mr-2">2.</span>
                  {lesson.sentence2}
                </p>
              )}
            </div>
          </div>

          <PlayCircleButton
            playing={playing}
            onToggle={() => {
              if (playing) speech.stop();
              else speech.play(lessonSteps(lesson), true);
            }}
            idleText="Tap to listen on repeat"
            playingText="Repeating... tap to stop"
          />

          <GlassCard>
            <h2 className="text-base font-bold text-[#FFC857] mb-2">
              Translations
            </h2>
            <TranslationRow
              code="EN"
              word={lesson.enWord}
              sentence={lesson.enSentence}
              sentence2={lesson.enSentence2}
            />
            {lesson.deWord && (
              <TranslationRow
                code="DE"
                word={lesson.deWord}
                sentence={lesson.deSentence}
                sentence2={lesson.deSentence2}
              />
            )}
            {lesson.arWord && (
              <TranslationRow
                code="AR"
                word={lesson.arWord}
                sentence={lesson.arSentence}
                sentence2={lesson.arSentence2}
              />
            )}
          </GlassCard>

          <button
            type="button"
            onClick={onMore}
            className="w-full py-3.5 rounded-2xl bg-white/15 hover:bg-white/20 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            <span>More sentences</span>
          </button>
        </>
      )}

      <GlassCard>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Bell className="w-4 h-4 text-[#5CE1C6] shrink-0" />
            <div>
              <h2 className="text-sm font-bold text-white">
                Tägliche Benachrichtigungen (2× pro Tag)
              </h2>
              <p className="text-xs text-white/65">
                Erinnert morgens &amp; abends an dein neues Wort und Idiom.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdateNotifPrefs({
                ...notifPrefs,
                enabled: !notifPrefs.enabled,
              })
            }
            className={`px-3 py-1 rounded-xl text-xs font-semibold shrink-0 transition-colors ${
              notifPrefs.enabled
                ? 'bg-[#5CE1C6] text-[#14112B]'
                : 'bg-white/10 text-white/70'
            }`}
          >
            {notifPrefs.enabled ? 'Aktiv' : 'Aus'}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-white/70">Morgens</span>
            <input
              type="time"
              value={notifPrefs.morningTime}
              onChange={(e) =>
                e.target.value &&
                onUpdateNotifPrefs({ ...notifPrefs, morningTime: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl bg-[#1E164B] border border-white/25 text-xs text-white focus:outline-none focus:border-[#5CE1C6]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-white/70">Abends</span>
            <input
              type="time"
              value={notifPrefs.eveningTime}
              onChange={(e) =>
                e.target.value &&
                onUpdateNotifPrefs({ ...notifPrefs, eveningTime: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl bg-[#1E164B] border border-white/25 text-xs text-white focus:outline-none focus:border-[#5CE1C6]"
            />
          </label>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {notifPermission !== 'granted' && notifPermission !== 'unsupported' && (
            <button
              type="button"
              onClick={onRequestNotifPermission}
              className="px-3.5 py-2 rounded-xl bg-[#7C5CFF] hover:bg-[#6D4DF0] text-xs font-semibold text-white transition-colors"
            >
              System-Notifikation aktivieren
            </button>
          )}
          {notifPermission === 'granted' && (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#5CE1C6]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              System-Notifikationen aktiv
            </span>
          )}
          <button
            type="button"
            onClick={onTestNotification}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-medium text-white transition-colors"
          >
            Notifikation testen
          </button>
        </div>
      </GlassCard>
    </div>
  );
}

export function DailyNotificationBanner({
  title,
  body,
  slot,
  onOpenWord,
  onOpenIdiom,
  onDismiss,
}: {
  title: string;
  body: string;
  slot: 'morning' | 'evening';
  onOpenWord: () => void;
  onOpenIdiom: () => void;
  onDismiss: () => void;
}) {
  return (
    <div
      role="status"
      className="mb-4 rounded-2xl bg-[#1E164B]/95 border border-[#5CE1C6]/50 p-4 shadow-lg"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="w-9 h-9 rounded-xl bg-[#5CE1C6]/20 text-[#5CE1C6] flex items-center justify-center shrink-0 mt-0.5">
            <Bell className="w-4 h-4" />
          </span>
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FFC857]">
              {slot === 'morning' ? 'Morgen-Update · 1/2' : 'Abend-Update · 2/2'}
            </div>
            <p className="text-sm font-bold text-white">{title}</p>
            <p className="text-xs text-white/80 leading-relaxed">{body}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Notifikation schließen"
          className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 pl-12">
        <button
          type="button"
          onClick={onOpenWord}
          className="px-3.5 py-1.5 rounded-xl bg-[#7C5CFF] hover:bg-[#6D4DF0] text-xs font-semibold text-white transition-colors"
        >
          Neues Wort öffnen
        </button>
        <button
          type="button"
          onClick={onOpenIdiom}
          className="px-3.5 py-1.5 rounded-xl bg-[#5CE1C6] hover:bg-[#49d3b7] text-xs font-semibold text-[#14112B] transition-colors"
        >
          Neues Idiom öffnen
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ IdiomScreen

type IdiomTranslationState =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'ok'; text: string; meaning: string };

function monthTitle(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  if (!y || !m) return ym;
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function IdiomScreen({
  languageCode,
  idiomHistory,
  playing,
  speech,
  onRecordIdiom,
}: {
  languageCode: string;
  idiomHistory: IdiomRecord[];
  playing: boolean;
  speech: WebSpeechEngine;
  onRecordIdiom: (r: IdiomRecord) => void;
}) {
  const [showHistory, setShowHistory] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const today = useMemo(() => todayIsoDate(), []);
  const idiom = useMemo(() => idiomForDate(new Date()), []);

  const normalizedLang = useMemo(
    () => (languageCode || 'en').trim().toLowerCase().split('-')[0],
    [languageCode],
  );

  const langsToLoad = useMemo(
    () =>
      Array.from(new Set([normalizedLang, 'de', 'ar'])).filter(
        (code) => code !== 'en',
      ),
    [normalizedLang],
  );

  const [states, setStates] = useState<Record<string, IdiomTranslationState>>(() => {
    const initial: Record<string, IdiomTranslationState> = {};
    for (const l of langsToLoad) {
      const bundled = bundledIdiomTranslation(idiom, l);
      initial[l] = bundled
        ? { status: 'ok', text: bundled.text, meaning: bundled.meaning }
        : { status: 'loading' };
    }
    return initial;
  });

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const initial: Record<string, IdiomTranslationState> = {};
    const pendingLangs: string[] = [];

    for (const l of langsToLoad) {
      const bundled = bundledIdiomTranslation(idiom, l);
      if (bundled) {
        initial[l] = { status: 'ok', text: bundled.text, meaning: bundled.meaning };
      } else {
        initial[l] = { status: 'loading' };
        pendingLangs.push(l);
      }
    }
    setStates(initial);

    pendingLangs.forEach(async (lang) => {
      try {
        const resp = await fetch('/api/idiom-translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            text: idiom.text,
            meaning: idiom.meaning,
            target: lang,
          }),
        });
        if (resp.ok) {
          const data = (await resp.json()) as { text?: string; meaning?: string };
          if (!cancelled && data.text && data.meaning) {
            setStates((prev) => ({
              ...prev,
              [lang]: { status: 'ok', text: data.text!, meaning: data.meaning! },
            }));
            return;
          }
        }
      } catch {
        // Fall through to translateWithFallback below
      }

      try {
        const [t, m] = await Promise.all([
          translateWithFallback(idiom.text, lang),
          translateWithFallback(idiom.meaning, lang),
        ]);
        if (cancelled) return;
        setStates((prev) => ({
          ...prev,
          [lang]:
            t && m ? { status: 'ok', text: t, meaning: m } : { status: 'failed' },
        }));
      } catch {
        if (cancelled) return;
        setStates((prev) => ({
          ...prev,
          [lang]: { status: 'failed' },
        }));
      }
    });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [idiom, langsToLoad, attempt]);

  const ownBundled = useMemo(
    () => bundledIdiomTranslation(idiom, normalizedLang),
    [idiom, normalizedLang],
  );
  const ownState: IdiomTranslationState | undefined = useMemo(
    () =>
      ownBundled
        ? { status: 'ok', text: ownBundled.text, meaning: ownBundled.meaning }
        : states[normalizedLang],
    [ownBundled, states, normalizedLang],
  );

  useEffect(() => {
    if (normalizedLang === 'en') {
      onRecordIdiom({
        date: today,
        lang: 'en',
        text: idiom.text,
        meaning: idiom.meaning,
        tText: idiom.text,
        tMeaning: idiom.meaning,
      });
    } else if (ownState?.status === 'ok') {
      onRecordIdiom({
        date: today,
        lang: normalizedLang,
        text: idiom.text,
        meaning: idiom.meaning,
        tText: ownState.text,
        tMeaning: ownState.meaning,
      });
    }
  }, [normalizedLang, ownState, today, idiom, onRecordIdiom]);

  const others = useMemo(
    () => ['de', 'en', 'ar'].filter((l) => l !== normalizedLang),
    [normalizedLang],
  );

  const textFor = (lang: string): { text: string; meaning: string } | null => {
    const bundled = bundledIdiomTranslation(idiom, lang);
    if (bundled) return bundled;
    const base = (lang || '').trim().toLowerCase().split('-')[0];
    const st = states[base];
    return st?.status === 'ok' ? { text: st.text, meaning: st.meaning } : null;
  };

  const playSteps: SpeechStep[] = [];
  const mainT = textFor(normalizedLang);
  if (mainT) {
    playSteps.push({
      text: joinSpeechParts(mainT.text, mainT.meaning),
      lang: normalizedLang,
    });
  }
  for (const lang of others) {
    const t = textFor(lang);
    if (t) {
      playSteps.push({
        text: joinSpeechParts(t.text, t.meaning),
        lang,
      });
    }
  }

  const groupedHistory = useMemo(() => {
    const map = new Map<string, IdiomRecord[]>();
    for (const r of idiomHistory) {
      const month = r.date.slice(0, 7);
      const list = map.get(month) ?? [];
      list.push(r);
      map.set(month, list);
    }
    return Array.from(map.entries());
  }, [idiomHistory]);

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        {[
          { hist: false, label: "Today's idiom" },
          { hist: true, label: 'History' },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => setShowHistory(item.hist)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
              showHistory === item.hist
                ? 'bg-[#7C5CFF] border-[#7C5CFF] text-white'
                : 'bg-white/5 border-white/20 text-white/80 hover:bg-white/10'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {showHistory ? (
        <div className="space-y-4">
          <div>
            <h1 className="text-3xl font-bold text-white">Idiom history</h1>
            <p className="text-sm text-white/65">Your idioms, month by month</p>
          </div>

          {groupedHistory.length === 0 ? (
            <p className="text-sm text-white/70">
              Nothing here yet. Open today&apos;s idiom and it will be saved here.
            </p>
          ) : (
            <div className="space-y-5">
              {groupedHistory.map(([month, records]) => (
                <div key={month} className="space-y-3">
                  <h2 className="text-lg font-bold text-[#FFC857]">
                    {monthTitle(month)}
                  </h2>
                  {records.map((r) => (
                    <GlassCard
                      key={`${r.date}-${r.lang}`}
                      onClick={() => {
                        if (playing) {
                          speech.stop();
                          return;
                        }
                        const steps: SpeechStep[] = [];
                        if (r.lang !== 'en') {
                          steps.push({
                            text: joinSpeechParts(r.tText, r.tMeaning),
                            lang: r.lang,
                          });
                        }
                        steps.push({
                          text: joinSpeechParts(r.text, r.meaning),
                          lang: 'en',
                        });
                        speech.play(steps, false);
                      }}
                    >
                      <div className="text-[11px] tracking-wider uppercase text-[#FFC857] font-semibold">
                        {r.date} · {languageNameOf(r.lang)}
                      </div>
                      {r.lang !== 'en' && (
                        <div
                          dir={r.lang === 'ar' ? 'rtl' : undefined}
                          lang={r.lang === 'ar' ? 'ar' : undefined}
                          className={r.lang === 'ar' ? 'text-right' : undefined}
                        >
                          <div className="mt-1 text-lg font-bold text-white">
                            {r.tText}
                          </div>
                          <div className="text-sm text-white/85">
                            {r.tMeaning}
                          </div>
                        </div>
                      )}
                      <div className="mt-1.5 text-xs text-[#5CE1C6]/90">
                        {r.text} - {r.meaning}
                      </div>
                    </GlassCard>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <div>
            <h1 className="text-3xl font-bold text-white">Idiom of the day</h1>
            <p className="text-sm text-white/65">A new expression every day</p>
          </div>

          <div
            className="rounded-[30px] p-7 shadow-xl"
            style={{
              background:
                'linear-gradient(135deg, #7C5CFF 0%, #B04FD6 55%, #FF6FA5 100%)',
            }}
          >
            <div className="text-xs tracking-[0.18em] uppercase text-white/80 font-semibold">
              {languageNameOf(normalizedLang)}
            </div>
            <div className="mt-3">
              {normalizedLang === 'en' ? (
                <>
                  <div className="text-3xl font-extrabold text-white leading-tight">
                    {idiom.text}
                  </div>
                  <p className="mt-3 text-base text-white/95 leading-relaxed">
                    {idiom.meaning}
                  </p>
                </>
              ) : ownState?.status === 'ok' ? (
                <div
                  dir={normalizedLang === 'ar' ? 'rtl' : undefined}
                  lang={normalizedLang === 'ar' ? 'ar' : undefined}
                  className={normalizedLang === 'ar' ? 'text-right' : undefined}
                >
                  <div className="text-3xl font-extrabold text-white leading-tight">
                    {ownState.text}
                  </div>
                  <p className="mt-3 text-base text-white/95 leading-relaxed">
                    {ownState.meaning}
                  </p>
                </div>
              ) : ownState?.status === 'failed' ? (
                <div className="space-y-3">
                  <p className="text-sm text-white">
                    Could not load the translation. Check your internet connection
                    and try again.
                  </p>
                  <button
                    type="button"
                    onClick={() => setAttempt((a) => a + 1)}
                    className="px-4 py-2 rounded-xl bg-white/20 text-sm font-semibold text-white"
                  >
                    Try again
                  </button>
                </div>
              ) : (
                <div className="py-4">
                  <div className="w-7 h-7 rounded-full border-2 border-[#5CE1C6] border-t-transparent animate-spin" />
                </div>
              )}
            </div>
          </div>

          <PlayCircleButton
            playing={playing}
            onToggle={() => {
              if (playing) speech.stop();
              else speech.play(playSteps, false);
            }}
            idleText="Tap to listen"
            playingText="Playing... tap to stop"
          />

          <GlassCard>
            <h2 className="text-base font-bold text-[#FFC857] mb-2">
              Translations
            </h2>
            {others.map((lang) => {
              const t = textFor(lang);
              if (t) {
                return (
                  <TranslationRow
                    key={lang}
                    code={lang.toUpperCase()}
                    word={t.text}
                    sentence={t.meaning}
                  />
                );
              }
              return (
                <p key={lang} className="py-2 text-sm text-white/60">
                  {states[lang]?.status === 'failed'
                    ? `${lang.toUpperCase()}: could not load`
                    : `${lang.toUpperCase()}: loading...`}
                </p>
              );
            })}
            <p className="mt-2 text-xs text-white/55">
              Idioms are not meant literally - the translation may differ from the
              usual expression in that language.
            </p>
          </GlassCard>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ SpeakScreen

export function SpeakScreen({
  lesson,
  playing,
  speech,
}: {
  lesson: Lesson | null;
  playing: boolean;
  speech: WebSpeechEngine;
}) {
  const [speakMode, setSpeakMode] = useState<'word' | 's1' | 's2'>('word');
  const [listening, setListening] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<PronunciationResult | null>(null);
  const [manualText, setManualText] = useState('');
  const recognitionRef = useRef<{ stop: () => void; abort: () => void } | null>(
    null,
  );

  const target = lesson
    ? speakMode === 'word'
      ? lesson.word
      : speakMode === 's2' && lesson.sentence2
        ? lesson.sentence2
        : lesson.sentence
    : null;
  const targetEn = lesson
    ? speakMode === 'word'
      ? lesson.enWord
      : speakMode === 's2' && lesson.enSentence2
        ? lesson.enSentence2
        : lesson.enSentence
    : '';

  useEffect(() => {
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    setListening(false);
    setErrorMsg(null);
    setResult(null);
    setManualText('');
  }, [target, lesson?.lang]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  const handleMicTap = () => {
    if (!lesson || !target) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setErrorMsg(
        'Live microphone speech recognition is not supported in this browser. You can test your pronunciation below by typing what you say.',
      );
      return;
    }

    speech.stop();
    setErrorMsg(null);
    setResult(null);

    try {
      const rec = new Ctor();
      rec.lang = lesson.lang;
      rec.interimResults = false;
      rec.maxAlternatives = 5;

      rec.onresult = (ev) => {
        const alts: string[] = [];
        for (let i = 0; i < ev.results.length; i++) {
          const res = ev.results[i];
          for (let j = 0; j < res.length; j++) {
            const transcript = res[j]?.transcript?.trim();
            if (transcript) alts.push(transcript);
          }
        }
        setResult(evaluatePronunciation(target, alts));
        setListening(false);
        void trackUsage('speak_practiced', {
          language: lesson.lang,
          level: lesson.level,
          cooldownMs: 15000,
        });
      };

      rec.onerror = (ev) => {
        setListening(false);
        setErrorMsg(
          ev.error === 'not-allowed'
            ? 'Microphone permission is needed to check your pronunciation.'
            : `Speech recognition error (${ev.error}). Try again or use text check below.`,
        );
      };

      rec.onend = () => {
        setListening(false);
      };

      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
      setErrorMsg('Could not start speech recognition in this browser.');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold text-white">Speak</h1>
        <p className="text-sm text-white/65">
          Listen, say it yourself, get feedback
        </p>
      </div>

      {!lesson || !target ? (
        <GlassCard>
          <p className="text-sm text-white">
            Today&apos;s lesson is not loaded yet. Open the Today tab first.
          </p>
        </GlassCard>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { mode: 'word', label: 'Word' },
                { mode: 's1', label: 'Sentence 1' },
                ...(lesson.sentence2
                  ? [{ mode: 's2' as const, label: 'Sentence 2' }]
                  : []),
              ] as const
            ).map((item) => (
              <button
                key={item.mode}
                type="button"
                onClick={() => setSpeakMode(item.mode)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                  speakMode === item.mode
                    ? 'bg-[#7C5CFF] border-[#7C5CFF] text-white'
                    : 'bg-white/5 border-white/20 text-white/80 hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div
            className="rounded-[30px] p-7 shadow-xl"
            style={{
              background:
                'linear-gradient(135deg, #7C5CFF 0%, #B04FD6 55%, #FF6FA5 100%)',
            }}
          >
            <div className="text-xs tracking-[0.18em] uppercase text-white/80 font-semibold">
              {lesson.langName}
            </div>
            <div
              className={`mt-3 font-extrabold text-white leading-tight ${
                speakMode !== 'word' ? 'text-2xl' : 'text-4xl'
              }`}
            >
              {target}
            </div>
            <p className="mt-2 text-sm text-white/80">{targetEn}</p>
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-bold text-[#FFC857]">1. Listen</h2>
            <button
              type="button"
              onClick={() => {
                if (playing) speech.stop();
                else {
                  recognitionRef.current?.abort();
                  setListening(false);
                  speech.play([{ text: target, lang: lesson.lang }], false);
                }
              }}
              className="w-full py-3.5 rounded-2xl border border-white/30 text-white font-medium text-sm inline-flex items-center justify-center gap-2 hover:bg-white/10 transition-colors"
            >
              {playing ? (
                <>
                  <Square className="w-4 h-4" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>Listen to the app</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#FFC857]">
              2. Now you speak
            </h2>
            <div className="flex flex-col items-center py-2">
              <button
                type="button"
                onClick={handleMicTap}
                aria-label={listening ? 'Stop listening' : 'Speak now'}
                className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-transform ${
                  listening ? 'scale-110' : 'hover:scale-105'
                }`}
                style={{
                  background: listening
                    ? 'linear-gradient(135deg, #FF6FA5 0%, #FF6B6B 100%)'
                    : 'linear-gradient(135deg, #5CE1C6 0%, #3BB3E8 100%)',
                }}
              >
                {listening ? (
                  <Square className="w-7 h-7 text-[#14112B] fill-[#14112B]" />
                ) : (
                  <Mic className="w-8 h-8 text-[#14112B]" />
                )}
              </button>
              <p className="mt-2.5 text-sm text-white/75">
                {listening
                  ? 'Listening... say it now'
                  : 'Tap the microphone and say it'}
              </p>
            </div>
          </div>

          {errorMsg && (
            <GlassCard>
              <p className="text-sm text-white/90">{errorMsg}</p>
            </GlassCard>
          )}

          {result && (
            <GlassCard>
              <div
                className={`flex items-center gap-2 text-lg font-bold ${
                  result.correct ? 'text-[#5CE1C6]' : 'text-[#FF6FA5]'
                }`}
              >
                {result.correct ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <XCircle className="w-5 h-5" />
                )}
                <span>
                  {result.correct
                    ? 'Correct! Well pronounced'
                    : 'Not quite right - try again'}
                </span>
              </div>
              <div className="mt-2 text-base font-medium text-white tabular-nums">
                Match: {result.score}%
              </div>
              <div className="mt-1 text-sm text-white/85">
                I heard: {result.heard || '—'}
              </div>
              {!result.correct && (
                <>
                  <div className="mt-1 text-sm text-white/85">
                    Expected: {target}
                  </div>
                  <p className="mt-2 text-xs text-white/60">
                    Tip: listen again, then say it slowly and clearly.
                  </p>
                </>
              )}
            </GlassCard>
          )}

          <GlassCard>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!manualText.trim()) return;
                setResult(evaluatePronunciation(target, [manualText.trim()]));
                void trackUsage('speak_practiced', {
                  language: lesson.lang,
                  level: lesson.level,
                  cooldownMs: 15000,
                });
              }}
              className="space-y-2.5"
            >
              <label
                htmlFor="manual-speak-input"
                className="block text-xs font-medium text-white/70"
              >
                Or type your spoken phrase to check similarity:
              </label>
              <div className="flex gap-2">
                <input
                  id="manual-speak-input"
                  type="text"
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  placeholder={target}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#5CE1C6]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#7C5CFF] text-xs font-semibold text-white hover:bg-[#6D4DF0]"
                >
                  Check
                </button>
              </div>
            </form>
          </GlassCard>
        </>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ MoreScreen

export function MoreScreen({
  languageCode,
  level,
  register,
  usedWords,
  speech,
}: {
  languageCode: string;
  level: Level;
  register: Register;
  usedWords: string[];
  speech: WebSpeechEngine;
}) {
  const learnedSet = useMemo(() => new Set(usedWords), [usedWords]);
  const entries = useMemo(
    () => poolForLevel(level).filter((e) => learnedSet.has(e.word)),
    [level, learnedSet],
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-3xl font-bold text-white">More sentences</h1>
        <p className="text-sm text-white/65">
          Words you have learned - tap a card to hear it in{' '}
          {languageNameOf(languageCode)} and English
        </p>
      </div>

      {entries.length === 0 ? (
        <GlassCard>
          <p className="text-sm text-white/75">
            No learned words yet. Open the Today tab first to unlock your first
            word.
          </p>
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => {
            const [word, sentence] = textForRegister(entry, register);
            return (
              <SentenceCard
                key={entry.word}
                code={languageCode}
                word={word}
                sentence={sentence}
                speech={speech}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function SentenceCard({
  code,
  word,
  sentence,
  speech,
}: {
  code: string;
  word: string;
  sentence: string;
  speech: WebSpeechEngine;
}) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<
    | { status: 'loading' }
    | { status: 'failed' }
    | { status: 'ok'; word: string; sentence: string }
  >({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    Promise.all([
      translateWithFallback(word, code),
      translateWithFallback(sentence, code),
    ]).then(([w, s]) => {
      if (cancelled) return;
      if (w && s) setState({ status: 'ok', word: w, sentence: s });
      else setState({ status: 'failed' });
    });
    return () => {
      cancelled = true;
    };
  }, [code, word, sentence, attempt]);

  return (
    <GlassCard
      onClick={() => {
        if (state.status === 'ok') {
          const steps: SpeechStep[] = [
            { text: joinSpeechParts(state.word, state.sentence), lang: code },
          ];
          if (code !== 'en') steps.push({ text: sentence, lang: 'en' });
          speech.play(steps, false);
        } else if (state.status === 'failed') {
          setAttempt((a) => a + 1);
        }
      }}
    >
      {state.status === 'loading' ? (
        <p className="text-sm text-white/60">{word} - loading...</p>
      ) : state.status === 'failed' ? (
        <p className="text-sm text-white/60">
          {word} - could not load, tap to retry
        </p>
      ) : (
        <>
          <div className="text-xl font-bold text-white">{state.word}</div>
          <div className="text-base text-white/90 mt-0.5">{state.sentence}</div>
          <div className="text-xs text-[#5CE1C6]/90 mt-2">
            {word} - {sentence}
          </div>
        </>
      )}
    </GlassCard>
  );
}

// ------------------------------------------------------------------ HistoryScreen

export function HistoryScreen({
  history,
  onOpen,
}: {
  history: Lesson[];
  onOpen: (lesson: Lesson) => void;
}) {
  const [showTracking, setShowTracking] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {[
          { tracking: false, label: 'History' },
          { tracking: true, label: 'Nutzung' },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => setShowTracking(item.tracking)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
              showTracking === item.tracking
                ? 'bg-[#7C5CFF] border-[#7C5CFF] text-white'
                : 'bg-white/5 border-white/20 text-white/80 hover:bg-white/10'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {showTracking ? (
        <UsageTrackingPanel />
      ) : (
        <>
          <div>
            <h1 className="text-3xl font-bold text-white">History</h1>
            <p className="text-sm text-white/65">
              Words and sentences you have received
            </p>
          </div>

          {history.length === 0 ? (
            <p className="text-sm text-white/70">
              Nothing here yet. Your lessons will appear in this list.
            </p>
          ) : (
            <div className="space-y-3">
              {history.map((l) => (
                <GlassCard
                  key={`${l.lang}-${l.enWord}-${l.level}-${l.register}`}
                  onClick={() => onOpen(l)}
                >
                  <div className="text-[11px] tracking-widest uppercase text-[#FFC857] font-semibold">
                    {l.langName}
                  </div>
                  <div className="text-xl font-bold text-white mt-0.5">{l.word}</div>
                  <div className="text-sm text-white/85 mt-0.5">1. {l.sentence}</div>
                  {l.sentence2 && (
                    <div className="text-sm text-white/80 mt-0.5">2. {l.sentence2}</div>
                  )}
                  <div className="text-xs text-[#5CE1C6]/90 mt-1.5">
                    {l.enWord} - {l.enSentence}
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export const NAV_TABS = [
  { id: 'today', label: 'Today', Icon: Sparkles },
  { id: 'idiom', label: 'Idiom', Icon: MessageSquareQuote },
  { id: 'speak', label: 'Speak', Icon: Mic },
  { id: 'more', label: 'More', Icon: BookOpen },
  { id: 'history', label: 'History', Icon: Clock },
] as const;
