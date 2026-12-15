export type NotificationSlot = 'morning' | 'evening';

export interface NotificationPrefs {
  enabled: boolean;
  morningTime: string; // HH:MM
  eveningTime: string; // HH:MM
  deliveredSlots: string[]; // YYYY-MM-DD:morning | YYYY-MM-DD:evening
}

export interface InAppNotification {
  slotKey: string;
  slot: NotificationSlot;
  title: string;
  body: string;
  arrivedAt: number;
}

const PREFS_KEY = 'linguadaily_notifications_v1';
const MAX_DELIVERED_SLOTS = 60;

const DEFAULT_PREFS: NotificationPrefs = {
  enabled: true,
  morningTime: '08:00',
  eveningTime: '19:00',
  deliveredSlots: [],
};

function isValidTime(value: unknown): value is string {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function loadNotificationPrefs(): NotificationPrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<NotificationPrefs>;
    return {
      enabled: parsed.enabled !== false,
      morningTime: isValidTime(parsed.morningTime) ? parsed.morningTime : DEFAULT_PREFS.morningTime,
      eveningTime: isValidTime(parsed.eveningTime) ? parsed.eveningTime : DEFAULT_PREFS.eveningTime,
      deliveredSlots: Array.isArray(parsed.deliveredSlots)
        ? parsed.deliveredSlots.filter((s): s is string => typeof s === 'string').slice(-MAX_DELIVERED_SLOTS)
        : [],
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveNotificationPrefs(prefs: NotificationPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        ...prefs,
        deliveredSlots: prefs.deliveredSlots.slice(-MAX_DELIVERED_SLOTS),
      }),
    );
  } catch {
    // Ignore storage quota errors
  }
}

function localDateIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function minutesOfDay(timeHHMM: string): number {
  const [h, m] = timeHHMM.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function getDueSlot(
  prefs: NotificationPrefs,
  now = new Date(),
): { slot: NotificationSlot; slotKey: string } | null {
  if (!prefs.enabled) return null;

  const today = localDateIso(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const morningMin = minutesOfDay(prefs.morningTime);
  const eveningMin = minutesOfDay(prefs.eveningTime);

  const eveningKey = `${today}:evening`;
  const morningKey = `${today}:morning`;

  if (nowMinutes >= eveningMin && !prefs.deliveredSlots.includes(eveningKey)) {
    return { slot: 'evening', slotKey: eveningKey };
  }
  if (nowMinutes >= morningMin && !prefs.deliveredSlots.includes(morningKey)) {
    return { slot: 'morning', slotKey: morningKey };
  }
  return null;
}

export function buildNotificationPayload(
  slot: NotificationSlot,
  slotKey: string,
): InAppNotification {
  if (slot === 'morning') {
    return {
      slotKey,
      slot,
      title: 'Guten Morgen — neues Wort & Idiom!',
      body: 'Dein neues Wort und deine Redewendung des Tages sind jetzt bereit.',
      arrivedAt: Date.now(),
    };
  }
  return {
    slotKey,
    slot,
    title: 'Guten Abend — neues Wort & Idiom!',
    body: 'Schau dir dein Abend-Update mit Wort und Redewendung an.',
    arrivedAt: Date.now(),
  };
}

export function browserNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return window.Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await window.Notification.requestPermission();
  } catch {
    return window.Notification.permission;
  }
}

export function dispatchBrowserNotification(payload: InAppNotification): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (window.Notification.permission !== 'granted') return;
  try {
    const n = new window.Notification(payload.title, {
      body: payload.body,
      tag: `linguadaily-${payload.slotKey}`,
    });
    n.onclick = () => {
      try {
        window.focus();
      } catch {
        // Ignore focus errors in sandboxed iframes
      }
      n.close();
    };
  } catch {
    // Some Android WebViews disallow window.Notification constructor without SW;
    // the in-app banner still displays reliably.
  }
}
