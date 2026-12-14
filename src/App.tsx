import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CATALOG_ENTRIES, effectiveRegister, textForRegister } from './data/catalog';
import {
  addIdiomToHistory,
  addLessonToHistory,
  fetchSecondSentence,
  loadStore,
  resolveDailyEntry,
  saveStore,
  todayIsoDate,
  translateWithFallback,
  type Lesson,
  type StoredProfile,
} from './data/dailyWord';
import { languageNameOf, type Level, type Register } from './data/languages';
import type { IdiomRecord } from './data/idioms';
import { WebSpeechEngine } from './lib/speech';
import { trackUsage } from './lib/usageTracking';
import {
  HistoryScreen,
  IdiomScreen,
  LanguageScreen,
  MoreScreen,
  NAV_TABS,
  SpeakScreen,
  TodayScreen,
} from './components/LinguaDailyScreens';

type TabId = (typeof NAV_TABS)[number]['id'];

export default function App() {
  const [store, setStore] = useState<StoredProfile>(() => loadStore());
  const [selectingLanguage, setSelectingLanguage] = useState<boolean>(
    () => !loadStore().language,
  );
  const [tab, setTab] = useState<TabId>('today');

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [voiceToast, setVoiceToast] = useState<string | null>(null);

  const requestedKeyRef = useRef<string | null>(null);

  const speech = useMemo(
    () =>
      new WebSpeechEngine(
        (isPlaying) => setPlaying(isPlaying),
        (lang) => {
          const name = languageNameOf(lang);
          setVoiceToast(`No ${name} voice available in this browser - skipped.`);
          window.setTimeout(() => setVoiceToast(null), 3500);
        },
      ),
    [],
  );

  useEffect(() => {
    speech.setFemale(store.female);
  }, [store.female, speech]);

  useEffect(() => {
    speech.stop();
  }, [tab, lesson, store.language, speech]);

  useEffect(() => {
    return () => speech.stop();
  }, [speech]);

  useEffect(() => {
    void trackUsage('app_opened', {
      language: store.language,
      level: store.level,
      dedupeKey: 'app_opened',
    });
    // Track once per session on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (playing) {
      void trackUsage('audio_played', {
        language: store.language,
        level: store.level,
        cooldownMs: 25000,
      });
    }
  }, [playing, store.language, store.level]);

  useEffect(() => {
    if (tab === 'idiom' && store.language) {
      void trackUsage('idiom_viewed', {
        language: store.language,
        level: store.level,
        dedupeKey: `idiom:${todayIsoDate()}:${store.language}`,
      });
    } else if (tab === 'more' && store.language) {
      void trackUsage('more_opened', {
        language: store.language,
        level: store.level,
        dedupeKey: `more:${store.language}:${store.level}`,
      });
    }
  }, [tab, store.language, store.level]);

  const loadDailyLesson = useCallback(
    async (currentStore: StoredProfile, forceReload = false) => {
      const code = currentStore.language;
      if (!code) return;

      const today = todayIsoDate();
      const key = `${today}|${code}|${currentStore.level}|${currentStore.register}`;
      if (!forceReload && requestedKeyRef.current === key) return;
      requestedKeyRef.current = key;

      setLoading(true);
      setError(null);

      const { entry, nextStore } = resolveDailyEntry(currentStore, today);
      if (nextStore !== currentStore) {
        saveStore(nextStore);
        setStore(nextStore);
      }

      const id = CATALOG_ENTRIES.indexOf(entry);
      const [enWord, enSentence] = textForRegister(entry, currentStore.register);

      const [word, sentence] = await Promise.all([
        translateWithFallback(enWord, code),
        translateWithFallback(enSentence, code),
      ]);

      if (!word || !sentence) {
        requestedKeyRef.current = null;
        setLesson(null);
        setError(
          'Could not load the translation. Check your internet connection and try again.',
        );
        setLoading(false);
        return;
      }

      const styled = enWord !== entry.word;
      const side = async (
        lang: string,
        bundledWord: string,
        bundledSentence: string,
      ): Promise<[string, string]> => {
        if (lang === code) return [word, sentence];
        if (!styled && bundledWord) return [bundledWord, bundledSentence];
        const [tw, ts] = await Promise.all([
          translateWithFallback(enWord, lang),
          translateWithFallback(enSentence, lang),
        ]);
        return [tw || bundledWord || enWord, ts || bundledSentence || enSentence];
      };

      const [[deWord, deSentence], [arWord, arSentence], second] =
        await Promise.all([
          side('de', entry.deWord, entry.deSentence),
          side('ar', entry.arWord, entry.arSentence),
          fetchSecondSentence({
            enWord,
            targetWord: word,
            enSentence1: enSentence,
            targetLang: code,
            level: currentStore.level,
            register: currentStore.register,
          }),
        ]);

      const built: Lesson = {
        id,
        lang: code,
        langName: languageNameOf(code),
        word,
        sentence,
        sentence2: second.targetSentence2,
        enWord,
        enSentence,
        enSentence2: second.enSentence2,
        deWord,
        deSentence,
        deSentence2:
          code === 'de' ? second.targetSentence2 : second.deSentence2,
        arWord,
        arSentence,
        arSentence2:
          code === 'ar' ? second.targetSentence2 : second.arSentence2,
        level: currentStore.level,
        register: effectiveRegister(entry, currentStore.register),
      };

      setLesson(built);
      void trackUsage('lesson_loaded', {
        language: code,
        level: currentStore.level,
        dedupeKey: `lesson:${today}:${code}:${currentStore.level}:${currentStore.register}`,
      });
      setStore((prev) => {
        const updatedHistory = addLessonToHistory(prev.history, built);
        const next = { ...prev, history: updatedHistory };
        saveStore(next);
        return next;
      });
      setLoading(false);
    },
    [],
  );

  useEffect(() => {
    if (!selectingLanguage && store.language) {
      loadDailyLesson(store);
    }
  }, [selectingLanguage, store, loadDailyLesson]);

  const handleSubmitProfile = (
    code: string,
    level: Level,
    register: Register,
  ) => {
    requestedKeyRef.current = null;
    const next: StoredProfile = {
      ...store,
      language: code,
      level,
      register,
    };
    saveStore(next);
    setStore(next);
    setSelectingLanguage(false);
    void trackUsage('language_selected', {
      language: code,
      level,
      cooldownMs: 2000,
    });
    loadDailyLesson(next, true);
  };

  const handleSetFemale = (female: boolean) => {
    setStore((prev) => {
      const next = { ...prev, female };
      saveStore(next);
      return next;
    });
  };

  const handleRecordIdiom = useCallback((record: IdiomRecord) => {
    setStore((prev) => {
      const already = prev.idiomHistory.some(
        (item) =>
          item.date === record.date &&
          item.lang === record.lang &&
          item.tText === record.tText,
      );
      if (already) return prev;
      const next = {
        ...prev,
        idiomHistory: addIdiomToHistory(prev.idiomHistory, record),
      };
      saveStore(next);
      return next;
    });
  }, []);

  const reversedHistory = useMemo(
    () => [...store.history].reverse(),
    [store.history],
  );
  const reversedIdioms = useMemo(
    () => [...store.idiomHistory].reverse(),
    [store.idiomHistory],
  );

  return (
    <div
      className="min-h-screen text-white flex flex-col"
      style={{
        background:
          'linear-gradient(180deg, #1B1546 0%, #2E1F6B 50%, #4A2478 100%)',
      }}
    >
      {selectingLanguage || !store.language ? (
        <LanguageScreen
          initialLanguage={store.language}
          initialLevel={store.level}
          initialRegister={store.register}
          onSubmit={handleSubmitProfile}
        />
      ) : (
        <>
          <main className="flex-1 w-full max-w-xl mx-auto px-5 pt-6 pb-28">
            {tab === 'today' && (
              <TodayScreen
                languageCode={store.language}
                lesson={lesson}
                loading={loading}
                error={error}
                female={store.female}
                playing={playing}
                speech={speech}
                onSetFemale={handleSetFemale}
                onChangeLanguage={() => setSelectingLanguage(true)}
                onRetry={() => loadDailyLesson(store, true)}
                onMore={() => setTab('more')}
              />
            )}

            {tab === 'idiom' && (
              <IdiomScreen
                languageCode={store.language}
                idiomHistory={reversedIdioms}
                playing={playing}
                speech={speech}
                onRecordIdiom={handleRecordIdiom}
              />
            )}

            {tab === 'speak' && (
              <SpeakScreen lesson={lesson} playing={playing} speech={speech} />
            )}

            {tab === 'more' && (
              <MoreScreen
                languageCode={store.language}
                level={store.level}
                register={store.register}
                usedWords={store.usedWords}
                speech={speech}
              />
            )}

            {tab === 'history' && (
              <HistoryScreen
                history={reversedHistory}
                onOpen={(selectedLesson) => {
                  setLesson(selectedLesson);
                  setError(null);
                  setTab('today');
                }}
              />
            )}
          </main>

          {voiceToast && (
            <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-xl bg-black/80 border border-white/15 text-xs text-white shadow-lg">
              {voiceToast}
            </div>
          )}

          {/* Bottom Navigation Bar */}
          <nav
            aria-label="Primary navigation"
            className="fixed bottom-0 inset-x-0 z-20 bg-black/35 backdrop-blur-md border-t border-white/10"
          >
            <div className="max-w-xl mx-auto grid grid-cols-5 px-2 py-2">
              {NAV_TABS.map(({ id, label, Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    className="flex flex-col items-center justify-center py-1 gap-1 text-xs transition-colors"
                  >
                    <span
                      className={`px-3.5 py-1 rounded-full transition-colors ${
                        active ? 'bg-[#7C5CFF]/55 text-white' : 'text-white/60'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span
                      className={
                        active ? 'text-white font-semibold' : 'text-white/60'
                      }
                    >
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
