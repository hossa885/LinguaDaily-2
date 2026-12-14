import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { Activity, LogIn, LogOut, RefreshCw, ShieldCheck } from 'lucide-react';
import { ADMIN_EMAIL, auth, googleProvider } from '../lib/firebase';
import {
  fetchUsageSummary,
  type UsageAction,
  type UsagePlatform,
  type UsageSummary,
} from '../lib/usageTracking';
import { languageNameOf } from '../data/languages';

const ACTION_LABELS: Record<UsageAction, string> = {
  app_opened: 'App geöffnet',
  language_selected: 'Sprache gewählt',
  lesson_loaded: 'Lektion geladen',
  audio_played: 'Audio abgespielt',
  idiom_viewed: 'Redewendung angesehen',
  speak_practiced: 'Aussprache geübt',
  more_opened: 'Weitere Sätze geöffnet',
};

const PLATFORM_LABELS: Record<UsagePlatform, string> = {
  android_app: 'Android App',
  mobile_web: 'Mobil-Browser',
  desktop_web: 'Desktop-Browser',
};

function formatDateTime(ms: number | null): string {
  if (!ms) return '—';
  return new Date(ms).toLocaleString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function UsageTrackingPanel() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [summary, setSummary] = useState<UsageSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const isAdmin = Boolean(
    user && user.email === ADMIN_EMAIL && user.emailVerified,
  );

  const loadSummary = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchUsageSummary();
      setSummary(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Tracking-Daten konnten nicht geladen werden.',
      );
    } finally {
      setLoading(false);
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadSummary();
    } else {
      setSummary(null);
    }
  }, [authReady, isAdmin, loadSummary]);

  const handleSignIn = async () => {
    setErrorMsg(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Anmeldung fehlgeschlagen.',
      );
    }
  };

  const handleSignOut = async () => {
    setErrorMsg(null);
    try {
      await signOut(auth);
      setSummary(null);
    } catch {
      // Ignore sign-out errors
    }
  };

  if (!authReady) {
    return (
      <div className="py-12 flex justify-center">
        <div className="w-7 h-7 rounded-full border-2 border-[#5CE1C6] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-3xl bg-white/[0.09] border border-white/[0.14] p-6 space-y-4">
        <div className="flex items-center gap-2.5 text-[#5CE1C6]">
          <ShieldCheck className="w-5 h-5" />
          <h2 className="text-lg font-bold text-white">Nutzungs-Tracking</h2>
        </div>
        <p className="text-sm text-white/75 leading-relaxed">
          Alle Zugriffe, Lektionen und Audio-Wiedergaben werden anonym gespeichert. Melde dich mit deinem Admin-Google-Konto an, um die Auswertung zu sehen.
        </p>
        {errorMsg && (
          <p className="text-xs text-[#FF6FA5] bg-black/25 rounded-xl p-3">
            {errorMsg}
          </p>
        )}
        <button
          type="button"
          onClick={handleSignIn}
          className="w-full py-3 rounded-2xl bg-[#7C5CFF] hover:bg-[#6D4DF0] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <LogIn className="w-4 h-4" />
          <span>Mit Google anmelden</span>
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="rounded-3xl bg-white/[0.09] border border-white/[0.14] p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">Kein Admin-Zugriff</h2>
        <p className="text-sm text-white/75">
          Angemeldet als {user.email || 'Unbekannt'}. Die Nutzungsauswertung ist nur für das Admin-Konto freigeschaltet.
        </p>
        <button
          type="button"
          onClick={handleSignOut}
          className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          <span>Abmelden</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-[#5CE1C6]" />
          <h2 className="text-lg font-bold text-white">Nutzungs-Auswertung</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadSummary}
            disabled={loading}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Aktualisieren</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Abmelden"
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white/80"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl bg-[#FF6FA5]/15 border border-[#FF6FA5]/40 p-3.5 text-xs text-white">
          {errorMsg}
        </div>
      )}

      {loading && !summary ? (
        <div className="py-12 flex justify-center">
          <div className="w-7 h-7 rounded-full border-2 border-[#5CE1C6] border-t-transparent animate-spin" />
        </div>
      ) : summary ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/[0.09] border border-white/[0.14] p-4">
              <div className="text-xs text-white/65">Nutzungen gesamt</div>
              <div className="mt-1 text-2xl font-extrabold text-white tabular-nums">
                {summary.totalEvents}
              </div>
            </div>
            <div className="rounded-2xl bg-white/[0.09] border border-white/[0.14] p-4">
              <div className="text-xs text-white/65">Heute</div>
              <div className="mt-1 text-2xl font-extrabold text-[#5CE1C6] tabular-nums">
                {summary.todayCount}
              </div>
            </div>
            <div className="rounded-2xl bg-white/[0.09] border border-white/[0.14] p-4">
              <div className="text-xs text-white/65">Geräte / Besucher</div>
              <div className="mt-1 text-2xl font-extrabold text-[#FFC857] tabular-nums">
                {summary.uniqueVisitorsRecent}
              </div>
            </div>
            <div className="rounded-2xl bg-white/[0.09] border border-white/[0.14] p-4">
              <div className="text-xs text-white/65">Zuletzt genutzt</div>
              <div className="mt-1.5 text-xs font-semibold text-white">
                {formatDateTime(summary.lastUsedMs)}
              </div>
            </div>
          </div>

          {summary.actionCounts.length > 0 && (
            <div className="rounded-3xl bg-white/[0.09] border border-white/[0.14] p-4 space-y-2.5">
              <h3 className="text-sm font-bold text-[#FFC857]">Aktivitäten (letzte 100)</h3>
              <div className="space-y-1.5">
                {summary.actionCounts.map(({ action, count }) => (
                  <div
                    key={action}
                    className="flex items-center justify-between text-xs text-white/90"
                  >
                    <span>{ACTION_LABELS[action] || action}</span>
                    <span className="font-bold tabular-nums text-[#5CE1C6]">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(summary.languageCounts.length > 0 || summary.platformCounts.length > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {summary.languageCounts.length > 0 && (
                <div className="rounded-3xl bg-white/[0.09] border border-white/[0.14] p-4 space-y-2">
                  <h3 className="text-sm font-bold text-[#FFC857]">Sprachen</h3>
                  <div className="space-y-1">
                    {summary.languageCounts.slice(0, 6).map(({ language, count }) => (
                      <div
                        key={language}
                        className="flex items-center justify-between text-xs text-white/90"
                      >
                        <span>{languageNameOf(language)}</span>
                        <span className="font-semibold tabular-nums">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {summary.platformCounts.length > 0 && (
                <div className="rounded-3xl bg-white/[0.09] border border-white/[0.14] p-4 space-y-2">
                  <h3 className="text-sm font-bold text-[#FFC857]">Plattform</h3>
                  <div className="space-y-1">
                    {summary.platformCounts.map(({ platform, count }) => (
                      <div
                        key={platform}
                        className="flex items-center justify-between text-xs text-white/90"
                      >
                        <span>{PLATFORM_LABELS[platform] || platform}</span>
                        <span className="font-semibold tabular-nums">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="rounded-3xl bg-white/[0.09] border border-white/[0.14] p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-[#FFC857]">Letzte Nutzungen</h3>
            {summary.recentEvents.length === 0 ? (
              <p className="text-xs text-white/65">Noch keine Nutzungen erfasst.</p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {summary.recentEvents.slice(0, 30).map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl bg-black/20 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate">
                        {ACTION_LABELS[ev.action] || ev.action}
                      </div>
                      <div className="text-white/65 truncate">
                        {ev.language === 'unset'
                          ? 'Keine Sprache'
                          : `${languageNameOf(ev.language)} · ${ev.level}`}{' '}
                        · {PLATFORM_LABELS[ev.platform] || ev.platform}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-white/80 tabular-nums">
                        {formatDateTime(ev.createdAtMs)}
                      </div>
                      <div className="text-[10px] text-white/45">
                        #{ev.visitorId.slice(-6)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
