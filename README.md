# HC Agency website

A static site in French and English. The pages at the root of this folder are generated: change the sources, then run one command.

## Change something

| What | Where |
|---|---|
| A price, a delivery time, a pack, an option | `data/offer.json` (the site, the bill on the price page and the assistant all read it) |
| The number of launch places taken | `launchTaken` in `data/offer.json` |
| A text on a page | `src/pages/` |
| Header, footer, the "three free ideas" section | `src/shell.mjs` |
| The eight demonstration businesses | `src/tables.mjs` and `css/tables.css` |
| Colours, sizes, spacing, glass | the first lines of `css/site.css` |
| The liquid metal and its light | `js/metal.js` |
| The picture shown when a link is shared on WhatsApp | `img/og/`, one per main page and language |

Then:

```
node scripts/build.mjs   # writes the pages
node server.js           # opens the site on http://localhost:3000
```

Commit the generated pages too: hosting has no build step.

## The liquid metal

`js/metal.js` draws the metal behind the page and melts it from one shape to the next while the visitor scrolls. A section chooses its shape with `data-form`:

| `data-form` | Shape | Used for |
|---|---|---|
| 0 | The HC mark | Home, about, prices |
| 1 | ® | Branding |
| 2 | Cursor | Websites |
| 3 | Heart | Digital marketing |
| 4 | Message | Contact |
| 5 | Cup | Restaurants and cafés |

The two colours of the light are written twice and must stay the same: `--g1` and `--g2` in `css/site.css`, `DEEP` and `SKY` in `js/metal.js`.

Visitors who ask for less motion, save data, have JavaScript off or use a slow device see the still pictures in `img/metal/` instead. Their name is the shape's number, with `-m` for phones.

## Add a real client to the portfolio

1. Put two pictures in `img/work/` (`name-1.webp` at 1600 px wide and `name-1-s.webp` at 800 px).
2. Add the project to `PROJECTS` in `src/blocks.mjs` and its story to `CASES` in `src/pages/work.mjs`.
3. In `CASES`, add the client's name. The "invented brand" line is only for demonstrations.

## Assistant

`api/chat.js` answers the "Vos questions" field. It needs one key in Vercel (Project, Settings, Environment Variables): `AI_API_KEY`, from OpenAI or Google Gemini. Without a key, visitors are sent to WhatsApp.

## Fonts

Host Grotesk for HC Agency, and one display font for each demonstration business. All are under the SIL Open Font License, see `fonts/licenses/`.
