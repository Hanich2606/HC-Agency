// The portfolio: an index, one page per project, and the eight demonstration
// businesses. Every page says that the brands are invented.
import { offer, money, perMonth, waButton, img } from '../lib.mjs';
import { routes, shell, closing } from '../shell.mjs';
import { PROJECTS, EIGHT, workGrid } from '../blocks.mjs';
import { pageTop, logoWall } from '../parts.mjs';
import { still } from '../stage.mjs';
import { TABLES } from '../tables.mjs';

const p = id => [...offer.brand, ...offer.sites, ...offer.marketing, ...offer.options].find(x => x.id === id);
const once = (l, ...ids) => money(ids.reduce((n, id) => n + (p(id).launch ?? p(id).price), 0), l);

const T = {
  fr: {
    title: 'Réalisations : logos, sites web et posts | HC Agency, Tunis',
    desc: 'Sites de restaurants à ouvrir sur votre téléphone, identités de marque, logos et posts. Des projets de démonstration, annoncés comme tels.',
    h1: 'Cinq projets, aucun faux client.',
    lead: 'HC Agency démarre. Ces marques sont inventées et chaque page le dit. Le travail, lui, est bien réel : les sites sont en ligne, ouvrez-les et cliquez partout.',
    eightH: 'Et huit commerces de démonstration.', eightP: 'Un restaurant, un café, un salon, une boutique, une maison d’hôtes. Chacun a son logo, son menu ou sa liste de prix, son site et ses posts.', eightA: 'Voir les huit commerces',
    trade: 'Commerce', work: 'Travail', client: 'Client', none: 'Aucun, c’est une marque inventée', cost: 'Un projet comme celui-ci', live: 'Ouvrir le site', liveNote: 'Le site s’ouvre dans un nouvel onglet, en anglais.', want: 'Demander la même chose', next: 'Projet suivant',
    msg: n => `Bonjour HC Agency, j’ai vu le projet ${n} et je voudrais quelque chose de ce genre. Mon commerce : `
  },
  en: {
    title: 'Work: logos, websites and posts | HC Agency, Tunis',
    desc: 'Restaurant websites to open on your phone, brand identities, logos and posts. Demonstration projects, clearly labelled as such.',
    h1: 'Five projects, no fake clients.',
    lead: 'HC Agency is new. These brands are invented and every page says so. The work itself is real: the sites are online, so open them and click everywhere.',
    eightH: 'And eight demonstration businesses.', eightP: 'A restaurant, a café, a salon, a shop, a guest house. Each has its logo, its menu or price list, its website and its posts.', eightA: 'See the eight businesses',
    trade: 'Business', work: 'Work', client: 'Client', none: 'None, this is an invented brand', cost: 'A project like this one', live: 'Open the website', liveNote: 'The site opens in a new tab.', want: 'Ask for the same', next: 'Next project',
    msg: n => `Hello HC Agency, I’ve seen the ${n} project and I’d like something similar. My business is: `
  }
};

export const work = l => {
  const t = T[l];
  return shell({ l, key: 'work', path: routes.work[l], title: t.title, desc: t.desc, pieces: true, body: `${pageTop(t.h1, t.lead)}
<section class="work-all"><div class="wrap">${workGrid(l)}</div></section>
<section class="eight" aria-labelledby="eight-h">
  <div class="wrap split"><h2 id="eight-h">${t.eightH}</h2><div><p class="sub">${t.eightP}</p><p class="after"><a class="more" href="${routes.work[l]}/${EIGHT[l].slug}">${t.eightA}</a></p></div></div>
  ${logoWall()}
</section>
${closing(l)}` });
};

