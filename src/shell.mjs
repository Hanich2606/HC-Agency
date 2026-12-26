// Page shell: head, header, footer and the phone bar, in French and English.
import { SITE, STAY, offer, asset, closed, esc, waButton, wa, typo } from './lib.mjs';
import { waIcon } from './icons.mjs';

export const routes = {
  home: { fr: '/', en: '/en' },
  branding: { fr: '/branding', en: '/en/branding' },
  sites: { fr: '/sites-web', en: '/en/websites' },
  marketing: { fr: '/marketing-digital', en: '/en/digital-marketing' },
  food: { fr: '/restaurants-cafes', en: '/en/restaurants-cafes' },
  work: { fr: '/realisations', en: '/en/work' },
  // The price list is a private page: Hani sends its link to a client. Nothing on
  // the site points to it. Change listCode in data/offer.json to change its address.
  pricing: { fr: `/tarifs-${offer.listCode}`, en: `/en/pricing-${offer.listCode}` },
  tips: { fr: '/conseils' },
  about: { fr: '/a-propos', en: '/en/about' },
  contact: { fr: '/contact', en: '/en/contact' },
  legal: { fr: '/mentions-legales', en: '/en/legal' },
  terms: { fr: '/conditions', en: '/en/terms' }
};

const T = {
  fr: {
    skip: 'Aller au contenu', menu: 'Menu', close: 'Fermer', home: 'HC Agency, accueil', nav: 'Menu principal', start: 'Accueil',
    links: [['branding', 'Branding'], ['sites', 'Sites web'], ['marketing', 'Marketing digital'], ['work', 'Réalisations'], ['about', 'À propos'], ['contact', 'Contact']],
    more: [['food', 'Restaurants et cafés'], ['tips', 'Conseils']],
    short: 'Marketing', other: 'English', wa: 'WhatsApp', write: 'Écrire sur WhatsApp', hello: 'Bonjour HC Agency, je vous écris depuis votre site.',
    foot: 'Branding, sites web et marketing digital pour les commerces et les marques en Tunisie.',
    svc: 'Services', pages: 'Le studio', talk: 'Nous écrire', legal: [['legal', 'Mentions légales'], ['terms', 'Conditions']], contact: 'Contact', city: 'Tunis, Tunisie', hours: 'Réponse sous 24 h, du lundi au samedi.'
  },
  en: {
    skip: 'Skip to content', menu: 'Menu', close: 'Close', home: 'HC Agency, home', nav: 'Main menu', start: 'Home',
    links: [['branding', 'Branding'], ['sites', 'Websites'], ['marketing', 'Digital marketing'], ['work', 'Work'], ['about', 'About'], ['contact', 'Contact']],
    more: [['food', 'Restaurants and cafés']],
    short: 'Marketing', other: 'Français', wa: 'WhatsApp', write: 'Write on WhatsApp', hello: 'Hello HC Agency, I’m writing from your website.',
    foot: 'Branding, websites and digital marketing for shops and brands in Tunisia.',
    svc: 'Services', pages: 'The studio', talk: 'Write to us', legal: [['legal', 'Legal notice'], ['terms', 'Terms']], contact: 'Contact', city: 'Tunis, Tunisia', hours: 'A reply within 24 hours, Monday to Saturday.'
  }
};

// Pages with their own picture for link previews (WhatsApp, Instagram, Google).
const CARDS = ['home', 'branding', 'sites', 'marketing', 'food', 'contact', 'pricing'];

export const shell = ({ l, key, path, alt, title, desc, body, pieces = false, og, schema, hello, noindex = false }) => {
  const t = T[l], o = l === 'fr' ? 'en' : 'fr';
  const other = alt ?? routes[o === 'en' && key === 'tips' ? 'home' : key]?.[o] ?? routes.home[o];
  const hasAlt = Boolean(alt ?? (routes[key]?.fr && routes[key]?.en));
  const url = SITE.url + (path === '/' ? '' : path);
  const fr = l === 'fr' ? url : SITE.url + (other === '/' ? '' : other), en = l === 'en' ? url : SITE.url + other;
  const hi = hello ?? t.hello;
  const image = SITE.url + (og ?? `/img/og/${CARDS.includes(key) ? key : 'home'}-${l}.jpg`);
  const alone = closed && STAY.includes(key);         // before the launch these pages have no menu, since the others can't be opened
  const item = ([k, n], pic = '') => `<li><a href="${routes[k][l]}"${k === key ? ' aria-current="page"' : ''}>${pic}<span>${n}</span></a></li>`;
  const form = body.match(/data-form="(\d)"/)?.[1];   // the first shape the metal takes, on pages that show it
  const html = `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex, nofollow">' : `<link rel="canonical" href="${url}">${hasAlt ? `
<link rel="alternate" hreflang="fr" href="${fr}">
<link rel="alternate" hreflang="en" href="${en}">
<link rel="alternate" hreflang="x-default" href="${fr}">` : ''}`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="HC Agency">
<meta property="og:locale" content="${l === 'fr' ? 'fr_TN' : 'en_US'}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#000000">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preload" href="/fonts/host-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('/css/site.css')}">${pieces ? `
<link rel="stylesheet" href="${asset('/css/tables.css')}">` : ''}
<script src="${asset('/js/site.js')}" defer></script>${form ? `
<script src="${asset('/js/first.js')}"></script>
<script src="${asset('/js/metal.js')}" defer></script>` : ''}${schema ? `
<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ''}
</head>
<body>
<a class="skip" href="#contenu">${t.skip}</a>${form ? `
<div class="metal${/^\s*<section class="page-top" data-form/.test(body) ? ' low' : ''}" data-form="${form}"${body.includes('data-side="left"') ? ' data-side="right"' : ''} aria-hidden="true"></div>` : ''}
<header class="top">
  <div class="bar glass lens">
    <a class="top-logo" href="${routes.home[l]}"><img src="/img/logo-white.svg" alt="${t.home}" width="96" height="32"></a>
    ${alone ? '<span></span>' : `<button class="burger" type="button" aria-expanded="false" aria-controls="menu"><span data-open="${t.menu}" data-close="${t.close}">${t.menu}</span><i></i></button>
    <nav class="nav" aria-label="${t.nav}">
      <ul>${[['home', t.start], ...t.links].map(([k, n]) => `<li><a href="${routes[k][l]}"${k === key ? ' aria-current="page"' : ''}>${n}</a></li>`).join('')}</ul>
    </nav>`}
    <div class="bar-end"><a class="lang" href="${other}" hreflang="${o}" lang="${o}" title="${t.other}">${o.toUpperCase()}</a>${waButton(t.wa, hi, 'btn sm top-wa')}</div>${alone ? '' : `
    <div class="sheet" id="menu">
      <nav aria-label="${t.nav}">
        <ul class="sheet-jobs">${t.links.slice(0, 3).map(([k, n], i) => item([k, k === 'marketing' ? t.short : n], `<img src="/img/metal/menu-${i + 1}.webp" alt="" width="144" height="144" loading="lazy" decoding="async">`)).join('')}</ul>
        <ul class="sheet-pages">${[['home', t.start], ...t.links.slice(3)].map(p => item(p)).join('')}</ul>
        <ul class="sheet-more">${t.more.map(p => item(p)).join('')}</ul>
      </nav>
      <div class="sheet-end">${waButton(t.write, hi, 'btn')}<a class="sheet-lang" href="${other}" hreflang="${o}" lang="${o}" title="${t.other}">${o.toUpperCase()}</a></div>
    </div>`}
  </div>
