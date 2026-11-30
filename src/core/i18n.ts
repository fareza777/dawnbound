/** Localization: English, Español & Bahasa Indonesia. Content data carries inline {en, id} pairs; Spanish lookups live in src/data/es. */
import { UI_STRINGS } from '@/data/strings';
import { ES_STRINGS } from '@/data/es';

export type Lang = 'en' | 'id' | 'es';
export interface L10n {
  en: string;
  id: string;
  es?: string;
}

let current: Lang = 'en';

export function setLang(lang: Lang): void {
  current = lang;
}

export function getLang(): Lang {
  return current;
}

/** Translate an inline localized value. Plain strings pass through. */
export function tr(v: L10n | string | undefined, vars?: Record<string, string | number>): string {
  if (v === undefined) return '';
  let s: string;
  if (typeof v === 'string') s = v;
  else if (current === 'es') s = v.es ?? ES_STRINGS[v.en] ?? v.en;
  else s = v[current] || v.en;
  return vars ? fill(s, vars) : s;
}

/** Translate a UI key. Unknown keys are returned as-is so missing strings are visible but never crash. */
export function t(key: string, vars?: Record<string, string | number>): string {
  const entry = UI_STRINGS[key];
  if (!entry) return key;
  return tr(entry, vars);
}

function fill(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (_m, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
}

export function detectLang(): Lang {
  const nav = typeof navigator !== 'undefined' ? (navigator.language || '').toLowerCase() : '';
  if (nav.startsWith('es')) return 'es';
  if (nav.startsWith('id') || nav.startsWith('in')) return 'id';
  return 'en';
}
