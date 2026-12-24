// Sections shared by several pages: services, price list, projects, Ramadan,
// launch places, steps, questions.
import { offer, money, waButton, img, wa, esc } from './lib.mjs';
import { routes } from './shell.mjs';

// The public pages show how long a service takes, never what it costs. Amounts
// are on the private price list only (src/pages/pricing.mjs).
export const time = (x, l) => x.monthly ? (l === 'fr' ? 'Chaque mois' : 'Every month') : `${x.days} ${l === 'fr' ? 'jours' : 'days'}`;

// WhatsApp message that asks for the price of one service.
export const askPrice = (x, l) => l === 'fr' ? `Bonjour HC Agency, je voudrais le prix de : ${x.fr.name}. Mon commerce : ` : `Hello HC Agency, I’d like the price of: ${x.en.name}. My business is: `;
const askAll = l => esc(wa(l === 'fr' ? 'Bonjour HC Agency, je voudrais recevoir vos tarifs. Mon commerce : ' : 'Hello HC Agency, please send me your price list. My business is: '));
const allPrices = l => `<a class="more" href="${askAll(l)}" target="_blank" rel="noopener">${l === 'fr' ? 'Recevoir tous les tarifs sur WhatsApp' : 'Get the full price list on WhatsApp'}</a>`;
export const find = id => [...offer.brand, ...offer.sites, ...offer.marketing, ...offer.packs, ...offer.care].find(x => x.id === id);

// The three services, one screen each. The metal behind them melts from one
// shape to the next and changes side: a registered mark on the left, a pointer
// on the right, a heart on the left.
const SERVICES = {
  fr: [
    ['branding', 'Branding', 'Un logo, des couleurs et des imprimés que l’on reconnaît.', ['logo', 'identite', 'menu', 'emballage'], 'Voir le branding'],
    ['sites', 'Sites web', 'Un site rapide, clair sur téléphone et facile à trouver sur Google.', ['essentiel', 'professionnel', 'premium'], 'Voir les sites web'],
    ['marketing', 'Marketing digital', 'Des posts, de la publicité et une fiche Google tenus chaque mois.', ['kit', 'posts8', 'campagne', 'google'], 'Voir le marketing digital']
  ],
  en: [
    ['branding', 'Branding', 'A logo, colours and printed pieces people recognise.', ['logo', 'identite', 'menu', 'emballage'], 'See branding'],
    ['sites', 'Websites', 'A fast site, clear on a phone and easy to find on Google.', ['essentiel', 'professionnel', 'premium'], 'See websites'],
    ['marketing', 'Digital marketing', 'Posts, ads and a Google profile, looked after every month.', ['kit', 'posts8', 'campagne', 'google'], 'See digital marketing']
  ]
};

export const services = l => SERVICES[l].map(([k, h, p, ids, more], i) => `<section class="step" data-form="${i + 1}"${i % 2 ? '' : ' data-side="left"'} aria-labelledby="s-${k}"><div class="wrap"><div class="step-t">
  <h2 id="s-${k}"><a href="${routes[k][l]}">${h}</a></h2><p>${p}</p>
  <ul class="rows glass lens">${ids.map(id => { const x = find(id); return `<li><a href="${routes[k][l]}#${id}"><span>${x[l].name}</span><b>${time(x, l)}</b></a></li>`; }).join('')}</ul>
  <a class="more" href="${routes[k][l]}">${more}</a>
</div></div></section>`).join('\n');

// Three ways to start, on one slab of glass.
export const startWith = l => {
  const fr = l === 'fr', T = fr
    ? { h: 'Trois façons de commencer.', p: 'Le prix est fixe, et vous le lisez sur un devis d’une page avant de commencer. Écrivez-nous : vous recevez nos tarifs sous 24 h.', for: 'Vous voulez un signe à vous, d’abord.', days: 'pour recevoir tous les fichiers', all: 'moins cher que les quatre services séparés', month: 'moins cher que les trois services séparés', ask: 'Demander le prix' }
    : { h: 'Three ways to start.', p: 'The price is fixed, and you read it on a one-page quote before we start. Write to us and you get our price list within 24 hours.', for: 'You want a sign of your own, first.', days: 'to receive every file', all: 'cheaper than the four services on their own', month: 'cheaper than the three services on their own', ask: 'Ask for the price' };
  const col = (id, cls, f, note) => { const x = find(id); return `<article class="${cls}"><h3>${x[l].name}</h3><p class="for">${f ?? x[l].for}</p><p class="price">${time(x, l)}<small>${note}</small></p><ul class="ticks">${x[l].items.map(i => `<li>${i}</li>`).join('')}</ul>${waButton(T.ask, askPrice(x, l), cls === 'plate' ? 'btn' : 'btn ghost')}</article>`; };
  return `<section class="sec" aria-labelledby="start-h"><div class="wrap">
  <div class="head lit"><h2 id="start-h">${T.h}</h2><p>${T.p}</p></div>
  <div class="over-light"><div class="slab glass lens">${col('logo', '', T.for, T.days)}${col('ouverture', 'plate', null, T.all)}${col('marketing', '', null, T.month)}</div></div>
  <p class="after">${allPrices(l)}</p>
</div></section>`;
};

