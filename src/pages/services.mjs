import { waButton } from '../lib.mjs';
import { routes, shell, closing } from '../shell.mjs';
import { stage } from '../stage.mjs';
import { FOOD } from '../tables.mjs';
import { carte, ramadan, steps, faq, faqSchema, workCard, PROJECTS, packs } from '../blocks.mjs';
import { pageTop, offerRow, offerPair, logoWall, phoneRow, postRow, plans, options, care } from '../parts.mjs';

const B = {
  fr: {
    title: 'Branding à Tunis : logo 300 DT, identité complète 600 DT | HC Agency',
    desc: 'Logo, identité de marque, menu, étiquettes et cartes de visite pour les commerces en Tunisie. Prix fixes, deux propositions, tous les fichiers pour l’imprimeur.',
    h1: 'Un logo que l’on reconnaît, sur l’enseigne comme sur Instagram.',
    lead: 'Nous dessinons votre marque pour les endroits où elle va vraiment vivre : une vitrine, un sac, un menu, un écran de téléphone.',
    cta: 'Parler de votre marque', msg: 'Bonjour HC Agency, je voudrais refaire mon logo ou ma marque. Mon commerce : ',
    how: 'Un logo en sept jours.',
    steps: [['Jour 1', 'Vingt minutes de questions', 'Votre métier, vos clients, trois marques que vous aimez et trois que vous n’aimez pas.'],
            ['Jour 4', 'Deux propositions', 'Montrées sur une enseigne, un imprimé et un profil Instagram, jamais sur une page blanche.'],
            ['Jours 5 et 6', 'Vos retouches', 'Deux séries de changements sur la proposition choisie.'],
            ['Jour 7', 'Tous les fichiers', 'PDF et SVG pour l’imprimeur, PNG pour le téléphone, en couleur, en noir et en blanc.']],
    faq: [['Et si aucune des deux propositions ne me plaît ?', 'Dites-nous pourquoi : c’est souvent là que l’on trouve la bonne. Les deux séries de retouches servent à cela. Une troisième proposition coûte 100 DT.'],
          ['J’ai déjà un logo. Faut-il le changer ?', 'Pas toujours. S’il est lisible en petit et en une seule couleur, nous pouvons le redessiner proprement et bâtir le reste autour.'],
          ['Imprimez-vous les cartes et les menus ?', 'Non. Nous préparons les fichiers et nous pouvons vous conseiller un imprimeur à Tunis. Vous le payez directement, sans marge pour nous.'],
          ['Faites-vous aussi l’arabe ?', 'Oui, le logo peut exister en français et en arabe. Dites-le dès le début, pour que les deux soient dessinés ensemble.']]
  },
  en: {
    title: 'Branding in Tunis: logo 300 DT, full identity 600 DT | HC Agency',
    desc: 'Logo, brand identity, menus, labels and business cards for businesses in Tunisia. Fixed prices, two proposals, every file your printer needs.',
    h1: 'A logo people recognise, on the shopfront and on Instagram.',
    lead: 'We design your brand for the places it will really live: a window, a bag, a menu, a phone screen.',
    cta: 'Talk about your brand', msg: 'Hello HC Agency, I’d like to work on my logo or brand. My business is: ',
    how: 'A logo in seven days.',
    steps: [['Day 1', 'Twenty minutes of questions', 'Your trade, your customers, three brands you like and three you don’t.'],
            ['Day 4', 'Two proposals', 'Shown on a sign, a printed piece and an Instagram profile, never on a blank page.'],
            ['Days 5 and 6', 'Your changes', 'Two rounds of changes on the proposal you pick.'],
            ['Day 7', 'Every file', 'PDF and SVG for the printer, PNG for your phone, in colour, black and white.']],
    faq: [['What if I like neither proposal?', 'Tell us why: that is often how we find the right one. The two rounds of changes are there for this. A third proposal costs 100 DT.'],
          ['I already have a logo. Should I change it?', 'Not always. If it reads well when small and in a single colour, we can redraw it cleanly and build the rest around it.'],
          ['Do you print the cards and menus?', 'No. We prepare the files and can suggest a printer in Tunis. You pay them directly, with no margin for us.'],
          ['Do you also work in Arabic?', 'Yes, your logo can exist in French and Arabic. Tell us at the start, so both are drawn together.']]
  }
};

