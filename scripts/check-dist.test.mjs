import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const cssDir = new URL('../dist/_astro/', import.meta.url);
const css = readdirSync(cssDir)
  .filter((f) => f.endsWith('.css'))
  .map((f) => readFileSync(new URL(f, cssDir), 'utf8'))
  .join('\n');
const inlineCss = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
const allCss = `${css}\n${inlineCss}`;
const RELEASES = 'https://github.com/soylegendario/trunks/releases';

test('logo link respects base', () => {
  assert.match(html, /<a[^>]*class="[^"]*brand[^"]*"[^>]*href="\/trunks\.dev\/?"|<a[^>]*href="\/trunks\.dev\/?"[^>]*class="[^"]*brand/);
  assert.doesNotMatch(html, /<a[^>]*href="\/"[^>]*class="[^"]*brand/);
  assert.doesNotMatch(html, /<a[^>]*class="[^"]*brand[^"]*"[^>]*href="\/"/);
});

test('has open graph tags', () => {
  for (const p of ['og:title', 'og:description', 'og:image', 'twitter:card']) {
    assert.ok(html.includes(`"${p}"`), `missing ${p}`);
  }
  assert.match(html, /property="og:image"[^>]*content="https:\/\/soylegendario\.github\.io\/trunks\.dev\//);
});

test('screenshot has dimensions', () => {
  const img = html.match(/<img[^>]*trunks_concept\.png[^>]*>/);
  assert.ok(img, 'screenshot img not found');
  assert.match(img[0], /width="\d+"/);
  assert.match(img[0], /height="\d+"/);
});

test('download links point to releases', () => {
  const hrefs = [...html.matchAll(/href="([^"]*\/releases[^"]*)"/g)].map((m) => m[1]);
  assert.ok(hrefs.length > 0, 'no releases links');
  for (const h of hrefs) assert.equal(h, RELEASES);
  assert.ok(!html.includes('/latest'));
});

test('html lang is en', () => {
  assert.match(html, /<html[^>]*lang="en"/);
});

// --- Task 2: hero ---
test('hero headline sells many terminals organised per worktree', () => {
  assert.ok(html.includes('Many worktrees. Many terminals.'));
  assert.ok(html.includes('Zero chaos.'));
  assert.ok(!html.includes('One terminal per worktree'));
  assert.ok(html.includes('Open as many terminals as you need.'));
  assert.ok(html.includes('organised inside each worktree'));
});

test('primary cta works without js', () => {
  const cta = html.match(/<a[^>]*id="download-cta"[^>]*>([\s\S]*?)<\/a>/);
  assert.ok(cta, 'download-cta not found');
  assert.match(cta[0], new RegExp(`href="${RELEASES.replace(/[/.]/g, '\\$&')}"`));
  assert.equal(cta[1].replace(/<[^>]+>/g, '').trim(), 'Download');
});

const appWindow = () => {
  const m = html.match(/<div[^>]*class="app-window[^"]*"[\s\S]*?<\/section>/);
  assert.ok(m, 'app window not found in hero');
  return m[0];
};

test('app window mimics the real layout', () => {
  const w = appWindow();
  for (const t of ['PROJECTS', 'Add Project', 'RUNNING', 'primary', 'Git', 'Commits', 'Files']) {
    assert.ok(w.includes(t), `missing "${t}"`);
  }
});

test('reduced motion rule present', () => {
  assert.ok(allCss.includes('prefers-reduced-motion'));
  assert.match(allCss, /prefers-reduced-motion:\s*reduce\)[\s\S]*?animation:\s*none/);
});

test('pre-release tag', () => {
  assert.ok(html.includes('Pre-release'));
});

// --- Task 3: pain, product, bento ---
const section = (id) => {
  const m = html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`));
  assert.ok(m, `section #${id} not found`);
  return m[0];
};

test('pain section', () => {
  const s = section('problem');
  assert.ok(s.includes('12 branches. 9 terminals.'));
  assert.ok(s.includes('Before'));
  assert.ok(s.includes('With Trunks'));
});

test('screenshot uses base path', () => {
  const img = html.match(/<img[^>]*trunks_concept\.png[^>]*>/);
  assert.ok(img, 'screenshot not found');
  assert.match(img[0], /src="\/trunks\.dev\/trunks_concept\.png"/);
});

