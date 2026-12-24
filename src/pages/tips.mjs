// Advice pages, in French only: written for shop owners in Tunisia, with sources.
import { SITE, img, wa, esc } from '../lib.mjs';
import { routes, shell, closing } from '../shell.mjs';
import { find, time } from '../blocks.mjs';
import { pageTop } from '../parts.mjs';

const DATE = '2026-12-24', DATE_FR = '24 décembre 2026';
const src = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;
const table = (label, head, rows) => `<div class="tbl" role="region" aria-label="${label}" tabindex="0"><table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const ARTICLES = [
  {
    slug: 'ramadan-2027-calendrier-restaurant', photo: 'iftar', alt: 'Une table d’iftar : chorba, brik, dattes et lait caillé.', min: 5,
    title: 'Ramadan 2027 : le calendrier d’un restaurant, semaine par semaine', tab: 'Ramadan 2027 : le calendrier d’un restaurant', short: 'Le menu, le dossier à la municipalité, les photos, les posts : quoi faire, et quand, avant le 8 février.',
    offer: ['ramadan', 'Le Pack Ramadan', 'menu iftar imprimable, page en ligne avec QR code et 8 posts', '/restaurants-cafes'],
    body: () => `
<p>Ramadan devrait commencer le lundi 8 février 2027 et l’Aïd tomber le mercredi 10 mars. Ce sont des calculs astronomiques : ${src('https://www.lapresse.tn/2026/10/22/ramadan-2027-ce-que-prevoient-les-calculs-astronomiques-en-tunisie-en-algerie-au-maroc-et-en-egypte/', 'l’annonce officielle')} viendra plus tard, et peut décaler le mois d’un jour. Un menu iftar se prépare en quatre semaines. Voici lesquelles.</p>
<h2>Du 4 au 10 janvier, décidez</h2>
<p>Une formule unique se sert plus vite qu’une carte complète, et se vend mieux à une famille. Fixez le prix par personne, ce qu’il comprend, le nombre de couverts et l’heure limite pour réserver.</p>
<p>À Tunis, le soleil se couche vers 17 h 50 au début du mois et vers 18 h 20 à la fin. Tout le monde arrive donc à la même heure : mieux vaut savoir la veille combien vous serez.</p>
<h2>Du 11 au 17 janvier, photographiez</h2>
<p>Préparez une seule table d’iftar, un matin, près d’une fenêtre. Cinq photos suffisent pour le mois : la table entière, la chorba, une brik, les dattes et la salle éclairée. <a href="/conseils/photographier-ses-plats-au-telephone">Nos règles pour photographier un plat au téléphone</a> tiennent en deux minutes.</p>
<h2>Avant le 24 janvier, déposez votre dossier</h2>
<p>Vous prévoyez une soirée ou une terrasse ? En 2026, la municipalité de Tunis demandait aux cafés et aux restaurants de ${src('https://www.tunisienumerique.com/tunis-soirees-de-ramadan-2026-cafes-et-restaurants-soumis-a-autorisation-municipale-prealable/', 'déposer leur demande au moins quinze jours avant le mois')}, avec la preuve que les taxes municipales sont payées : l’occupation de la voie publique et la convention d’enlèvement des déchets, entre autres. Si la règle ne change pas, la date limite tombe le 24 janvier. Appelez votre municipalité pour en être sûr.</p>
<h2>Du 18 au 31 janvier, faites le menu et la page</h2>
<p>Le menu doit répondre à six questions sans que l’on ait à appeler :</p>
<ul><li>le prix par personne, et le prix enfant ;</li><li>ce qui est compris : l’eau, les dattes, le lben, le dessert ;</li><li>l’heure limite pour réserver ;</li><li>le numéro WhatsApp ;</li><li>l’heure de fermeture ;</li><li>la formule du s’hour, si vous en servez un.</li></ul>
<p>Mettez le même menu sur une page à lire au téléphone. C’est ce lien que les gens s’envoient dans le groupe de la famille.</p>
<h2>Du 1er au 7 février, annoncez</h2>
<p>Changez vos horaires sur Google : la fiche accepte des « horaires exceptionnels » pour les jours de Ramadan. Publiez le menu en post et en story, puis écrivez à vos habitués un par un. Un message personnel remplit plus de tables qu’un post.</p>
<h2>Du 8 février au 10 mars, tenez le rythme</h2>
<p>Deux posts par semaine valent mieux que huit la première semaine et plus rien ensuite. Montrez la table, la cuisine avant la rupture, le plat du jour. Notez chaque soir le nombre de couverts : l’année prochaine, vous saurez combien préparer.</p>
<h2>Après l’Aïd, remerciez</h2>
<p>Remettez vos horaires normaux sur Google dès le lendemain. Demandez un avis aux tables qui ont réservé, pendant qu’elles s’en souviennent.</p>`
  },
  {
    slug: 'combien-coute-un-site-web-en-tunisie', photo: 'boutique', alt: 'Une table de céramiques vertes et roses, avec un menu et un téléphone.', min: 5,
    title: 'Combien coûte un site web en Tunisie ?', short: 'Les prix relevés chez quatre sources tunisiennes, ce qui se paie chaque année, et cinq questions à poser avant de signer.',
    offer: ['professionnel', 'Le site Professionnel', 'jusqu’à 5 pages, réservation, fiche Google et trois mois d’Entretien', '/sites-web'],
    body: () => `
