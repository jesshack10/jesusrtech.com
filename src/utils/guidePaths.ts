import { getCollection } from 'astro:content';
import type { Lang } from '../i18n';
import { assertPublishable, guideSlug, translationUrl, visibleGuides } from './guides';

/** Static paths for one language's guide pages. Blocks unfinished guides. */
export async function guideStaticPaths(lang: Lang) {
  const all = await getCollection('guias');
  all.forEach(assertPublishable);
  const dev = import.meta.env.DEV;
  return visibleGuides(all, lang, dev).map((entry) => ({
    params: { slug: guideSlug(entry.id) },
    props: { entry, altPath: translationUrl(entry, all, dev) },
  }));
}
