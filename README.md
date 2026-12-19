# Aventis landing page: three design directions

Three proposals for the [Aventis](https://aventispay.com) landing page, served as one site so
they can be compared side by side. Aventis lets finance teams pay overseas suppliers from their
ERP: a bill approved in NetSuite, SAP or Dynamics 365 moves over stablecoin rails and lands in
the supplier's currency, and the payment is written back to the books.

| URL   | Direction       | Hero                                                       |
| ----- | --------------- | ---------------------------------------------------------- |
| `/`   | 1. Step by step | One payment played through approve, check, send and record |
| `/2/` | 2. The bridge   | One payment crossing from your ERP to your supplier's bank |
| `/3/` | 3. The globe    | A 3D globe replaying example payments                      |

A small switcher in the bottom-right corner of every page moves between them, and links to
the case study at `/case-study/`: what the live site does, what each direction kept and
changed, and why.

These are design proposals, not the live Aventis site. Every page carries
`<meta name="robots" content="noindex">` so it stays out of search results.

## Run it locally

Requires Node 20.19 or later (`.nvmrc` pins 24).

```bash
npm install
npm run dev
```

Open http://localhost:5173, http://localhost:5173/2/, http://localhost:5173/3/ and
http://localhost:5173/case-study/.

## Scripts

| Command              | What it does                                            |
| -------------------- | ------------------------------------------------------- |
| `npm run dev`        | Dev server with hot reload                              |
| `npm run build`      | Type-checks, then builds every page into `dist/`        |
| `npm run preview`    | Serves the production build locally                     |
| `npm run check`      | Type-check and lint (run before committing)             |
| `npm run format`     | Formats and applies safe lint fixes                     |
| `npm run build:dots` | Regenerates the globe's land dots from world-atlas data |

## Project structure

```
index.html            page for /    (direction 1)
2/index.html          page for /2/  (direction 2)
3/index.html          page for /3/  (direction 3)
case-study/index.html page for /case-study/
public/               logo and icons, shared by every page
  case-study/         screenshots used on the case study
scripts/              build-land-dots.mjs, the globe's data generator
src/
  shared/             used by every direction: the direction switcher and mount helper
  mono/               shared by the two monochrome directions (steps, bridge):
                      figures and copy, hooks, UI kit, design tokens
  directions/
    steps/            direction 1
    bridge/           direction 2
    globe/            direction 3 (self-contained, including its three.js globe)
  case-study/         the case study page
docs/                 architecture, the directions, and where the content comes from
```

## Deploying to Vercel

The repository deploys as one Vercel project with no extra settings: `vercel.json` sets the
Vite framework preset, the build command and the `dist` output, and redirects `/2`, `/3` and
`/case-study` to their trailing-slash URLs.

1. Push the repository to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the detected settings and deploy.

Or from the command line: `npx vercel` for a preview deployment, `npx vercel --prod` for
production.

## Documentation

- [Architecture](docs/architecture.md): how one Vite app serves three pages, what is shared,
  and the code standards
- [The directions](docs/directions.md): what each direction is and how its sections work
- [Content and sources](docs/content.md): where every figure and claim comes from, and open
  questions for Aventis