const timeline = (title, s) => `<section class="sec steps" aria-labelledby="how-h"><div class="wrap"><h2 id="how-h">${title}</h2><ol class="n${s.length}">${s.map(([d, h, p]) => `<li><time>${d}</time><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></div></section>`;

const page = (l, key, t, body, pieces = true) => shell({ l, key, path: routes[key][l], title: t.title, desc: t.desc, body, pieces, schema: { '@context': 'https://schema.org', ...faqSchema(t.faq) } });

export const branding = l => {
  const t = B[l];
  return page(l, 'branding', t, `${pageTop(t.h1, t.lead, waButton(t.cta, t.msg), 1)}
${logoWall()}
<section class="offers"><div class="wrap">${offerRow('logo', l)}${offerRow('identite', l)}${offerRow('menu', l)}${offerRow('emballage', l)}${offerRow('imprime', l)}</div></section>
${timeline(t.how, t.steps)}
${faq(l, t.faq, false)}
${closing(l)}`);
};

const S = {
  fr: {
    title: 'Création de site web à Tunis : 400, 700 ou 1 200 DT | HC Agency',
    desc: 'Sites web pour les commerces en Tunisie, pensés pour le téléphone et pour Google. Trois formules à prix fixe, en ligne en 7 à 21 jours, hébergement à 50 DT par mois.',
    h1: 'Un site qui répond avant que le téléphone sonne.',
    lead: 'Les prix, les horaires, l’adresse, un bouton pour réserver. Vos clients trouvent la réponse en dix secondes, et vous gardez vos mains libres.',
    cta: 'Demander un devis', msg: 'Bonjour HC Agency, je voudrais un site web. Mon commerce : ',
    always: 'Dans chaque site, même le plus petit.',
    facts: [['Lisible d’une main', 'Nous dessinons le téléphone d’abord. Le bouton pour vous écrire est toujours à portée de pouce.'],
            ['Rapide, même en 4G faible', 'Des images légères et rien d’inutile à charger.'],
            ['Compris par Google', 'Titres, horaires, adresse et prix sont écrits en texte, pas dans une image.'],
            ['À vous', 'Le nom de domaine est à votre nom, et vous repartez avec les fichiers quand vous voulez.']],
    careH: 'Après la mise en ligne, l’Entretien.', careP: 'Un site a besoin d’un hébergement, d’un nom de domaine et de quelqu’un à appeler. Trois mois sont offerts avec Professionnel et Premium.',
    optH: 'Ce que l’on peut ajouter.',
    faq: [['Combien de temps faut-il ?', 'Sept jours pour Essentiel, quatorze pour Professionnel, vingt et un pour Premium. Le compte commence quand nous avons l’acompte, vos textes et vos photos.'],
          ['Puis-je changer les prix moi-même ?', 'Écrivez-nous sur WhatsApp, c’est plus rapide. Avec Entretien + contenu, à 100 DT par mois, ces changements sont compris.'],
          ['J’ai déjà Instagram. Pourquoi un site ?', 'Instagram parle à ceux qui vous suivent. Un site répond à ceux qui vous cherchent sur Google sans vous connaître. Et il reste à vous.'],
          ['Faites-vous des boutiques en ligne ?', 'Oui. Une commande reçue sur WhatsApp coûte 300 DT. Le paiement en ligne se fait sur devis, car il demande un compte marchand à votre nom.'],
          ['Peut-on prendre rendez-vous sur le site ?', 'Oui, avec l’agenda en ligne à 150 DT : vos clients voient les créneaux libres et le rendez-vous arrive dans votre calendrier.']]
  },
  en: {
    title: 'Websites in Tunis: 400, 700 or 1,200 DT | HC Agency',
    desc: 'Websites for businesses in Tunisia, designed for phones and for Google. Three fixed-price plans, online in 7 to 21 days, hosting at 50 DT a month.',
    h1: 'A site that answers before the phone rings.',
    lead: 'Prices, hours, address, a button to book. Your customers find the answer in ten seconds, and your hands stay free.',
    cta: 'Ask for a quote', msg: 'Hello HC Agency, I’d like a website. My business is: ',
    always: 'In every site, even the smallest.',
    facts: [['Easy with one hand', 'We design the phone first. The button to reach you is always within thumb’s reach.'],
            ['Fast, even on weak 4G', 'Light images and nothing useless to load.'],
            ['Understood by Google', 'Titles, hours, address and prices are written as text, not hidden in a picture.'],
            ['Yours', 'The domain name is in your name, and you can leave with the files whenever you want.']],
    careH: 'Once it’s online, Care.', careP: 'A site needs hosting, a domain name and someone to call. Three months are included with Professional and Premium.',
    optH: 'What you can add.',
    faq: [['How long does it take?', 'Seven days for Essential, fourteen for Professional, twenty-one for Premium. The count starts once we have the deposit, your texts and your photos.'],
          ['Can I change prices myself?', 'Message us on WhatsApp, it’s faster. With Care + content, at 100 DT a month, those changes are included.'],
          ['I already have Instagram. Why a website?', 'Instagram talks to people who follow you. A website answers people who search on Google without knowing you. And it stays yours.'],
          ['Do you build online shops?', 'Yes. Ordering through WhatsApp costs 300 DT. Online payment is on quote, because it needs a merchant account in your name.'],
          ['Can people book an appointment on the site?', 'Yes, with the online calendar at 150 DT: your customers see the free times and the appointment lands in your calendar.']]
  }
};

export const sites = l => {
  const t = S[l];
  return page(l, 'sites', t, `${pageTop(t.h1, t.lead, waButton(t.cta, t.msg), 2)}
