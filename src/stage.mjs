// One brand for each trade: a photo with the logo, the website and a post on it.
// Used at the top of the portfolio section and on the page about the eight brands.
import { pick, FRONT, logoCard, sitePhone, postPhone } from './tables.mjs';
import { esc } from './lib.mjs';

export const photo = (t, l, lazy) => `<picture><source media="(max-width: 760px)" srcset="/img/tables/${t.id}-m.webp"><img src="/img/tables/${t.id}.webp" width="1536" height="1024" alt="${esc(t[l].alt)}"${lazy ? ' loading="lazy"' : ''} decoding="async"></picture>`;

const pieces = (t, l) => `<div aria-hidden="true"><div class="prop p-site">${sitePhone(t, l)}</div><div class="prop p-post">${postPhone(t, l)}</div><div class="prop p-logo">${logoCard(t)}</div></div>`;

export const stage = (l, ids = FRONT) => {
  const label = l === 'fr' ? 'Choisissez un métier' : 'Pick a trade', tables = pick(ids);
  return `<div class="show">
  <div class="stage">${tables.map((t, i) => `<div class="scene t-${t.id}${i ? '' : ' on'}" id="scene-${t.id}">${photo(t, l, true)}\n${pieces(t, l)}</div>`).join('\n')}</div>
  <div class="tabs glass lens" role="group" aria-label="${label}"><i class="thumb"></i>${tables.map((t, i) => `<button type="button" class="tab" aria-pressed="${i === 0}" data-scene="${t.id}">${t[l].tab}</button>`).join('')}</div>
</div>`;
};

// One brand on its own, for the page that explains each of them.
export const still = (t, l) => `<div class="stage"><div class="scene on t-${t.id}">${photo(t, l, true)}\n${pieces(t, l)}</div></div>`;