<p>Pour un site qui présente un commerce, comptez de 500 à 2 000 DT avec un indépendant et de 2 000 à 6 000 DT avec une agence. Au-delà, vous payez une boutique en ligne ou un outil fait pour vous. Voici d’où viennent ces chiffres, relevés le ${DATE_FR}.</p>
${table('Prix des sites web en Tunisie', ['Source', 'Site de présentation', 'Boutique en ligne'], [
  [src('https://www.talento.tn/blog/tarifs-freelance-tunisie-combien-coutera-votre-projet', 'Talento, indépendants'), '500 à 2 000 DT', '1 500 à 6 000 DT'],
  [src('https://www.ipixelp.com/en/blog/prix-agence-de-communication-tunisie', 'iPixelP, agence'), '700 à 1 800 DT avec un modèle, 2 000 à 3 500 DT sur mesure', '2 000 à 8 000 DT'],
  [src('https://www.novatis.tn/quel-budget-prevoir-pour-concevoir-son-site-internet-en-tunisie/', 'Novatis, agence'), '800 à 3 000 DT simple, 2 000 à 6 000 DT professionnel', '3 000 à 10 000 DT'],
  [src('https://www.roostagency.io/blog/combien-coute-site-internet-tunisie', 'Roost, agence'), '500 à 2 000 DT avec un indépendant, 2 000 à 5 000 DT en agence', '3 000 à 15 000 DT']
])}
<h2>Pourquoi un tel écart</h2>
<p>Trois choses font le prix. Le nombre de pages, parce que chacune demande un texte et des images. Le sur-mesure, parce qu’un dessin fait pour vous prend plus de temps qu’un modèle rempli. Et ce que le site doit faire : montrer un menu, ce n’est pas encaisser un paiement.</p>
<h2>Ce qui se paie chaque année</h2>
<p>Un nom de domaine en .tn coûte ${src('https://www.ovhcloud.com/fr-tn/domains/tld/tn/', 'une quinzaine de dinars par an chez OVHcloud')}, taxes comprises. Novatis compte 40 à 300 DT par an pour l’hébergement, et 50 à 200 DT par mois pour la maintenance technique.</p>
<p>Le domaine est la dépense la plus petite et la plus importante : c’est votre adresse. Vérifiez qu’il est enregistré à votre nom.</p>
<h2>Cinq questions à poser avant de signer</h2>
<ul><li><strong>À qui sera le nom de domaine ?</strong> La seule bonne réponse : à vous.</li><li><strong>Combien coûte la deuxième année ?</strong> Un petit prix de départ cache parfois un abonnement.</li><li><strong>Qui change un prix sur le site, et en combien de temps ?</strong></li><li><strong>Combien de séries de retouches sont comprises ?</strong></li><li><strong>Que se passe-t-il si j’arrête ?</strong> Vous devez pouvoir partir avec vos fichiers.</li></ul>
<h2>Quand un site ne sert à rien</h2>
<p>Si personne ne trouve votre fiche Google, commencez par elle. Si votre menu change tous les jours et que vos clients sont déjà sur Instagram, un site peut attendre. Un site utile répond à une question que l’on vous pose souvent : les prix, les horaires, « avez-vous une table ce soir ? ».</p>
<h2>Et chez nous</h2>
<p>Nos trois formules ont un prix fixe, dans le bas de ces fourchettes, parce que nous démarrons. <a href="${esc(wa('Bonjour HC Agency, je voudrais recevoir vos tarifs pour un site web. Mon commerce : '))}" target="_blank" rel="noopener">Demandez nos tarifs sur WhatsApp</a> : vous les recevez sous 24 h, avec ce qui est compris et le prix de la deuxième année.</p>`
  },
  {
    slug: 'menu-qr-pdf-ou-page-web', photo: 'cafe', alt: 'Un café, des makrouds et un menu posé sur la table.', min: 4,
    title: 'Menu QR : un PDF ou une vraie page ?', short: 'Le QR code n’est qu’un lien. Ce qui compte, c’est ce que votre client voit en l’ouvrant.',
    offer: ['menu', 'Le menu', 'jusqu’à 4 pages, la version imprimée, la version téléphone et son QR code', '/branding#menu'],
    body: () => `
