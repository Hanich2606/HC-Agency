// The demonstration businesses shown at the top of the home page, on the page for
// restaurants and on the work page. Every one is invented: they show what one
// studio can make for one place (logo, menu or price list, website, posts).
// Text is short on purpose, because these pieces are drawn small.

const fish = '<svg viewBox="0 0 64 40" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M2 20C10 6 32 2 46 17L61 5c-2 9-2 21 0 30L46 23C32 38 10 34 2 20Zm11-5a3 3 0 1 0 .01 0ZM24 9c4 7 4 15 0 22l3-.6c4-7 4-14 0-20.8Z"/></svg>';
const cup = '<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M28 6a26 26 0 0 1 25.5 21H64v10H53.5A26 26 0 1 1 28 6Zm0 7a19 19 0 1 0 0 38 19 19 0 0 0 0-38Z"/><circle cx="28" cy="32" r="12.5" fill="currentColor"/></svg>';
const trees = '<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="M30.5 2h3v56h-3zM20 14h3v44h-3zM41 14h3v44h-3zM9.5 28h3v30h-3zM51.5 28h3v30h-3zM4 60h56v2H4z"/></svg>';
const chili = '<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="M44 4c3 0 5 3 4 6l-2 5c9 3 13 12 10 21C51 51 32 61 8 60c18-5 25-15 26-30 0-8 3-14 8-16l1-10Z"/></svg>';
const star = '<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="m32 1 9 9h13v13l9 9-9 9v13H41l-9 9-9-9H10V41l-9-9 9-9V10h13zM32 16 20.7 20.7 16 32l4.7 11.3L32 48l11.3-4.7L48 32l-4.7-11.3z"/></svg>';

const comb = '<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="M4 10h56v13h-4.5v31a2.75 2.75 0 0 1-5.5 0V23h-4.6v34a2.75 2.75 0 0 1-5.5 0V23h-4.6v35.5a2.75 2.75 0 0 1-5.5 0V23h-4.6v34a2.75 2.75 0 0 1-5.5 0V23h-4.6v31a2.75 2.75 0 0 1-5.5 0V23H8.6V46a2.3 2.3 0 0 1-4.6 0z"/></svg>';
const bowl = '<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M32 3a29 29 0 1 0 0 58 29 29 0 0 0 0-58Zm0 5a24 24 0 1 1 0 48 24 24 0 0 1 0-48Z"/><path fill="currentColor" d="M32 13c5 6 5 13 0 19-5-6-5-13 0-19Zm0 38c-5-6-5-13 0-19 5 6 5 13 0 19ZM13 32c6-5 13-5 19 0-6 5-13 5-19 0Zm38 0c-6 5-13 5-19 0 6-5 13-5 19 0ZM18.600 18.600c7.800.7 12.700 5.600 13.400 13.400-7.800-.7-12.700-5.600-13.400-13.400Zm26.800 26.800c-7.800-.7-12.700-5.600-13.400-13.400 7.800.7 12.700 5.600 13.400 13.400Zm-26.800 0c.7-7.800 5.600-12.700 13.400-13.400-.7 7.800-5.600 12.700-13.400 13.400Zm26.800-26.800c-.7 7.800-5.600 12.700-13.400 13.400.7-7.800 5.600-12.700 13.400-13.400Z"/></svg>';
const door = '<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M6 61V29C6 14 17 3 32 3s26 11 26 26v32H6Zm8-6h15V26H15.100C14.400 27 14 28 14 29v26Zm21 0h15V29c0-1-.4-2-1.100-3H35v29ZM18 20h28C42.500 14 37.600 11 32 11s-10.500 3-14 9Z"/><circle cx="25" cy="42" r="2.600" fill="currentColor"/><circle cx="39" cy="42" r="2.600" fill="currentColor"/></svg>';

