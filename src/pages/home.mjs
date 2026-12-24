import { offer, waButton, SITE } from '../lib.mjs';
import { routes, shell, closing } from '../shell.mjs';
import { stage } from '../stage.mjs';
import { services, packs, workGrid, ramadan, places, steps, faq, faqSchema, FAQ } from '../blocks.mjs';

const T = {
  fr: {
    title: 'HC Agency, branding, sites web et marketing digital à Tunis',
    desc: 'Logo 300 DT, site web 400, 700 ou 1 200 DT, posts Instagram 250 DT par mois. Un studio à Tunis pour les commerces et les marques. Prix fixes, réponse sous 24 h.',
    h1: 'Tout ce que vos clients voient avant de vous choisir.',
    sub: 'Branding, sites web et marketing digital pour les commerces et les marques en Tunisie. Un seul studio, des prix fixes, une réponse sous 24 h.',
    a: 'Écrire sur WhatsApp', b: 'Voir les prix', msg: 'Bonjour HC Agency, je vous écris depuis votre site. Mon commerce : ',
    note: 'Ces commerces sont inventés, pour vous montrer ce que donne une marque complète.',
    wh: 'Les marques sont inventées. Le travail est réel.', wp: 'HC Agency démarre, alors nous montrons des projets de démonstration plutôt que de faux clients. Vous pouvez ouvrir les sites et cliquer partout.', wa: 'Voir toutes les réalisations'
  },
  en: {
    title: 'HC Agency, branding, websites and digital marketing in Tunis',
    desc: 'Logo 300 DT, website 400, 700 or 1,200 DT, Instagram posts 250 DT a month. A studio in Tunis for shops and brands. Fixed prices, a reply within 24 hours.',
    h1: 'Everything customers see before they choose you.',
    sub: 'Branding, websites and digital marketing for shops and brands in Tunisia. One studio, fixed prices, a reply within 24 hours.',
    a: 'Write on WhatsApp', b: 'See the prices', msg: 'Hello HC Agency, I’m writing from your website. My business is: ',
    note: 'These businesses are invented, to show you what a complete brand looks like.',
    wh: 'The brands are invented. The work is real.', wp: 'HC Agency is new, so we show demonstration projects rather than fake clients. You can open the sites and click everywhere.', wa: 'See all the work'
  }
};

export const business = l => ({
  '@type': 'ProfessionalService', '@id': SITE.url + '/#hc', name: 'HC Agency', url: SITE.url, image: `${SITE.url}/img/og-${l}.jpg`, logo: `${SITE.url}/img/logo-navy.svg`,
  email: SITE.email, telephone: SITE.phone.replace(/\s/g, ''), priceRange: '80-1200 TND', address: { '@type': 'PostalAddress', addressLocality: 'Tunis', addressCountry: 'TN' },
  areaServed: { '@type': 'Country', name: 'Tunisia' }, description: T[l].desc,
  makesOffer: [...offer.brand, ...offer.sites, ...offer.marketing].map(x => ({ '@type': 'Offer', price: x.launch, priceCurrency: 'TND', itemOffered: { '@type': 'Service', name: x[l].name, description: x[l].short } }))
});

export const home = l => {
  const t = T[l];
  const body = `<section class="hero"><div class="wrap hero-in">
  <h1>${t.h1}</h1>
  <div class="hero-r"><p>${t.sub}</p><div class="acts">${waButton(t.a, t.msg)}<a class="btn ghost" href="${routes.pricing[l]}">${t.b}</a></div></div>
</div></section>
${stage(l)}
${services(l, t.note)}
<div class="wrap after-svc">${packs(l)}</div>
<section class="sec work" aria-labelledby="work-h"><div class="wrap">
  <div class="head"><h2 id="work-h">${t.wh}</h2><p>${t.wp}</p></div>
  ${workGrid(l)}
  <p class="after"><a class="more" href="${routes.work[l]}">${t.wa}</a></p>
</div></section>
${ramadan(l)}
${places(l)}
${steps(l)}
${faq(l)}
${closing(l)}`;
  return shell({ l, key: 'home', path: routes.home[l], title: t.title, desc: t.desc, body, pieces: true,
    preload: `<link rel="preload" as="image" href="/img/tables/poisson.webp" media="(min-width: 761px)" fetchpriority="high">\n<link rel="preload" as="image" href="/img/tables/poisson-m.webp" media="(max-width: 760px)" fetchpriority="high">\n`,
    schema: { '@context': 'https://schema.org', '@graph': [business(l), faqSchema(FAQ[l])] } });
};
