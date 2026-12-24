// Building blocks of the service pages.
import { offer, money, perMonth, waButton, img } from './lib.mjs';
import { priceOf, find } from './blocks.mjs';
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

export const after = (x, l) => x.then ? (l === 'fr' ? `Prix de lancement, puis ${x.monthly ? perMonth(x.then, l) : money(x.then, l)}` : `Launch price, then ${x.monthly ? perMonth(x.then, l) : money(x.then, l)}`) : (l === 'fr' ? 'Offre de saison' : 'Seasonal offer');
export const delay = (x, l) => x.monthly ? (l === 'fr' ? 'Prêt avant le début du mois' : 'Ready before the month starts') : (l === 'fr' ? `Livré en ${x.days} jours` : `Delivered in ${x.days} days`);

export const list = items => `<ul class="ticks">${items.map(i => `<li>${i}</li>`).join('')}</ul>`;

export const offerRow = (id, l) => {
  const x = find(id), fr = l === 'fr';
  return `<article class="offer" id="${id}"><div class="offer-l"><h2>${x[l].name}</h2><p class="price">${priceOf(x, l)}</p><p class="small">${after(x, l)}<br>${delay(x, l)}</p>${waButton(fr ? 'Commander' : 'Order', fr ? `Bonjour HC Agency, je voudrais : ${x.fr.name}. Mon commerce : ` : `Hello HC Agency, I’d like: ${x.en.name}. My business is: `, 'btn ghost')}</div>
<div class="offer-m">${list(x[l].items)}</div>
${visual(id, l)}</article>`;
};

// Two smaller services that share a row.
export const offerPair = (a, b, l) => `<div class="pair">${[a, b].map(id => { const x = find(id), fr = l === 'fr'; return `<article id="${id}"><h2>${x[l].name}</h2><p class="price">${priceOf(x, l)}</p><p class="small">${after(x, l)}<br>${delay(x, l)}</p>${list(x[l].items)}${waButton(fr ? 'Commander' : 'Order', fr ? `Bonjour HC Agency, je voudrais : ${x.fr.name}. Mon commerce : ` : `Hello HC Agency, I’d like: ${x.en.name}. My business is: `, 'btn ghost')}</article>`; }).join('')}</div>`;

export const logoWall = () => `<div class="wall" aria-hidden="true">${['poisson', 'salon', 'boutique', 'cafe', 'maison', 'rapide', 'soir', 'iftar'].map(id => `<div class="t-${id}"><div class="pc">${logoCard(T(id))}</div></div>`).join('')}</div>`;
export const phoneRow = l => `<div class="wall phones" aria-hidden="true">${['salon', 'poisson', 'maison', 'boutique'].map(id => `<div class="t-${id}"><div class="pc">${sitePhone(T(id), l)}</div></div>`).join('')}</div>`;
export const postRow = l => `<div class="wall feed" aria-hidden="true">${['cafe', 'maison', 'poisson', 'salon', 'boutique', 'soir', 'rapide', 'iftar'].map(id => `<div class="t-${id}">${postImage(T(id), l)}</div>`).join('')}</div>`;

export const plans = l => {
  const fr = l === 'fr';
  return `<div class="over-light"><div class="slab plans glass lens">${offer.sites.map(x => `<article id="${x.id}"${x.advised ? ' class="plate"' : ''}><h2>${x[l].name}</h2><p class="for">${x[l].for}</p><p class="price">${money(x.launch, l)}<small>${after(x, l)}<br>${delay(x, l)}</small></p>${list(x[l].items)}${waButton(fr ? `Choisir ${x.fr.name}` : `Choose ${x.en.name}`, fr ? `Bonjour HC Agency, je voudrais un site ${x.fr.name}. Mon commerce : ` : `Hello HC Agency, I’d like a ${x.en.name} site. My business is: `, x.advised ? 'btn' : 'btn ghost')}</article>`).join('')}</div></div>`;
};

export const options = l => {
  const fr = l === 'fr';
  return `<ul class="opts">${offer.options.map(o => `<li><span>${o[l].name}${o[l].note ? `<small>${o[l].note}</small>` : ''}</span><b>${money(o.price, l)}${o.monthly ? `<small>${fr ? 'puis' : 'then'} ${perMonth(o.monthly, l)}</small>` : ''}</b></li>`).join('')}</ul>`;
};

export const care = l => {
  const fr = l === 'fr';
  return `<div class="pair">${offer.care.map(x => `<article id="${x.id}"><h3>${x[l].name}</h3><p class="price">${perMonth(x.launch, l)}</p><p class="small">${fr ? 'ou' : 'or'} ${money(x.year, l)} ${fr ? 'par an' : 'a year'}</p>${list(x[l].items)}</article>`).join('')}</div>`;
};

// Top of an inner page. With a form number, the metal shows behind it in that shape.
export const pageTop = (h1, lead, acts = '', form) => `<section class="page-top"${form === undefined ? '' : ` data-form="${form}"`}><div class="wrap"><div class="page-t"><h1>${h1}</h1><p class="lead">${lead}</p>${acts ? `<div class="acts">${acts}</div>` : ''}</div></div></section>`;
export { TABLES };