export const TABLES = [
  {
    id: 'poisson', brand: 'Bouri', mark: fish,
    fr: {
      tab: 'Restaurant', kind: 'Poisson et grillades',
      alt: 'Un loup grillé sur une table en bois bleu, avec le menu, la carte, le site et un post du restaurant Bouri.',
      menu: [['Pour commencer', [['Salade méchouia', '12'], ['Brik au thon', '7'], ['Soupe de poisson', '14'], ['Calamars frits', '26']]],
             ['Au gril', [['Loup', '38'], ['Daurade', '36'], ['Rouget', '34'], ['Crevettes royales', '48']]]],
      foot: 'Le poisson change chaque matin. Demandez l’ardoise.',
      title: 'Le poisson du matin, grillé le midi.', cta: 'Réserver une table', hours: 'Ouvert, 12h à 23h',
      links: ['Menu', 'Itinéraire', 'Appeler'],
      post: 'Loup au charbon', caption: 'Arrivé ce matin, au gril à midi. Réservez en message.'
    },
    en: {
      tab: 'Restaurant', kind: 'Fish and grill',
      alt: 'A grilled sea bass on a blue wooden table, with the menu, card, website and post of a restaurant called Bouri.',
      menu: [['To start', [['Grilled pepper salad', '12'], ['Tuna brik', '7'], ['Fish soup', '14'], ['Fried calamari', '26']]],
             ['From the grill', [['Sea bass', '38'], ['Sea bream', '36'], ['Red mullet', '34'], ['King prawns', '48']]]],
      foot: 'The catch changes every morning. Ask for the board.',
      title: 'This morning’s catch, grilled at noon.', cta: 'Book a table', hours: 'Open, 12:00 to 23:00',
      links: ['Menu', 'Directions', 'Call'],
      post: 'Charcoal sea bass', caption: 'In this morning, on the grill at noon. Message us to book.'
    }
  },
  {
    id: 'cafe', brand: 'KÀFÉNA', mark: cup,
    fr: {
      tab: 'Café', kind: 'Café de spécialité',
      alt: 'Un cappuccino et des makroudhs sur une table abricot, avec le menu, le sous-verre, le site et un post du café KÀFÉNA.',
      menu: [['Chaud', [['Espresso', '3,5'], ['Cappuccino', '6'], ['Latte noisette', '8'], ['Thé aux pignons', '7']]],
             ['À croquer', [['Makroudh, les trois', '5'], ['Cake à l’orange', '8'], ['Tartine huile d’olive', '9']]]],
      foot: 'Torréfié à Tunis, chaque semaine.',
      title: 'Votre café du matin, déjà prêt.', cta: 'Voir le menu', hours: 'Ouvert, 7h à 22h',
      links: ['Menu', 'Itinéraire', 'Instagram'],
      post: 'Makroudh maison', caption: 'Sortis du four à 8h. Rarement là à midi.'
    },
    en: {
      tab: 'Café', kind: 'Speciality coffee',
      alt: 'A cappuccino and date pastries on an apricot table, with the menu, coaster, website and post of a café called KÀFÉNA.',
      menu: [['Hot', [['Espresso', '3.5'], ['Cappuccino', '6'], ['Hazelnut latte', '8'], ['Pine nut tea', '7']]],
             ['To nibble', [['Makroudh, three', '5'], ['Orange cake', '8'], ['Olive oil toast', '9']]]],
      foot: 'Roasted in Tunis, every week.',
      title: 'Your morning coffee, ready.', cta: 'See the menu', hours: 'Open, 7:00 to 22:00',
      links: ['Menu', 'Directions', 'Instagram'],
      post: 'Homemade makroudh', caption: 'Out of the oven at 8. Rarely still here at noon.'
    }
  },
  {
    id: 'soir', brand: 'GHABA', mark: trees,
    fr: {
      tab: 'Table du soir', kind: 'Cuisine au feu de bois',
      alt: 'Un filet de bœuf grillé sur une nappe verte, avec le menu, la carte, le site et un post du restaurant Ghaba.',
      menu: [['Premiers feux', [['Carottes à la braise', '19'], ['Poulpe, citron brûlé', '42'], ['Pain au levain, beurre fumé', '9']]],
             ['Le foyer', [['Filet de bœuf, jus au thym', '64'], ['Épaule d’agneau', '58'], ['Mérou en feuille', '62']]]],
      foot: 'Service du soir, du mardi au dimanche.',
      title: 'Ici, tout passe par le feu.', cta: 'Réserver pour ce soir', hours: 'Dès 19h30',
      links: ['Menu', 'Événements', 'Accès'],
      post: 'Samedi, au feu', caption: 'Il reste six tables pour samedi soir.'
    },
    en: {
      tab: 'Evening dining', kind: 'Wood-fired kitchen',
      alt: 'Grilled beef fillet on a green tablecloth, with the menu, card, website and post of a restaurant called Ghaba.',
      menu: [['First fires', [['Ember-roasted carrots', '19'], ['Octopus, burnt lemon', '42'], ['Sourdough, smoked butter', '9']]],
             ['The hearth', [['Beef fillet, thyme jus', '64'], ['Lamb shoulder', '58'], ['Grouper in leaf', '62']]]],
      foot: 'Dinner, Tuesday to Sunday.',
      title: 'Everything here meets the fire.', cta: 'Book for tonight', hours: 'From 19:30',
      links: ['Menu', 'Events', 'Find us'],
      post: 'Saturday, by the fire', caption: 'Six tables left for Saturday night.'
    }
  },
  {
    id: 'rapide', brand: 'Harr!', mark: chili,
    fr: {
      tab: 'Fast-food', kind: 'Fricassés et frites',
      alt: 'Des fricassés et des frites sur une table jaune, avec le menu, l’autocollant, le site et un post du fast-food Harr!',
      menu: [['Fricassés', [['Thon, œuf, olive', '3,5'], ['Double harissa', '4'], ['Merguez', '4,5']]],
             ['Avec', [['Frites au cumin', '4'], ['Citronnade', '3,5'], ['Box : 4 fricassés, frites', '17']]]],
      foot: 'Ça pique. C’est normal.',
      title: 'Ça pique. C’est normal.', cta: 'Commander', hours: 'Prêt en 10 minutes',
      links: ['Menu', 'Box', 'Livraison'],
      post: 'Double harissa', caption: 'Combien de bouchées avant le verre d’eau ?'
    },
    en: {
      tab: 'Fast food', kind: 'Fricassés and fries',
      alt: 'Fricassé sandwiches and fries on a yellow table, with the menu, sticker, website and post of a fast-food place called Harr!',
      menu: [['Fricassés', [['Tuna, egg, olive', '3.5'], ['Double harissa', '4'], ['Merguez', '4.5']]],
             ['With', [['Cumin fries', '4'], ['Lemonade', '3.5'], ['Box: 4 fricassés, fries', '17']]]],
      foot: 'It burns. That’s normal.',
      title: 'It burns. That’s normal.', cta: 'Order now', hours: 'Ready in 10 minutes',
      links: ['Menu', 'Box', 'Delivery'],
      post: 'Double harissa', caption: 'How many bites before the glass of water?'
    }
  },
  {
    id: 'iftar', brand: 'Lamma', ar: 'لمّة', mark: star,
    fr: {
      tab: 'Iftar', kind: 'Table de Ramadan',
      alt: 'Une chorba, un brik et des dattes sur une nappe bleu nuit, avec le menu iftar, la carte, le site et un post du restaurant Lamma.',
      menu: [['Menu iftar', [['Dattes et lben', ''], ['Chorba frik', ''], ['Brik à l’œuf', ''], ['Salade méchouia', ''], ['Couscous à l’agneau', ''], ['Zlabia et thé', '']]]],
      price: '65 DT par personne',
      foot: 'Réservez avant 16h.',
      title: 'La table est prête à l’adhan.', cta: 'Réserver l’iftar', hours: 'Tous les soirs de Ramadan',
      links: ['Menu iftar', 'Horaires', 'Appeler'],
      post: 'Iftar en famille', caption: 'Réservez avant 16h, on garde la table.'
    },
    en: {
      tab: 'Iftar', kind: 'Ramadan table',
      alt: 'Chorba, brik and dates on a midnight blue cloth, with the iftar menu, card, website and post of a restaurant called Lamma.',
      menu: [['Iftar menu', [['Dates and buttermilk', ''], ['Chorba frik', ''], ['Egg brik', ''], ['Grilled pepper salad', ''], ['Lamb couscous', ''], ['Zlabia and tea', '']]]],
      price: '65 DT per person',
      foot: 'Book before 16:00.',
      title: 'The table is set at the adhan.', cta: 'Book iftar', hours: 'Every evening of Ramadan',
      links: ['Iftar menu', 'Hours', 'Call'],
      post: 'Iftar together', caption: 'Book before 16:00 and we’ll hold the table.'
    }
  },
  {
    id: 'salon', brand: 'mochta', mark: comb,
    fr: {
      tab: 'Salon de beauté', kind: 'Coiffure et soins',
      alt: 'Un peigne, des ciseaux, un miroir et du jasmin sur un comptoir vert, avec la carte des soins, la carte de visite, le site et un post du salon mochta.',
      menu: [['Cheveux', [['Coupe et brushing', '45'], ['Coloration', '120'], ['Lissage doux', '180'], ['Coiffure de mariée', '350']]],
             ['Mains et visage', [['Manucure', '35'], ['Soin du visage', '70'], ['Henné', '60']]]],
      foot: 'Sur rendez-vous, du mardi au dimanche.',
      title: 'Votre coupe, à l’heure.', cta: 'Prendre rendez-vous', hours: 'Mardi à dimanche, 9h à 19h',
      links: ['Soins', 'Équipe', 'Itinéraire'],
      post: 'Avant le grand jour', caption: 'L’essai coiffure se fait un mois avant. Écrivez-nous.'
    },
    en: {
      tab: 'Beauty salon', kind: 'Hair and beauty',
      alt: 'A comb, scissors, a mirror and jasmine on a green counter, with the price list, card, website and post of a salon called mochta.',
      menu: [['Hair', [['Cut and blow-dry', '45'], ['Colour', '120'], ['Gentle straightening', '180'], ['Bridal hair', '350']]],
             ['Hands and face', [['Manicure', '35'], ['Facial', '70'], ['Henna', '60']]]],
      foot: 'By appointment, Tuesday to Sunday.',
      title: 'Your cut, on time.', cta: 'Book a time', hours: 'Tuesday to Sunday, 9:00 to 19:00',
      links: ['Prices', 'Team', 'Directions'],
      post: 'Before the big day', caption: 'Hair trials happen a month before. Message us.'
    }
  },
  {
    id: 'boutique', brand: 'Fakhar', mark: bowl,
    fr: {
      tab: 'Boutique', kind: 'Poterie de Nabeul',
      alt: 'Un bol vert, une tasse et du papier rose sur une nappe bordeaux, avec le catalogue, l’étiquette, le site et un post de la boutique Fakhar.',
      menu: [['Bols', [['Grand bol peint', '89'], ['Petit bol', '45'], ['Tasse émaillée', '28']]],
             ['Table', [['Assiette rose', '38'], ['Assiette verte', '42'], ['Cuillère en olivier', '18']]]],
      foot: 'Chaque pièce est tournée à la main.',
      title: 'Tourné à la main, émaillé deux fois.', cta: 'Voir la collection', hours: 'Livraison en Tunisie',
      links: ['Bols', 'Assiettes', 'Cadeaux'],
      post: 'Le vert de Nabeul', caption: 'La dernière fournée est sortie. Il reste neuf bols.'
    },
    en: {
      tab: 'Shop', kind: 'Pottery from Nabeul',
      alt: 'A green bowl, a cup and pink paper on a burgundy cloth, with the catalogue, tag, website and post of a shop called Fakhar.',
      menu: [['Bowls', [['Large painted bowl', '89'], ['Small bowl', '45'], ['Glazed cup', '28']]],
             ['Table', [['Pink plate', '38'], ['Green plate', '42'], ['Olive wood spoon', '18']]]],
      foot: 'Every piece is thrown by hand.',
      title: 'Thrown by hand, glazed twice.', cta: 'See the collection', hours: 'Delivery across Tunisia',
      links: ['Bowls', 'Plates', 'Gifts'],
      post: 'Nabeul green', caption: 'The last batch is out of the kiln. Nine bowls left.'
    }
  },
  {
    id: 'maison', brand: 'Dar Hbaq', mark: door,
    fr: {
      tab: 'Maison d’hôtes', kind: 'Maison d’hôtes',
      alt: 'Un chapeau, une clé et un thé à la menthe sur une table turquoise, avec la liste des chambres, le porte-clés, le site et un post de la maison Dar Hbaq.',
      menu: [['Les chambres', [['Chambre patio', '210'], ['Chambre terrasse', '260'], ['Suite jardin', '340']]],
             ['En plus', [['Dîner à la table commune', '55'], ['Hammam', '40'], ['Transfert aéroport', '45']]]],
      foot: 'Prix par nuit, petit déjeuner compris.',
      title: 'Le jardin, la mer, et rien d’autre.', cta: 'Réserver une nuit', hours: 'Petit déjeuner compris',
      links: ['Chambres', 'La maison', 'Accès'],
      post: 'Dimanche au calme', caption: 'Deux chambres libres ce week-end.'
    },
    en: {
      tab: 'Guest house', kind: 'Guest house',
      alt: 'A sun hat, a key and mint tea on a turquoise table, with the room list, key tag, website and post of a guest house called Dar Hbaq.',
      menu: [['Rooms', [['Patio room', '210'], ['Terrace room', '260'], ['Garden suite', '340']]],
             ['Extras', [['Dinner at the long table', '55'], ['Hammam', '40'], ['Airport transfer', '45']]]],
      foot: 'Price per night, breakfast included.',
      title: 'The garden, the sea, nothing else.', cta: 'Book a night', hours: 'Breakfast included',
      links: ['Rooms', 'The house', 'Find us'],
      post: 'A quiet Sunday', caption: 'Two rooms free this weekend.'
    }
  }
];

