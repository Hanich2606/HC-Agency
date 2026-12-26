// Builds the site: node scripts/build.mjs
// Prices come from data/offer.json, texts from src/pages. The HTML is written
// at the root of the repository and committed, so hosting needs no build step.
import { mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages } from '../src/pages/index.mjs';
import { soon } from '../src/pages/soon.mjs';
import { routes } from '../src/shell.mjs';
import { SITE, STAY, closed, offer } from '../src/lib.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const today = new Date().toISOString().slice(0, 10);
const list = pages();

// Before the launch (comingSoon in data/launch.json) the home page only says "coming soon", and vercel.json sends every
// other page to it. The private price list, the legal pages and the demonstrations keep their addresses.
if (closed) for (const p of list) { if (p.path === '/') p.html = soon(); else p.index = false; }
const open = STAY.flatMap(k => Object.values(routes[k])).map(path => path.slice(1) + '$');
const rule = `\n    { "source": "/:page((?!(?:demo|img|css|js|fonts|logo|api|\\\\.well-known)/|[\\\\w-]+\\\\.(?:svg|png|ico|txt|xml)$|${open.join('|')}).+)", "destination": "/", "permanent": false },`;
const settings = readFileSync(root + 'vercel.json', 'utf8').replace(/\n {4}\{ "source": "\/:page\(.*/, '');
writeFileSync(root + 'vercel.json', closed ? settings.replace('"redirects": [', s => s + rule) : settings);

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
