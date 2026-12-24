// Builds the site: node scripts/build.mjs
// Prices come from data/offer.json, texts from src/pages. The HTML is written
// at the root of the repository and committed, so hosting needs no build step.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages } from '../src/pages/index.mjs';
import { SITE } from '../src/lib.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const today = new Date().toISOString().slice(0, 10);
const list = pages();

for (const p of list) {
  const file = root + p.file;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, p.html);
}

const urls = list.filter(p => p.index !== false).map(p => `  <url><loc>${SITE.url}${p.path === '/' ? '/' : p.path}</loc><lastmod>${today}</lastmod></url>`);
writeFileSync(root + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`${list.length} pages`);
