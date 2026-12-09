# Federico Del Pup — Personal portfolio

[Visit the portfolio](https://fededp7.github.io/) · [Italian](https://fededp7.github.io/?lang=it) · [English](https://fededp7.github.io/?lang=en)

My personal website: projects, academic journey and experiments in web development. I hold a Bachelor's degree in Computer Science from the University of Udine and currently study Computer Science at the University of Padua, major IMS. I also welcome commissions to build or improve websites.

## Featured work

| Project | Focus | Links |
| --- | --- | --- |
| DBMS — Bibliography Project | Team project covering database requirements, ER modelling, PostgreSQL queries and triggers. | [Repository](https://github.com/stetone19/dbms-bibliography-project) |
| Sorting Algorithms — Benchmarking | Team study comparing sorting algorithms through measurements, plots and a report. | [Repository](https://github.com/stetone19/sorting-algorithms-benchmarking) |
| FERMO | Hackathon team prototype that highlights suspicious signals in payment requests and suggests checks before a transfer. Its local heuristic analysis does not verify authenticity or bank details. | [Repository](https://github.com/FedeDP7/fermo) · [Demo](https://demo-fermo.lovable.app/) |
| Clinical Coding Platform | Bachelor's thesis: an ICD-10-IM platform inspired by the WHO ICD-11 architecture, with a REST API and JavaScript library. | [Repository](https://github.com/FedeDP7/clinical-coding-platform) |

## Website features

- Italian and English content, with shareable `?lang=it` and `?lang=en` URLs.
- Light and dark themes, with system preference fallback and saved preferences when local storage is available.
- Responsive layouts, real project previews and links to repositories.
- Keyboard navigation, visible focus, a skip link and Escape to close the mobile menu.
- Subtle animation with support for reduced motion.
- Readable content and navigation without JavaScript.
- A bilingual custom 404 page.

## Stack and local preview

Static HTML, CSS and vanilla JavaScript. No build step or runtime dependencies. Inter is loaded from Google Fonts, with a system font fallback.

From the repository root, run a static HTTP server:

```sh
npx serve .
```

Open the local URL printed by the server. Node.js and npm are needed for this command; any other static HTTP server also works.

## Repository structure

| Path | Purpose |
| --- | --- |
| `index.html` | Portfolio content and translations. |
| `assets/css/styles.css` | Design tokens, themes, layouts and motion. |
| `assets/js/script.js` | Language, theme, navigation and current year. |
| `assets/img/` | Project screenshots and other visual assets. |
| `404.html` | Custom error page. |
| `FedericoDelPup-portfolio/index.html` | Compatibility redirect for previously shared URLs. |
| `.github/workflows/deploy.yml` | GitHub Pages deployment. |
| [PRODUCT.md](PRODUCT.md) | Confirmed profile facts and product scope. |
| [DESIGN.md](DESIGN.md) | Visual conventions and interaction choices. |

## Updating content

Italian is the static fallback. Edit each element's Italian content together with its complete English `data-en` value. Accessible labels use `data-en-aria`; image descriptions use `data-en-alt`. Avoid nesting translatable elements inside other translatable elements.

Keep both languages aligned when changing project descriptions, links or contact details. Store screenshots in `assets/img/` and document their sources in [SOURCES.md](assets/img/SOURCES.md). Screenshots retain the original interface language; captions and alternative text are translated.

## Deployment

GitHub Actions publishes the public site to [fededp7.github.io](https://fededp7.github.io/) on pushes to `main`, or through a manual workflow run. The deployment artifact includes the HTML pages, public assets, crawler files and compatibility redirect; development documentation is excluded.

The site is served from `/`. The old `/FedericoDelPup-portfolio/` entry point redirects to the root while preserving query parameters and anchors.

## Contact

[Email](mailto:federico.delpup@proton.me) · [GitHub](https://github.com/FedeDP7) · [LinkedIn](https://linkedin.com/in/federico-del-pup)

## License and attribution

The portfolio code is available under the [MIT license](LICENSE). Third-party content shown in project screenshots retains its own license; see [sources and attribution](assets/img/SOURCES.md).