const packs = (l, ids) => {
  const fr = l === 'fr';
  return `<div class="sets">${ids.map(id => { const x = find(id); return `<a class="set" id="${id}" href="${esc(wa(askPrice(x, l)))}" target="_blank" rel="noopener"${x.until ? ` data-until="${x.until}"` : ''}><strong>${x[l].name}</strong><b>${time(x, l)}</b><span>${x[l].for} ${x[l].short}</span><small>${x.orderBy ? (fr ? 'Demander le prix, avant le 24 janvier' : 'Ask for the price, before 24 January') : (fr ? 'Demander le prix' : 'Ask for the price')}</small></a>`; }).join('')}</div>`;
};

// What a restaurant can order, on one sheet of glass.
const dish = (x, l, href) => `<li><a class="dish" href="${href}"><span class="dish-n">${x[l].name}</span><span class="dish-p">${time(x, l)}</span><span class="dish-d">${x[l].short}</span></a></li>`;
const group = (h, items, l, href) => `<div class="carte-g"><h3>${h}</h3><ul>${items.map(x => dish(x, l, href(x))).join('')}</ul></div>`;

export const carte = l => {
  const fr = l === 'fr', to = k => x => `${routes[k][l]}#${x.id}`;
  return `<section class="sec" aria-labelledby="carte-h">
  <div class="wrap over-light"><div class="carte glass lens">
    <div class="carte-top"><h2 id="carte-h">${fr ? 'Notre carte' : 'Our menu'}</h2><p>${fr ? 'Avec le temps qu’il faut pour chaque service. Dites-nous ce qui vous tente : vous recevez les tarifs sous 24 h, puis un devis d’une page.' : 'With the time each service takes. Tell us what you fancy: you get the price list within 24 hours, then a one-page quote.'}</p></div>
    <div class="carte-cols">
      <div>${group(fr ? 'Pour commencer' : 'To start', [find('menu'), find('google'), find('kit')], l, x => to(x.id === 'menu' ? 'branding' : 'marketing')(x))}${group(fr ? 'Pour être vu' : 'To be seen', [find('posts8'), find('campagne'), find('suivi')], l, to('marketing'))}</div>
      <div>${group(fr ? 'La marque' : 'The brand', [find('logo'), find('identite')], l, to('branding'))}${group(fr ? 'Le site' : 'The website', offer.sites, l, to('sites'))}</div>
    </div>
    ${packs(l, ['ouverture', 'ramadan'])}
    <p class="carte-end">${allPrices(l)}</p>
  </div></div>
</section>`;
};

