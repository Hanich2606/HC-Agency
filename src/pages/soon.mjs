// The page of before the launch: the logo, the name and "coming soon", in the liquid metal of js/soon.js.
import { readFileSync } from 'node:fs';
import { SITE, asset, esc } from '../lib.mjs';

const title = 'HC Agency, coming soon', desc = 'HC Agency. Coming soon.';
const [, , ...letters] = [...readFileSync(new URL('../../img/logo-white.svg', import.meta.url), 'utf8').matchAll(/ d="([^"]+)"/g)].map(m => m[1].trim());   // "Agency" from the logo, without the mark

export const soon = () => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE.url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="HC Agency">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE.url}">
<meta property="og:image" content="${SITE.url}${asset('/img/og/soon.jpg')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#000000">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="stylesheet" href="${asset('/css/soon.css')}">
<script src="${asset('/js/first.js')}"></script>
<script src="${asset('/js/soon.js')}" defer></script>
</head>
<body style="--wide:url('${asset('/img/soon/wide.webp')}');--tall:url('${asset('/img/soon/tall.webp')}')">
<div class="fluid" data-word="${esc(asset('/img/soon/word.webp'))}" aria-hidden="true"></div>
<main class="soon">
  <h1><img class="mark" src="${asset('/img/soon/mark.webp')}" alt="HC" width="320" height="320"><svg class="name" viewBox="67.43 66.4 87.4 26.31" role="img" aria-label="Agency">${letters.map(d => `<path d="${d}"/>`).join('')}</svg></h1>
  <p class="words"><img src="${asset('/img/soon/coming.webp')}" alt="Coming" width="954" height="170"><img src="${asset('/img/soon/soon.webp')}" alt="soon" width="662" height="170"></p>
</main>
</body>
</html>
`;