// What each project had to solve, and what we chose.
const CASES = {
  oreya: { second: ['/img/work/oreya-logos', 1400, 1400], cost: l => `${once(l, 'identite', 'emballage')}`,
    fr: { trade: 'Soins naturels pour les cheveux', work: 'Logo, identité, emballage, cartes', costNote: 'Identité complète et un emballage',
      lead: 'Une marque de soins inspirée de la Méditerranée. Elle devait tenir aussi bien sur une petite étiquette que sur un grand sac.',
      alt2: 'Les versions du logo ORÉYA : monogramme, lettre seule et nom complet.',
      text: [['Deux lettres qui se tiennent', 'Le O et le R forment un monogramme. Il signe le coin d’une boîte, un papier de soie ou une photo de profil, là où le nom entier deviendrait illisible.'],
             ['Une seule couleur, et du papier', 'Un doré sourd sur des blancs chauds. Pas de feuille, pas de goutte d’huile : la matière du papier suffit à dire « naturel ».'],
             ['Cinq supports, une seule main', 'Sac, boîte, carte de visite, étiquette et papier de soie ont été dessinés ensemble. Posés sur la même table, ils se reconnaissent.']] },
    en: { trade: 'Natural haircare', work: 'Logo, identity, packaging, cards', costNote: 'Full identity and one piece of packaging',
      lead: 'A haircare brand inspired by the Mediterranean. It had to work on a small label as well as on a large bag.',
      alt2: 'The versions of the ORÉYA logo: monogram, single letter and full name.',
      text: [['Two letters that hold together', 'The O and the R form a monogram. It signs the corner of a box, a sheet of tissue paper or a profile photo, where the full name would be too small to read.'],
             ['One colour, and paper', 'A muted gold on warm whites. No leaf, no drop of oil: the feel of the paper is enough to say “natural”.'],
             ['Five pieces, one hand', 'Bag, box, business card, tag and tissue paper were designed together. On the same table, they recognise each other.']] } },
  fresq: { second: ['/img/work/fresq-logos', 1400, 1400], cost: l => money(p('logo').launch, l), plus: l => perMonth(p('posts8').launch, l),
    fr: { trade: 'Bar à jus', work: 'Logo et posts', costNote: 'Le logo, puis les posts à',
      lead: 'Un bar à jus. Le logo devait se reconnaître sur un gobelet, de loin et en une seule couleur.',
      alt2: 'Les versions du logo FRESQ : complet, mot seul, lettre seule et orange.',
      text: [['Le Q est une orange', 'La tranche d’orange prend la place du Q. Seule, elle devient la photo de profil, l’autocollant ou le tampon de la carte de fidélité.'],
             ['Quatre versions, quatre usages', 'Le logo complet pour l’enseigne, le mot seul pour le ticket, la lettre pour les petits formats et l’orange pour les réseaux.'],
             ['Des posts pour les jours sans photo', 'Trois mots, deux oranges, un fond uni. Ce genre de post se prépare à l’avance et remplit la page quand il n’y a rien à photographier.']] },
    en: { trade: 'Juice bar', work: 'Logo and posts', costNote: 'The logo, then posts at',
      lead: 'A juice bar. The logo had to be recognised on a cup, from a distance and in a single colour.',
      alt2: 'The versions of the FRESQ logo: full, word only, letter only and orange.',
      text: [['The Q is an orange', 'A slice of orange takes the place of the Q. On its own it becomes the profile photo, the sticker or the loyalty card stamp.'],
             ['Four versions, four uses', 'The full logo for the shopfront, the word for the receipt, the letter for small sizes and the orange for social media.'],
             ['Posts for days without a photo', 'Three words, two oranges, a plain background. This kind of post is prepared in advance and fills the page when there is nothing to photograph.']] } },
  august: { second: ['/img/work/august-2', 1600, 870], cost: l => once(l, 'professionnel'),
    fr: { trade: 'Restaurant de quartier', work: 'Site web, menu, réservation', costNote: 'Site Professionnel',
      lead: 'Un restaurant de quartier qui change de carte chaque semaine. Le site devait donner envie de réserver avant même de lire le menu.',
      alt2: 'Le formulaire de réservation du site August, avec la date, l’heure et le nombre de personnes.',
      text: [['Une photo qui fait entrer', 'La salle remplit l’écran, avec deux boutons : réserver ou lire le menu. Le reste peut attendre.'],
             ['Un menu écrit, pas photographié', 'Cinq familles de plats, des prix alignés, des repères pour les plats végétariens, sans gluten ou épicés. C’est du texte, donc Google le lit aussi.'],
             ['Une réservation sans téléphone', 'Nom, date, heure, nombre de personnes. Dans cette démonstration, la demande ne part nulle part. Chez un client, elle arrive sur WhatsApp ou par email.']] },
    en: { trade: 'Neighbourhood restaurant', work: 'Website, menu, booking', costNote: 'Professional site',
      lead: 'A neighbourhood restaurant whose menu changes every week. The site had to make people want to book before they even read the menu.',
      alt2: 'The booking form on the August website, with date, time and number of guests.',
      text: [['A photo that lets you in', 'The dining room fills the screen, with two buttons: book or read the menu. Everything else can wait.'],
             ['A menu that is written, not photographed', 'Five groups of dishes, aligned prices, marks for vegetarian, gluten-free or spicy dishes. It is text, so Google reads it too.'],
             ['Booking without a phone call', 'Name, date, time, number of guests. In this demonstration the request goes nowhere. For a client, it lands on WhatsApp or by email.']] } },
  lumiere: { second: ['/img/work/lumiere-2', 1600, 870], cost: l => once(l, 'professionnel', 'page'),
    fr: { trade: 'Cuisine au feu de bois', work: 'Site web de six pages', costNote: 'Site Professionnel et une page de plus',
      lead: 'Une cuisine au feu de bois, un décor sombre et une seule couleur : le doré des braises.',
      alt2: 'La page du site Lumière qui raconte la soirée, de l’accueil au dessert.',
      text: [['L’ambiance avant la liste', 'Le fond presque noir laisse la lumière aux plats. Le doré est réservé à ce qui se touche : réserver, voir le menu.'],
             ['La première question, en premier', '« Ouvert ce soir, de 17 h à 23 h » : c’est la première ligne du site, avec le numéro de téléphone. Personne n’a besoin de chercher.'],
             ['Six pages, un seul bouton', 'Histoire, menu, soirée, galerie, adresse : où que l’on soit, le bouton de réservation reste en haut de l’écran.']] },
    en: { trade: 'Open-fire kitchen', work: 'Six-page website', costNote: 'Professional site and one extra page',
      lead: 'Cooking over a wood fire, a dark setting and a single colour: the gold of the embers.',
      alt2: 'The Lumière page that describes the evening, from welcome to dessert.',
      text: [['Mood before the list', 'The near-black background leaves the light to the dishes. Gold is kept for what you can tap: book, see the menu.'],
             ['The first question, first', '“Open tonight, 5 pm to 11 pm” is the first line of the site, next to the phone number. Nobody has to look for it.'],
             ['Six pages, one button', 'Story, menu, evening, gallery, address: wherever you are, the booking button stays at the top of the screen.']] } },
  nova: { second: ['/img/work/nova-2', 1600, 870], cost: l => once(l, 'premium'),
    fr: { trade: 'Restaurant de saison', work: 'Site web en deux langues', costNote: 'Site Premium',
      lead: 'Un restaurant qui reçoit autant d’habitués que de voyageurs. Son site parle français et anglais.',
      alt2: 'La page du site Nõva qui présente la cuisine, la technique et l’accueil.',
      text: [['La langue en un geste', 'Le choix entre français et anglais est dans l’en-tête, sur chaque page. Le client ne cherche pas, et il ne repart pas.'],
             ['WhatsApp à portée de pouce', 'Le bouton reste en bas de l’écran pendant toute la visite. En Tunisie, c’est là que les réservations se font vraiment.'],
             ['Cinq pages courtes', 'Accueil, menu, histoire, galerie, contact. Chacune répond à une question, puis propose de réserver.']] },
    en: { trade: 'Seasonal restaurant', work: 'Two-language website', costNote: 'Premium site',
      lead: 'A restaurant that welcomes as many regulars as travellers. Its site speaks French and English.',
      alt2: 'The Nõva page that presents the kitchen, the technique and the welcome.',
      text: [['Language in one tap', 'The choice between French and English sits in the header, on every page. Guests don’t search, and they don’t leave.'],
             ['WhatsApp within thumb’s reach', 'The button stays at the bottom of the screen during the whole visit. In Tunisia, that is where bookings really happen.'],
             ['Five short pages', 'Home, menu, story, gallery, contact. Each answers one question, then offers to book.']] } }
};

