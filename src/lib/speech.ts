export interface SpeechStep {
  text: string;
  lang: string;
}

const FEMALE_PITCH = 1.15;
const MALE_PITCH = 0.8;

const FEMALE_HINTS = ['female', 'woman', 'girl', 'samantha', 'victoria', 'karen', 'moira', 'tessa', 'fiona', 'katja', 'hedda', 'anna', 'amelie', 'monica', 'alice', 'yuna', 'kyoko', 'sara', 'laura', 'helena'];
const MALE_HINTS = ['male', 'man', 'boy', 'daniel', 'alex', 'fred', 'thomas', 'martin', 'stefan', 'jorge', 'luca', 'tarik', 'maged', 'rishi', 'oliver', 'aaron'];

function guessGender(name: string): 'female' | 'male' | 'unknown' {
  const lower = name.toLowerCase();
  if (FEMALE_HINTS.some((h) => lower.includes(h))) return 'female';
  if (MALE_HINTS.some((h) => lower.includes(h))) return 'male';
  return 'unknown';
}

export class WebSpeechEngine {
  private token = 0;
  private steps: SpeechStep[] = [];
  private loop = false;
  private timer: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private isPlaying = false;
  private clipCache = new Map<string, string>();
  private inFlight = new Map<string, Promise<string | null>>();
  private ttsCooldownUntil = 0;
  private onPlaying: (playing: boolean) => void;
  private onMissingVoice?: (lang: string) => void;
  private warned = new Set<string>();
  public female = true;

  constructor(
    onPlaying: (playing: boolean) => void,
    onMissingVoice?: (lang: string) => void,
  ) {
    this.onPlaying = onPlaying;
    this.onMissingVoice = onMissingVoice;
  }

  public isSupported(): boolean {
    return typeof window !== 'undefined';
  }

  public setFemale(female: boolean): void {
    if (this.female === female) return;
    this.female = female;
    if (this.isPlaying && this.steps.length > 0) {
      this.play([...this.steps], this.loop);
    }
  }

  public play(steps: SpeechStep[], loop: boolean): void {
    if (!this.isSupported() || steps.length === 0) return;
    this.stop();
    this.steps = steps;
    this.loop = loop;
    this.warned.clear();
    this.isPlaying = true;
    this.onPlaying(true);
    void this.runStep(0, this.token);
  }

  private cacheKey(step: SpeechStep, female: boolean): string {
    return `${female ? 'F' : 'M'}|${step.lang}|${step.text}`;
  }

  private async fetchNaturalAudio(
    step: SpeechStep,
    female: boolean,
  ): Promise<string | null> {
    const key = this.cacheKey(step, female);
    const cached = this.clipCache.get(key);
    if (cached) return cached;

    if (Date.now() < this.ttsCooldownUntil) {
      return null;
    }

    const existingPromise = this.inFlight.get(key);
    if (existingPromise) return existingPromise;

    const task = (async () => {
      try {
        const resp = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: step.text,
            lang: step.lang,
            female,
          }),
        });
        if (resp.status === 429) {
          const errBody = (await resp.json().catch(() => ({}))) as {
            retryAfterSeconds?: number;
          };
          const waitSec = Math.min(65, Math.max(5, errBody.retryAfterSeconds ?? 30));
          this.ttsCooldownUntil = Date.now() + waitSec * 1000;
          return null;
        }
        if (!resp.ok) return null;
        const data = (await resp.json()) as {
          audioBase64?: string;
          mimeType?: string;
        };
        if (!data.audioBase64) return null;
        const mime = data.mimeType || 'audio/wav';
        const dataUrl = `data:${mime};base64,${data.audioBase64}`;
        if (this.clipCache.size >= 150) {
          const oldest = this.clipCache.keys().next().value;
          if (oldest) this.clipCache.delete(oldest);
        }
        this.clipCache.set(key, dataUrl);
        return dataUrl;
      } catch {
        return null;
      } finally {
        this.inFlight.delete(key);
      }
    })();

    this.inFlight.set(key, task);
    return task;
  }

  private async runStep(index: number, runToken: number): Promise<void> {
    if (runToken !== this.token) return;
    if (index >= this.steps.length) {
      if (this.loop) {
        void this.runStep(0, runToken);
      } else {
        this.isPlaying = false;
        this.onPlaying(false);
      }
      return;
    }

    const step = this.steps[index];
    const female = this.female;

    const dataUrl = await this.fetchNaturalAudio(step, female);
    if (runToken !== this.token) return;

    const scheduleNext = () => {
      if (runToken !== this.token) return;
      const delay = index + 1 >= this.steps.length ? 1400 : 350;
      this.timer = window.setTimeout(() => {
        if (runToken === this.token) {
          void this.runStep(index + 1, runToken);
        }
      }, delay);
    };

    if (dataUrl) {
      const audio = new Audio(dataUrl);
      this.audioEl = audio;
      audio.onended = () => {
        if (this.audioEl === audio) this.audioEl = null;
        scheduleNext();
      };
      audio.onerror = () => {
        if (this.audioEl === audio) this.audioEl = null;
        scheduleNext();
      };
      try {
        await audio.play();
        return;
      } catch {
        // Fall through to browser speechSynthesis if Audio.play is blocked/fails
        if (this.audioEl === audio) this.audioEl = null;
      }
    }

    this.speakBrowserFallback(step, runToken, scheduleNext);
  }

  private speakBrowserFallback(
    step: SpeechStep,
    runToken: number,
    onDone: () => void,
  ): void {
    if (!('speechSynthesis' in window)) {
      onDone();
      return;
    }

    const synth = window.speechSynthesis;
    const voices = synth.getVoices();
    const matching = voices.filter(
      (v) => v.lang.toLowerCase().split('-')[0] === step.lang.toLowerCase(),
    );

    if (voices.length > 0 && matching.length === 0 && !this.warned.has(step.lang)) {
      this.warned.add(step.lang);
      this.onMissingVoice?.(step.lang);
    }

    const wanted = this.female ? 'female' : 'male';
    const pickedVoice =
      matching.find((v) => guessGender(v.name) === wanted) ||
      matching.find((v) => guessGender(v.name) === 'unknown') ||
      matching[0] ||
      null;

    const utterance = new SpeechSynthesisUtterance(step.text);
    utterance.lang = pickedVoice?.lang || step.lang;
    if (pickedVoice) utterance.voice = pickedVoice;
    const explicit = pickedVoice ? guessGender(pickedVoice.name) === wanted : false;
    utterance.pitch = explicit ? 1.0 : this.female ? FEMALE_PITCH : MALE_PITCH;
    utterance.rate = 0.85;

    utterance.onend = () => {
      if (runToken === this.token) onDone();
    };
    utterance.onerror = () => {
      if (runToken === this.token) onDone();
    };

    synth.speak(utterance);
  }

  public stop(): void {
    this.token++;
    this.isPlaying = false;
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.audioEl) {
      this.audioEl.onended = null;
      this.audioEl.onerror = null;
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
      this.audioEl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.onPlaying(false);
  }
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}
