// Fails the build when a placeholder reaches the published site.
// Run after `astro build`: node scripts/check-dist.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = 'dist';
const BANNED = [/\[por definir\]/i, /\[verificar\]/i, /\[N\]/, /\[trimestre\]/i, />\s*TODO\b/];

function* htmlFiles(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) yield* htmlFiles(full);
    else if (name.endsWith('.html')) yield full;
  }
}

const hits = [];
for (const file of htmlFiles(ROOT)) {
  const html = readFileSync(file, 'utf8');
  for (const re of BANNED) {
    const m = re.exec(html);
    if (m) hits.push(`${file}: ${m[0]}`);
  }
}

if (hits.length) {
  console.error(`check:dist found ${hits.length} placeholder(s):\n  ${hits.join('\n  ')}`);
  process.exit(1);
}
console.log('check:dist: no placeholders in dist/');
