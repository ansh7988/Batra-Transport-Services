# Batra Transport Services (BTS) – Website

One integrated static website: cinematic intro overlay → full site (hero, About, Why Choose Us, Services, How It Works, quotation form, contacts, bottom marquee, footer).
No backend, no database, no build step needed to run it.

## Run it

**Easiest:** unzip and double-click `index.html`.

**Recommended (local server):**
```
cd bts-site
python3 -m http.server 8080      # then open http://localhost:8080
# or, with Node:  npx serve .
```

To upload to hosting (Netlify, cPanel, GitHub Pages, etc.), upload the folder contents as-is. `index.html` must stay at the root.

## Project layout
```
index.html          the whole page (intro overlay + site)
css/styles.css      compiled Tailwind + custom CSS (ready to use)
js/main.js          intro, mobile menu, form -> WhatsApp, cursor, image fallbacks
assets/fonts/       self-hosted fonts (no Google Fonts needed)
assets/images/      business-card.webp / .jpg (your supplied card)
src/input.css, tailwind.config.js, package.json   only needed to rebuild the CSS
```
Editing text in `index.html` needs no rebuild. If you add *new Tailwind classes*, run `npm install` once, then `npm run build:css`.

## Quotation form (important)
The form **does not save or send anything to a server**. On submit it validates the fields, builds a readable message, and opens **WhatsApp** (chat with the number you pick: +91 8288827818 or +91 9888102715) with the text pre-filled. The visitor still has to press *Send* in WhatsApp. If a browser blocks the pop-up, a "Tap here to open WhatsApp" link appears. If you later want stored submissions/email, a backend service must be added.

## Intro behaviour
- Shows first, auto-continues after ~2.4 s, **Enter Site** (or Esc) skips immediately.
- Never blocks the site: a CSS-only failsafe hides it after ~3.8 s even if JavaScript fails.
- With "reduce motion" enabled it is shortened to ~1 s and animations are off.
- It is remembered per browser tab (so a refresh doesn't replay it). Add `?intro=1` to the URL to force it again.

## Remote images – action needed
Two photos are still loaded from the original Google/Stitch URLs and could not be downloaded or verified in my build environment (no internet access to that host):
1. Hero truck photo (`index.html`, hero `<img>`)
2. "Why Choose Us" freight-loading photo

If either link ever expires, the page falls back to a clean forest-green backdrop instead of a broken image. **To make them permanent:** save the images into `assets/images/` (e.g. `hero-truck.jpg`, `freight-loading.jpg`) and change the two `src="https://lh3.googleusercontent.com/..."` values to `assets/images/hero-truck.jpg` / `assets/images/freight-loading.jpg`.

## Content changes made for accuracy
- Removed postal code 141003 everywhere; address is exactly: *240, Industrial Area-A, Transport Nagar, Ludhiana, Punjab, India*.
- Only the two supplied phone numbers and the supplied email are used.
- Softened wording that could read as a guarantee (vehicle types "subject to availability", "drivers coordinated for your route", no promised updates/timings, removed "without unnecessary intermediaries"; "own trucks and market/attached trucks" kept). No insurance, certification or delivery-time claims.
- Removed the extra "Heavy Machinery Transport" dropdown option (not one of the three listed services).
- Footer year updates automatically.

## Contact links
`tel:+918288827818`, `tel:+919888102715`, `https://wa.me/918288827818`, `https://wa.me/919888102715`, `mailto:batratransport1313@gmail.com`, and the address-search Maps link `https://maps.google.com/?q=240+Industrial+Area+A+Transport+Nagar+Ludhiana+Punjab` (a search link, not a verified business pin).