// The projects. All of them are demonstrations, and the page says so.
export const PROJECTS = [
  { slug: 'august', img: '/img/work/august-1', w: 1600, h: 870, live: 'https://hanich2606.github.io/august/',
    fr: { name: 'August', kind: 'Site web, restaurant', alt: 'Page d’accueil du site August : une salle chaleureuse et le titre du restaurant.' },
    en: { name: 'August', kind: 'Website, restaurant', alt: 'August website home page: a warm dining room with the restaurant’s headline.' } },
  { slug: 'oreya', img: '/img/work/oreya', w: 1800, h: 1200,
    fr: { name: 'ORÉYA', kind: 'Branding, soins naturels', alt: 'Sac, boîte, cartes, étiquette et papier de soie aux couleurs d’ORÉYA.' },
    en: { name: 'ORÉYA', kind: 'Branding, natural haircare', alt: 'Bag, box, cards, tag and tissue paper in the ORÉYA identity.' } },
  { slug: 'fresq', img: '/img/work/fresq-post',
    fr: { name: 'FRESQ', kind: 'Logo et posts, bar à jus', alt: 'Post Instagram de la marque de jus FRESQ.' },
    en: { name: 'FRESQ', kind: 'Logo and posts, juice bar', alt: 'Instagram post for the juice brand FRESQ.' } },
  { slug: 'lumiere', img: '/img/work/lumiere-1', w: 1600, h: 870, live: 'https://hanich2606.github.io/lumiere/',
    fr: { name: 'Lumière', kind: 'Site web, cuisine au feu', alt: 'Page d’accueil du site Lumière : des plats au feu de bois et un bouton de réservation.' },
    en: { name: 'Lumière', kind: 'Website, open-fire kitchen', alt: 'Lumière website home page: wood-fired dishes and a booking button.' } },
  { slug: 'nova', img: '/img/work/nova-1', w: 1600, h: 870, live: 'https://hanich2606.github.io/nova/',
    fr: { name: 'Nõva', kind: 'Site web en deux langues', alt: 'Page d’accueil du site Nõva : un plat vu de près et le menu en deux langues.' },
    en: { name: 'Nõva', kind: 'Two-language website', alt: 'Nõva website home page: a close-up dish and a menu in two languages.' } }
];
export const EIGHT = { fr: { slug: 'huit-commerces', name: 'Huit commerces' }, en: { slug: 'eight-businesses', name: 'Eight businesses' } };

export const workCard = (p, l, cls, sizes) => `<a class="job ${cls}" href="${routes.work[l]}/${p.slug}"><span class="job-i">${img(p.img + '.webp', p[l].alt, p.w ?? 1200, p.h ?? 1200, { small: p.slug === 'fresq' ? '' : p.img + '-s.webp', sizes })}</span><span class="job-t glass"><strong>${p[l].name}</strong><span>${p[l].kind}</span></span></a>`;

export const workGrid = l => {
  const fr = l === 'fr', by = s => PROJECTS.find(p => p.slug === s);
  const wide = '(max-width: 760px) 100vw, 62vw', slim = '(max-width: 760px) 100vw, 34vw';
  return `<div class="jobs">
${workCard(by('oreya'), l, 'j-wide', wide)}${workCard(by('fresq'), l, 'j-slim', slim)}
${workCard(by('august'), l, 'j-half', wide)}${workCard(by('lumiere'), l, 'j-half', wide)}
${workCard(by('nova'), l, 'j-wide', wide)}<div class="j-slim job-next"><p>${fr ? 'La place suivante est pour un vrai commerce. Pourquoi pas le vôtre ?' : 'The next spot is for a real business. Why not yours?'}</p>${waButton(fr ? 'Écrire sur WhatsApp' : 'Write on WhatsApp', fr ? 'Bonjour HC Agency, j’ai vu vos réalisations. Mon commerce : ' : 'Hello HC Agency, I’ve seen your work. My business is: ')}</div>
</div>`;
};

export const ramadan = (l, link = true) => {
  const r = find('ramadan'), fr = l === 'fr';
  return `<section class="season" data-until="${r.until}" aria-labelledby="iftar-h"><div class="iftar">
  <picture><source media="(max-width: 760px)" srcset="/img/tables/iftar-m.webp"><img src="/img/tables/iftar.webp" width="1536" height="1024" alt="" loading="lazy" decoding="async"></picture>
  <div class="iftar-in"><div class="iftar-t glass lens">
    <h2 id="iftar-h">${fr ? 'Restaurants et cafés : Ramadan commence vers le 8 février.' : 'Restaurants and cafés: Ramadan starts around 8 February.'}</h2>
    <p>${fr ? 'Un menu iftar prêt à imprimer, une page en ligne avec son QR code et un bouton de réservation, et 8 posts pour tout le mois.' : 'An iftar menu ready to print, an online page with its QR code and a booking button, and 8 posts for the whole month.'}</p>
    <p class="iftar-p"><b>${time(r, l)}</b><span>${fr ? 'pour tout recevoir, si vous commandez avant le 24 janvier' : 'to receive it all, if you order before 24 January'}</span></p>
    <div class="acts">${waButton(fr ? 'Demander le prix' : 'Ask for the price', fr ? 'Bonjour HC Agency, je voudrais le prix du Pack Ramadan. Mon restaurant : ' : 'Hello HC Agency, I’d like the price of the Ramadan pack. My restaurant is: ')}${link ? `<a class="btn ghost" href="${routes.food[l]}">${fr ? 'Voir la page restaurants' : 'See the restaurants page'}</a>` : ''}</div>
    <a class="more" href="${r.example}">${fr ? 'Voir un exemple' : 'See an example, in French'}</a>
  </div></div>
</div></section>`;
};

