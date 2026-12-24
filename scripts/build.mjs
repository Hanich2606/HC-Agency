// Builds the site: node scripts/build.mjs
// Prices come from data/offer.json, texts from src/pages. The HTML is written
// at the root of the repository and committed, so hosting needs no build step.
import { mkdirSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages } from '../src/pages/index.mjs';
import { SITE, offer } from '../src/lib.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const today = new Date().toISOString().slice(0, 10);
const list = pages();

// The private price list: when its address changes, the old one stops working.
for (const [dir, name] of [['', /^tarifs.*\.html$/], ['en/', /^pricing.*\.html$/]]) {
  for (const f of readdirSync(root + dir)) if (name.test(f)) unlinkSync(root + dir + f);
}

for (const p of list) {
  const file = root + p.file;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, p.html);
}

// What the assistant may say: contents and delivery times, no amounts.
const words = ({ name, short, note, items, for: whom }) => ({ name, short, note, items, for: whom });
const facts = Object.fromEntries(['brand', 'sites', 'care', 'marketing', 'packs', 'options'].map(k => [k, offer[k].map(x => ({
  days: x.days, monthly: Boolean(x.monthly) || k === 'care', orderBy: x.orderBy, fr: words(x.fr), en: words(x.en)
}))]));
writeFileSync(root + 'api/facts.json', JSON.stringify({ free: offer.launchPlaces - offer.launchTaken, terms: offer.terms, ...facts }, null, 1) + '\n');

const urls = list.filter(p => p.index !== false).map(p => `  <url><loc>${SITE.url}${p.path === '/' ? '/' : p.path}</loc><lastmod>${today}</lastmod></url>`);
writeFileSync(root + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`${list.length} pages`);
