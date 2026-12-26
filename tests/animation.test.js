const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('legacy animation library retains GPU hover patterns and reduced motion', () => {
  const css = read('css/animations.css');
  for (const pattern of ['hover-card-lift', 'hover-underline-center', 'hover-3d-tilt', 'hover-glow-pulse', 'hover-image-zoom', 'hover-neon', 'hover-ripple', 'hover-shine', 'hover-text-wave']) {
    assert.match(css, new RegExp('\\.' + pattern));
  }
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /transform|box-shadow|opacity/);
});

test('main learning UI uses motion and glass treatment as interface styling, not a separate course', () => {
  const app = read('src/gamified/App.tsx');
  const css = read('src/gamified/styles.css');
  const world = read('js/world.js');
  assert.match(app, /glass-panel/);
  assert.match(css, /backdrop-filter/);
  assert.match(css, /transition:/);
  assert.doesNotMatch(world, /\['animations',|\['gamified',|\['story',|\['referrals',/);
});
