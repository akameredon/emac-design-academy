const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('main learning experience is exclusively AI graphic design', () => {
  const app = read('src/gamified/App.tsx');
  for (const topic of ['AI prompt', 'visual direction', 'composition', 'image refinement', 'brand', 'print']) {
    assert.match(app.toLowerCase(), new RegExp(topic.toLowerCase()));
  }
  assert.doesNotMatch(app, /Astra|uiuxChapters|UI\s*\/\s*UX|Figma|wireframing/i);
  assert.match(app, /Build your AI design prompt/);
  assert.match(app, /Mark module complete/);
});

test('3D visual reference is an artwork composition, not a UI course', () => {
  const scene = read('src/gamified/DesignScene.tsx');
  assert.match(scene, /ArtDirectionBoard/);
  assert.match(scene, /three-dimensional layered graphic design poster composition/);
  assert.doesNotMatch(scene, /dashboard interface|wireframe dashboard/i);
});

test('visual learning interface uses spatial glass styling and responsive layouts', () => {
  const css = read('src/gamified/styles.css');
  assert.match(css, /backdrop-filter/);
  assert.match(css, /perspective\(/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /@media \(max-width: 560px\)/);
});

test('the tutor examples teach AI graphic design, not UI or UX', () => {
  const tutor = read('src/gamified/OpenUiTutor.tsx');
  assert.match(tutor, /PROMPT CRAFT/);
  assert.match(tutor, /IMAGE REFINEMENT/);
  assert.match(tutor, /PRINT READINESS/);
  assert.doesNotMatch(tutor, /UI\/UX|Figma|wireframing/i);
});


test('six AI graphic-design lessons use an animated visual sequence with working controls', () => {
  const player = read('src/gamified/VisualLessonPlayer.tsx');
  assert.match(player, /moduleIndex === 0/);
  assert.match(player, /moduleIndex === 5/);
  assert.match(player, /window\.setInterval/);
  assert.match(player, /setPlaying/);
  assert.match(player, /Next frame/);
  assert.match(player, /COMPLETE LESSON/);
  assert.match(player, /BEFORE/);
  assert.match(player, /PDF/);
});

test('visual animation lesson player is responsive and respects reduced motion', () => {
  const css = read('src/gamified/styles.css');
  assert.match(css, /\.visual-lesson/);
  assert.match(css, /\.visual-timeline/);
  assert.match(css, /@media\(max-width:560px\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});
