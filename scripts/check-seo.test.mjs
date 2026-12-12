import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const SITE = 'https://soylegendario.github.io/trunks.dev/';
const read = (p) => readFileSync(new URL(`../dist/${p}`, import.meta.url), 'utf8');
const home = read('index.html');
const vsPath = 'trunks-vs-orca/index.html';
const vs = existsSync(new URL(`../dist/${vsPath}`, import.meta.url)) ? read(vsPath) : '';

const tag = (html, re) => html.match(re)?.[0];
const content = (html, name) =>
  tag(html, new RegExp(`<meta[^>]*name="${name}"[^>]*>`))?.match(/content="([^"]*)"/)?.[1];
const title = (html) => html.match(/<title>([^<]*)<\/title>/)?.[1];
const canonical = (html) => tag(html, /<link[^>]*rel="canonical"[^>]*>/)?.match(/href="([^"]*)"/)?.[1];

test('home has a canonical url', () => {
  assert.equal(canonical(home), SITE);
});

test('comparison page exists with its own canonical url', () => {
  assert.ok(vs, 'dist/trunks-vs-orca/index.html missing');
  assert.equal(canonical(vs), `${SITE}trunks-vs-orca/`);
});

test('home title and description are useful and sized for search results', () => {
  assert.match(title(home), /worktree/i);
  assert.ok(title(home).length <= 65, `title too long: ${title(home).length}`);
  const d = content(home, 'description');
  assert.ok(d.length >= 70 && d.length <= 160, `description length ${d.length}`);
  assert.match(d, /open source/i);
});

test('comparison page title and description are sized and name both products', () => {
  assert.match(title(vs), /Trunks vs Orca/);
  assert.ok(title(vs).length <= 65);
  const d = content(vs, 'description');
  assert.ok(d.length >= 70 && d.length <= 160, `description length ${d.length}`);
});

test('no meta keywords tag (no stuffing)', () => {
  assert.ok(vs, 'comparison page missing');
  assert.ok(!/<meta[^>]*name="keywords"/i.test(home));
  assert.ok(!/<meta[^>]*name="keywords"/i.test(vs));
});

test('json-ld describes the software', () => {
  const raw = home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(raw, 'no JSON-LD on home');
  const ld = JSON.parse(raw);
  assert.equal(ld['@type'], 'SoftwareApplication');
  assert.equal(ld.name, 'Trunks');
  assert.equal(ld.applicationCategory, 'DeveloperApplication');
  for (const os of ['macOS', 'Windows', 'Linux']) assert.ok(ld.operatingSystem.includes(os));
  assert.equal(String(ld.offers.price), '0');
  assert.equal(ld.downloadUrl, 'https://github.com/soylegendario/trunks/releases');
  assert.equal(ld.url, SITE);
});

test('sitemap lists both pages', () => {
  const s = read('sitemap.xml');
  assert.ok(s.includes(`<loc>${SITE}</loc>`));
  assert.ok(s.includes(`<loc>${SITE}trunks-vs-orca/</loc>`));
});

test('robots.txt points to the sitemap', () => {
  assert.match(read('robots.txt'), new RegExp(`^Sitemap: ${SITE}sitemap\\.xml$`, 'm'));
});

test('home links to the comparison page through the base path', () => {
  assert.ok(home.includes('href="/trunks.dev/trunks-vs-orca/"'));
});

test('comparison page is honest: disclaimer, source link, both choose-if lists', () => {
  assert.match(vs, /not affiliated/i);
  assert.match(vs, /orca\.dev[^"]*"[^>]*rel="[^"]*noopener/);
  assert.ok(vs.includes('Choose Orca if'));
  assert.ok(vs.includes('Choose Trunks if'));
  assert.ok(vs.includes('December 2026'));
});

test('comparison table states the licences and platforms', () => {
  for (const t of ['GPL-3.0', 'MIT', 'Apple Silicon', 'iOS and Android']) {
    assert.ok(vs.includes(t), `missing ${t}`);
  }
  assert.ok(!/intel/i.test(vs));
});

test('comparison page does not make unverifiable claims about Orca', () => {
  assert.ok(vs, 'comparison page missing');
  for (const bad of [/slow/i, /bloat/i, /heavy/i, /spyware|telemetry/i, /worse/i, /unlike Orca[^.]*privacy/i]) {
    assert.ok(!bad.test(vs.replace(/<[^>]+>/g, ' ')), `forbidden wording ${bad}`);
  }
});

test('home links to the comparison page from the page body, not only the footer', () => {
  const body = home.replace(/<footer[\s\S]*?<\/footer>/, '');
  assert.ok(body.includes('href="/trunks.dev/trunks-vs-orca/"'), 'no visible link outside the footer');
  assert.match(body, /Trunks vs Orca/);
});

test('home carries the Google Search Console verification tag', () => {
  const t = tag(home, /<meta[^>]*name="google-site-verification"[^>]*>/);
  assert.ok(t, 'verification meta tag missing from the home page head');
  assert.match(t, /content="lB3X2cPu3Zfyj0PToZxKeKlfEfUaHxgarrDsNyd7V-w"/);
  assert.ok(home.indexOf(t) < home.indexOf('</head>'), 'tag must be inside <head>');
});