${phoneRow(l)}
<section class="sec"><div class="wrap">${plans(l)}</div></section>
<section class="sec"><div class="wrap"><h2>${t.always}</h2><ul class="facts">${t.facts.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul></div></section>
<section class="sec"><div class="wrap"><h2>${t.careH}</h2><p class="sub">${t.careP}</p><div class="gap">${care(l)}</div></div></section>
<section class="sec tight"><div class="wrap"><h2>${t.optH}</h2>${options(l)}</div></section>
${steps(l)}
${faq(l, t.faq, false)}
${closing(l)}`);
};

const M = {
  fr: {
    title: 'Marketing digital à Tunis : posts, publicité, Google | HC Agency',
    desc: 'Posts Instagram 250 DT par mois, campagne de publicité 150 DT, fiche Google 150 DT. Pour les commerces en Tunisie. Prix fixes et bilan chaque mois.',
    h1: 'Être vu chaque semaine, sans y passer vos soirées.',
    lead: 'Vous envoyez vos photos. Nous préparons les posts, la publicité et votre fiche Google. Rien ne part sans votre accord.',
    cta: 'Parler de votre page', msg: 'Bonjour HC Agency, je voudrais de l’aide pour Instagram, la publicité ou Google. Mon commerce : ',
    monthH: 'Un mois avec le Pack Marketing.', monthP: 'Tout ce que nous faisons, semaine par semaine, pour 450 DT par mois.',
    month: [['Semaine 1', ['Le calendrier du mois, que vous validez', 'Posts 1 et 2', 'Une publication Google']],
            ['Semaine 2', ['Posts 3 et 4', 'Lancement de la campagne', 'Une publication Google']],
            ['Semaine 3', ['Posts 5 et 6', 'Réglage de la campagne', 'Réponses aux nouveaux avis']],
            ['Semaine 4', ['Posts 7 et 8', 'Le bilan : appels, messages, visites', 'Les idées du mois suivant']]],
    noH: 'Ce que nous ne faisons pas.',
    no: ['Acheter des abonnés. Ils ne viendront jamais chez vous.', 'Promettre un nombre de clients. Nous promettons le travail, et nous montrons les chiffres.', 'Répondre aux messages à votre place. Vos clients veulent vous parler.', 'Garder vos accès. Les comptes restent à votre nom.'],
    faq: [['Combien mettre dans la publicité ?', '150 DT suffisent pour un premier essai de deux semaines autour de chez vous. Vous payez Meta directement, et vous voyez chaque dinar dépensé.'],
          ['Comment payer Meta depuis la Tunisie ?', 'Meta ne prend pas les cartes en dinars. Il faut une carte technologique internationale, que vous demandez à votre banque : jusqu’à 1 000 DT par an pour une personne, 10 000 DT pour une société. Si vous n’en avez pas, écrivez-nous avant de commander la campagne.'],
          ['Combien de temps avant de voir un effet ?', 'Une campagne amène des messages en quelques jours. Les posts et la fiche Google demandent plutôt deux à trois mois réguliers. C’est pour cela que les services mensuels commencent par trois mois.'],
          ['Qui fait les photos ?', 'Vous, avec votre téléphone, et nous vous disons quoi prendre. Ou nous, avec la visite photo : une heure, 15 photos retouchées, 120 DT.'],
          ['Faites-vous des vidéos ?', 'Pas pour l’instant. Nous préférons bien faire huit posts que bâcler deux vidéos. Si vous avez déjà des vidéos, nous les programmons avec le reste.']]
  },
  en: {
    title: 'Digital marketing in Tunis: posts, ads, Google | HC Agency',
    desc: 'Instagram posts 250 DT a month, ad campaign 150 DT, Google profile 150 DT. For businesses in Tunisia. Fixed prices and a summary every month.',
    h1: 'Be seen every week, without losing your evenings.',
    lead: 'You send your photos. We prepare the posts, the ads and your Google profile. Nothing goes out without your yes.',
    cta: 'Talk about your page', msg: 'Hello HC Agency, I’d like help with Instagram, ads or Google. My business is: ',
    monthH: 'A month with the Marketing pack.', monthP: 'Everything we do, week by week, for 450 DT a month.',
    month: [['Week 1', ['The month’s calendar, for you to approve', 'Posts 1 and 2', 'One Google update']],
            ['Week 2', ['Posts 3 and 4', 'The campaign starts', 'One Google update']],
            ['Week 3', ['Posts 5 and 6', 'The campaign is adjusted', 'Replies to new reviews']],
            ['Week 4', ['Posts 7 and 8', 'The summary: calls, messages, visits', 'Ideas for the next month']]],
    noH: 'What we don’t do.',
    no: ['Buy followers. They will never visit you.', 'Promise a number of customers. We promise the work, and we show the figures.', 'Answer messages for you. Your customers want to talk to you.', 'Keep your logins. The accounts stay in your name.'],
    faq: [['How much should I put into ads?', '150 DT is enough for a first two-week test around your area. You pay Meta directly, and you see every dinar spent.'],
          ['How do I pay Meta from Tunisia?', 'Meta does not take cards in dinars. You need an international technology card, which you ask your bank for: up to 1,000 DT a year for a person, 10,000 DT for a company. If you don’t have one, write to us before ordering the campaign.'],
          ['How long before I see a difference?', 'A campaign brings messages within days. Posts and the Google profile take two to three steady months. That is why monthly services start with three months.'],
          ['Who takes the photos?', 'You do, with your phone, and we tell you what to shoot. Or we do, with the photo visit: one hour, 15 edited photos, 120 DT.'],
          ['Do you make videos?', 'Not yet. We would rather do eight posts well than rush two videos. If you already have videos, we schedule them with the rest.']]
  }
};

export const marketing = l => {
  const t = M[l];
  return page(l, 'marketing', t, `${pageTop(t.h1, t.lead, waButton(t.cta, t.msg), 3)}
${postRow(l)}
<section class="offers"><div class="wrap">${offerRow('kit', l)}${offerRow('posts8', l)}${offerRow('campagne', l)}${offerRow('google', l)}</div>
<div class="wrap">${offerPair('posts12', 'suivi', l)}</div></section>
<section class="sec" id="marketing"><div class="wrap"><h2>${t.monthH}</h2><p class="sub">${t.monthP}</p><div class="over-light"><ol class="month slab glass lens">${t.month.map(([w, i]) => `<li><h3>${w}</h3><ul>${i.map(x => `<li>${x}</li>`).join('')}</ul></li>`).join('')}</ol></div></div></section>
<section class="sec"><div class="wrap split"><h2>${t.noH}</h2><ul class="no">${t.no.map(x => { const [a, ...b] = x.split('. '); return `<li><strong>${a}.</strong> ${b.join('. ')}</li>`; }).join('')}</ul></div></section>
${faq(l, t.faq, false)}
${closing(l)}`);
};

const F = {
  fr: {
    title: 'Menus, sites web et posts pour restaurants et cafés à Tunis | HC Agency',
    desc: 'Menu 150 DT, site web d’une page 400 DT, posts 250 DT par mois, Pack Ramadan 300 DT. Un studio à Tunis pour les restaurants et cafés.',
    h1: 'Tout ce que vos clients voient avant de goûter.',
    sub: 'Le menu, l’enseigne, le site, les posts. Un seul studio pour les restaurants et cafés de Tunis, avec des prix fixes.',
    a: 'Écrire sur WhatsApp', b: 'Voir la carte', msg: 'Bonjour HC Agency, je vous écris depuis votre page restaurants. Mon restaurant : ',
    wh: 'Trois sites à visiter comme un client.', wp: 'Ces restaurants sont inventés, mais les sites sont en ligne. Ouvrez-les sur votre téléphone, lisez le menu, essayez de réserver.',
    faq: [['Un menu QR, ça vaut combien ?', 'Le QR code seul ne vaut presque rien : des applications le vendent quelques dinars par mois. Ce qui compte, c’est un menu que l’on a envie de lire. Chez nous, la version téléphone et son QR code sont compris dans le menu, à 150 DT.'],
          ['Comment changer un prix sur le menu ?', 'Un message WhatsApp suffit. Avec Entretien + contenu, à 100 DT par mois, vos changements sont compris. Sans abonnement, nous vous donnons un prix avant de toucher à quoi que ce soit.'],
          ['Peut-on réserver une table sur le site ?', 'Oui. La demande arrive sur votre WhatsApp avec le nom, l’heure et le nombre de personnes, et vous confirmez d’un message.'],
          ['Et les plateformes de livraison ?', 'Gardez-les si elles vous amènent des clients. Votre site sert à ceux qui vous connaissent déjà : ils commandent chez vous, sans commission.'],
          ['Que prendre en premier ?', 'Le menu, presque toujours. C’est ce que chaque client lit. Ensuite la fiche Google, puis le site.']]
  },
  en: {
    title: 'Menus, websites and posts for restaurants and cafés in Tunis | HC Agency',
    desc: 'Menu 150 DT, one-page website 400 DT, posts 250 DT a month, Ramadan pack 300 DT. A studio in Tunis for restaurants and cafés.',
    h1: 'Everything your guests see before they taste.',
    sub: 'The menu, the sign, the website, the posts. One studio for restaurants and cafés in Tunis, with fixed prices.',
    a: 'Write on WhatsApp', b: 'See the price list', msg: 'Hello HC Agency, I’m writing from your restaurants page. My restaurant is: ',
    wh: 'Three sites to visit like a guest.', wp: 'These restaurants are invented, but the sites are online. Open them on your phone, read the menu, try to book.',
    faq: [['What is a QR menu worth?', 'The QR code alone is worth almost nothing: apps sell it for a few dinars a month. What matters is a menu people want to read. With us, the phone version and its QR code are included in the menu, at 150 DT.'],
          ['How do I change a price on the menu?', 'One WhatsApp message. With Care + content, at 100 DT a month, your changes are included. Without a plan, we give you a price before touching anything.'],
          ['Can people book a table on the site?', 'Yes. The request reaches your WhatsApp with the name, time and number of guests, and you confirm with a message.'],
          ['What about delivery platforms?', 'Keep them if they bring you customers. Your site is for people who already know you: they order from you, with no commission.'],
          ['What should I start with?', 'The menu, almost always. Every guest reads it. Then the Google profile, then the website.']]
  }
};

export const food = l => {
  const t = F[l], by = s => PROJECTS.find(p => p.slug === s);
  return page(l, 'food', t, `${pageTop(t.h1, t.sub, `${waButton(t.a, t.msg)}<a class="btn ghost" href="#carte-h">${t.b}</a>`, 5)}
<section class="sec">${stage(l, FOOD)}</section>
${carte(l)}
${ramadan(l, false)}
<section class="sec"><div class="wrap"><div class="head"><h2>${t.wh}</h2><p>${t.wp}</p></div><div class="jobs">${['august', 'lumiere', 'nova'].map(s => workCard(by(s), l, 'j-slim j-site', '(max-width: 760px) 100vw, 34vw')).join('')}</div></div></section>
${faq(l, t.faq)}
${closing(l)}`);
};

export { packs };