const ORDER = ['oreya', 'fresq', 'august', 'lumiere', 'nova'];
export const caseSlugs = ORDER;

export const project = slug => l => {
  const t = T[l], o = l === 'fr' ? 'en' : 'fr', x = PROJECTS.find(q => q.slug === slug), c = CASES[slug], k = c[l], n = x[l].name;
  const nx = PROJECTS.find(q => q.slug === ORDER[(ORDER.indexOf(slug) + 1) % ORDER.length]);
  const square = slug === 'fresq';
  const [src2, w2, h2] = c.second;
  const body = `${pageTop(n, k.lead)}
<div class="wrap"><div class="case${square ? ' sq' : ''}">${square
    ? `${img(x.img + '.webp', x[l].alt, 1200, 1200, { lazy: false })}${img(src2 + '.webp', k.alt2, w2, h2, { lazy: false })}`
    : img(x.img + '.webp', x[l].alt, x.w, x.h, { small: x.img + '-s.webp', sizes: '(max-width: 1440px) 92vw, 1312px', lazy: false })}</div></div>
<section class="sec case-t"><div class="wrap">
  <dl><div><dt>${t.client}</dt><dd>${t.none}</dd></div><div><dt>${t.trade}</dt><dd>${k.trade}</dd></div><div><dt>${t.work}</dt><dd>${k.work}</dd></div>
  <div><dt>${t.cost}</dt><dd><b>${c.cost(l)}</b>${k.costNote}${c.plus ? ` ${c.plus(l)}` : ''}</dd></div></dl>
  <div class="case-r">${k.text.map(([h, q]) => `<h2>${h}</h2><p>${q}</p>`).join('')}
    <div class="acts">${x.live ? `<a class="btn" href="${x.live}" target="_blank" rel="noopener">${t.live}</a>` : ''}${waButton(t.want, t.msg(n), x.live ? 'btn ghost' : 'btn')}</div>${x.live ? `<p class="small">${t.liveNote}</p>` : ''}
  </div>
</div></section>
${square ? '' : `<div class="wrap"><div class="case${slug === 'oreya' ? ' mid' : ''}">${img(src2 + '.webp', k.alt2, w2, h2, slug === 'oreya' ? {} : { small: src2 + '-s.webp', sizes: '(max-width: 1440px) 92vw, 1312px' })}</div></div>`}
<a class="next" href="${routes.work[l]}/${nx.slug}"><span class="wrap"><small>${t.next}</small><strong>${nx[l].name}</strong><span>${nx[l].kind}</span></span></a>
${closing(l)}`;
  return shell({ l, key: 'work', path: `${routes.work[l]}/${slug}`, alt: `${routes.work[o]}/${slug}`, title: `${n}, ${x[l].kind.toLowerCase()} | HC Agency`, desc: k.lead, body, og: x.w ? x.img.replace('/img/work/', '/img/work/') + '.webp' : undefined });
};

