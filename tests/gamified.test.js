const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('gamified route uses React, TypeScript and Tailwind', () => {
  assert.match(read('src/gamified/App.tsx'), /StreakBadge/);
  assert.match(read('src/gamified/App.tsx'), /XpProgressBar/);
  assert.match(read('src/gamified/App.tsx'), /QuestCard/);
  assert.match(read('src/gamified/App.tsx'), /LessonStage/);
  assert.match(read('src/gamified/App.tsx'), /AiHintDrawer/);
  assert.match(read('src/gamified/styles.css'), /@import "tailwindcss"/);
  assert.match(read('package.json'), /@tailwindcss\/vite/);
});

test('gamified UI includes 2027 dark tokens and reduced motion', () => {
  const css = read('src/gamified/styles.css');
  assert.match(css, /#080B12/i);
  assert.match(css, /#161C2C/i);
  assert.match(css, /--amber: #F59E0B/i);
  assert.match(css, /--emerald: #10B981/i);
  assert.match(css, /--violet: #8B5CF6/i);
  assert.match(css, /--cyan: #06B6D4/i);
  assert.match(css, /prefers-reduced-motion/);
});

test('gamified route is linked into the primary app', () => {
  assert.match(read('js/world.js'), /gamified\.html/);
  assert.match(read('server.js'), /gamified\\\.html/);
  assert.match(read('index.html'), /location\.replace\('gamified\.html'/);
});

test('Astra interface includes adaptive agent states and native transitions', () => {
  const app = read('src/gamified/App.tsx');
  const css = read('src/gamified/styles.css');
  assert.match(app, /Astra Copilot/);
  assert.match(app, /WebKit|SpeechRecognition|SpeechRecognition/);
  assert.match(app, /startViewTransition/);
  assert.match(app, /dynamic-island/);
  assert.match(css, /backdrop-filter/);
  assert.match(css, /safe-area-inset-bottom/);
  assert.match(css, /prefers-reduced-motion/);
});

test('Astra learning stage includes the UI UX chapter course', () => {
  const app = read('src/gamified/App.tsx');
  assert.match(app, /uiuxChapters/);
  assert.match(app, /Wireframing/);
  assert.match(app, /Usability testing/);
  assert.match(app, /Figma/);
  assert.match(app, /Sam/);
  assert.match(app, /Chapter/);
});
