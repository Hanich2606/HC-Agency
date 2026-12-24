// The table at the top of the home page, and the same pieces on other pages.
import { pick, FRONT, menuCard, logoCard, sitePhone, postPhone } from './tables.mjs';
import { esc } from './lib.mjs';

export const photo = (t, l, lazy) => `<picture><source media="(max-width: 760px)" srcset="/img/tables/${t.id}-m.webp"><img src="/img/tables/${t.id}.webp" width="1536" height="1024" alt="${esc(t[l].alt)}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async"></picture>`;

const pieces = (t, l) => `<div aria-hidden="true"><div class="prop p-menu">${menuCard(t, l)}</div><div class="prop p-site">${sitePhone(t, l)}</div><div class="prop p-logo">${logoCard(t)}</div><div class="prop p-post">${postPhone(t, l)}</div></div>`;

export const stage = (l, ids = FRONT) => {
  const label = l === 'fr' ? 'Choisissez un commerce' : 'Pick a business', tables = pick(ids);
  return `<div class="show">
  <div class="wrap"><div class="tabs" role="group" aria-label="${label}">${tables.map((t, i) => `<button type="button" class="tab t-${t.id}" aria-pressed="${i === 0}" data-scene="${t.id}">${t[l].tab}</button>`).join('')}</div></div>
  <div class="stage">${tables.map((t, i) => `<div class="scene t-${t.id}${i ? '' : ' on lay'}" id="scene-${t.id}">${photo(t, l, i > 0)}\n${pieces(t, l)}</div>`).join('\n')}</div>
</div>`;
};

// One still table, for the page that explains each demonstration brand.
export const still = (t, l) => `<div class="stage"><div class="scene on t-${t.id}">${photo(t, l, true)}\n${pieces(t, l)}</div></div>`;
