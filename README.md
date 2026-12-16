# Eclat Glow Theme

Luxury animated Shopify theme for **Eclat Skin Glam** (eclatskinglam.com).
Online Store 2.0, no build step: files in this repo are the theme.

## Structure
- `layout/`: page shell (`theme.liquid`)
- `templates/`: JSON templates (home, product, collection, page, cart, search, 404)
- `sections/`: all sections (hero slider, bestsellers, ritual, science, story, quality, video reel, benefits, reviews, journal, instagram, header, footer, chat button, product page, product reviews)
- `snippets/`: reusable pieces (icons, stars, product card, 3D helpers)
- `assets/`: CSS, JS, 3D engine, images
- `config/`: theme settings (`settings_schema.json`, `settings_data.json`)
- `locales/`: translations

## Connect to Shopify
1. Shopify admin > Online Store > Themes > Add theme > Connect from GitHub.
2. Pick this repo and branch `main`, then Connect.
3. Open Customize on the new theme to check Home and Product pages, then Publish.

Edits made in the theme editor are committed back to this branch automatically.

## Updating the theme (keep your content)
Your text, images and section order live in `config/settings_data.json` and `templates/*.json`.
When replacing files with a newer version:
- Replace: `assets`, `sections`, `snippets`, `layout`, `locales`, `config/settings_schema.json`
- Do NOT overwrite: `config/settings_data.json` and `templates/*.json`
- Pull the latest changes first, then commit and push.

## Store setup that is not in the theme
- Product reels: Settings > Custom data > Products > add definition `custom.reels` (List of files, video).
- Product reviews: metaobject definition `review` (see SETUP-GUIDE.txt, section M).
- Product videos added under product Media show in the photo gallery.
