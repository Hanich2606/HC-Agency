// The price page: every service in one list. Ticking a line adds it to the
// bill on the right, and the bill goes to WhatsApp as a written message.
import { offer, money, perMonth, waButton, esc, SITE } from '../lib.mjs';
import { routes, shell, closing } from '../shell.mjs';
import { places, faq, faqSchema } from '../blocks.mjs';
import { pageTop } from '../parts.mjs';

// What a pack already contains, and the lines that replace each other.
const CONTAINS = { ouverture: 'identite logo menu essentiel kit', marketing: 'posts8 campagne suivi', identite: 'logo' };
const ONE_OF = { essentiel: 'site', professionnel: 'site', premium: 'site', posts8: 'posts', posts12: 'posts', entretien: 'care', 'entretien-contenu': 'care' };

const T = {
  fr: {
    title: 'Tarifs : logo, site web, posts et publicité à Tunis | HC Agency',
    desc: 'Tous les prix de HC Agency en dinars : logo 300 DT, site web dès 400 DT, 8 posts 250 DT par mois, Pack Ouverture 1 200 DT. Composez votre liste et recevez un devis.',
    h1: 'Tous les prix, sans astérisque.',
    lead: 'Cochez ce qu’il vous faut. La liste fait le total et l’envoie sur WhatsApp, puis vous recevez un devis d’une page. Rien n’est commandé avant votre signature.',
    groups: [['packs', 'Packs', ''], ['brand', 'Branding', 'branding'], ['sites', 'Sites web', 'sites'], ['marketing', 'Marketing digital', 'marketing'], ['care', 'Entretien du site', ''], ['options', 'Options', '']],
    notes: { care: 'Hébergement et nom de domaine compris, sans engagement.', packs: 'Moins chers que les mêmes services achetés un par un.', options: 'À ajouter à un site, un menu ou un logo.' },
    more: 'Voir en détail', nav: 'Aller à',
    then: 'puis', days: n => `Livré en ${n} jours.`, year: 'ou', perYear: 'par an', before: 'Avant le 24 janvier', instead: 'au lieu de',
    bill: 'Votre liste', empty: 'Cochez un service : le total s’écrit ici.', once: 'À payer une fois', month: 'Chaque mois', send: 'Envoyer sur WhatsApp',
    foot: 'Prix de lancement. Vous recevez un devis sous 24 h, et vous décidez ensuite.', sum: 'Envoyer',
    rulesH: 'Les règles, en cinq lignes.',
    faq: [['Pourquoi deux prix ?', 'Le premier est le prix de lancement, pour nos cinq premiers clients. Le second est notre prix normal. Un client de lancement garde son prix mensuel pendant 12 mois.'],
          ['Y a-t-il des frais cachés ?', 'Non. Trois choses se paient ailleurs, et nous vous le disons avant : l’imprimeur, le budget de publicité versé à Meta, et l’Entretien du site si vous voulez que nous l’hébergions.'],
          ['Comment se passe le paiement ?', 'La moitié à la commande, l’autre moitié à la livraison, par virement ou en espèces. Les services mensuels se paient au début du mois.'],
          ['Et si je veux arrêter en cours de route ?', 'Vous payez le travail déjà fait, et nous vous le remettons. Pour l’Entretien, un message suffit.'],
          ['Pourquoi êtes-vous moins chers qu’une agence ?', 'Parce que nous n’avons ni bureaux ni équipe commerciale, et parce que nous démarrons. Le prix montera après cinq clients, et la page le dira.']],
    guide: 'Lire aussi : combien coûte un site web en Tunisie ?'
  },
  en: {
    title: 'Pricing: logo, website, posts and ads in Tunis | HC Agency',
    desc: 'Every HC Agency price in Tunisian dinars: logo 300 DT, website from 400 DT, 8 posts 250 DT a month, Opening pack 1,200 DT. Build your list and get a quote.',
    h1: 'Every price, no asterisk.',
    lead: 'Tick what you need. The list adds it up and sends it on WhatsApp, then you get a one-page quote. Nothing is ordered until you sign.',
    groups: [['packs', 'Packs', ''], ['brand', 'Branding', 'branding'], ['sites', 'Websites', 'sites'], ['marketing', 'Digital marketing', 'marketing'], ['care', 'Website care', ''], ['options', 'Options', '']],
    notes: { care: 'Hosting and domain name included, cancel any time.', packs: 'Cheaper than the same services bought one by one.', options: 'To add to a website, a menu or a logo.' },
    more: 'See the details', nav: 'Jump to',
    then: 'then', days: n => `Delivered in ${n} days.`, year: 'or', perYear: 'a year', before: 'Before 24 January', instead: 'instead of',
    bill: 'Your list', empty: 'Tick a service and the total appears here.', once: 'To pay once', month: 'Every month', send: 'Send on WhatsApp',
    foot: 'Launch prices. You get a quote within 24 hours, then you decide.', sum: 'Send',
    rulesH: 'The rules, in five lines.',
    faq: [['Why two prices?', 'The first is the launch price, for our first five clients. The second is our normal price. A launch client keeps their monthly price for 12 months.'],
          ['Are there hidden costs?', 'No. Three things are paid elsewhere, and we tell you first: the printer, the ad budget that goes to Meta, and Care if you want us to host the site.'],
          ['How do I pay?', 'Half to start, half on delivery, by bank transfer or cash. Monthly services are paid at the start of the month.'],
          ['What if I want to stop halfway?', 'You pay for the work already done, and we hand it over. For Care, one message is enough.'],
          ['Why are you cheaper than an agency?', 'Because we have no offices and no sales team, and because we are new. The price goes up after five clients, and this page will say so.']]
  }
};

