# Federico Del Pup — Portfolio

Personal portfolio in Italian and English. Computer Science graduate from the University of Udine, now studying Computer Science at the University of Padua (major IMS). Personal projects, thesis and web commissions.

## Stack

Static HTML, CSS and JavaScript. No build step or runtime dependencies. Inter is loaded from Google Fonts; a system fallback remains available.

## Features

- IT/EN switch; optional localStorage persistence and shareable `?lang=it` / `?lang=en` URLs.
- Light/dark theme with system preference fallback.
- Responsive project list, academic journey and thesis section.
- Visible content without JavaScript; mobile navigation remains available.
- Keyboard focus, skip link, Escape to close the menu and reduced-motion support.
- A single entrance animation and subtle link interactions; no magnetic motion.
- Shared bilingual custom 404 with the GitHub Pages deployment base.

## Run locally

Serve this folder using any static HTTP server, for example `npx serve .`.

## Files

- `index.html`: Italian content and English translations in `data-en` attributes.
- `assets/css/styles.css`: design tokens, themes and responsive layouts.
- `assets/js/script.js`: theme, language, navigation and year.
- `404.html`: error page; absolute assets use `/`.
- `PRODUCT.md`: confirmed product and profile facts.
- `DESIGN.md`: current visual conventions.

To update bilingual text, edit the Italian element content and its complete English `data-en` value. Labels use `data-en-aria`. Avoid placing translatable elements inside another translatable element.

## Deployment

The existing GitHub Actions workflow publishes to GitHub Pages on push to `main`. Production base: `/`. The user site is published at https://fededp7.github.io/. A compatibility page at `/FedericoDelPup-portfolio/` redirects previously shared homepage links to the root, retaining query parameters and anchors.

## Content pending

Thesis repository: https://github.com/FedeDP7/clinical-coding-platform. Bibliography repository: https://github.com/stetone19/dbms-bibliography-project. Dates of graduation, thesis outcomes and hackathon results must not be invented.

## License

MIT — see LICENSE.

## Project previews

Real FERMO and thesis screenshots are stored under assets/img with responsive rendering and full-size links. Sources and third-party content attribution: [assets/img/SOURCES.md](assets/img/SOURCES.md). Screenshots keep their original interface language; captions and alternative text are available in IT/EN.
