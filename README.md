# The Resin Room — Discover. Design. Wear.

Complete, deployment-ready static website for **The Resin Room** (Shabnam Resin Jewellery).
Plain HTML + CSS + JavaScript — no framework, no build step, no backend.

This project was built from the attached landing-page HTML file, which is the
source of truth. Its design, layout, text, colours (rosewood, dusty rose,
blush nude, warm champagne, plum charcoal), hero, sections and product
presentation were preserved exactly. Only the code was organised into files,
the one embedded image was saved locally, and the checkout message was made
clearly a front-end demo (no payment is taken).

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole landing page (entry file for Vercel) |
| `style.css` | All custom CSS from the original page |
| `script.js` | All custom JavaScript: Three.js hero slider, shade selection, quick-view modal, cart, checkout demo |
| `assets/hero-fallback.png` | The hero / recommended product image that was embedded in the original HTML |
| `assets/tutorial-complete.mp4` | The 40-second complete water-drop necklace tutorial (your brand tutorial) |
| `assets/tutorial-water-drop.mp4` | A 10-second water-drop necklace clip (portrait, 832x1104) used in the Complete Your Look section — shown at its natural aspect ratio, not cropped |
| `README.md` | This file |

Tailwind CSS and Three.js are loaded from their CDNs (see `index.html`), and
Google Fonts from Google Fonts. The site needs internet for those CDNs.

## Run locally

```bash
# from this folder
python3 -m http.server 8000
# then open http://localhost:8000
```

Or open `index.html` directly in a browser. A local server is recommended
so the CSS/JS files load reliably.

## Deploy on Vercel

1. Push this folder to a GitHub repository (see below), **or** drag this
   whole folder onto [vercel.com/drop](https://vercel.com/drop).
2. On Vercel: **Add New → Project → import the repository**.
   - Framework Preset: **Other** (no framework / static site)
   - Root Directory: the repository root (where `index.html` is)
   - Build Command: leave empty
   - Output Directory: leave empty
3. Deploy. Vercel serves `index.html` as the home page.

## Deploy on GitHub (for Vercel)

```bash
git init
git add .
git commit -m "The Resin Room website"
git branch -M main
git remote add origin https://github.com/<your-username>/the-resin-room.git
git push -u origin main
```

Then import that repository in Vercel as above.

## What works

- **Hero 3D slider (Three.js):** necklace, bracelet, anklet, earrings — rotates,
  floats, drag / touch to rotate, prev/next arrows, dots, autoplay with pause.
  If WebGL is unavailable, the fallback product image is shown instead.
- **Shade selection:** White / Clear Crystal, Golden Crystal, Light Purple
  Crystal, Floral Pink Crystal. Changing a shade changes only the resin
  drops' colour (overlay / 3D material); the thread and structure do not change.
- **Quick-view modal:** opens and closes, with product details and shade
  selection inside.
- **Add to Cart:** adds the product, updates the cart count and total price
  (Rs.), and each cart item can be removed with its × button.
- **Checkout:** front-end demo / placeholder only. Clicking Checkout shows an
  order summary and the message *"Demo checkout — no payment was taken and no
  order was placed."* There is **no backend, no payment gateway and no real
  order** — do not treat it as a completed purchase.
- **Other sections:** Find Your Signature Resin Shade (pink background),
  Create Your Own studio, virtual try-on prototype, stacking playground,
  categories (necklaces, bracelets, anklets, earrings, hijab pins), featured
  collection, about, reviews, footer. Responsive on desktop, tablet and mobile.

## Videos

The original HTML pointed to two videos outside the project
(`../../uploads/...`), which would have been broken on Vercel. Both were
replaced with local files in `assets/` (see table above) — your own brand
tutorial videos, no new footage added. If either clip is not the exact one
you had in the original page, tell me and I will swap it.

## Important — product images (read this)

Six product images in this project are still loaded from Google-hosted URLs
(`lh3.googleusercontent.com/aida/...`) — the same URLs the original HTML used:

| Image | Used for |
| --- | --- |
| `ALJJyrA3qb…` | Resin Necklaces / Water-Drop Necklace |
| `ALJJyrCQQF…` | Resin Bracelets / Water-Drop Bracelet |
| `ALJJyrCj4D…` | Resin Anklets / Water-Drop Anklet |
| `ALJJyrAHYY…` | Resin Earrings / Water-Drop Earrings |
| `ALJJyrAZ1U…` | Resin Hijab Pins / Water-Drop Hijab Pin |
| `ALJJyrAgtu…` | Virtual try-on / selected piece / product detail |

I tried to download these six images to `assets/` (with curl and Python),
but Google redirects those links to a Google sign-in page, so they **cannot
be downloaded without signing in to the Google account that owns them**.
They were therefore kept exactly as in the original file — no random stock
or unrelated jewellery was substituted.

If any of them stops loading after deployment, replace it with your own
product photo: save the photo in `assets/` (for example
`assets/necklace.jpg`) and replace that image's URL in `index.html` and in
`script.js` (`HERO_FALLBACK_IMGS`) with the local path. The hero 3D models
themselves are built in Three.js and do not depend on these images.
