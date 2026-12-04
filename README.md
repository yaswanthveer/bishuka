# BISHUKA website

Static website for BISHUKA Creative Agency. No frameworks and no packages to install.

    npm start

Then open http://localhost:4321

| Path | What it is |
|---|---|
| `src/build.js` | Page layout and wording |
| `src/styles.css` | Design |
| `src/main.js` | Menu, sliders, filters, animations, preloader, forms |
| `src/content/` | Case study and service content |
| `src/assets/` | Web images and logos |
| `site.config.json` | Links and switches |
| `site/` | The finished website, created by `npm run build`. Upload this folder to hosting. |

## Fonts

The site is designed in **Origin** by Rajesh Rajput. The font files are not included in this repository.
To build with Origin, obtain the font and the right to use it on the web from its author, then place the
`.woff2` files in `src/assets/fonts/`. Without them the site uses fallback fonts.

## Preloader

Plays on the home page once in each browser tab, so a refresh does not repeat it. Replay it with `/?intro`.

## Testimonials

The testimonials are labelled sample text for layout, not client quotes. Set `showSampleTestimonials`
to `false` in `site.config.json` to hide them.

## Rights

BISHUKA branding, client names, logos and project imagery belong to their owners and are not licensed for reuse.
