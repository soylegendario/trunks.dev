# SEO and "Trunks vs Orca" page — design (short)

Status: approved by the user in conversation (2026-12-12): positioning = "lightweight, local-first, no AI lock-in, terminals organised per worktree".

## Intent
Let people searching for Orca (orca.dev, an "agent IDE" with worktrees) find Trunks, honestly.

## Realism (told to the user)
- Orca owns its brand query. We do not bid on it with keyword stuffing or implied affiliation.
- Realistic targets: "Orca alternative", "Trunks vs Orca", "git worktree terminal manager", "terminal workspace for git worktrees".
- A subpath of github.io ranks poorly; a custom domain would matter more than any tag (not verified that trunks.dev is owned). robots.txt and sitemap only take full effect at a domain root.

## Goals
1. Technical SEO baseline: canonical per page, sitemap.xml, robots.txt, JSON-LD SoftwareApplication, a useful title/description, no meta keywords.
2. A factual comparison page `/trunks-vs-orca/`.

## Anti-goals
- No Orca logo, no claims about Orca that orca.dev does not state, no "slower/heavier/less private" claims, no affiliation hint. The page says Orca does more and when to choose it.
- No new dependencies.

## Facts used (sources)
- Orca, from orca.dev (read 2026-12-12): "agent IDE"/ADE; runs Claude Code, Codex and others in parallel each in its own worktree; bots from Slack/Linear/GitHub; scheduled automations; browser, plugins; iOS/Android companion; macOS/Windows/Linux; open source, MIT; free.
- Trunks, from its README and repo: terminal workspace for Git worktrees, "Not an IDE", many tabs per worktree persisted in SQLite, local-first, runs any CLI agent in a normal PTY without orchestrating it, GPL-3.0-only, macOS Apple Silicon / Windows / Linux, pre-release v0.1.x.

## Decisions by the builder
- New shared layout `src/layouts/Base.astro`; canonical derives from a `path` prop.
- Footer links to the comparison page on every page (crawlability).
- Page carries a "not affiliated; Orca facts from orca.dev as of December 2026" notice.