// The home page shows every kind of business; the restaurant page only its own.
export const pick = ids => ids.map(id => TABLES.find(t => t.id === id));
export const FRONT = ['poisson', 'cafe', 'salon', 'boutique', 'maison', 'rapide'];
export const FOOD = ['poisson', 'cafe', 'soir', 'rapide', 'iftar'];

const word = t => t.ar ? `<span class="bw" lang="ar" dir="rtl">${t.ar}</span><span class="bw">${t.brand}</span>` : `<span class="bw">${t.brand}</span>`;

export const menuCard = (t, l) => {
  const c = t[l];
  return `<div class="mn mn-${t.id}"><div class="mn-top"><i class="mk">${t.mark}</i><div class="mn-name">${word(t)}</div><p>${c.kind}</p></div>
${c.menu.map(([h, items]) => `<div class="mn-sec"><b>${h}</b><ul>${items.map(([n, p]) => `<li><span>${n}</span>${p ? `<em>${p}</em>` : ''}</li>`).join('')}</ul></div>`).join('')}
${c.price ? `<div class="mn-price">${c.price}</div>` : ''}<div class="mn-foot">${c.foot}</div></div>`;
};

export const logoCard = t => `<div class="lc lc-${t.id}"><i class="mk">${t.mark}</i><div class="lc-name">${word(t)}</div></div>`;

