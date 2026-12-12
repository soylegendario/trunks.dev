# Landing Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the single-hero landing with a striking multi-section page (live terminal hero, pain/solution, product shot, feature bento, downloads) that makes a visitor want to try Trunks.

**Architecture:** Static Astro page split into focused components under `src/components/`, one global stylesheet with CSS variables for the existing violet palette, CSS-only animation, and one tiny inline script for OS detection. A dependency-free `node:test` script asserts invariants on the built `dist/index.html` (this repo has no test framework; the build output is the testable surface).

**Tech Stack:** Astro ^7.4.13, plain CSS, Node >=22 (`node --test`). No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-12-landing-redesign-design.md`

## Global Constraints

- Site is served under `base: '/trunks.dev'` (astro.config.mjs): every internal link and asset must be prefixed with `import.meta.env.BASE_URL`.
- Download buttons link to `https://github.com/soylegendario/trunks/releases` (never `/releases/latest`: only a pre-release exists).
- v0.1.1 assets: macOS Apple Silicon `.dmg`, Windows `.exe`/`.msi`, Linux `.AppImage`/`.deb`/`.rpm`. No Intel Mac build: never claim one.
- Copy in English. Feature claims come only from `/Users/rleon/workspace/trunks/README.md`; do not invent features.
- No new npm dependencies, no JS animation libraries. Animation is CSS-only and must be disabled under `prefers-reduced-motion: reduce`.
- Palette stays violet: bg `#0c091b`, accent `#bb70ff`/`#c28aff`, primary gradient `#8d43ed → #c04eea`.
- Dev server: `astro dev --background` (per AGENTS.md). Do not commit unless the user asks; the commit steps below apply only if they have.

## Review Focus

- JS disabled: the primary download button must still work (neutral label "Download", link to releases).
- Unknown/mobile user agent (iOS, Android): label stays neutral, no "Download for macOS" on an iPhone.
- Viewport 320px: no horizontal scroll; terminal text wraps or scrolls inside its box.
- Reduced motion: terminal shows its final static state, not an empty box.
- Keyboard: every link/button shows a visible `:focus-visible` ring.

---

## File Structure

- Modify `src/pages/index.astro`: compose sections only (no CSS beyond layout).
- Create `src/styles/global.css`: variables, reset, buttons, section/container utilities, reduced-motion rules.
- Create `src/components/Header.astro`, `Hero.astro`, `Terminal.astro`, `Pain.astro`, `Product.astro`, `Bento.astro`, `Download.astro`, `Footer.astro`.
- Create `src/components/Meta.astro`: title, description, Open Graph, Twitter, theme-color.
- Create `scripts/check-dist.test.mjs`: assertions on `dist/index.html`.
- Modify `package.json`: add script `"check": "astro build && node --test scripts/"`.

---

### Task 1: Foundation, fixes and the dist checker

**Files:**
- Create: `scripts/check-dist.test.mjs`, `src/styles/global.css`, `src/components/Meta.astro`, `src/components/Header.astro`, `src/components/Footer.astro`
- Modify: `src/pages/index.astro`, `package.json`

**Interfaces:**
- Produces: CSS variables `--bg --bg-2 --text --muted --accent --accent-2 --border --grad`; utility classes `.container`, `.section`, `.button`, `.button--primary`, `.button--secondary`, `.eyebrow`; `Meta.astro` props `{ title: string; description: string }`; every later component imports nothing from this task except the stylesheet classes.

- [ ] **Step 1: Write the failing checker** in `scripts/check-dist.test.mjs` using `node:test` and `node:assert`, reading `dist/index.html`. Tests (names exact): `logo link respects base` (contains `href="/trunks.dev/"`, no `class="brand" href="/"` ), `has open graph tags` (`og:title`, `og:description`, `og:image` whose value starts with `https://soylegendario.github.io/trunks.dev/`, `twitter:card`), `screenshot has dimensions` (the `trunks_concept.png` `<img>` has `width=` and `height=`), `download links point to releases` (every `href` containing `/releases` equals `https://github.com/soylegendario/trunks/releases`; none contains `/latest`), `html lang is en`.
- [ ] **Step 2: Run to verify failure.** Add `"check": "astro build && node --test scripts/"` to `package.json`, run `npm run check`. Expected: FAIL on logo link, og tags, image dimensions.
- [ ] **Step 3: Implement** the stylesheet (variables above, `:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px }`, buttons migrated from the current inline `<style>`), `Meta.astro` (og:image = `trunks_concept.png` absolute URL; read its real pixel size with `file public/trunks_concept.png` for width/height), `Header.astro` (logo `href={import.meta.env.BASE_URL}`, GitHub link), `Footer.astro` (existing footer content). `index.astro` imports `global.css` and composes `Meta`, `Header`, the existing hero markup temporarily, `Footer`; add explicit `width`/`height` to the screenshot `<img>`.
- [ ] **Step 4: Run `npm run check`.** Expected: all PASS.
- [ ] **Step 5: Commit** `feat: extract layout components, fix base links, add social meta`.

