import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import remarkObsidian from './src/plugins/remark-obsidian.mjs';
import rehypeGuide from './src/plugins/rehype-guide.mjs';

export default defineConfig({
  site: 'https://jesusrtech.com',
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  server: {
    port: parseInt(process.env.PORT || '4321'),
  },
  markdown: {
    // Notes are authored in Obsidian, so the build has to speak its dialect.
    // mdx() inherits this config by default, so .mdx gets it too.
    remarkPlugins: [remarkObsidian],
    // Guide blocks: numbered steps, prompt cards, before/after pairs.
    rehypePlugins: [rehypeGuide],
    // ```prompt blocks must reach rehype-guide untouched, not as Shiki plaintext.
    syntaxHighlight: { type: 'shiki', excludeLangs: ['prompt'] },
  },
  integrations: [
    mdx(),
    sitemap(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
