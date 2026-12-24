import { offer, waButton, SITE } from '../lib.mjs';
import { routes, shell, closing } from '../shell.mjs';
import { stage } from '../stage.mjs';
import { services, startWith, workGrid, ramadan, places, steps, faq, faqSchema, FAQ } from '../blocks.mjs';

const T = {
  fr: {
    title: 'HC Agency, branding, sites web et marketing digital à Tunis',
    desc: 'Logo 300 DT, site web 400, 700 ou 1 200 DT, posts Instagram 250 DT par mois. Un studio à Tunis pour les commerces et les marques. Prix fixes, réponse sous 24 h.',
    h1: 'Votre marque prend la lumière.',
    sub: 'Branding, sites web et marketing digital, faits par un seul studio à Tunis. Prix fixes, réponse sous 24 h.',
    a: 'Écrire sur WhatsApp', b: 'Voir les prix', msg: 'Bonjour HC Agency, je vous écris depuis votre site. Mon commerce : ',
    th: 'À chaque métier, sa marque.', tp: 'Salon, boutique, maison d’hôtes, café : choisissez un métier et voyez son logo, son site et ses posts. Ces commerces sont inventés, pour vous montrer ce que donne une marque complète.',
    wh: 'Les marques sont inventées. Le travail est réel.', wp: 'HC Agency démarre, alors nous montrons des projets de démonstration plutôt que de faux clients. Vous pouvez ouvrir les sites et cliquer partout.', wa: 'Voir toutes les réalisations'
  },
  en: {
    title: 'HC Agency, branding, websites and digital marketing in Tunis',
    desc: 'Logo 300 DT, website 400, 700 or 1,200 DT, Instagram posts 250 DT a month. A studio in Tunis for shops and brands. Fixed prices, a reply within 24 hours.',
    h1: 'Your brand, in its best light.',
    sub: 'Branding, websites and digital marketing, made by one studio in Tunis. Fixed prices, a reply within 24 hours.',
    a: 'Write on WhatsApp', b: 'See the prices', msg: 'Hello HC Agency, I’m writing from your website. My business is: ',
    th: 'Every trade gets its own brand.', tp: 'Salon, shop, guest house, café: pick a trade and see its logo, its website and its posts. These businesses are invented, to show you what a complete brand looks like.',
    wh: 'The brands are invented. The work is real.', wp: 'HC Agency is new, so we show demonstration projects rather than fake clients. You can open the sites and click everywhere.', wa: 'See all the work'
  }
};

export const business = l => ({
  '@type': 'ProfessionalService', '@id': SITE.url + '/#hc', name: 'HC Agency', url: SITE.url, image: `${SITE.url}/img/og/home-${l}.jpg`, logo: `${SITE.url}/img/logo-navy.svg`,
  email: SITE.email, telephone: SITE.phone.replace(/\s/g, ''), priceRange: '80-1200 TND', address: { '@type': 'PostalAddress', addressLocality: 'Tunis', addressCountry: 'TN' },
  areaServed: { '@type': 'Country', name: 'Tunisia' }, description: T[l].desc,
  makesOffer: [...offer.brand, ...offer.sites, ...offer.marketing].map(x => ({ '@type': 'Offer', price: x.launch, priceCurrency: 'TND', itemOffered: { '@type': 'Service', name: x[l].name, description: x[l].short } }))
});

export const home = l => {
  const t = T[l];
  const body = `<section class="hero" data-form="0"><div class="wrap">
  <h1>${t.h1}</h1>
  <p>${t.sub}</p>
  <div class="acts">${waButton(t.a, t.msg)}<a class="btn ghost" href="${routes.pricing[l]}">${t.b}</a></div>
</div></section>
${services(l)}
<section class="sec" aria-labelledby="trades-h"><div class="wrap"><div class="head lit"><h2 id="trades-h">${t.th}</h2><p>${t.tp}</p></div></div>
${stage(l)}</section>
<section class="sec tight" aria-labelledby="work-h"><div class="wrap">
  <div class="head lit"><h2 id="work-h">${t.wh}</h2><p>${t.wp}</p></div>
  ${workGrid(l)}
  <p class="after"><a class="more" href="${routes.work[l]}">${t.wa}</a></p>
</div></section>
${startWith(l)}
${ramadan(l)}
${places(l)}
${steps(l)}
${faq(l)}
${closing(l)}`;
  return shell({ l, key: 'home', path: routes.home[l], title: t.title, desc: t.desc, body, pieces: true,
    schema: { '@context': 'https://schema.org', '@graph': [business(l), faqSchema(FAQ[l])] } });
};
