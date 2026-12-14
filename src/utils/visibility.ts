import type { Lang } from '../i18n';

/**
 * False for anything that is not a real, finished value: empty, whitespace,
 * a `TODO`, or a `[placeholder]`. The site hides a block rather than show
 * one of these to a visitor.
 */
export function isFilled(v: unknown): boolean {
  if (v === null || v === undefined) return false;
  const s = String(v).trim();
  if (!s) return false;
  if (/^todo\b/i.test(s)) return false;
  if (/\[[^\]]*\]/.test(s)) return false;
  return true;
}

export function pickLang<T>(v: Record<Lang, T>, lang: Lang): T {
  return v[lang];
}

export interface Availability {
  total: number;
  free: number | null;
  period: Record<Lang, string>;
}

export interface AvailabilityView {
  total: number;
  free: number;
  taken: number;
  period: string;
}

/** What the availability panel shows, or null to hide it. */
export function availabilityView(a: Availability, lang: Lang): AvailabilityView | null {
  const period = pickLang(a.period, lang);
  if (a.free === null || a.free === undefined || !isFilled(period)) return null;
  const free = Math.min(Math.max(a.free, 0), a.total);
  return { total: a.total, free, taken: a.total - free, period };
}
