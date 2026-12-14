import {
  collection,
  doc,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';

export type UsageAction =
  | 'app_opened'
  | 'language_selected'
  | 'lesson_loaded'
  | 'audio_played'
  | 'idiom_viewed'
  | 'speak_practiced'
  | 'more_opened';

export type UsagePlatform = 'android_app' | 'mobile_web' | 'desktop_web';

export interface UsageEventRecord {
  id: string;
  visitorId: string;
  sessionId: string;
  action: UsageAction;
  language: string;
  level: string;
  platform: UsagePlatform;
  createdAtMs: number;
}

export interface UsageSummary {
  totalEvents: number;
  recentEvents: UsageEventRecord[];
  uniqueVisitorsRecent: number;
  todayCount: number;
  lastUsedMs: number | null;
  actionCounts: Array<{ action: UsageAction; count: number }>;
  languageCounts: Array<{ language: string; count: number }>;
  platformCounts: Array<{ platform: UsagePlatform; count: number }>;
}

const VISITOR_KEY = 'linguadaily_visitor_id_v1';
const VALID_LEVELS = new Set(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);

function randomId(prefix: string): string {
  const bytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${prefix}_${hex}`;
}

function getVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const created = randomId('v');
    localStorage.setItem(VISITOR_KEY, created);
    return created;
  } catch {
    return randomId('v');
  }
}

const sessionId = randomId('s');
const sentOnceKeys = new Set<string>();
const lastActionAt = new Map<string, number>();

function detectPlatform(): UsagePlatform {
  if (typeof navigator === 'undefined') return 'desktop_web';
  const ua = navigator.userAgent || '';
  if (/Android/i.test(ua)) {
    const isWebView =
      /\bwv\b/i.test(ua) ||
      (/Version\/\d+/i.test(ua) && !/EdgA|Firefox|OPR|SamsungBrowser/i.test(ua));
    return isWebView ? 'android_app' : 'mobile_web';
  }
  if (/iPhone|iPad|iPod|Mobile/i.test(ua)) {
    return 'mobile_web';
  }
  return 'desktop_web';
}

function sanitizeLanguage(lang: string | null | undefined): string {
  const clean = (lang || '').trim().toLowerCase();
  if (/^[a-z-]{2,16}$/.test(clean)) return clean;
  return 'unset';
}

function sanitizeLevel(level: string | null | undefined): string {
  const clean = (level || '').trim().toUpperCase();
  return VALID_LEVELS.has(clean) ? clean : 'A1';
}

export async function trackUsage(
  action: UsageAction,
  opts: {
    language?: string | null;
    level?: string | null;
    dedupeKey?: string;
    cooldownMs?: number;
  } = {},
): Promise<void> {
  if (typeof window === 'undefined') return;

  if (opts.dedupeKey) {
    if (sentOnceKeys.has(opts.dedupeKey)) return;
    sentOnceKeys.add(opts.dedupeKey);
  }

  if (opts.cooldownMs && opts.cooldownMs > 0) {
    const now = Date.now();
    const prev = lastActionAt.get(action) ?? 0;
    if (now - prev < opts.cooldownMs) return;
    lastActionAt.set(action, now);
  }

  const eventId = randomId('evt');
  const path = 'usage_events';
  const payload = {
    visitorId: getVisitorId(),
    sessionId,
    action,
    language: sanitizeLanguage(opts.language),
    level: sanitizeLevel(opts.level),
    platform: detectPlatform(),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, path, eventId), payload);
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.CREATE, `${path}/${eventId}`);
    } catch {
      // Usage tracking must never disrupt the user's learning session.
    }
  }
}

export function isVerifiedAdmin(): boolean {
  const u = auth.currentUser;
  return Boolean(u && u.email === ADMIN_EMAIL && u.emailVerified);
}

export async function fetchUsageSummary(): Promise<UsageSummary> {
  const path = 'usage_events';
  if (!isVerifiedAdmin()) {
    throw new Error('Admin authentication required.');
  }

  try {
    const colRef = collection(db, path);
    const [countSnap, listSnap] = await Promise.all([
      getCountFromServer(colRef),
      getDocs(query(colRef, orderBy('createdAt', 'desc'), limit(100))),
    ]);

    const recentEvents: UsageEventRecord[] = listSnap.docs.map((d) => {
      const data = d.data() as {
        visitorId?: string;
        sessionId?: string;
        action?: UsageAction;
        language?: string;
        level?: string;
        platform?: UsagePlatform;
        createdAt?: Timestamp;
      };
      const ts = data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now();
      return {
        id: d.id,
        visitorId: data.visitorId || 'unknown',
        sessionId: data.sessionId || 'unknown',
        action: data.action || 'app_opened',
        language: data.language || 'unset',
        level: data.level || 'A1',
        platform: data.platform || 'desktop_web',
        createdAtMs: ts,
      };
    });

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayMs = startOfToday.getTime();

    const visitors = new Set<string>();
    const actionMap = new Map<UsageAction, number>();
    const langMap = new Map<string, number>();
    const platformMap = new Map<UsagePlatform, number>();
    let todayCount = 0;

    for (const ev of recentEvents) {
      visitors.add(ev.visitorId);
      if (ev.createdAtMs >= todayMs) todayCount++;
      actionMap.set(ev.action, (actionMap.get(ev.action) ?? 0) + 1);
      if (ev.language !== 'unset') {
        langMap.set(ev.language, (langMap.get(ev.language) ?? 0) + 1);
      }
      platformMap.set(ev.platform, (platformMap.get(ev.platform) ?? 0) + 1);
    }

    return {
      totalEvents: countSnap.data().count,
      recentEvents,
      uniqueVisitorsRecent: visitors.size,
      todayCount,
      lastUsedMs: recentEvents[0]?.createdAtMs ?? null,
      actionCounts: Array.from(actionMap.entries())
        .map(([action, count]) => ({ action, count }))
        .sort((a, b) => b.count - a.count),
      languageCounts: Array.from(langMap.entries())
        .map(([language, count]) => ({ language, count }))
        .sort((a, b) => b.count - a.count),
      platformCounts: Array.from(platformMap.entries())
        .map(([platform, count]) => ({ platform, count }))
        .sort((a, b) => b.count - a.count),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