// Five launch places. Raise offer.launchTaken by one each time a client signs.
export const places = (l, amounts = false) => {
  const fr = l === 'fr', taken = offer.launchTaken ?? 0, pro = find('professionnel'), n = offer.launchPlaces;
  const seat = i => `<li${i < taken ? ' class="taken"' : ''}><img src="/img/metal/drop-${i + 1}.webp" alt="" width="380" height="380" loading="lazy" decoding="async"><span>${i < taken ? (fr ? 'Prise' : 'Taken') : (fr ? 'Libre' : 'Free')}</span></li>`;
  return `<section class="sec places" aria-labelledby="places-h">
  <div class="wrap">
    <div class="places-t lit"><h2 id="places-h">${fr ? 'Cinq places au prix de lancement.' : 'Five places at the launch price.'}</h2>
    <p>${fr ? `HC Agency démarre et cherche ses cinq premiers clients. Vous payez environ un tiers de moins${amounts ? ` : le site ${pro.fr.name} passe de ${money(pro.then, l)} à ${money(pro.launch, l)}` : ''}. En échange, vous laissez un avis honnête et vous nous autorisez à montrer le travail.` : `HC Agency is new and looking for its first five clients. You pay about a third less${amounts ? `: the ${pro.en.name} site goes from ${money(pro.then, l)} to ${money(pro.launch, l)}` : ''}. In return, you leave an honest review and let us show the work.`}</p></div>
    <div class="drops"><ul class="seats">${Array.from({ length: n }, (_, i) => seat(i)).join('')}</ul></div>
    ${waButton(fr ? 'Prendre une place' : 'Take a place', fr ? 'Bonjour HC Agency, je voudrais une place au prix de lancement. Mon commerce : ' : 'Hello HC Agency, I’d like a launch place. My business is: ')}
  </div>
</section>`;
};