### Task 2: Hero with live terminal and OS-aware download button

**Files:**
- Create: `src/components/Hero.astro`, `src/components/Terminal.astro`
- Modify: `src/pages/index.astro`, `scripts/check-dist.test.mjs`

**Interfaces:**
- Consumes: classes from Task 1.
- Produces: `Hero.astro` (no props) containing the element `#download-cta` (`<a>`, default text `Download`, href = releases) and `data-os` attribute written by the inline script; `Terminal.astro` (no props).

- [ ] **Step 1: Add failing tests:** `hero headline` (dist contains `One terminal per worktree.` and `Zero chaos.`), `primary cta works without js` (`id="download-cta"` exists, text `Download`, href is the releases URL), `terminal has static fallback` (dist contains the final terminal line text `running` inside `.terminal`), `reduced motion rule present` (the built CSS or HTML contains `prefers-reduced-motion`), `pre-release tag` (contains `Pre-release`).
- [ ] **Step 2: Run `npm run check`;** expect the five new tests to FAIL.
- [ ] **Step 3: Implement `Terminal.astro`:** a window chrome (three dots, title `trunks`), a two-column list of worktrees (`feat-login`, `main`, `fix-crash`) each with its running command and a `● running` badge, and a typed command line `$ git worktree add ../feat-login` above them. Animation: CSS `@keyframes` line reveal with staggered `animation-delay`; the markup contains the complete final text so the no-animation state is the complete state; under `prefers-reduced-motion: reduce` set `animation: none` and opacity 1.
- [ ] **Step 4: Implement `Hero.astro`:** eyebrow `OPEN SOURCE · PRE-RELEASE v0.1.x`, `<h1>One terminal per worktree.<br>Zero chaos.</h1>`, subtitle one sentence (branches, sessions and AI agents in one place, local-first), `#download-cta` + secondary GitHub button, then `<Terminal />`. Inline `<script is:inline>`: map `navigator.userAgent` to `macOS` (only if not iOS), `Windows`, `Linux` (only if not Android); if matched, set the button text to `Download for <OS>` and `data-os`; otherwise leave it untouched. Replace the old hero in `index.astro`.
- [ ] **Step 5: Run `npm run check`;** expect PASS. Then `astro dev --background`, open the page, and visually confirm the terminal animates and ends in the full state; disable animations in devtools rendering and confirm the full state shows.
- [ ] **Step 6: Commit** `feat: add live terminal hero and OS-aware download button`.

### Task 3: Pain, product screenshot and feature bento

**Files:**
- Create: `src/components/Pain.astro`, `src/components/Product.astro`, `src/components/Bento.astro`
- Modify: `src/pages/index.astro`, `scripts/check-dist.test.mjs`

**Interfaces:**
- Consumes: Task 1 utilities. Produces: three self-contained sections with ids `#problem`, `#product`, `#features`.

