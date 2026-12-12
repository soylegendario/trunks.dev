# Landing redesign — design (short)

Status: approved by the user in conversation (2026-12-12).

## Intent
Make the trunks.dev landing attractive and striking so a visitor wants to at least try Trunks.
Today it is a single hero (headline, two buttons, one screenshot); the product's real differentiators
live only in the app repo's README.

## Goals
- A visitor understands in seconds what Trunks does and why it is different, and has a clear download path.
- Visual impact through a live terminal demo in the hero, in the existing violet palette.

## Non-goals / anti-goals
- No heavy JS, animation libraries or frameworks. Static Astro page, CSS-only animation.
- No claims the product cannot back (no Intel Mac build exists; builds are unsigned pre-releases).
- No hiding the pre-release / unsigned status.

## Constraints
- Astro site on GitHub Pages with `base: '/trunks.dev'`: every internal link and asset must respect `BASE_URL`.
- GitHub does not serve `/releases/latest` for pre-releases: the download buttons link to `/releases`.
- v0.1.1 assets: macOS Apple Silicon (.dmg), Windows (.exe/.msi), Linux (.AppImage/.deb/.rpm). No Intel Mac.
- Copy in English.

## Approaches considered
1. **A — live terminal hero** (chosen as base): animated terminal showing worktrees + agents running. Lightest, most developer-native.
2. **B — product screenshot + bento grid**: complete but depends on screenshot quality. Taken as a section below the hero.
3. **C — pain → solution narrative**: most persuasive copy, least visual. Taken as a before/after section.
Chosen: A as hero, with C's before/after and B's screenshot + bento grid below.

## Page structure
1. Header: logo (link fixed to base), GitHub link.
2. Hero: "One terminal per worktree. Zero chaos." + primary button "Download for <OS>" (OS detected by a tiny inline script, default neutral label) + GitHub button + CSS-animated terminal. Small "Pre-release v0.1.x" tag.
3. Pain: "12 branches. 9 terminals. Which one was the bug?" with Before / With Trunks columns.
4. Product: large real screenshot with glow.
5. Bento: worktree-first, crash-resilient (SQLite WAL, restored tabs), Git inspector, local-first, AI/CLI agnostic, keyboard-driven.
6. Download: macOS / Windows / Linux cards, pre-release note, how to open unsigned apps on macOS and Windows.
7. Footer.

## Decisions made by the builder (user may override)
- CSS-only animation, `prefers-reduced-motion` honoured, `:focus-visible` states.
- Fix logo link (was `href="/"`), add Open Graph/Twitter meta, image width/height to avoid layout shift.
- Feature copy derived from the app README; the builder must not invent features.
- Unsigned-app instructions must be verified against the actual release before publishing.

## Left to the builder
Exact copy wording, spacing, animation timing, componentisation (`src/components/`).
