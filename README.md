# HC Agency website

A static site in French and English. The pages at the root of this folder are generated: change the sources, then run one command.

## Change something

| What | Where |
|---|---|
| A price, a delivery time, a pack, an option | `data/offer.json` (the private price list, the public pages and the assistant all come from it) |
| The number of launch places taken | `launchTaken` in `data/offer.json` |
| A text on a page | `src/pages/` |
| Header, footer, the "three free ideas" section | `src/shell.mjs` |
| The eight demonstration businesses | `src/tables.mjs` and `css/tables.css` |
| Colours, sizes, spacing, glass | the first lines of `css/site.css` |
| The liquid metal and its light | `js/metal.js` |
| The picture shown when a link is shared on WhatsApp | `img/og/`, one per main page and language |
| The "coming soon" page, on or off | `comingSoon` in `data/launch.json` |

Then:

```
node scripts/build.mjs   # writes the pages
node server.js           # opens the site on http://localhost:3000
```

Commit the generated pages too: hosting has no build step.

## Before the launch

While `comingSoon` is `true` in `data/launch.json`, hcagency.tn only says "coming soon": the logo, the name and a liquid metal that comes, goes and follows the mouse. The whole site stays in this folder, untouched.

- Every other address leads to that page, with a temporary redirect that the build writes at the top of `vercel.json`.
- These can still be opened by their link: the demonstrations in `demo/`, the private price list, the legal pages and terms. The last three have no menu meanwhile, because the pages it leads to are closed.

On launch day, open [Launch the site](https://github.com/Hanich2606/HC-Agency/actions/workflows/launch.yml) on GitHub, press "Run workflow", keep "the full site" and press the green button. About a minute later the full site is back, exactly as it was. The same button closes it again with "the coming soon page".

The button (`.github/workflows/launch.yml`) writes the switch in `data/launch.json`, builds the pages and commits them. By hand it is the same: write `false` instead of `true`, then

```
node scripts/build.mjs
git add -A && git commit -m "Launch" && git push
```

The page itself is `src/pages/soon.mjs`, `css/soon.css` and `js/soon.js`. The liquid is a small simulation and not a film, so no two visits are the same. It measures the speed of the device first and draws fewer points on a slow one. Visitors who ask for less motion, save data, have JavaScript off or use a device that is too slow see the still pictures in `img/soon/`. `img/soon/word.webp` holds the shape of the letters, not a picture to look at.

## The price list

The public pages never show an amount. They show how long each service takes, and their buttons ask for the price on WhatsApp.

Every price is on one private page: **hcagency.tn/tarifs-hc27**, or **hcagency.tn/en/pricing-hc27** in English. Nothing on the site links to it, search engines are asked to skip it and it is not in the sitemap. It has no password: anyone who receives the link can open it and pass it on.

To prepare a link for one client, open the page, tick the services you suggest, type the name of the business and press "Copier le lien de cette liste". The client sees their name in the headline and the total already made:

```
https://hcagency.tn/tarifs-hc27?pour=El+Mida&liste=menu,google
```

To close the old link and open a new one, change `listCode` in `data/offer.json` and build again.

This repository is public and holds the prices too, so a developer who looks for it can read them. Before making it private, know that Vercel's free plan then only deploys commits whose author owns the Vercel account.

## The liquid metal

`js/metal.js` draws the metal behind the page and melts it from one shape to the next while the visitor scrolls. A section chooses its shape with `data-form`, and `data-side="left"` sends it to the left of the screen:

| `data-form` | Shape | Used for |
|---|---|---|
| 0 | The HC mark | Home, about, the price list |
| 1 | ® | Branding |
| 2 | Cursor | Websites |
| 3 | Heart | Digital marketing |
| 4 | Message | Contact |
| 5 | Cup | Restaurants and cafés |

The two colours of the light are written in three files and must stay the same: `--g1` and `--g2` in `css/site.css`, `DEEP` and `SKY` in `js/metal.js`, and all four in `js/soon.js` (`BLUE` and `CYAN` are the first two).

The metal leans towards the mouse, dents under a press, and bursts then sets again on a click or a tap. The five drops of the launch places (`.drops`) do the same.

Visitors who ask for less motion, save data, have JavaScript off or use a slow device see the still pictures in `img/metal/` instead. Their name is the shape's number, then `-l` for the left side and `-m` for phones.

## Add a real client to the portfolio

1. Put two pictures in `img/work/` (`name-1.webp` at 1600 px wide and `name-1-s.webp` at 800 px).
2. Add the project to `PROJECTS` in `src/blocks.mjs` and its story to `CASES` in `src/pages/work.mjs`.
3. In `CASES`, add the client's name. The "invented brand" line is only for demonstrations.

## Assistant

`api/chat.js` answers the "Vos questions" field. It needs one key in Vercel (Project, Settings, Environment Variables): `AI_API_KEY`, from OpenAI or Google Gemini. Without a key, visitors are sent to WhatsApp. It reads `api/facts.json`, which the build writes without the amounts: it cannot give a price, it offers to send the price list.

## Fonts

Host Grotesk for HC Agency, and one display font for each demonstration business. All are under the SIL Open Font License, see `fonts/licenses/`.
