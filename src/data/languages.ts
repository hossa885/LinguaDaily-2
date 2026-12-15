export interface Language {
  code: string;
  name: string;
}

export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export const LEVELS: { id: Level; label: string; ordinal: number }[] = [
  { id: 'A1', label: 'A1 - Beginner', ordinal: 0 },
  { id: 'A2', label: 'A2 - Elementary', ordinal: 1 },
  { id: 'B1', label: 'B1 - Intermediate', ordinal: 2 },
  { id: 'B2', label: 'B2 - Upper intermediate', ordinal: 3 },
  { id: 'C1', label: 'C1 - Advanced', ordinal: 4 },
  { id: 'C2', label: 'C2 - Proficient', ordinal: 5 },
];

export type Register = 'STANDARD' | 'COLLOQUIAL' | 'YOUTH' | 'STREET' | 'FORMAL';

export const REGISTERS: { id: Register; label: string }[] = [
  { id: 'STANDARD', label: 'Standard language' },
  { id: 'COLLOQUIAL', label: 'Colloquial / everyday speech' },
  { id: 'YOUTH', label: 'Youth slang' },
  { id: 'STREET', label: 'Street slang' },
  { id: 'FORMAL', label: 'Formal / elevated language' },
];

export function levelOrdinal(level: Level): number {
  return LEVELS.find((l) => l.id === level)?.ordinal ?? 0;
}

export function levelLabel(level: string): string {
  return LEVELS.find((l) => l.id === level)?.label ?? level;
}

export function registerLabel(register: string): string {
  return REGISTERS.find((r) => r.id === register)?.label ?? 'Standard language';
}

export const ALL_LANGUAGES: Language[] = [
  { code: 'af', name: 'Afrikaans' },
  { code: 'sq', name: 'Albanian' },
  { code: 'ar', name: 'Arabic' },
  { code: 'hy', name: 'Armenian' },
  { code: 'az', name: 'Azerbaijani' },
  { code: 'be', name: 'Belarusian' },
  { code: 'bs', name: 'Bosnian' },
  { code: 'bg', name: 'Bulgarian' },
  { code: 'zh', name: 'Chinese' },
  { code: 'hr', name: 'Croatian' },
  { code: 'cs', name: 'Czech' },
  { code: 'da', name: 'Danish' },
  { code: 'nl', name: 'Dutch' },
  { code: 'en', name: 'English' },
  { code: 'et', name: 'Estonian' },
  { code: 'fi', name: 'Finnish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'el', name: 'Greek' },
  { code: 'he', name: 'Hebrew' },
  { code: 'hi', name: 'Hindi' },
  { code: 'hu', name: 'Hungarian' },
  { code: 'id', name: 'Indonesian' },
  { code: 'ga', name: 'Irish' },
  { code: 'it', name: 'Italian' },
  { code: 'ja', name: 'Japanese' },
  { code: 'kn', name: 'Kannada' },
  { code: 'kk', name: 'Kazakh' },
  { code: 'km', name: 'Khmer' },
  { code: 'ko', name: 'Korean' },
  { code: 'la', name: 'Latin' },
  { code: 'lv', name: 'Latvian' },
  { code: 'lt', name: 'Lithuanian' },
  { code: 'ne', name: 'Nepali' },
  { code: 'no', name: 'Norwegian' },
  { code: 'fa', name: 'Persian' },
  { code: 'pl', name: 'Polish' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ro', name: 'Romanian' },
  { code: 'ru', name: 'Russian' },
  { code: 'sk', name: 'Slovak' },
  { code: 'sl', name: 'Slovenian' },
  { code: 'es', name: 'Spanish' },
  { code: 'sw', name: 'Swahili' },
  { code: 'sv', name: 'Swedish' },
  { code: 'tr', name: 'Turkish' },
  { code: 'uk', name: 'Ukrainian' },
  { code: 'ur', name: 'Urdu' },
];

export function languageNameOf(code: string): string {
  return ALL_LANGUAGES.find((l) => l.code === code)?.name ?? code;
}