export const steps = (l, title) => {
  const fr = l === 'fr';
  const s = fr ? [
    ['Le jour même', 'Vous écrivez', 'Le nom du commerce et ce qu’il vous faut. Un message suffit.'],
    ['Sous 24 h', 'Vous recevez un devis', 'Une page : le prix, la date de livraison, rien d’autre.'],
    ['Jour 1', 'Vous validez', '50 % à la commande, puis vos textes, vos photos et vos horaires. Une liste vous aide à ne rien oublier.'],
    ['Jour 8', 'Vous voyez la première version', 'Sur un lien privé, à ouvrir sur votre téléphone.'],
    ['Jour 11', 'Vous demandez vos changements', 'Deux séries sont comprises.'],
    ['Jour 14', 'Votre site est en ligne', 'Sur votre nom de domaine. Vous réglez les 50 % restants.']
  ] : [
    ['Same day', 'You write to us', 'Your business name and what you need. One message is enough.'],
    ['Within 24 h', 'You get a quote', 'One page: the price, the delivery date, nothing else.'],
    ['Day 1', 'You say yes', '50% to start, then your texts, photos and hours. A checklist helps you send everything.'],
    ['Day 8', 'You see the first version', 'On a private link, to open on your phone.'],
    ['Day 11', 'You ask for changes', 'Two rounds are included.'],
    ['Day 14', 'Your site is live', 'On your own domain name. You pay the remaining 50%.']
  ];
  return `<section class="sec steps tight" aria-labelledby="steps-h"><div class="wrap">
    <h2 class="lit" id="steps-h">${title ?? (fr ? 'Un site Professionnel, jour par jour.' : 'A Professional site, day by day.')}</h2>
    <ol>${s.map(([d, h, p]) => `<li><time>${d}</time><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
  </div></section>`;
};

export const FAQ = {
  fr: [
    ['Avec quels commerces travaillez-vous ?', 'Tous ceux qui ont des clients à accueillir : restaurants, cafés, salons, boutiques, maisons d’hôtes, marques de produits. Nous commençons par les restaurants et les cafés, avec une page faite pour eux.'],
    ['Combien ça coûte ?', 'Chaque service a un prix fixe. Écrivez-nous le nom de votre commerce : vous recevez la liste complète des tarifs sous 24 h, puis un devis d’une page si vous voulez avancer. Rien n’est commandé avant votre signature.'],
    ['Faut-il tout prendre en même temps ?', 'Non. Commencez par ce qui presse : un logo, un menu, une fiche Google. Chaque service se prend seul, et le reste peut attendre.'],
    ['Y a-t-il des frais après la livraison d’un site ?', 'L’hébergement et le nom de domaine sont compris dans l’Entretien, au mois ou à l’année, sans engagement. Les trois premiers mois sont offerts avec Professionnel et Premium. Vous pouvez aussi héberger le site vous-même, nous vous remettons les fichiers.'],
    ['Je n’ai pas de bonnes photos.', 'Des photos prises au téléphone, près d’une fenêtre, suffisent souvent. Nous vous expliquons comment faire. Sinon, nous venons les faire : une heure sur place, 15 photos retouchées.'],
    ['Répondez-vous aux messages de mes clients ?', 'Non, vous les connaissez mieux que nous. Nous préparons les posts, les publicités et la fiche Google. Les conversations restent chez vous.'],
    ['Le site et le logo sont à moi ?', 'Oui, une fois le paiement complet. Vous recevez les fichiers, et le nom de domaine est à vous.'],
    ['Travaillez-vous en dehors de Tunis ?', 'Oui. À Tunis et en banlieue, nous pouvons passer vous voir. Pour le reste du pays, tout se fait par WhatsApp.']
  ],
  en: [
    ['Which businesses do you work with?', 'Any business that welcomes customers: restaurants, cafés, salons, shops, guest houses, product brands. We’re starting with restaurants and cafés, with a page made for them.'],
    ['How much does it cost?', 'Every service has a fixed price. Send us your business name: you get the full price list within 24 hours, then a one-page quote if you want to go ahead. Nothing is ordered until you sign.'],
    ['Do I have to take everything at once?', 'No. Start with what’s urgent: a logo, a menu, a Google profile. Each service stands on its own, and the rest can wait.'],
    ['Are there costs after a site is delivered?', 'Hosting and the domain name are included in Care, by the month or by the year, cancel any time. The first three months are included with Professional and Premium. You can also host the site yourself, and we hand over the files.'],
    ['I don’t have good photos.', 'Phone photos taken near a window are often enough, and we show you how. Otherwise we come and take them: one hour on site, 15 edited photos.'],
    ['Do you answer my customers’ messages?', 'No, you know them better than we do. We prepare the posts, the ads and the Google profile. Conversations stay with you.'],
    ['Do I own the site and the logo?', 'Yes, once fully paid. You receive the files, and the domain name is yours.'],
    ['Do you work outside Tunis?', 'Yes. In Tunis and its suburbs we can come and see you. For the rest of the country, everything happens on WhatsApp.']
  ]
};

export const faq = (l, items = FAQ[l], ask = true) => {
  const fr = l === 'fr';
  return `<section class="sec faq" aria-labelledby="faq-h"><div class="wrap faq-in">
    <div class="faq-l"><h2 class="lit" id="faq-h">${fr ? 'Vos questions.' : 'Your questions.'}</h2>${ask ? `
      <form class="ask" data-l="${l}" data-wa="${wa('')}">
        <label for="ask-q">${fr ? 'Une autre question ? Notre assistant répond tout de suite.' : 'Another question? Our assistant answers right away.'}</label>
        <div><input id="ask-q" name="q" type="text" maxlength="400" required placeholder="${fr ? 'Ex. Que contient le kit Instagram ?' : 'E.g. What’s in the Instagram kit?'}"><button class="btn" type="submit">${fr ? 'Demander' : 'Ask'}</button></div>
        <div class="ask-log" role="log" aria-live="polite" hidden></div>
        <small>${fr ? 'Réponses écrites par une IA à partir de nos services. Pour un prix ou une date, écrivez-nous.' : 'Answers are written by an AI from our services. For a price or a date, write to us.'}</small>
      </form>` : ''}</div>
    <div class="faq-r">${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  </div></section>`;
};

export const faqSchema = items => ({ '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
