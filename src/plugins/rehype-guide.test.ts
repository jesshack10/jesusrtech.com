import { describe, expect, test } from 'vitest';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import remarkObsidian from './remark-obsidian.mjs';
import rehypeGuide from './rehype-guide.mjs';

async function render(md: string): Promise<string> {
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkObsidian)
    .use(remarkRehype)
    .use(rehypeGuide)
    .use(rehypeStringify)
    .process(md);
  return String(file);
}

describe('rehypeGuide', () => {
  test('turns "Paso N · title" headings into numbered steps', async () => {
    const html = await render('## Paso 2 · Configura');
    expect(html).toContain('class="guide-step"');
    expect(html).toContain('data-step="2"');
    expect(html).toContain('>02<');
    expect(html).toContain('Configura');
  });

  test('also accepts English "Step N: title"', async () => {
    expect(await render('## Step 3: Review')).toContain('data-step="3"');
  });

  test('leaves other headings alone', async () => {
    expect(await render('## Pasos previos')).not.toContain('guide-step');
  });

  test('wraps prompt code blocks in a copy card', async () => {
    const html = await render('```prompt\nhola\n```');
    expect(html).toContain('class="prompt-card"');
    expect(html).toContain('data-copy');
    expect(html).toContain('hola');
  });

  test('leaves other code blocks alone', async () => {
    expect(await render('```js\nx\n```')).not.toContain('prompt-card');
  });

  test('pairs adjacent before/after callouts', async () => {
    const html = await render('> [!antes]\n> a\n\n> [!despues]\n> b');
    expect(html.match(/class="before-after"/g)).toHaveLength(1);
    expect(html).toMatch(/class="before-after"[\s\S]*callout-antes[\s\S]*callout-despues/);
  });

  test('renders the new callout types', async () => {
    expect(await render('> [!resumen]\n> x')).toContain('callout-resumen');
    expect(await render('> [!check]\n> - [ ] y')).toContain('callout-check');
  });

  test('keeps the callout title and puts the next line in the body', async () => {
    const html = await render('> [!resumen]\n> Cuerpo del resumen');
    expect(html).toMatch(/class="callout-title">Resumen</);
    expect(html).not.toMatch(/class="callout-title">Cuerpo/);
    expect(html).toContain('Cuerpo del resumen');
  });

  test('names checklist boxes after their item text', async () => {
    const html = await render('> [!check]\n> - [ ] Quitaste datos personales');
    expect(html).toMatch(/<input[^>]*aria-label="Quitaste datos personales"/);
  });

  test('renders callouts as notes, not complementary landmarks', async () => {
    const html = await render('> [!tip]\n> x');
    expect(html).not.toContain('<aside');
    expect(html).toMatch(/<div class="callout callout-tip" role="note">/);
  });
});
