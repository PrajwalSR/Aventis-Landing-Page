# Architecture

## One app, three pages

The site is a single [Vite](https://vite.dev) multi-page app. Each direction is its own HTML
entry point, listed under `build.rollupOptions.input` in `vite.config.ts`:

| Entry                   | URL            | Script                           |
| ----------------------- | -------------- | -------------------------------- |
| `index.html`            | `/`            | `src/directions/steps/main.tsx`  |
| `2/index.html`          | `/2/`          | `src/directions/bridge/main.tsx` |
| `3/index.html`          | `/3/`          | `src/directions/globe/main.tsx`  |
| `case-study/index.html` | `/case-study/` | `src/case-study/main.tsx`        |

The pages are separate documents, not client-side routes. Each loads only its own JavaScript
and CSS, so the directions cannot affect each other's styles, and three.js is downloaded only on
`/3/`. Moving between directions is an ordinary link.

`vercel.json` sets `trailingSlash: true`, so `/2` redirects to `/2/`. A small plugin in
`vite.config.ts` does the same on the dev and preview servers, so local behaviour matches
production.

## What is shared

Code is shared where it carries facts or logic, and kept apart where it carries design:

- `src/shared/` is used by every page: `mountDirection()` renders a page's `App` together
  with the `DirectionSwitcher`, and `directions.ts` lists the directions in order and the case
  study after them.
  The switcher carries its own colours and type, so it looks the same on every page.
- `src/mono/` is shared by the two monochrome directions, steps and bridge, which were built on
  the same design system:
  - `data/routes.ts`: every figure and example payment, so the two pages can never disagree
  - `hero/shared.tsx`: the headline, lede and calls to action
  - `lib/`: number formatting, in-view and reduced-motion hooks, a looping timeline
  - `ui/kit.tsx`, `ui/kit.css`, `styles/tokens.css`: buttons, tags, scroll reveals and tokens
- The case study (`src/case-study/`) reads like direction 1, so it uses the mono tokens and
  kit and direction 1's base styles, plus its own stylesheet. Its screenshots are in
  `public/case-study/`.
- Everything else lives inside the direction's own folder, so a direction can be changed or
  dropped without touching the others.

The globe direction came first and has its own data model, hooks and tokens; it shares only
`src/shared/`. Its figures in `data/corridors.ts` match `src/mono/data/routes.ts`.

Imports from the shared folders use the `@shared/*` and `@mono/*` aliases, defined in both
`vite.config.ts` and `tsconfig.json`.

## Motion and accessibility

- **Reduced motion.** Every animation checks `prefers-reduced-motion`. Looping demos show a
  still frame, and scroll-driven scenes show their content without movement.
- **Only when seen.** Looping demos and auto-advancing sections run only while they are on
  screen and the tab is visible. On direction 1, the problem list and the comparison wait
  until they are fully in view, pause under the pointer, and start again from the first item
  when the visitor scrolls away and back.
- **Visitor control.** Clicking a tab or item stops auto-advance and keeps the visitor's choice.
- **Screen readers.** Animated visuals are `aria-hidden`, with the same information given as
  text, usually through a visually hidden live region.
- **WebGL.** The globe (`/3/`) and the optional flowing hero background (`/`) draw only while
  they are in view and the tab is visible, and release their GPU resources on unmount.

## Code standards

- TypeScript in strict mode, with `noUnusedLocals` and `noUnusedParameters`.
- [Biome](https://biomejs.dev) for linting and formatting (`biome.json`): the recommended rule
  set, plus single quotes, no semicolons and 100-character lines. Two CSS rules are off:
  `noDescendingSpecificity`, because component styles rely on source order for state
  overrides, and `noImportantStyles`, because `!important` is used deliberately in
  reduced-motion overrides that must beat animation styles.
- Where a lint rule is suppressed for a specific line, the `biome-ignore` comment says why.
- Plain CSS with custom properties, one stylesheet beside each component. No CSS framework and
  no animation library.
- `npm run check` must pass before committing.
