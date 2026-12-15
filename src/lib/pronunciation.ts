export interface PronunciationResult {
  score: number;
  correct: boolean;
  heard: string;
}

export const PASS_SCORE = 80;

export function normalizePronunciation(text: string): string {
  const decomposed = text.toLowerCase().normalize('NFD');
  return decomposed
    .replace(/[\u0300-\u036f\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function editDistance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = new Array<number>(b.length + 1);
    cur[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    prev = cur;
  }
  return prev[b.length];
}

export function similarityScore(expected: string, heard: string): number {
  const a = normalizePronunciation(expected);
  const b = normalizePronunciation(heard);
  if (!a || !b) return 0;
  const longest = Math.max(a.length, b.length);
  return Math.round((1 - editDistance(a, b) / longest) * 100);
}

export function evaluatePronunciation(
  expected: string,
  alternatives: string[],
): PronunciationResult {
  if (alternatives.length === 0) {
    return { score: 0, correct: false, heard: '' };
  }
  let best = alternatives[0];
  let bestScore = similarityScore(expected, best);
  for (let i = 1; i < alternatives.length; i++) {
    const score = similarityScore(expected, alternatives[i]);
    if (score > bestScore) {
      bestScore = score;
      best = alternatives[i];
    }
  }
  return {
    score: bestScore,
    correct: bestScore >= PASS_SCORE,
    heard: best,
  };
}
