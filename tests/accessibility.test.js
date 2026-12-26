const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('page has a skip link, main landmark and live status region', () => {
  const html = read('index.html');
  assert.match(html, /class="skip-link"/);
  assert.match(html, /<main[^>]+id="main-content"/);
  assert.match(html, /role="status"/);
  assert.match(html, /aria-live="polite"/);
});

test('navigation and primary controls expose accessible names', () => {
  const html = read('index.html');
  const world = read('js/world.js');
  const app = read('js/app.js');
  const arena = read('js/arena.js');
  const studio = read('js/studio.js');
  assert.match(html, /aria-label="Primary navigation"/);
  assert.match(world, /setAttribute\('aria-label'/);
  assert.match(app, /aria-current/);
  assert.match(arena, /<label for="name"/);
  assert.match(studio, /role="img"[^>]+aria-label="Editable design canvas"/);
});

test('CSS includes keyboard focus and reduced motion support', () => {
  const css = read('css/app.css');
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /\.skip-link/);
});
