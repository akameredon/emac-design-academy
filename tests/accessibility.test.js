const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('public entry routes every visitor into the visual academy', () => {
  const index = read('index.html');
  const source = read('gamified.source.html');
  assert.match(index, /location\.replace\('\/gamified\.html'/);
  assert.match(index, /<a href="\/gamified\.html">/);
  assert.doesNotMatch(index, /has\('legacy'\)|js\/app\.js|js\/arena\.js/);
  assert.match(source, /id="gamified-root"/);
  assert.match(source, /src="\/src\/gamified\/main\.tsx"/);
});

test('learner navigation and lesson controls have accessible names and state', () => {
  const app = read('src/gamified/App.tsx');
  const player = read('src/gamified/VisualLessonPlayer.tsx');
  assert.match(app, /aria-label="eMac AI Design Academy home"/);
  assert.match(app, /aria-label=\{\`\$\{completion\}% course progress\`\}/);
  assert.match(app, /aria-pressed=\{activeModule===index\}/);
  assert.match(app, /aria-label="Visual design practice board"/);
  assert.match(app, /aria-modal="true"/);
  assert.match(app, /onSubmit=\{submitAccount\}/);
  assert.match(app, /accountRequest\('save'/);
  assert.match(player, /aria-label=\{\`Animated visual lesson:/);
  assert.match(player, /aria-label=\{\`Show \$\{label\} frame\`\}/);
  assert.match(player, /aria-label=\{playing\?'Pause animation':'Play animation'\}/);
  assert.match(player, /aria-label="Replay lesson"/);
  assert.match(player, /aria-label="Next lesson scene"/);
  assert.match(player, /role="progressbar"/);
});

test('visual learning styles support keyboard focus, mobile and reduced motion', () => {
  const css = read('src/gamified/styles.css');
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media\(max-width:560px\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});