// The eight businesses: name, trade, and the one idea behind each brand.
const BRANDS = {
  fr: {
    title: 'Huit commerces, huit caractères | HC Agency', h1: 'Huit commerces, huit caractères.',
    desc: 'Restaurant, café, salon de beauté, boutique, maison d’hôtes, fast-food : huit marques complètes, inventées par HC Agency pour montrer ce que nous faisons.',
    lead: 'Pour chacun, nous avons dessiné le logo, le menu ou la liste de prix, le site et un post. Les commerces sont inventés et les photos sont des images de synthèse. Tout le reste est notre travail.',
    each: 'Logo, menu, site et posts', msg: 'Bonjour HC Agency, j’ai vu vos huit commerces de démonstration. Mon commerce : ', cta: 'Imaginer le mien',
    poisson: ['Bouri', 'Restaurant de poisson', 'Le bleu des barques, le jaune du citron, et un poisson que l’on reconnaît même sur un tampon.'],
    cafe: ['KÀFÉNA', 'Café', 'Une tasse vue du dessus. Elle devient le logo, le cachet de la carte de fidélité et la photo de profil.'],
    salon: ['mochta', 'Salon de coiffure', 'Mochta, c’est le peigne. Ses dents deviennent un motif qui court sur la carte, la vitrine et la liste de prix.'],
    boutique: ['Fakhar', 'Boutique de céramique', 'Fakhar, c’est la poterie. Le vert émaillé de Nabeul, du rose, et l’étoile que l’on trouve au fond des bols.'],
    maison: ['Dar Hbaq', 'Maison d’hôtes', 'Une porte pour logo. Le turquoise des volets et le corail des bougainvilliers font le reste.'],
    soir: ['GHABA', 'Table du soir', 'Ghaba, c’est la forêt. Un vert de nuit, des lettres gravées et une carte qui tient en quelques lignes.'],
    rapide: ['Harr!', 'Fast-food', 'Harr, c’est piquant. Des lettres gonflées, un piment, du jaune et du rouge : on a compris avant de lire.'],
    iftar: ['Lamma', 'Restaurant familial', 'Lamma, لمّة, c’est la famille réunie. Le logo existe en français et en arabe, dessinés ensemble.']
  },
  en: {
    title: 'Eight businesses, eight characters | HC Agency', h1: 'Eight businesses, eight characters.',
    desc: 'Restaurant, café, beauty salon, shop, guest house, fast food: eight complete brands, invented by HC Agency to show what we do.',
    lead: 'For each one we designed the logo, the menu or price list, the website and a post. The businesses are invented and the photos are computer-generated. Everything else is our work.',
    each: 'Logo, menu, website and posts', msg: 'Hello HC Agency, I’ve seen your eight demonstration businesses. My business is: ', cta: 'Imagine mine',
    poisson: ['Bouri', 'Fish restaurant', 'The blue of the boats, the yellow of a lemon, and a fish you recognise even on a rubber stamp.'],
    cafe: ['KÀFÉNA', 'Café', 'A cup seen from above. It becomes the logo, the loyalty card stamp and the profile photo.'],
    salon: ['mochta', 'Hair salon', 'Mochta means comb. Its teeth become a pattern that runs along the card, the window and the price list.'],
    boutique: ['Fakhar', 'Ceramics shop', 'Fakhar means pottery. The glazed green of Nabeul, some pink, and the star you find at the bottom of a bowl.'],
    maison: ['Dar Hbaq', 'Guest house', 'A door for a logo. The turquoise of the shutters and the coral of the bougainvillea do the rest.'],
    soir: ['GHABA', 'Evening restaurant', 'Ghaba means forest. A night green, engraved letters and a menu that fits in a few lines.'],
    rapide: ['Harr!', 'Fast food', 'Harr means hot. Puffed-up letters, a chilli, yellow and red: you get it before you read it.'],
    iftar: ['Lamma', 'Family restaurant', 'Lamma, لمّة, is the family gathered together. The logo exists in French and Arabic, drawn as a pair.']
  }
};

export const eight = l => {
  const t = BRANDS[l], o = l === 'fr' ? 'en' : 'fr';
  return shell({ l, key: 'work', path: `${routes.work[l]}/${EIGHT[l].slug}`, alt: `${routes.work[o]}/${EIGHT[o].slug}`, title: t.title, desc: t.desc, pieces: true, body: `${pageTop(t.h1, t.lead, waButton(t.cta, t.msg))}
${['poisson', 'salon', 'cafe', 'boutique', 'maison', 'rapide', 'soir', 'iftar'].map(id => { const b = TABLES.find(x => x.id === id), [n, kind, why] = t[id]; return `<section class="brand" aria-labelledby="b-${id}">${still(b, l)}<div class="wrap brand-t"><h2 id="b-${id}">${n}</h2><p class="brand-k">${kind}</p><p>${why}</p></div></section>`; }).join('\n')}
${closing(l)}` });
};
