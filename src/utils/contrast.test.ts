import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { contrastRatio } from './contrast';

const css = readFileSync('src/styles/global.css', 'utf8');

function block(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  return css.slice(start, css.indexOf('}', start));
}
function token(selector: string, name: string): string {
  const m = new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`).exec(block(selector));
  if (!m) throw new Error(`${name} missing in ${selector}`);
  return m[1];
}

describe('contrastRatio', () => {
  test('white on black is 21:1', () => {
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 1);
  });
});

describe.each([':root', '.dark'])('%s tokens', (sel) => {
  test('accent passes AA on base', () => {
    expect(contrastRatio(token(sel, '--accent'), token(sel, '--bg-base'))).toBeGreaterThanOrEqual(4.5);
  });
  test('accent-ink passes AA on accent', () => {
    expect(contrastRatio(token(sel, '--accent-ink'), token(sel, '--accent'))).toBeGreaterThanOrEqual(4.5);
  });
  test('muted text passes AA on base', () => {
    expect(contrastRatio(token(sel, '--text-muted'), token(sel, '--bg-base'))).toBeGreaterThanOrEqual(4.5);
  });
});

test('accent is emerald, not amber', () => {
  expect(token(':root', '--accent').toLowerCase()).toBe('#047857');
  expect(token('.dark', '--accent').toLowerCase()).toBe('#34c48b');
});
