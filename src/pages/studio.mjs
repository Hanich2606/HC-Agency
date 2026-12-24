// About, contact, legal notice, terms and the "not found" page.
import { SITE, waButton, wa, esc, offer, money } from '../lib.mjs';
import { routes, shell, closing } from '../shell.mjs';
import { places } from '../blocks.mjs';
import { pageTop, TABLES } from '../parts.mjs';
import { still } from '../stage.mjs';
import { waIcon } from '../icons.mjs';
import { business } from './home.mjs';

const A = {
  fr: {
    title: 'À propos de HC Agency, studio de branding et de sites web à Tunis',
    desc: 'HC Agency est un jeune studio de Tunis : branding, sites web et marketing digital. Une seule personne suit votre projet, du premier message à la livraison.',
    h1: 'Vous parlez à la personne qui fait le travail.',
    lead: 'HC Agency est un jeune studio de Tunis. Une seule personne répond à votre message, dessine votre logo, construit votre site et prépare vos posts.',
    one: 'Le même œil sur tout.', oneP: 'Un logo fait ici, un site fait là, des posts faits ailleurs : le client voit trois commerces différents. Dar Hbaq, notre maison d’hôtes inventée, montre l’inverse. La porte du logo se retrouve sur la carte, le site et Instagram.',
    get: 'Ce que vous y gagnez.',
    facts: [['Un seul numéro', 'Pas de standard ni de commercial. Vous écrivez sur WhatsApp et vous savez qui vous répond.'],
            ['Un prix de petit studio', 'Ni bureaux ni équipe de vente à payer. Cela se voit sur le devis.'],
            ['Peu de projets à la fois', 'Nous en prenons peu, pour tenir la date écrite sur le devis.'],
            ['Rien à récupérer', 'Les fichiers, les accès et le nom de domaine sont à votre nom dès le début.']],
    noH: 'Ce que nous ne faisons pas.', noP: 'Nous vous le disons tout de suite, et nous vous orientons vers quelqu’un d’autre.',
    no: ['Les applications mobiles.', 'Les logiciels de gestion et les dossiers de patients.', 'Les vidéos et les reels, pour l’instant.', 'L’impression : nous préparons les fichiers, un imprimeur s’en charge.']
  },
  en: {
    title: 'About HC Agency, a branding and web studio in Tunis',
    desc: 'HC Agency is a new studio in Tunis: branding, websites and digital marketing. One person follows your project, from the first message to delivery.',
    h1: 'You talk to the person who does the work.',
    lead: 'HC Agency is a new studio in Tunis. One person answers your message, designs your logo, builds your site and prepares your posts.',
    one: 'The same eye on everything.', oneP: 'A logo made here, a site made there, posts made somewhere else: customers see three different businesses. Dar Hbaq, our invented guest house, shows the opposite. The door in the logo comes back on the card, the site and Instagram.',
    get: 'What you gain.',
    facts: [['One number', 'No switchboard and no salesperson. You write on WhatsApp and you know who answers.'],
            ['A small studio’s price', 'No offices or sales team to pay for. You can see it on the quote.'],
            ['Few projects at a time', 'We take on few, so we can keep the date written on the quote.'],
            ['Nothing to claim back', 'The files, the logins and the domain name are in your name from the start.']],
    noH: 'What we don’t do.', noP: 'We tell you straight away, and point you to someone else.',
    no: ['Mobile apps.', 'Management software and patient records.', 'Videos and reels, for now.', 'Printing: we prepare the files, a printer does the rest.']
  }
};

export const about = l => {
  const t = A[l];
  return shell({ l, key: 'about', path: routes.about[l], title: t.title, desc: t.desc, pieces: true, schema: { '@context': 'https://schema.org', ...business(l) }, body: `${pageTop(t.h1, t.lead, '', 0)}
${still(TABLES.find(x => x.id === 'maison'), l)}
<section class="sec"><div class="wrap split"><h2>${t.one}</h2><p class="big">${t.oneP}</p></div></section>
<section class="sec"><div class="wrap"><h2>${t.get}</h2><ul class="facts">${t.facts.map(([h, q]) => `<li><h3>${h}</h3><p>${q}</p></li>`).join('')}</ul></div></section>
${places(l)}
<section class="sec tight"><div class="wrap split"><div><h2>${t.noH}</h2><p class="sub">${t.noP}</p></div><ul class="no">${t.no.map(x => `<li>${x}</li>`).join('')}</ul></div></section>
${closing(l)}` });
};