export const sitePhone = (t, l) => {
  const c = t[l];
  return `<div class="ph ph-${t.id}"><div class="ph-scr"><div class="ph-bar"><i class="mk">${t.mark}</i><span class="bw">${t.brand}</span><u></u></div>
<div class="ph-img"></div><div class="ph-txt"><strong>${c.title}</strong><span class="ph-cta">${c.cta}</span><small>${c.hours}</small></div>
<div class="ph-links">${c.links.map(x => `<span>${x}</span>`).join('')}</div></div></div>`;
};

const heart = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20S3.5 14.5 3.5 8.7A4.7 4.7 0 0 1 12 6a4.7 4.7 0 0 1 8.5 2.7C20.5 14.5 12 20 12 20Z"/></svg><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.5 12a8.5 8.5 0 1 1-3.6-6.9A8.5 8.5 0 0 1 20.5 12Zm-1.3 4L21 21l-5-1.6"/></svg><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M21 3 3 10l7 3 3 7z"/></svg>';

export const postImage = (t, l) => `<div class="pi pi-${t.id}"><b>${t[l].post}</b><i class="mk">${t.mark}</i></div>`;

export const postPhone = (t, l) => `<div class="ph ph-post ph-${t.id}"><div class="ph-scr"><div class="po-top"><i class="mk">${t.mark}</i><span>${t.brand.toLowerCase().replace(/[^a-zà-ÿ]/g, '')}</span></div>${postImage(t, l)}<div class="po-act">${heart}</div><p><b>${t.brand.toLowerCase().replace(/[^a-zà-ÿ]/g, '')}</b> ${t[l].caption}</p></div></div>`;

