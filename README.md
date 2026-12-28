# BACKS AIOS public website

The hero, the Reflex Seam section, the Bartimaeus locked research preview link, and the public project directory are in
`index.html`. The illustrated research paper is in `research/index.html`. The plain-English HydraAgent
explainer is in `hydra/index.html`. The locked-down Bartimaeus research showcase is in `bartimaeus/index.html`
(private software with no public code repository; sanitized paper-account evidence and captures only, with Powers Playbook explicitly credited to Preston Powers at `https://github.com/p0081lee`). This is a
static site: no runtime API, analytics, form, app credentials, or third-party
JavaScript. All four pages use HTML5 Schema.org microdata (`itemscope`/`itemtype`/`itemprop`) with zero JavaScript or inline script tags.

## The Hydra explainer

`hydra/index.html` explains HydraAgent in plain English with five flow charts. The site
ships no JavaScript, so the Mermaid sources in `hydra/charts/*.mmd` are rendered ahead of
time to static SVG in `hydra/figures/`, with every color and the font stack read from
`design-tokens.json`:

    PUPPETEER_EXECUTABLE_PATH=/path/to/chrome python3 tools/render_hydra_charts.py

It needs Node (`npx` fetches the Mermaid CLI) and a Chrome or Chromium. Commit the
regenerated SVGs with any chart change.

The November 25, 2026 update adds the source-reviewed private role router,
distinguishes it from the adaptive completion router, and links Hydra's merged
VM-installation evidence. The December 13, 2026 update adds the Pack and
symbolic-prose convergence framing, a plain-English five-layer Knowledge Graph
explanation, an honest security and Zero Trust Network Access overview,
date-verified December build proof (Forge Mini-IDE, 3-GPU tandem execution,
Money Man v3 stratified calibration, clean-room FLIP / HOLD counterfactual
checks, and HydraAgent v1.0.0), and three fresh sanitized guest-mode captures of
the live BACKS frontend while preserving the 25-figure paper contract. Native
BACKS and CuzzoClaw health is not inferred from public CI or static diagrams.

## The Reflex Seam diagram

`tools/render_reflex_seam.py` renders `assets/reflex-seam-light.svg` and
`assets/reflex-seam-dark.svg` from `design-tokens.json`. One generator, two themes,
both resolved from the same `semantic.theme.*` keys, so light and dark cannot drift
apart. Colors, sizes and fonts are all read from the token file instead of being hardcoded.

    python3 tools/render_reflex_seam.py

The dark landing page keeps the technical map on its own light canvas. The dark
file is for the sibling repositories' READMEs, where GitHub flips the theme. Both files
are copied into the public Hydra, BUCKS and skills repositories and embedded
there with `<picture>`.

## Check

Run `node --test *.test.mjs` from this directory. Serve this directory with any static HTTP server to preview the real pages. The authored sources run directly in the browser with no install or build step and no required JavaScript.

The static-site workflow checks the committed files before rebuilding the charts,
then checks the rebuilt site and requires the committed SVGs to match. It uses
Mermaid CLI 11.17.1 and the runner's installed Chrome. Desktop, 390px and 320px
captures of the changed sections are saved as a review artifact; they require
visual review and are not a substitute for the content and privacy checks. The browser
check also measures homepage cards inside their grid and checks visible mobile table
labels, so a component cannot pass only because the document itself fits the viewport.

## Public address and evidence

The intended host is GitHub Pages at `https://tcuzzo.github.io/`. Canonical URLs,
share cards, robots and the sitemap use that address. GitHub manages the hosting
and HTTPS certificate. The project does not require a custom domain or a separate
web server.

The November VM results are pinned historical observations, not a current-branch
status badge. The Hydra guide links current main-branch CI separately.
`public-repos.json` records the selected public project metadata checked on
December 13, 2026, including HydraAgent `v1.0.0` (clean single-root baseline `18a0d40bbee4`) and OpenMontage’s current upstream repository. Bartimaeus is intentionally excluded from `public-repos.json` because it is closed-source private software shown only as a research preview at `/bartimaeus/`.

## Publish

GitHub Pages uses main at the repository root. `.nojekyll` preserves the static assets. Publication is operator-directed. Keep private runtime files and operational records out of this repository.

## Credits

Truitt J. Cousin (“Cuzzo”) leads the architecture and independent research behind BACKS. All work here is separate from his employment and education. The paper credits Matt Pocock alongside Robert C. Martin and other published sources. The 28-second silent film *Who checks the answer?* opens with the December 2025 JARVIS account in [the original paper](research/#first-surviving-week). The exploded hardware is an original conceptual rendering. The final sequence replays a deliberately selected single-match query from the synthetic lookup study. The counts describe this query alone. Run `python3 film_trace.py` in `research/system-three/replication` to compare three indexes with the direct scan.

The landing page includes native playback controls, a text description, a download and a keyboard-operated replay. Its chapter scroll respects reduced-motion settings. The previous film is preserved in Git history. OpenMontage is identified as a fork with an upstream link. Linked projects retain their own licenses.