test('hero showcase overlays the animated window on the backdrop image', () => {
  const stage = html.match(/<div[^>]*class="stage[^"]*"[\s\S]*?<\/section>/)?.[0];
  assert.ok(stage, 'stage not found in hero');
  const imgAt = stage.indexOf('trunks_concept.png');
  const overlayAt = stage.search(/class="overlay/);
  const windowAt = stage.indexOf('class="app-window');
  assert.ok(imgAt >= 0 && overlayAt > imgAt && windowAt > overlayAt, 'expected image, then overlay, then app window');
  assert.ok(!html.includes('id="product"'), 'redundant product section still present');
});

test('desktop overlay scales with the backdrop using container units', () => {
  assert.ok(allCss.includes('atan2'), 'scaling rule missing');
  assert.match(allCss, /@supports[^{]*atan2/);
});

test('bento has six cards', () => {
  const s = section('features');
  assert.equal((s.match(/class="[^"]*\bbento-card\b/g) || []).length, 6);
});

test('bento claims come from the readme', () => {
  const s = section('features');
  for (const t of ['SQLite', 'worktree', 'local-first', 'Claude Code']) {
    assert.ok(s.includes(t), `missing "${t}" in features`);
  }
});

// --- Task 4: download ---
test('three platform cards', () => {
  const s = section('download');
  assert.equal((s.match(/class="[^"]*\bplatform-card\b/g) || []).length, 3);
  for (const t of ['macOS', 'Windows', 'Linux', 'Apple Silicon']) assert.ok(s.includes(t), `missing ${t}`);
});

test('no intel claim', () => {
  assert.ok(!/intel/i.test(html));
});

test('prerelease note', () => {
  assert.match(section('download'), /pre-release/i);
});

test('unsigned guidance', () => {
  const s = section('download');
  for (const t of ['Open Anyway', 'xattr -dr com.apple.quarantine', 'SmartScreen', 'Run anyway']) {
    assert.ok(s.includes(t), `missing "${t}"`);
  }
});

// --- Final review fixes ---
const detectSrc = html.match(/<script[^>]*>([^<]*download-cta[^<]*)<\/script>/)?.[1];

function ctaLabel(ua, touchPoints = 0) {
  assert.ok(detectSrc, 'OS detection script not found in dist');
  const cta = { textContent: 'Download', attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } };
  const ctx = {
    navigator: { userAgent: ua, maxTouchPoints: touchPoints },
    document: { getElementById: (id) => (id === 'download-cta' ? cta : null) },
  };
  vm.runInNewContext(detectSrc, ctx);
  return cta.textContent;
}

const UA = {
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15',
  ipadDesktopMode: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15',
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148',
  android: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36',
  windows: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36',
  linux: 'Mozilla/5.0 (X11; Linux x86_64; rv:121.0) Gecko/20100101 Firefox/121.0',
  unknown: 'curl/8.4.0',
};

test('cta on a Mac does not promise an Intel build', () => {
  assert.equal(ctaLabel(UA.mac), 'Download for macOS (Apple Silicon)');
});

test('cta on iPhone, Android, iPad and unknown agents stays neutral', () => {
  assert.equal(ctaLabel(UA.iphone), 'Download');
  assert.equal(ctaLabel(UA.android), 'Download');
  assert.equal(ctaLabel(UA.ipadDesktopMode, 5), 'Download');
  assert.equal(ctaLabel(UA.unknown), 'Download');
});

test('cta labels Windows and Linux', () => {
  assert.equal(ctaLabel(UA.windows), 'Download for Windows');
  assert.equal(ctaLabel(UA.linux), 'Download for Linux');
});

test('app window shows several terminal sessions inside one worktree', () => {
  const w = appWindow();
  const tabs = (w.match(/class="[^"]*\bsession-tab\b/g) || []).length;
  assert.ok(tabs >= 3, `expected >= 3 session tabs, got ${tabs}`);
  assert.ok((w.match(/class="[^"]*\bworktree\b/g) || []).length >= 2, 'expected >= 2 worktrees');
});

test('app window only shows invented data', () => {
  const w = appWindow();
  const allowedProjects = ['my-app', 'billing-api', 'design-system', 'docs-site', 'mobile-client'];
  const shown = [...w.matchAll(/class="[^"]*\bproject-name\b[^"]*"[^>]*>([^<]+)</g)].map((m) => m[1].trim());
  assert.ok(shown.length >= 4, 'expected several projects');
  for (const n of shown) assert.ok(allowedProjects.includes(n), `unexpected project name "${n}"`);
  const text = w.replace(/<[^>]+>/g, ' ');
  assert.ok(!/\/(Users|home)\//.test(text), 'a real-looking home path is shown');
  assert.ok(!/[A-Z]{1,3}\d{3,}-\d+/.test(text), 'a ticket-like id is shown');
});

test('terminal hidden state lives only in keyframes, so reduced motion shows everything', () => {
  const base = allCss.replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  assert.ok(!/opacity:\s*0(?![.\d])/.test(base), 'a base rule hides content with opacity:0');
  assert.ok(!/(^|[;{\s])width:\s*0(?![.\d%a-z])/.test(base), 'a base rule collapses width to 0');
});