- [ ] **Step 1: Add failing tests:** `pain section` (contains `12 branches. 9 terminals.` and both column labels `Before` and `With Trunks`), `screenshot uses base path` (the `<img>` src starts with `/trunks.dev/`), `bento has six cards` (exactly six elements with class `bento-card`), `bento claims come from the readme` (dist contains each of: `SQLite`, `worktree`, `local-first`, `Claude Code`).
- [ ] **Step 2: Run `npm run check`;** expect FAIL on the four new tests.
- [ ] **Step 3: Implement `Pain.astro`:** heading `12 branches. 9 terminals. Which one was the bug?`, two columns: *Before* (loose terminal windows, hand-managed tmux, tabs lost after a reboot) and *With Trunks* (each worktree owns its tabs, everything restored on reopen). Red-tinted border for Before, violet for After; stack on ≤650px.
- [ ] **Step 4: Implement `Product.astro`:** the screenshot with glow and `width`/`height`, src `${base}/trunks_concept.png` (check `BASE_URL` has no trailing slash issue: the Task 1 test already pins the final URL). **Implement `Bento.astro`:** six `.bento-card`s, wording derived from the README: worktree-first organisation; crash resilience (SQLite WAL, tabs restored as `[restored]`, no ghost shells); real PTY terminals (vim, htop, lazygit work); integrated Git and file inspector (status, diffs, history); local-first and private (no cloud, snapshots opt-in); AI/CLI-agnostic (run Claude Code, Codex or Aider in a normal shell). Grid: first card spans two columns on desktop; one column on mobile.
- [ ] **Step 5: Run `npm run check`;** expect PASS. Visually check 1280px and 320px widths for overflow.
- [ ] **Step 6: Commit** `feat: add problem, product and feature sections`.

### Task 4: Download section and unsigned-build guidance

**Files:**
- Create: `src/components/Download.astro`
- Modify: `src/pages/index.astro`, `scripts/check-dist.test.mjs`

**Interfaces:**
- Consumes: Task 1 utilities. Produces: section `#download`.

- [ ] **Step 1: Verify the facts first** (read-only): in `/Users/rleon/workspace/trunks` run `gh release view v0.1.1 --json assets --jq '.assets[].name'` and `grep -n -i -E "sign|notar|apple|certificate" .github/workflows/release.yml src-tauri/tauri.conf.json`. If the build is signed/notarized, drop the unsigned note and this task's step 4 accordingly; otherwise keep it.
- [ ] **Step 2: Add failing tests:** `three platform cards` (dist contains `macOS`, `Windows`, `Linux` as card titles, `Apple Silicon`), `no intel claim` (dist does not contain `Intel`), `prerelease note` (contains `pre-release`), and, only if unsigned per Step 1, `unsigned guidance` (contains `Gatekeeper` or `right-click` and `SmartScreen`).
- [ ] **Step 3: Run `npm run check`;** expect FAIL on the new tests.
- [ ] **Step 4: Implement `Download.astro`:** heading `Try Trunks`, three cards (macOS Apple Silicon `.dmg`; Windows `.exe` / `.msi`; Linux `.AppImage` / `.deb` / `.rpm`), each linking to the releases URL, plus a note: pre-release builds, unsigned, with the exact open steps verified in Step 1 (macOS: right-click → Open the first time; Windows: SmartScreen → More info → Run anyway).
- [ ] **Step 5: Run `npm run check`;** expect PASS.
- [ ] **Step 6: Commit** `feat: add download section with pre-release guidance`.

### Task 5: Final polish and verification

**Files:**
- Modify: any component as needed; `README.md` (replace the Astro starter text with 10 lines: what this repo is, `npm run dev`, `npm run check`, deploy via GitHub Pages).

- [ ] **Step 1: Accessibility pass.** Confirm every interactive element has a visible `:focus-visible` style, images have meaningful `alt`, heading order is h1 → h2, and text contrast is ≥ 4.5:1 for body copy (muted `#b7adc9` on `#0c091b` already is; verify any new colours).
- [ ] **Step 2: Responsive pass** at 320, 390, 768, 1280px using the dev server; no horizontal scrolling at any width.
- [ ] **Step 3: Run `npm run check`** and `npm run build`; both must exit 0. Run `npm run preview` and click through every link (logo, GitHub, each download button) to confirm none 404 under `/trunks.dev/`.
- [ ] **Step 4: Report** results to the user with a screenshot of the final page and the list of builder calls from the spec.
- [ ] **Step 5: Commit** `docs: describe the project in the README`.

---

## Self-review notes

- Spec coverage: header/logo fix, OG meta, image dimensions (T1); hero, terminal, OS detection, pre-release tag, reduced motion (T2); pain, product, bento (T3); download, unsigned note (T4); focus states, responsive (T5). 
- Names consistent: `#download-cta`, `.bento-card`, `Meta.astro` props, releases URL constant appears identically in T1, T2 and T4 tests.
