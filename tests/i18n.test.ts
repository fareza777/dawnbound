import fs from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { detectLang, setLang, tr, type L10n } from '@/core/i18n';
import { ES_STRINGS } from '@/data/es';
import * as achievements from '@/data/achievements';
import * as biomes from '@/data/biomes';
import * as boons from '@/data/boons';
import * as bosses from '@/data/bosses';
import * as dialogues from '@/data/dialogues';
import * as dialogues2 from '@/data/dialogues2';
import * as enemies from '@/data/enemies';
import * as events from '@/data/events';
import * as events2 from '@/data/events2';
import * as heroes from '@/data/heroes';
import * as items from '@/data/items';
import * as materials from '@/data/materials';
import * as mutators from '@/data/mutators';
import * as npcs from '@/data/npcs';
import * as quests from '@/data/quests';
import * as quests2 from '@/data/quests2';
import * as relics from '@/data/relics';
import * as stats from '@/data/stats';
import * as story from '@/data/story';
import * as strings from '@/data/strings';
import * as talents from '@/data/talents';
import * as vows from '@/data/vows';

const ALL_MODS = [
  achievements, biomes, boons, bosses, dialogues, dialogues2, enemies, events, events2,
  heroes, items, materials, mutators, npcs, quests, quests2, relics, stats, story,
  strings, talents, vows,
];

function collectL10n(): L10n[] {
  const out: L10n[] = [];
  const seen = new Set<string>();
  function walk(v: unknown): void {
    if (!v || typeof v !== 'object') return;
    const obj = v as Record<string, unknown>;
    if (typeof obj.en === 'string' && typeof obj.id === 'string') {
      if (!seen.has(obj.en)) {
        seen.add(obj.en);
        out.push(obj as unknown as L10n);
      }
      return;
    }
    if (Array.isArray(v)) for (const x of v) walk(x);
    else for (const x of Object.values(obj)) walk(x);
  }
  for (const mod of ALL_MODS) walk(mod);
  return out;
}

function placeholders(s: string): string[] {
  return [...new Set(s.match(/\{\w+\}/g) ?? [])].sort();
}

function loadFontCharset(fntPath: string): Set<number> {
  const xml = fs.readFileSync(fntPath, 'utf8');
  const set = new Set<number>();
  for (const m of xml.matchAll(/<char id="(\d+)"/g)) set.add(Number(m[1]));
  return set;
}

afterEach(() => {
  setLang('en');
  vi.unstubAllGlobals();
});

describe('Spanish (es) localization', () => {
  const entries = collectL10n();

  it('covers 100% of all L10n entries across all data modules', () => {
    expect(entries.length).toBeGreaterThan(2000);
    const missing: string[] = [];
    for (const e of entries) {
      const es = e.es ?? ES_STRINGS[e.en];
      if (!es || es.trim().length === 0) missing.push(e.en);
    }
    expect(missing.slice(0, 20), `Missing ${missing.length} Spanish strings`).toEqual([]);
  });

  it('preserves all {placeholder} tokens verbatim in Spanish translations', () => {
    const mismatches: string[] = [];
    setLang('es');
    for (const e of entries) {
      const es = tr(e);
      const enP = placeholders(e.en);
      const esP = placeholders(es);
      if (enP.join(',') !== esP.join(',')) {
        mismatches.push(`EN[${enP.join(',')}] != ES[${esP.join(',')}] for "${e.en.slice(0, 60)}" -> "${es.slice(0, 60)}"`);
      }
    }
    expect(mismatches.slice(0, 20), `Placeholder mismatches (${mismatches.length})`).toEqual([]);
  });

  it('uses only characters present in every baked BMFont atlas (including uppercase titles)', () => {
    const fontFiles = [
      'public/assets/fonts/body.fnt',
      'public/assets/fonts/head.fnt',
      'public/assets/fonts/title.fnt',
      'public/assets/fonts/small.fnt',
    ];
    const charsets = fontFiles.map((f) => ({ f, set: loadFontCharset(f) }));
    const missingChars = new Set<string>();
    setLang('es');

    const checkText = (txt: string) => {
      for (const ch of txt) {
        if (ch === '\n') continue;
        const code = ch.charCodeAt(0);
        for (const { f, set } of charsets) {
          if (!set.has(code)) missingChars.add(`${ch} (U+${code.toString(16).toUpperCase()}) in ${f}`);
        }
      }
    };

    for (const e of entries) checkText(tr(e));
    for (const v of Object.values(strings.UI_STRINGS)) checkText(tr(v).toUpperCase());
    for (const b of biomes.ALL_BIOMES) checkText(tr(b.name).toUpperCase());
    for (const b of Object.values(bosses.BOSSES)) checkText(tr(b.name).toUpperCase());

    expect([...missingChars]).toEqual([]);
  });

  it('detects es, id, and en browser locales', () => {
    vi.stubGlobal('navigator', { language: 'es-ES' });
    expect(detectLang()).toBe('es');
    vi.stubGlobal('navigator', { language: 'es-MX' });
    expect(detectLang()).toBe('es');
    vi.stubGlobal('navigator', { language: 'id-ID' });
    expect(detectLang()).toBe('id');
    vi.stubGlobal('navigator', { language: 'en-US' });
    expect(detectLang()).toBe('en');
  });
});