const C = {
  fr: {
    title: 'Contact : écrire à HC Agency, Tunis', desc: 'WhatsApp +216 50 375 715 ou contact@hcagency.tn. Une réponse sous 24 h, du lundi au samedi, et un devis d’une page.',
    h1: 'Racontez-nous votre commerce.', lead: 'Trois lignes suffisent : le nom, le quartier et ce qui vous manque. Réponse sous 24 h, du lundi au samedi.',
    waH: 'Le plus rapide', waB: 'Écrire sur WhatsApp', msg: 'Bonjour HC Agency, mon commerce : ', mailH: 'Par email', whereH: 'Où nous sommes', where: 'Tunis, Tunisie. Nous venons vous voir à Tunis et en banlieue. Ailleurs, tout se fait à distance.',
    formH: 'Ou par ce formulaire', f: { nom: 'Votre nom', commerce: 'Nom du commerce', contact: 'Téléphone ou email', besoin: 'Ce qu’il vous faut', message: 'Votre message' }, opt: 'facultatif',
    needs: ['Logo ou identité', 'Menu ou imprimé', 'Site web', 'Posts ou publicité', 'Fiche Google', 'La liste des tarifs', 'Je ne sais pas encore'],
    send: 'Envoyer ma demande', ok: 'C’est envoyé. Vous aurez une réponse sous 24 h, du lundi au samedi.', no: 'L’envoi n’a pas marché. Écrivez-nous sur WhatsApp au +216 50 375 715 ou à contact@hcagency.tn.',
    priv: 'Vos informations servent à vous répondre, et à rien d’autre.', privL: 'En savoir plus', subject: 'Nouvelle demande depuis hcagency.tn'
  },
  en: {
    title: 'Contact HC Agency, Tunis', desc: 'WhatsApp +216 50 375 715 or contact@hcagency.tn. A reply within 24 hours, Monday to Saturday, and a one-page quote.',
    h1: 'Tell us about your business.', lead: 'Three lines are enough: the name, the area and what’s missing. A reply within 24 hours, Monday to Saturday.',
    waH: 'The fastest way', waB: 'Write on WhatsApp', msg: 'Hello HC Agency, my business is: ', mailH: 'By email', whereH: 'Where we are', where: 'Tunis, Tunisia. We come and see you in Tunis and its suburbs. Elsewhere, everything happens remotely.',
    formH: 'Or with this form', f: { nom: 'Your name', commerce: 'Business name', contact: 'Phone or email', besoin: 'What you need', message: 'Your message' }, opt: 'optional',
    needs: ['Logo or identity', 'Menu or printed piece', 'Website', 'Posts or ads', 'Google profile', 'The price list', 'I don’t know yet'],
    send: 'Send my request', ok: 'Sent. You’ll have a reply within 24 hours, Monday to Saturday.', no: 'It didn’t go through. Write to us on WhatsApp at +216 50 375 715 or at contact@hcagency.tn.',
    priv: 'We use your details to answer you, and for nothing else.', privL: 'Find out more', subject: 'New request from hcagency.tn (English)'
  }
};

