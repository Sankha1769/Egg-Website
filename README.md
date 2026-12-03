# Egg Guide

An informational website about eggs: what they are, the main types, nutrition, how eggs fit into a balanced diet, how to choose and store them safely, simple recipes, and common questions.
Plain **HTML, CSS and vanilla JavaScript**: no framework, no npm, no build step, no external requests (system fonts only).

This site was converted from a developer portfolio. The layout, design system, **theme switcher** and responsive behaviour were preserved; only the content and imagery changed. The theme set has since grown from 12 to 27 themes.

## Run it
Double-click `index.html` (or `START_EGG_GUIDE.bat` on Windows). Works offline. To publish, upload the folder to any static host (GitHub Pages, Netlify, Cloudflare Pages).

## Files
| File | Purpose |
| --- | --- |
| `index.html` | **All content** (hero, sections, recipes, FAQ, sources) plus the hidden SVG illustration sprite |
| `style.css` | Layout and components. Colours come only from theme tokens |
| `themes.js` | The 27 curated themes plus the generator for 1,152 more: single source of truth, token derivation, persistence |
| `switcher.js` | Theme picker UI (Featured and Browse views), used on every page |
| `script.js` | Mobile menu, current-section highlight, footer year |
| `404.html` | Not-found page, with the shared header and theme switcher |
| `assets/og-image.png`, `favicon.svg` | Social preview and icon |
| `docs/PRD.md`, `docs/SRS.md` | Product and software requirements, with traceability to tests and a list of what was not tested |
| `tests/browser_tests.py` | Optional Playwright tests (see below) |

## Edit the content
Everything is plain HTML in `index.html`, one `<section>` per topic.
- **Recipes:** copy an `<article class="project">` inside `#recipes`. Each has a figure, name, summary, a `stack` list for serves/time, and a `<details class="more">` with ingredients and method.
- **FAQ:** add a `<details><summary>Question</summary><div class="answer">…</div></details>` inside `.faq`.
- **Nutrition table:** edit the `<table class="data-table">`. If you change numbers, keep the caption's serving size and update the source note. Do not add numbers you cannot source.
- **Illustrations:** original SVG symbols in the sprite at the top of `<body>`; use them with `<svg role="img" aria-label="…" viewBox="…" width=".." height=".."><use href="#ill-name"/></svg>`. Selectors for illustration colours in `style.css` must **not** be scoped under a parent class (SVG `<use>` content has no such ancestor). Always keep `aria-label` text descriptive.
- **Brand name:** "Egg Guide" is a working title. Change it in the header, footer, `<title>` and `404.html`.

## Themes
Twenty-seven presets: Aubergine & Marigold, Creative Pop, Emerald & Vermilion, Cobalt & Red, Earth & Amber, **Ink & Teal (default)**, Royal Blue, Porcelain & Lemon, Forest & Crimson, Pink & Lemon, Orchid & Orange, Midnight & Lime, Fiery & Sunshine, Mint & Vivid Red, Moss & Neon Emerald, Graphite & Sunshine, Powder & Peach, Teal & Neon Lime, Black & Neon Lime, Burgundy & Cream, Neon Yellow & Cobalt, Sage & Ivory, **Emerald & Tangerine, Cerulean & Neon Rose, Teal & Coral, Black & Golden Yellow, Ivory & Neon Lime**.
`themes.js` derives every design token (including accessible text, link and focus colours) from a few seed colours per theme and applies one `data-theme` attribute. The choice is saved in `localStorage` (key `portfolio-theme`, kept so existing visitors' saved themes still work) and applied before first paint.

**Add a theme:** add one object to `THEMES` in `themes.js`: an `id`, a `name`, `mode` (`light` or `dark`), the printed palette `colors` (two or three swatches), and seeds `bg`, `text`, `accent` (optional: `surface`, `link`, `highlight`). The picker, tokens and persistence pick it up automatically; contrast is enforced by the token derivation. Run the tests afterwards to audit the new theme.

Notes on the added themes: *Burgundy & Cream*, *Neon Yellow & Cobalt* and *Sage & Ivory* have only two printed colours, so their picker options show two swatches. Neon Yellow & Cobalt uses a slightly darker cobalt (`#0757C9`) for text and Sage & Ivory a deep green (`#22382A`), both derived, to reach readable contrast. Several link colours in the newest themes are derived automatically (for example, tangerine links on emerald become a pale tint) so they stay readable. With this many themes the picker scrolls; you may want to trim or group it. *Black & Neon Lime* is a near-black page with Frost White text and Neon Lime accents, close in spirit to *Midnight & Lime* but with different printed colours. *Fiery & Sunshine* has only two printed colours, so it uses Sunshine Yellow as the page background and Fiery Orange as the accent (yellow text on an orange page would fail contrast). *Powder & Peach* uses Soft Lavender White as the page, a derived powder-blue tint for panels and peach as the action colour. Dark text `#2A1000`, light text `#E7F1E4`, the moss-tinted surface `#141A12`, navy text `#1B2748` and the powder-blue panel tint `#CFDCF5` are derived shades, not printed palette values.

## Theme collection (1,152 generated themes)
Besides the 27 curated themes there is a generated **collection of 1,152 more**, 1,179 in total. Open the picker and choose the **Browse** tab: search by name, filter by light/dark or colour family, load 48 at a time with "Show more", or press **Random**. The **Featured** tab (the curated 27) stays the default view.

How it works:
- Each generated theme is a pure function of **colour family** (24, from Scarlet to Raspberry), **background tone** (12: six dark, six light) and **accent scheme** (4: Tonal, Contrast, Harmony, Triad). 24 x 12 x 4 = 1,152. Ids look like `g12-30`.
- Nothing is stored per theme. They are built on demand, and only the active generated theme's tokens are ever added to the page, so the page stays small.
- The recipe only picks seed colours. The same derivation as the curated themes produces every token, so contrast thresholds are met by construction. All 1,152 were audited: 0 failures.
- To change the collection, edit the `HUES`, `TONES` or `SCHEMES` arrays in `themes.js`. Changing their lengths changes the count, and previously saved generated ids may then map to different themes.
- Names are mechanical combinations (for example "Scarlet Midnight Contrast"). Contrast is guaranteed; whether every combination is to your taste is not, so review before you publish and consider trimming.

## Sources and content notes
- Nutrition values: USDA FoodData Central, "Egg, whole, raw, fresh" (per 100 g); per-egg values are calculated for a 50 g large egg and labelled as such. Please re-check against FoodData Central before publishing; USDA datasets differ slightly.
- Storage and safety: USDA Food Safety and Inspection Service guidance.
- The site gives general information and is not medical advice.
- Illustrations are original artwork, not photographs. If you add photographs, record their source and licence.

## Tests (optional)
```
pip install playwright pillow
playwright install chromium
python tests/browser_tests.py
```
Runs checks on a temporary copy (your files are never changed): themes and persistence, responsive overflow at 12 widths, contrast in all 27 curated themes and across the generated collection, the mobile theme sheet, menu, content, recipes, FAQ, illustrations (including a pixel check that artwork is not cropped), reduced motion and no-JavaScript. Add `--json results.json` to save results or `--shots dir/` to save screenshots. The default run audits a 96-theme sample of the generated collection; add `--full-collection` to audit rendered text on all 1,152 themes (slow).
