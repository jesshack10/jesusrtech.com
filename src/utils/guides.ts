import type { Lang } from '../i18n';

/** Entry id → URL slug: `como-x.en` and `como-x` both become `como-x`. */
export function guideSlug(id: string): string {
  return id.replace(/\.(md|mdx)$/, '').replace(/\.(es|en)$/, '');
}

export function guideUrl(lang: Lang, slug: string): string {
  return lang === 'en' ? `/en/guides/${slug}/` : `/guias/${slug}/`;
}

/** Guides for one language, newest first. Drafts show only in dev. */
export function visibleGuides<T extends { data: { publish: boolean; lang: Lang; pubDate: Date } }>(
  all: T[],
  lang: Lang,
  dev: boolean,
): T[] {
  return all
    .filter((g) => g.data.lang === lang && (g.data.publish || dev))
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

const UNFINISHED = /\[(verificar|por definir)\]/i;

/**
 * Stops the build when a guide marked `publish: true` still carries a
 * `[verificar]` or `[por definir]` marker — the skill leaves those for a
 * human to resolve, and a visitor must never see one.
 */
export function assertPublishable(entry: { id: string; body?: string; data: { publish: boolean } }): void {
  if (entry.data.publish && UNFINISHED.test(entry.body ?? '')) {
    throw new Error(`Guide "${entry.id}" is marked publish: true but still contains [verificar] or [por definir].`);
  }
}

type Pairable = { id: string; data: { lang: Lang; translationKey: string; publish: boolean } };

/**
 * URL of the same guide in the other language, matched by `translationKey`.
 * No visible translation → the other language's home, never a 404.
 */
export function translationUrl(entry: Pairable, all: Pairable[], dev: boolean): string {
  const to: Lang = entry.data.lang === 'es' ? 'en' : 'es';
  const twin = all.find(
    (g) => g.data.lang === to && g.data.translationKey === entry.data.translationKey && (g.data.publish || dev),
  );
  if (twin) return guideUrl(to, guideSlug(twin.id));
  return to === 'en' ? '/en/' : '/';
}