export const contact = l => {
  const t = C[l];
  const field = (n, extra, type = 'text') => `<p class="field"><label for="c-${n}">${t.f[n]}</label><input id="c-${n}" name="${n}" type="${type}" ${extra}></p>`;
  return shell({ l, key: 'contact', path: routes.contact[l], title: t.title, desc: t.desc, hello: t.msg, body: `${pageTop(t.h1, t.lead, '', 4)}
<section class="reach"><div class="wrap reach-in">
  <div class="reach-l">
    <h2>${t.waH}</h2>${waButton(t.waB, t.msg)}<p class="tel"><a href="tel:+${SITE.wa}">${SITE.phone}</a></p>
    <h2>${t.mailH}</h2><p class="tel"><a href="mailto:${SITE.email}">${SITE.email}</a></p>
    <h2>${t.whereH}</h2><p>${t.where}</p>
  </div>
  <form class="contact-form glass" action="${SITE.formspree}" method="post" data-ok="${esc(t.ok)}" data-no="${esc(t.no)}">
    <h2>${t.formH}</h2>
    <div class="two">${field('nom', 'autocomplete="name" required maxlength="80"')}${field('commerce', 'autocomplete="organization" required maxlength="120"')}</div>
    ${field('contact', 'autocomplete="tel" required maxlength="120"')}
    <fieldset class="field chips"><legend>${t.f.besoin}</legend>${t.needs.map(n => `<label><input type="checkbox" name="besoin" value="${esc(n)}"><span>${n}</span></label>`).join('')}</fieldset>
    <p class="field"><label for="c-message">${t.f.message} <small>${t.opt}</small></label><textarea id="c-message" name="message" rows="5" maxlength="3000"></textarea></p>
    <input type="hidden" name="_subject" value="${esc(t.subject)}"><input class="trap" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="btn" type="submit">${t.send}</button>
    <p class="form-out" tabindex="-1" role="status" hidden></p>
    <p class="small">${t.priv} <a href="${routes.legal[l]}">${t.privL}</a></p>
  </form>
</div></section>` });
};

// ---------- Legal notice and terms ----------
const UPDATED = { fr: 'Mis à jour le 24 décembre 2026', en: 'Updated on 24 December 2026' };
const names = 'Bouri, KÀFÉNA, GHABA, Harr!, Lamma, mochta, Fakhar, Dar Hbaq, ORÉYA, FRESQ, August, Lumière, Nõva';