<p>Une vraie page, presque toujours. Un PDF reprend la page imprimée telle quelle : une feuille A4 fait 21 cm de large, l’écran d’un téléphone environ 7. Tout y est donc trois fois plus petit, et un texte de taille 10 se lit comme du 3. Votre client zoome, se déplace, puis demande la carte.</p>
<h2>La différence, point par point</h2>
${table('PDF et page web comparés', ['Pour', 'PDF', 'Page web'], [
  ['Lire', 'Il faut zoomer', 'Le texte s’adapte à l’écran'],
  ['Changer un prix', 'Refaire le fichier et l’envoyer', 'Changer une ligne'],
  ['Être trouvé sur Google', 'Lu, mais mal présenté', 'Lu, avec vos plats et vos prix'],
  ['Réserver ou appeler', 'Non', 'Un bouton suffit'],
  ['Imprimer', 'Parfait', 'Ce n’est pas son rôle']
])}
<p>Gardez donc le PDF pour l’imprimeur, et la page pour le téléphone.</p>
<h2>Ce que coûte un menu QR</h2>
<p>Des applications le louent au mois. Chez ${src('https://digitalmenu.tn/prix-tarif-menu-digital-qr-code', 'Digital Menu')}, par exemple, les formules vont de 19 à 39 DT par mois, hors taxes. C’est un bon choix si vos prix changent chaque semaine ou si vos clients commandent depuis la table.</p>
<p>Si votre carte change trois fois par an, une page faite une fois revient moins cher, et elle porte vos couleurs plutôt que celles d’une application.</p>
<h2>Un QR code qui marche du premier coup</h2>
<ul><li><strong>Assez grand.</strong> Au moins 2,5 cm de côté sur une table. Pour une affiche, divisez la distance par dix : lu à deux mètres, il fait 20 cm.</li><li><strong>Du vide autour.</strong> Laissez une marge blanche de quatre petits carrés de chaque côté.</li><li><strong>Foncé sur clair.</strong> Jamais l’inverse, et jamais sur une photo.</li><li><strong>À plat.</strong> Pas sur un pli, ni sur une bouteille.</li><li><strong>Vers votre adresse.</strong> Certains générateurs gratuits passent par leur propre lien, qui s’arrête avec leur offre. Le vôtre doit mener droit à votre site.</li></ul>
<h2>Gardez une carte imprimée</h2>
<p>Un téléphone déchargé, une grand-mère, un réseau faible : il y aura toujours quelqu’un pour demander la carte. Deux ou trois exemplaires propres suffisent.</p>`
  },
  {
    slug: 'photographier-ses-plats-au-telephone', photo: 'poisson', alt: 'Un loup grillé, photographié du dessus en lumière naturelle.', min: 4,
    title: 'Photographier ses plats avec un téléphone', short: 'Une fenêtre, une assiette, deux minutes. Les règles qui changent tout, et la liste des dix photos à faire une fois.',
    offer: ['posts8', 'Les 8 posts par mois', 'vos photos deviennent des posts, avec les textes et la programmation', '/marketing-digital'],
    body: () => `
