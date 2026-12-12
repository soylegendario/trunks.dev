# trunks.dev

Landing page for [Trunks](https://github.com/soylegendario/trunks), a local-first terminal workspace
organised around Git worktrees. Built with [Astro](https://astro.build) and deployed to GitHub Pages
under `/trunks.dev`.

## Commands

| Command           | Action                                                              |
| :---------------- | :------------------------------------------------------------------ |
| `npm install`     | Install dependencies (Node >= 22.23.4)                              |
| `npm run dev`     | Dev server at `localhost:4321/trunks.dev/`                          |
| `npm run build`   | Build the site to `./dist/`                                         |
| `npm run check`   | Build and assert invariants on `dist/index.html` (base path, meta…) |

## Structure

- `src/pages/index.astro`: composes the page.
- `src/components/`: one component per section (Hero, Pain, Product, Bento, Download…).
- `src/styles/global.css`: palette variables and shared utilities.
- `scripts/check-dist.test.mjs`: `node:test` checks run by `npm run check`.

Every internal link and asset must go through `import.meta.env.BASE_URL` because of the `/trunks.dev` base.
Download links point to the releases page (GitHub has no `/releases/latest` for pre-releases).