const L = {
  fr: { title: 'Mentions légales et données personnelles | HC Agency', desc: 'Qui publie ce site, qui l’héberge et ce que deviennent vos informations.', h1: 'Mentions légales et données personnelles.', body: `
<h2>Qui publie ce site</h2>
<p>HC Agency, studio de branding, de sites web et de marketing digital, Tunis, Tunisie.<br>Email : <a href="mailto:${SITE.email}">${SITE.email}</a><br>Téléphone et WhatsApp : ${SITE.phone}</p>
<h2>Qui l’héberge</h2>
<p>Vercel Inc., États-Unis, <a href="https://vercel.com" rel="noopener">vercel.com</a>.</p>
<h2>Textes, logos et images</h2>
<p>Les textes, les logos et les visuels de ce site appartiennent à HC Agency. Écrivez-nous avant de les réutiliser.</p>
<p>Les marques présentées dans les réalisations et les démonstrations sont inventées : ${names}. Toute ressemblance avec un commerce existant est involontaire. Si un nom est le vôtre, écrivez-nous et nous le changeons. Les photos des huit commerces de démonstration sont des images de synthèse.</p>
<h2>Ce que deviennent vos informations</h2>
<p>Vos informations servent à vous répondre et à préparer votre devis. Nous ne les vendons pas, et nous ne vous inscrivons à aucune liste.</p>
<ul>
<li><strong>Le formulaire de contact</strong> envoie votre nom, votre commerce, votre numéro ou votre email et votre message à notre boîte de réception, par le service Formspree (États-Unis).</li>
<li><strong>WhatsApp</strong> appartient à Meta. En nous écrivant là-bas, vous acceptez ses règles.</li>
<li><strong>L’assistant</strong> transmet votre question à un fournisseur d’intelligence artificielle, OpenAI ou Google, pour écrire la réponse. N’y mettez rien de confidentiel. Nous n’enregistrons pas ces échanges.</li>
<li><strong>L’hébergeur</strong> garde des journaux techniques, dont l’adresse IP, pour protéger le site.</li>
</ul>
<p>Si nous ne travaillons pas ensemble, nous effaçons vos messages au bout de 12 mois. Vous pouvez demander avant à les lire, à les corriger ou à les faire effacer : un mot à <a href="mailto:${SITE.email}">${SITE.email}</a> suffit. Ces droits sont prévus par la loi organique n° 2004-63 du 27 juillet 2004, et l’autorité compétente est l’INPDP.</p>
<h2>Cookies</h2>
<p>Ce site n’en dépose aucun et ne mesure pas vos visites.</p>` },
  en: { title: 'Legal notice and personal data | HC Agency', desc: 'Who publishes this site, who hosts it and what happens to your details.', h1: 'Legal notice and personal data.', body: `
<h2>Who publishes this site</h2>
<p>HC Agency, a studio for branding, websites and digital marketing, Tunis, Tunisia.<br>Email: <a href="mailto:${SITE.email}">${SITE.email}</a><br>Phone and WhatsApp: ${SITE.phone}</p>
<h2>Who hosts it</h2>
<p>Vercel Inc., United States, <a href="https://vercel.com" rel="noopener">vercel.com</a>.</p>
<h2>Texts, logos and images</h2>
<p>The texts, logos and visuals on this site belong to HC Agency. Write to us before reusing them.</p>
<p>The brands shown in our work and demonstrations are invented: ${names}. Any resemblance to an existing business is unintended. If a name is yours, write to us and we will change it. The photos of the eight demonstration businesses are computer-generated.</p>
<h2>What happens to your details</h2>
<p>We use your details to answer you and prepare your quote. We don’t sell them and we don’t add you to any list.</p>
<ul>
<li><strong>The contact form</strong> sends your name, business, number or email and message to our inbox through Formspree (United States).</li>
<li><strong>WhatsApp</strong> belongs to Meta. When you write to us there, its rules apply.</li>
<li><strong>The assistant</strong> passes your question to an artificial intelligence provider, OpenAI or Google, to write the answer. Don’t type anything confidential. We don’t store these exchanges.</li>
<li><strong>The host</strong> keeps technical logs, including IP addresses, to protect the site.</li>
</ul>
<p>If we don’t end up working together, we delete your messages after 12 months. You can ask to read, correct or delete them before that: a word to <a href="mailto:${SITE.email}">${SITE.email}</a> is enough. These rights come from Tunisian organic law no. 2004-63 of 27 July 2004, and the authority in charge is the INPDP.</p>
<h2>Cookies</h2>
<p>This site sets none and does not measure your visits.</p>` }
};

