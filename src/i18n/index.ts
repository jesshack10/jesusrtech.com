import es from './es.json';
import en from './en.json';

export type Lang = 'es' | 'en';
export const LANGS: Lang[] = ['es', 'en'];

const STRINGS: Record<Lang, Record<string, string>> = { es, en };

/** UI string for `key`. English falls back to Spanish; a missing key returns itself. */
export function t(lang: Lang, key: string): string {
  return STRINGS[lang][key] ?? STRINGS.es[key] ?? key;
}

export function langFromUrl(url: URL): Lang {
  return url.pathname === '/en' || url.pathname.startsWith('/en/') ? 'en' : 'es';
}

/* Section roots that change name between languages. */
const ROOTS: Array<Record<Lang, string>> = [{ es: '/guias/', en: '/en/guides/' }];
const HOME: Record<Lang, string> = { es: '/', en: '/en/' };

/**
 * The same page in the other language. When that page does not exist —
 * a guide written only in Spanish, say — fall back to that language's home
 * rather than sending the visitor to a 404.
 */
export function altLangPath(path: string, to: Lang, existing: Set<string>): string {
  const from: Lang = to === 'en' ? 'es' : 'en';
  const p = path.endsWith('/') ? path : `${path}/`;

  if (p === HOME[from]) return HOME[to];

  for (const root of ROOTS) {
    if (p.startsWith(root[from])) {
      const target = root[to] + p.slice(root[from].length);
      return existing.has(target) ? target : HOME[to];
    }
  }
  return HOME[to];
}