const line = (x, l) => {
  const t = T[l], monthly = x.monthly === true, price = x.launch ?? x.price;
  const once = monthly ? 0 : price ?? 0, month = monthly ? price : typeof x.monthly === 'number' ? x.monthly : 0;
  const under = x.year ? `${t.year} ${money(x.year, l)} ${t.perYear}`
    : x.orderBy ? t.before
    : x.then ? `${t.then} ${money(x.then, l)}`
    : typeof x.monthly === 'number' ? `${t.then} ${perMonth(x.monthly, l)}` : '';
  const text = [x[l].short ?? x[l].note, x.days ? t.days(x.days) : ''].filter(Boolean).map(s => s[0].toUpperCase() + s.slice(1)).join(' ');
  return `<li id="${x.id}"${x.until ? ` data-until="${x.until}"` : ''}><label><input type="checkbox" value="${x.id}" data-name="${esc(x[l].name)}" data-once="${once}" data-month="${month}"${price == null ? ' data-quote' : ''}${ONE_OF[x.id] ? ` data-one="${ONE_OF[x.id]}"` : ''}${CONTAINS[x.id] ? ` data-in="${CONTAINS[x.id]}"` : ''}><span class="pl-n">${x[l].name}</span><span class="pl-p">${monthly ? perMonth(price, l) : money(price, l)}</span>${text ? `<span class="pl-d">${text}</span>` : ''}${under ? `<span class="pl-u">${under}</span>` : ''}</label></li>`;
};

export const pricing = l => {
  const t = T[l], fr = l === 'fr';
  const body = `${pageTop(t.h1, t.lead)}
<div class="wrap"><nav class="jump" aria-label="${t.nav}">${t.groups.map(([k, n]) => `<a href="#g-${k}">${n}</a>`).join('')}</nav></div>
<section class="list"><div class="wrap list-in">
  <div class="list-l">${t.groups.map(([k, n, page]) => `<section class="pl" id="g-${k}" aria-labelledby="h-${k}"><div class="pl-h"><h2 id="h-${k}">${n}</h2>${page ? `<a class="more" href="${routes[page][l]}">${t.more}</a>` : `<p>${t.notes[k]}</p>`}</div><ul>${offer[k].map(x => line(x, l)).join('')}</ul></section>`).join('')}</div>
  <aside class="bill glass" id="liste" data-l="${l}" data-wa="${SITE.wa}" data-sum="${t.sum}">
    <h2>${t.bill}</h2>
    <p class="bill-empty">${t.empty}</p>
    <div class="bill-on" aria-live="polite" hidden><ul></ul><dl><div class="bill-once"><dt>${t.once}</dt><dd></dd></div><div class="bill-month"><dt>${t.month}</dt><dd></dd></div></dl><div class="bill-tip" hidden></div>${waButton(t.send, '')}<small>${t.foot}</small></div>
  </aside>
</div></section>
${places(l)}
<section class="sec"><div class="wrap split"><h2>${t.rulesH}</h2><ul class="no">${offer.terms[l].map(x => `<li>${x}</li>`).join('')}</ul></div></section>
${faq(l, t.faq)}
${fr ? `<div class="wrap read"><a class="more" href="/conseils/combien-coute-un-site-web-en-tunisie">${t.guide}</a></div>` : ''}
${closing(l)}`;
  return shell({ l, key: 'pricing', path: routes.pricing[l], title: t.title, desc: t.desc, body, schema: { '@context': 'https://schema.org', ...faqSchema(t.faq) } });
};