const R = {
  fr: { title: 'Conditions de travail | HC Agency', desc: 'Devis, paiement, délais, retouches, propriété : les règles de HC Agency en français simple.', h1: 'Comment nous travaillons, noir sur blanc.', body: `
<p>Cette page résume nos règles. Le devis que vous signez fait foi pour votre projet.</p>
<h2>Le devis</h2><p>Chaque projet commence par un devis signé. Il fixe le prix, le contenu et la date de livraison. Ce qui n’y figure pas fait l’objet d’un nouveau devis, accepté avant de commencer.</p>
<h2>Le paiement</h2><p>La moitié à la commande, l’autre moitié à la livraison, par virement ou en espèces. Les services mensuels se paient au début du mois.</p>
<h2>Les délais</h2><p>Le compte commence quand nous avons l’acompte et tous vos contenus : textes, photos, prix, accès. Un contenu en retard décale la livraison d’autant.</p>
<h2>Les retouches</h2><p>Le nombre de séries est écrit sur le devis. Une série, c’est une liste de changements envoyée en une fois. Changer de direction ou ajouter une page se chiffre à part.</p>
<h2>Vos contenus</h2><p>Vous nous confirmez avoir le droit d’utiliser les textes, les logos et les photos que vous envoyez.</p>
<h2>La propriété</h2><p>Une fois le paiement complet, les fichiers créés pour vous vous appartiennent. Les polices, les images achetées et les outils extérieurs gardent leur propre licence. Nous pouvons montrer le travail dans nos réalisations, sauf si vous préférez le contraire.</p>
<h2>Ce qui se paie ailleurs</h2><p>L’impression se paie à l’imprimeur, la publicité à Meta et les outils payants à leur éditeur. Nous vous annonçons ces montants avant.</p>
<h2>Les services mensuels</h2><p>Ils se prennent pour trois mois au départ, puis mois par mois. Pour arrêter, prévenez-nous avant la fin du mois en cours.</p>
<h2>L’Entretien d’un site</h2><p>Sans engagement. Si vous arrêtez, nous vous remettons les fichiers et le nom de domaine, qui est à votre nom.</p>
<h2>L’annulation</h2><p>Si vous arrêtez un projet en cours, le travail déjà fait et les frais engagés restent dus. Le reste de l’acompte vous est rendu.</p>
<h2>Le droit</h2><p>Ces conditions suivent le droit tunisien. En cas de désaccord, nous cherchons d’abord un arrangement. À défaut, les tribunaux de Tunis sont compétents.</p>` },
  en: { title: 'Terms of work | HC Agency', desc: 'Quote, payment, deadlines, changes, ownership: HC Agency’s rules in plain English.', h1: 'How we work, in black and white.', body: `
<p>This page sums up our rules. For your project, the quote you sign is what counts.</p>
<h2>The quote</h2><p>Every project starts with a signed quote. It sets the price, the content and the delivery date. Anything not on it gets a new quote, accepted before we start.</p>
<h2>Payment</h2><p>Half to start, half on delivery, by bank transfer or cash. Monthly services are paid at the start of the month.</p>
<h2>Deadlines</h2><p>The count starts when we have the deposit and all your content: texts, photos, prices, logins. Late content moves the delivery date by the same amount.</p>
<h2>Changes</h2><p>The number of rounds is written on the quote. A round is one list of changes sent in one go. A new direction or an extra page is priced separately.</p>
<h2>Your content</h2><p>You confirm that you have the right to use the texts, logos and photos you send.</p>
<h2>Ownership</h2><p>Once fully paid, the files made for you are yours. Fonts, purchased images and outside tools keep their own licences. We may show the work in our portfolio, unless you prefer otherwise.</p>
<h2>What is paid elsewhere</h2><p>Printing is paid to the printer, ads to Meta and paid tools to their publisher. We tell you these amounts beforehand.</p>
<h2>Monthly services</h2><p>They start with three months, then run month to month. To stop, tell us before the end of the current month.</p>
<h2>Website care</h2><p>No minimum. If you stop, we hand over the files and the domain name, which is in your name.</p>
<h2>Cancelling</h2><p>If you stop a project halfway, the work already done and the costs already paid remain due. The rest of the deposit is returned to you.</p>
<h2>Law</h2><p>These terms follow Tunisian law. If we disagree, we look for an arrangement first. Failing that, the courts of Tunis have jurisdiction.</p>` }
};

const paper = (key, D) => l => shell({ l, key, path: routes[key][l], title: D[l].title, desc: D[l].desc, body: `<div class="wrap paper"><h1>${D[l].h1}</h1><p class="small">${UPDATED[l]}</p><div class="prose">${D[l].body}</div></div>` });
export const legal = paper('legal', L);
export const terms = paper('terms', R);

export const notFound = () => shell({ l: 'fr', key: 'home', path: '/404', title: 'Page introuvable | HC Agency', desc: 'Cette page n’existe plus.', noindex: true, body: `<div class="wrap paper"><h1>Cette page n’existe plus.</h1>
<p class="lead">Le site a changé, et l’adresse avec. Ce que vous cherchez est sans doute ici :</p>
<ul class="lost">${[['work', 'Les réalisations'], ['branding', 'Le branding'], ['sites', 'Les sites web'], ['marketing', 'Le marketing digital'], ['contact', 'Nous écrire']].map(([k, n]) => `<li><a href="${routes[k].fr}">${n}</a></li>`).join('')}</ul>
<p lang="en">This page no longer exists. <a class="more" href="/en">Go to the English home page</a></p></div>` });