// ---- Pieces that only appear on the service pages ----

// A one-page brand sheet: logo, colours, typeface.
export const brandSheet = (t, l) => `<div class="bs"><div class="bs-1"><div class="bs-in">${logoCard(t)}</div></div><div class="bs-2"><span class="bw">Aa</span></div><i class="bs-a"></i><i class="bs-b"></i><i class="bs-c"></i><div class="bs-3"><i class="mk">${t.mark}</i></div><div class="bs-4 bw">${t[l].title}</div></div>`;

// The nine first posts of an Instagram page, designed as one page.
export const nine = (t, l) => {
  const items = t[l].menu.flatMap(s => s[1]);
  const p = i => `<div class="n-p n-p${i}"></div>`, txt = (s, c) => `<div class="n-t ${c}"><span class="bw">${s}</span></div>`, mk = c => `<div class="n-m ${c}"><i class="mk">${t.mark}</i></div>`;
  return `<div class="nine">${p(1)}${txt(t[l].post, 'a')}${p(2)}${mk('b')}${p(3)}${txt(items[1][0], 'b')}${p(4)}${txt(items[3][0], 'p')}${p(5)}</div>`;
};

// A sponsored post, as people see it.
export const adCard = (t, l) => `<div class="ad"><div class="po-top"><i class="mk">${t.mark}</i><span>${t.brand}<small>${l === 'fr' ? 'Sponsorisé' : 'Sponsored'}</small></span></div>${postImage(t, l)}<div class="ad-b"><span>${t[l].cta}</span></div><p>${t[l].caption}</p></div>`;

// What people find when they search the name of the place.
export const searchCard = (t, l) => {
  const fr = l === 'fr', c = t[l];
  return `<div class="se"><div class="se-img"></div><div class="se-b"><strong>${t.brand}</strong><span>${c.kind}</span><div class="se-a">${(fr ? ['Itinéraire', 'Appeler', 'Site web'] : ['Directions', 'Call', 'Website']).map(x => `<b>${x}</b>`).join('')}</div><dl><dt>${fr ? 'Horaires' : 'Hours'}</dt><dd>${c.hours}</dd><dt>${fr ? 'Au menu' : 'On the menu'}</dt><dd>${c.menu[0][1].slice(0, 2).map(x => x[0]).join(', ')}</dd></dl></div></div>`;
};
