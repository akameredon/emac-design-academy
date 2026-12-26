const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('animation showcase is linked in the document', () => {
  const html = read('index.html');
  assert.match(html, /css\/animations\.css/);
});

test('animation library includes GPU hover patterns and reduced motion', () => {
  const css = read('css/animations.css');
  for (const pattern of ['hover-card-lift', 'hover-underline-center', 'hover-3d-tilt', 'hover-glow-pulse', 'hover-image-zoom', 'hover-neon', 'hover-ripple', 'hover-shine', 'hover-text-wave']) {
    assert.match(css, new RegExp('\\.' + pattern));
  }
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /transform|box-shadow|opacity/);
});

test('motion route is available in navigation', () => {
  const world = read('js/world.js');
  assert.match(world, /\['animations', '✨', 'Motion'\]/);
});