<p>Une bonne photo de plat tient à la lumière, pas au téléphone. Vous avez besoin d’une fenêtre, d’une table claire et de deux minutes avant que le plat refroidisse.</p>
<h2>La lumière</h2>
<p>Posez l’assiette à côté d’une fenêtre, sans soleil direct. Éteignez le plafonnier : il jaunit tout. N’utilisez jamais le flash. Si l’ombre est trop dure, tenez une feuille blanche du côté opposé à la fenêtre.</p>
<h2>L’angle</h2>
<ul><li><strong>Du dessus</strong> pour tout ce qui est plat : pizza, poisson grillé, table entière.</li><li><strong>À mi-hauteur</strong> pour ce qui a du relief : couscous, chorba, salade.</li><li><strong>De face</strong> pour ce qui est haut : burger, gâteau, verre.</li></ul>
<h2>Le téléphone</h2>
<p>Essuyez l’objectif, il est toujours gras. Reculez d’un pas et zoomez deux fois : de trop près, l’assiette se déforme. Touchez le plat à l’écran pour faire la mise au point, gardez le doigt appuyé pour la bloquer, puis baissez légèrement la lumière. Une photo un peu sombre se rattrape, une photo brûlée non.</p>
<h2>L’assiette</h2>
<p>Servez un peu moins que d’habitude et essuyez le bord. Ajoutez une seule chose autour : une main, un verre, un morceau de pain. Pas trois.</p>
<h2>La retouche</h2>
<p>Un peu de lumière, un blanc vraiment blanc, et c’est tout. Un filtre rend votre harissa orange et vos clients méfiants. Gardez la photo en hauteur, au format 4:5 : c’est elle qui prend le plus de place sur Instagram.</p>
<h2>Les dix photos à faire une fois</h2>
<ul><li>La devanture, en plein jour</li><li>La salle vide, prête à ouvrir</li><li>La salle pleine, de dos pour respecter les clients</li><li>Vos cinq plats les plus commandés</li><li>Les mains en cuisine</li><li>Un café qu’on pose sur la table</li></ul>
<p>Un matin suffit. Elles serviront à votre fiche Google, à votre menu, à votre site et à un mois de posts.</p>`
  }
];

const url = a => `${routes.tips.fr}/${a.slug}`;

export const tips = () => shell({ l: 'fr', key: 'tips', path: routes.tips.fr, title: 'Conseils pour les commerces en Tunisie | HC Agency', desc: 'Prix d’un site web, menu QR, photos au téléphone, calendrier de Ramadan 2027 : des conseils concrets, avec leurs sources.', body: `${pageTop('Des conseils à utiliser sans nous.', 'Écrits pour les commerces en Tunisie, avec les sources quand il y a des chiffres. Prenez ce qui vous sert.')}
<section class="tips"><div class="wrap">${ARTICLES.map(a => `<a class="tip" href="${url(a)}">${img(`/img/tables/${a.photo}.webp`, '', 1536, 1024)}<span><strong>${a.title}</strong><span>${a.short}</span><small>${a.min} minutes de lecture</small></span></a>`).join('')}</div></section>
${closing('fr')}` });

const article = a => shell({ l: 'fr', key: 'tips', path: url(a), title: `${a.tab ?? a.title} | HC Agency`, desc: a.short, body: `<article class="post">
  <div class="wrap paper"><h1>${a.title}</h1><p class="lead">${a.short}</p><p class="small">HC Agency, ${DATE_FR}. ${a.min} minutes de lecture.</p></div>
  <div class="wrap"><div class="post-i">${img(`/img/tables/${a.photo}.webp`, a.alt, 1536, 1024, { lazy: false })}</div></div>
  <div class="wrap paper"><div class="prose">${a.body()}</div>
  <a class="set" href="${a.offer[3]}"><strong>${a.offer[1]}</strong><b>${time(find(a.offer[0]), 'fr')}</b><span>${a.offer[2][0].toUpperCase() + a.offer[2].slice(1)}.</span></a></div>
</article>
<section class="sec tight"><div class="wrap"><h2>À lire aussi.</h2><ul class="also">${ARTICLES.filter(b => b !== a).map(b => `<li><a href="${url(b)}"><strong>${b.title}</strong><span>${b.short}</span></a></li>`).join('')}</ul></div></section>
${closing('fr')}`,
  schema: { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.short, datePublished: DATE, dateModified: DATE, inLanguage: 'fr', image: `${SITE.url}/img/tables/${a.photo}.webp`, author: { '@type': 'Organization', name: 'HC Agency', url: SITE.url }, publisher: { '@type': 'Organization', name: 'HC Agency' }, mainEntityOfPage: SITE.url + url(a) } });

export const tipPages = () => ARTICLES.map(a => ({ path: url(a), file: url(a).slice(1) + '.html', html: article(a) }));
