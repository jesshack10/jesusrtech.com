import { describe, expect, test } from 'vitest';
import { altLangPath, langFromUrl, t } from './index';

describe('t', () => {
  test('returns the English string', () => {
    expect(t('en', 'nav.guides')).toBe('Guides');
  });
  test('falls back to Spanish when English is missing', () => {
    expect(t('en', 'test.onlyEs')).toBe(t('es', 'test.onlyEs'));
    expect(t('es', 'test.onlyEs')).not.toBe('test.onlyEs');
  });
  test('returns the key when missing everywhere', () => {
    expect(t('es', 'nope.nothing')).toBe('nope.nothing');
  });
});

describe('altLangPath', () => {
  test('maps a guide to its translation when it exists', () => {
    expect(altLangPath('/guias/foo/', 'en', new Set(['/en/guides/foo/']))).toBe('/en/guides/foo/');
  });
  test('falls back to the English home when there is no translation', () => {
    expect(altLangPath('/guias/foo/', 'en', new Set())).toBe('/en/');
  });
  test('maps English home to Spanish home', () => {
    expect(altLangPath('/en/', 'es', new Set())).toBe('/');
  });
  test('maps an English guide back to Spanish', () => {
    expect(altLangPath('/en/guides/foo/', 'es', new Set(['/guias/foo/']))).toBe('/guias/foo/');
  });
  test('maps the guide index both ways', () => {
    expect(altLangPath('/guias/', 'en', new Set(['/en/guides/']))).toBe('/en/guides/');
  });
});

describe('langFromUrl', () => {
  test('detects English', () => {
    expect(langFromUrl(new URL('https://x.com/en/guides/'))).toBe('en');
  });
  test('defaults to Spanish', () => {
    expect(langFromUrl(new URL('https://x.com/guias/'))).toBe('es');
  });
});
