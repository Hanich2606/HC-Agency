import { home } from './home.mjs';
import { branding, sites, marketing, food } from './services.mjs';
import { pricing } from './pricing.mjs';
import { work, project, eight, caseSlugs } from './work.mjs';
import { about, contact, legal, terms, notFound } from './studio.mjs';
import { tips, tipPages } from './tips.mjs';
import { EIGHT } from '../blocks.mjs';
import { routes } from '../shell.mjs';

const both = (key, fn) => ['fr', 'en'].map(l => { const path = routes[key][l]; return { path, file: path === '/' ? 'index.html' : path === '/en' ? 'en/index.html' : path.slice(1) + '.html', html: fn(l) }; });

// Pages that also have pages below them live in a folder, as index.html.
const folder = (key, fn) => ['fr', 'en'].filter(l => routes[key][l]).map(l => ({ path: routes[key][l], file: routes[key][l].slice(1) + '/index.html', html: fn(l) }));
const under = (key, slug, fn) => ['fr', 'en'].filter(l => routes[key][l]).map(l => ({ path: `${routes[key][l]}/${slug(l)}`, file: `${routes[key][l].slice(1)}/${slug(l)}.html`, html: fn(l) }));

export const pages = () => [
  ...both('home', home), ...both('branding', branding), ...both('sites', sites), ...both('marketing', marketing), ...both('food', food),
  ...folder('work', work), ...caseSlugs.flatMap(s => under('work', () => s, project(s))), ...under('work', l => EIGHT[l].slug, eight),
  ...folder('tips', tips), ...tipPages(),
  ...both('about', about), ...both('contact', contact), ...both('legal', legal), ...both('terms', terms),
  ...both('pricing', pricing).map(p => ({ ...p, index: false })),   // private: opened from the link Hani sends
  { path: '/404', file: '404.html', html: notFound(), index: false }
];
