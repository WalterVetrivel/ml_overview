# ML Overview

A small website that teaches the basics of machine learning, with examples from everyday life and from electronics, embedded systems and chip design. It is a reusable companion site for introductory talks and workshops on machine learning. It started as a copy of [ML for 3D Printing](https://github.com/WalterVetrivel/ml_for_3d_printing).

The site is static: SvelteKit prerenders every page to plain HTML, and GitHub Pages serves the files. Models in the playground run in the visitor's browser. Nothing is sent to a server.

Live site: <https://waltervetrivel.github.io/ml_overview/>

## Run it on your computer

You need Node.js 22.17 or later (CI uses Node 24).

```sh
npm install
npm run dev          # start a local server with live reload
```

Open the address it prints, usually <http://localhost:5173/>.

## Build and preview

```sh
npm run build        # build the site into build/
npm run preview      # serve the built site
```

To build exactly as GitHub Pages serves it, set the base path:

```sh
BASE_PATH=/ml_overview npm run build
BASE_PATH=/ml_overview npm run preview
```

On Windows PowerShell, set the variable first: `$env:BASE_PATH="/ml_overview"`.

## Checks

| Command                       | What it does                                                      |
| ----------------------------- | ----------------------------------------------------------------- |
| `npm run lint`                | Prettier formatting check and ESLint, including security rules    |
| `npm run check`               | Type check with svelte-check                                      |
| `npm run check:words`         | Warns about filler words in page text                             |
| `npx vitest --run`            | Unit tests                                                        |
| `npm run check:personal-data` | Fails if the built site contains an email address or phone number |
| `npm run test:e2e`            | Builds the site and runs Playwright and axe tests on every page   |

Before the first end-to-end run, install the browser: `npx playwright install chromium`.

## Folders

```
data/              lab datasets (simulated), the source of truth for site data
labs/              the four lab notebooks (Google Colab) and their data
e2e/               Playwright end-to-end and accessibility tests
scripts/           word check, personal data check, CSP hashes and the dataset generator (scripts/datagen/)
src/routes/        one folder per page
src/lib/components/shell/         page frame: menus, header, footer, back to top
src/lib/components/ui/            cards, buttons, tooltips, pop-ups, tabs, quiz and more
src/lib/components/charts/        small SVG charts with a table view
src/lib/components/illustrations/ line illustrations
src/lib/styles/    design tokens (colours, type, spacing, motion)
src/lib/client/    browser code: display settings and tooltips
static/            files copied as they are (robots.txt, social.png)
.github/workflows/ CI for pull requests, deploy to GitHub Pages from main
```

## Style guide

Every component and its states are on an unlisted page: `/styleguide/` (for example <http://localhost:5173/styleguide/>). It is not in the menu and search engines are asked not to list it.

## How the work is planned

The site is built in eight phases, one pull request each. Each phase is merged before the next starts. The specification, design and task list are kept with the project; see `CONTRIBUTING.md` for the rules every change follows.

## Licence

Code: MIT (see `LICENSE`). Text and illustrations: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). All data on the site is simulated for teaching.
