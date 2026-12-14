import { describe, expect, test } from 'vitest';
import { availabilityView, isFilled, pickLang } from './visibility';

describe('isFilled', () => {
  test.each([null, undefined, '', '   ', 'TODO', 'todo: later', '[por definir]', 'desde [N] pesos'])(
    'treats %j as missing',
    (v) => expect(isFilled(v)).toBe(false),
  );
  test('accepts a real value', () => {
    expect(isFilled('Q1 2027')).toBe(true);
  });
});

describe('availabilityView', () => {
  const period = { es: 'Q1', en: 'Q1' };
  test('clamps free above total', () => {
    expect(availabilityView({ total: 3, free: 5, period }, 'es')).toMatchObject({ free: 3, taken: 0 });
  });
  test('clamps negative free to zero', () => {
    expect(availabilityView({ total: 3, free: -1, period }, 'es')).toMatchObject({ free: 0, taken: 3 });
  });
  test('shows a normal value', () => {
    expect(availabilityView({ total: 3, free: 2, period }, 'en')).toEqual({ total: 3, free: 2, taken: 1, period: 'Q1' });
  });
  test('hides when free is unknown', () => {
    expect(availabilityView({ total: 3, free: null, period }, 'es')).toBeNull();
  });
  test('hides when the period is empty', () => {
    expect(availabilityView({ total: 3, free: 1, period: { es: '', en: 'Q1' } }, 'es')).toBeNull();
  });
});

test('pickLang returns the language value', () => {
  expect(pickLang({ es: 'hola', en: 'hi' }, 'en')).toBe('hi');
});