</header>
<main id="contenu" tabindex="-1">
${body}
</main>
<footer class="foot">
  <div class="wrap foot-in">
    <div class="foot-id"><img src="/img/logo-white.svg" alt="HC Agency" width="120" height="40"><p>${t.foot}</p></div>${alone ? '' : `
    <nav aria-label="${t.svc}"><h2>${t.svc}</h2><ul>${[...t.links.slice(0, 3), t.more[0]].map(([k, n]) => `<li><a href="${routes[k][l]}">${n}</a></li>`).join('')}</ul></nav>
    <nav aria-label="${t.pages}"><h2>${t.pages}</h2><ul>${[...t.links.slice(3), ...t.more.slice(1)].map(([k, n]) => `<li><a href="${routes[k][l]}">${n}</a></li>`).join('')}</ul></nav>`}
    <div><h2>${t.talk}</h2><ul>
      <li><a href="${esc(wa(hi))}" target="_blank" rel="noopener">WhatsApp ${SITE.phone}</a></li>
      <li><a href="mailto:${SITE.email}">${SITE.email}</a></li>
      <li>${t.city}</li>
    </ul><p>${t.hours}</p></div>
  </div>
  <div class="wrap foot-end"><span>© ${new Date().getFullYear()} HC Agency</span><ul>${t.legal.map(([k, n]) => `<li><a href="${routes[k][l]}">${n}</a></li>`).join('')}<li><a href="${other}" hreflang="${o}" lang="${o}">${t.other}</a></li></ul></div>
</footer>
<aside aria-label="WhatsApp"><a class="wabar" href="${esc(wa(hi))}" target="_blank" rel="noopener">${waIcon}<span>${t.write}</span></a></aside>
</body>
</html>
`;
  return l === 'fr' ? typo(html) : html;
};

// Closing section: the metal turns into a message. One field, one button: the
// visitor types a name and WhatsApp opens with the message written.
export const closing = l => {
  const t = l === 'fr' ? {
    h: 'Envoyez le nom de votre commerce. Vous recevez trois idées gratuites.',
    p: 'Nous regardons votre logo, votre Instagram et votre fiche Google, puis nous vous disons les trois choses à changer en premier. Réponse sous 48 h, sans engagement.',
    label: 'Nom du commerce ou lien Instagram', ph: 'Ex. Chez Salma, La Marsa', btn: 'Envoyer sur WhatsApp',
    msg: 'Bonjour HC Agency, mon commerce : {nom}. Je veux bien vos trois idées gratuites.'
  } : {
    h: 'Send us your business name. Get three free ideas.',
    p: 'We look at your logo, your Instagram and your Google profile, then tell you the three things to change first. A reply within 48 hours, no commitment.',
    label: 'Business name or Instagram link', ph: 'E.g. Chez Salma, La Marsa', btn: 'Send on WhatsApp',
    msg: 'Hello HC Agency, my business is {nom}. I’d like your three free ideas.'
  };
  return `<section class="end" data-form="4" aria-labelledby="end-h">
  <div class="wrap"><div class="end-t">
    <h2 id="end-h">${t.h}</h2>
    <p>${t.p}</p>
    <form class="ideas glass lens" data-wa="${SITE.wa}" data-msg="${esc(t.msg)}">
      <label for="ideas-n">${t.label}</label>
      <div><input id="ideas-n" name="nom" type="text" autocomplete="organization" placeholder="${esc(t.ph)}" required maxlength="120"><button class="btn" type="submit">${waIcon}<span>${t.btn}</span></button></div>
    </form>
  </div></div>
</section>`;
};
