/**
 * Guide blocks, written as plain Markdown in Obsidian and dressed up here:
 *
 *   ## Paso 2 · Título   (or "Step 2: Title")  → numbered step heading
 *   ```prompt … ```                              → prompt card with a Copy button
 *   > [!antes] … then > [!despues] …            → side-by-side before/after
 *
 * The Copy button ships with a Spanish label; the guide page relabels it per
 * language and wires the click (see GuideLayout).
 */

const STEP = /^(?:Paso|Step)\s+(\d+)\s*[·:.\-–—]\s*(.+)$/i;
const BEFORE = ['callout-antes', 'callout-before'];
const AFTER = ['callout-despues', 'callout-after'];

const el = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });

function textOf(node) {
  if (node.type === 'text') return node.value;
  return (node.children ?? []).map(textOf).join('');
}

function hasClass(node, names) {
  const cls = node?.type === 'element' ? node.properties?.className ?? [] : [];
  return names.some((n) => cls.includes(n));
}

function isBlank(node) {
  return node.type === 'text' && !node.value.trim();
}

function stepHeading(node) {
  const match = STEP.exec(textOf(node).trim());
  if (!match) return;
  const n = match[1];
  node.properties = { ...node.properties, className: ['guide-step'], dataStep: n };
  node.children = [
    el('span', { className: ['t-big'], ariaHidden: 'true' }, [text(n.padStart(2, '0'))]),
    el('span', { className: ['guide-step-title'] }, [text(match[2].trim())]),
  ];
}

function promptCard(pre) {
  return el('figure', { className: ['prompt-card'] }, [
    el('figcaption', { className: ['t-label'] }, [text('Prompt')]),
    pre,
    el('button', { type: 'button', className: ['prompt-copy'], dataCopy: '' }, [text('Copiar')]),
  ]);
}

function isPromptPre(node) {
  if (node.type !== 'element' || node.tagName !== 'pre') return false;
  const code = node.children?.find((c) => c.type === 'element' && c.tagName === 'code');
  return Boolean(code && (code.properties?.className ?? []).includes('language-prompt'));
}

/** GFM task-list boxes have no label; name each one after its item text. */
function nameCheckbox(li) {
  const box = li.children?.find((c) => c.type === 'element' && c.tagName === 'input');
  if (!box || box.properties?.type !== 'checkbox') return;
  box.properties.ariaLabel = textOf(li).trim();
}

function walk(parent) {
  const kids = parent.children;
  if (!kids) return;

  for (let i = 0; i < kids.length; i++) {
    const node = kids[i];
    if (node.type !== 'element') continue;

    if (node.tagName === 'li') nameCheckbox(node);

    if (node.tagName === 'h2') {
      stepHeading(node);
      continue;
    }

    if (isPromptPre(node)) {
      kids[i] = promptCard(node);
      continue;
    }

    if (hasClass(node, BEFORE)) {
      let j = i + 1;
      while (j < kids.length && isBlank(kids[j])) j++;
      if (hasClass(kids[j], AFTER)) {
        const pair = el('div', { className: ['before-after'] }, [node, kids[j]]);
        kids.splice(i, j - i + 1, pair);
        continue;
      }
    }

    walk(node);
  }
}

export default function rehypeGuide() {
  return (tree) => walk(tree);
}
