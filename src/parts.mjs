// Building blocks of the service pages.
import { offer, waButton, img } from './lib.mjs';
import { find, time, askPrice } from './blocks.mjs';
import { pick, logoCard, menuCard, sitePhone, postPhone, postImage, brandSheet, nine, adCard, searchCard, TABLES } from './tables.mjs';

const T = id => pick([id])[0];
const block = (id, html, w = 62, r = 0) => `<div class="vis t-${id}" aria-hidden="true"><div class="pc" style="width:${w}%${r ? `;transform:rotate(${r}deg)` : ''}">${html}</div></div>`;

// One picture for each service, always a real piece and never an icon.
export const visual = (id, l) => ({
  logo: () => block('salon', logoCard(T('salon')), 66, -3),
  identite: () => block('cafe', brandSheet(T('cafe'), l), 82),
  menu: () => block('maison', menuCard(T('maison'), l), 58, 2),
  emballage: () => `<div class="vis vis-img">${img('/img/work/oreya-s.webp', l === 'fr' ? 'Sac et boîte de la marque ORÉYA' : 'Bag and box for the brand ORÉYA', 900, 600)}</div>`,
  imprime: () => block('soir', logoCard(T('soir')), 64, 3),
  kit: () => block('boutique', nine(T('boutique'), l), 66),
  posts8: () => block('poisson', postPhone(T('poisson'), l), 46, -3),
  posts12: () => block('rapide', postPhone(T('rapide'), l), 46, 3),
  campagne: () => block('salon', adCard(T('salon'), l), 58, 2),
  google: () => block('cafe', searchCard(T('cafe'), l), 66),
  suivi: () => block('soir', searchCard(T('soir'), l), 66)
}[id]());

export const delay = (x, l) => x.monthly ? (l === 'fr' ? 'Prêt avant le début du mois' : 'Ready before the month starts') : (l === 'fr' ? `Livré en ${x.days} jours` : `Delivered in ${x.days} days`);

export const list = items => `<ul class="ticks">${items.map(i => `<li>${i}</li>`).join('')}</ul>`;

const ask = (x, l, cls = 'btn ghost') => waButton(l === 'fr' ? 'Demander le prix' : 'Ask for the price', askPrice(x, l), cls);

export const offerRow = (id, l) => {
  const x = find(id);
  return `<article class="offer" id="${id}"><div class="offer-l"><h2>${x[l].name}</h2><p class="when">${delay(x, l)}</p>${ask(x, l)}</div>
<div class="offer-m">${list(x[l].items)}</div>
${visual(id, l)}</article>`;
};

// Two smaller services that share a row.
export const offerPair = (a, b, l) => `<div class="pair">${[a, b].map(id => { const x = find(id); return `<article id="${id}"><h2>${x[l].name}</h2><p class="when">${delay(x, l)}</p>${list(x[l].items)}${ask(x, l)}</article>`; }).join('')}</div>`;

export const logoWall = () => `<div class="wall" aria-hidden="true">${['poisson', 'salon', 'boutique', 'cafe', 'maison', 'rapide', 'soir', 'iftar'].map(id => `<div class="t-${id}"><div class="pc">${logoCard(T(id))}</div></div>`).join('')}</div>`;
export const phoneRow = l => `<div class="wall phones" aria-hidden="true">${['salon', 'poisson', 'maison', 'boutique'].map(id => `<div class="t-${id}"><div class="pc">${sitePhone(T(id), l)}</div></div>`).join('')}</div>`;
export const postRow = l => `<div class="wall feed" aria-hidden="true">${['cafe', 'maison', 'poisson', 'salon', 'boutique', 'soir', 'rapide', 'iftar'].map(id => `<div class="t-${id}">${postImage(T(id), l)}</div>`).join('')}</div>`;

export const plans = l => `<div class="over-light"><div class="slab plans glass lens">${offer.sites.map(x => `<article id="${x.id}"${x.advised ? ' class="plate"' : ''}><h2>${x[l].name}</h2><p class="for">${x[l].for}</p><p class="price">${time(x, l)}<small>${l === 'fr' ? 'pour être en ligne' : 'to be online'}</small></p>${list(x[l].items)}${ask(x, l, x.advised ? 'btn' : 'btn ghost')}</article>`).join('')}</div></div>`;

export const options = l => `<ul class="opts">${offer.options.map(o => `<li><span>${o[l].name}${o[l].note ? `<small>${o[l].note}</small>` : ''}</span></li>`).join('')}</ul>`;

export const care = l => `<div class="pair">${offer.care.map(x => `<article id="${x.id}"><h3>${x[l].name}</h3><p class="when">${l === 'fr' ? 'Au mois ou à l’année, sans engagement' : 'By the month or by the year, no minimum'}</p>${list(x[l].items)}</article>`).join('')}</div>`;

// Top of an inner page. With a form number, the metal shows behind it in that shape.
export const pageTop = (h1, lead, acts = '', form) => `<section class="page-top"${form === undefined ? '' : ` data-form="${form}"`}><div class="wrap"><div class="page-t"><h1>${h1}</h1><p class="lead">${lead}</p>${acts ? `<div class="acts">${acts}</div>` : ''}</div></div></section>`;
export { TABLES };
