import { describe, expect, test } from 'vitest';
import { assertPublishable, guideSlug, guideUrl, translationUrl, visibleGuides } from './guides';

describe('guideSlug', () => {
  test('drops a language suffix', () => {
    expect(guideSlug('como-x.en')).toBe('como-x');
    expect(guideSlug('como-x.es')).toBe('como-x');
  });
  test('keeps a plain id', () => {
    expect(guideSlug('como-x')).toBe('como-x');
  });
});

describe('guideUrl', () => {
  test('builds both languages', () => {
    expect(guideUrl('en', 'a')).toBe('/en/guides/a/');
    expect(guideUrl('es', 'a')).toBe('/guias/a/');
  });
});

describe('visibleGuides', () => {
  const g = (id: string, lang: 'es' | 'en', publish: boolean, day: number) => ({
    id,
    data: { lang, publish, pubDate: new Date(2026, 0, day) },
  });
  const all = [g('a', 'es', true, 1), g('b', 'es', false, 3), g('c', 'en', true, 2), g('d', 'es', true, 5)];

  test('hides drafts in production and filters by language, newest first', () => {
    expect(visibleGuides(all, 'es', false).map((x) => x.id)).toEqual(['d', 'a']);
  });
  test('shows drafts in dev', () => {
    expect(visibleGuides(all, 'es', true).map((x) => x.id)).toEqual(['d', 'b', 'a']);
  });
});

describe('assertPublishable', () => {
  test('blocks a published guide with [verificar], even inside code', () => {
    expect(() =>
      assertPublishable({ id: 'x', body: '```\n[verificar]\n```', data: { publish: true } }),
    ).toThrow(/x/);
  });
  test('blocks [Por definir] regardless of case', () => {
    expect(() => assertPublishable({ id: 'y', body: 'precio [Por definir]', data: { publish: true } })).toThrow();
  });
  test('lets drafts through', () => {
    expect(() => assertPublishable({ id: 'x', body: '[verificar]', data: { publish: false } })).not.toThrow();
  });
  test('lets clean published guides through', () => {
    expect(() => assertPublishable({ id: 'x', body: 'ok', data: { publish: true } })).not.toThrow();
  });
});

describe('translationUrl', () => {
  const e = (id: string, lang: 'es' | 'en', key: string, publish = true) => ({
    id,
    data: { lang, translationKey: key, publish, pubDate: new Date(2026, 0, 1) },
  });
  const all = [e('a', 'es', 'k1'), e('a-en.en', 'en', 'k1'), e('b', 'es', 'k2'), e('c.en', 'en', 'k3', false)];

  test('finds the other-language version by translationKey', () => {
    expect(translationUrl(all[0], all, false)).toBe('/en/guides/a-en/');
  });
  test('falls back to the other home when there is no translation', () => {
    expect(translationUrl(all[2], all, false)).toBe('/en/');
  });
  test('ignores unpublished translations outside dev', () => {
    const es = e('c', 'es', 'k3');
    expect(translationUrl(es, [...all, es], false)).toBe('/en/');
    expect(translationUrl(es, [...all, es], true)).toBe('/en/guides/c/');
  });
});
