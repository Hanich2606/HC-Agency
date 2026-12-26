// Shared helpers: prices, French typography, links, page shell.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { waIcon } from './icons.mjs';

const root = new URL('../', import.meta.url);
export const offer = JSON.parse(readFileSync(new URL('data/offer.json', root), 'utf8'));

// Before the launch the site only shows its "coming soon" page. These pages can still be opened by their address.
export const closed = JSON.parse(readFileSync(new URL('data/launch.json', root), 'utf8')).comingSoon;
export const STAY = ['pricing', 'legal', 'terms'];

export const SITE = {
  url: 'https://hcagency.tn',
  email: 'contact@hcagency.tn',
  phone: '+216\u00a050\u00a0375\u00a0715',
  wa: '21650375715',
  formspree: 'https://formspree.io/f/xeajgpqn'
};

const NB = '\u00a0';   // no-break space
const NNB = '\u202f';  // narrow no-break space

// "1 200 DT" in French, "1,200 DT" in English. null means "on quote".
export const money = (n, l) => n == null
  ? (l === 'fr' ? 'sur devis' : 'on quote')
  : (l === 'fr' ? String(n).replace(/\B(?=(\d{3})+$)/g, NNB) : n.toLocaleString('en-GB')) + NB + 'DT';

export const perMonth = (n, l) => money(n, l) + (l === 'fr' ? ' par mois' : ' a month');

// French spacing on the text of a page, never inside tags, scripts or styles.
export const typo = html => html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>)/).map((part, i) => i % 2 ? part : part
  .replace(/ ([?!:;»%])/g, NB + '$1')
  .replace(/« /g, '«' + NB)
  .replace(/(\d) (?=(DT|h|pages?|posts?|jours?|mois|minutes?|photos?|places?|langues?|février|mars|janvier|avril|visuels|modèles|séries?|ans?)\b)/g, '$1' + NB)
  .replace(/(\d) (?=\d{3}\b)/g, '$1' + NNB)).join('');

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// WhatsApp link with the message already written.
export const wa = text => `https://wa.me/${SITE.wa}?text=${encodeURIComponent(text)}`;

export const waButton = (label, text, cls = 'btn') =>
  `<a class="${cls}" href="${esc(wa(text))}" target="_blank" rel="noopener">${waIcon}<span>${label}</span></a>`;

export const img = (src, alt, w, h, { lazy = true, cls = '', sizes = '', small = '' } = {}) =>
  `<img src="${src}"${small ? ` srcset="${small} 800w, ${src} 1600w" sizes="${sizes || '100vw'}"` : ''} alt="${esc(alt)}" width="${w}" height="${h}"${cls ? ` class="${cls}"` : ''}${lazy ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async">`;

// Files are cached for a year, so each address carries a hash of its content.
const hashes = {};
export const asset = path => {
  hashes[path] ??= createHash('sha1').update(readFileSync(new URL('.' + path, root))).digest('hex').slice(0, 8);
  return `${path}?v=${hashes[path]}`;
};
