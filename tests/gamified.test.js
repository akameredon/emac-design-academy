const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('the academy is exclusively visual AI graphic design learning', () => {
  const app = read('src/gamified/App.tsx');
  for (const topic of ['AI', 'PROMPT', 'ART DIRECTION', 'COMPOSITION', 'REFINEMENT', 'BRANDING', 'DELIVERY']) {
    assert.match(app, new RegExp(topic, 'i'));
  }
  assert.doesNotMatch(app, /Astra|uiuxChapters|UI\s*\/\s*UX|Figma|wireframing|OpenUiTutorPreview/i);
  assert.match(app, /VisualLessonPlayer/);
  assert.match(app, /VisualPractice/);
  assert.doesNotMatch(app, /<p>[^<]{90,}<\/p>/);
});

test('root entry always opens the visual academy, never the legacy game', () => {
  const index = read('index.html');
  assert.match(index, /location\.replace\('\/gamified\.html'/);
  assert.doesNotMatch(index, /has\('legacy'\)/);
  assert.doesNotMatch(index, /js\/arena\.js|js\/season\.js|js\/world\.js/);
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
  assert.match(css, /visual-module-grid/);
  assert.match(css, /practice-poster/);
});

test('six AI graphic-design lessons use animated scenes and completion gating', () => {
  const player = read('src/gamified/VisualLessonPlayer.tsx');
  assert.match(player, /moduleIndex === 0/);
  assert.match(player, /moduleIndex === 5/);
  assert.match(player, /window\.setInterval/);
  assert.match(player, /setPlaying/);
  assert.match(player, /visited\.length === 4/);
  assert.match(player, /prefers-reduced-motion/);
  assert.match(player, /aria-valuenow/);
  assert.match(player, /BEFORE/);
  assert.match(player, /PDF/);
});

test('visual practice board controls alter palette and output format', () => {
  const app = read('src/gamified/App.tsx');
  assert.match(app, /setPaletteIndex/);
  assert.match(app, /setFormatIndex/);
  assert.match(app, /aria-pressed/);
});

test('existing learner progress key is retained and no storage is cleared', () => {
  const app = read('src/gamified/App.tsx');
  assert.match(app, /emac-ai-design-modules/);
  assert.doesNotMatch(app, /localStorage\.clear|removeItem\('emac-ai-design-modules'\)/);
});


test('visual academy restores account access and syncs new study progress without replacing legacy progress', () => {
  const app = read('src/gamified/App.tsx');
  const api = read('lib/supabase.js');
  const server = read('server.js');
  assert.match(app, /accountRequest\('me'\)/);
  assert.match(app, /emac_supabase_session/);
  assert.match(app, /visualModules: completed/);
  assert.match(app, /accountMode/);
  assert.match(api, /visualModules: Array\.isArray\(progress\.visualModules\)/);
  assert.match(server, /visualModules: Array\.isArray\(progress && progress\.visualModules\)/);
});

test('learning UI does not claim unsupported live game features', () => {
  const app = read('src/gamified/App.tsx');
  const css = read('src/gamified/styles.css');
  assert.doesNotMatch(app, /JourneyArenaStrip|GameWorld|LIVE ARENA|1V1 FLASH DUEL|REGIONAL LEADERBOARD|MASTER PASS|DAY STREAK/);
  assert.doesNotMatch(css, /\.game-world-grid|\.certificate-preview|\.journey-arena-strip/);
});

test('lesson controls remain actionable and the lesson can be replayed directly', () => {
  const player = read('src/gamified/VisualLessonPlayer.tsx');
  assert.doesNotMatch(player, /className="lesson-complete" disabled=/);
  assert.match(player, /aria-label="Replay lesson"/);
  assert.match(player, /setFrame\(0\)/);
  assert.match(player, /View each scene to finish this study/);
});

test('a passed practice mission creates an honest, shareable proof card', () => {
  const arcade = read('src/gamified/MissionArcade.tsx');
  assert.match(arcade, /buildMissionProofCard/);
  assert.match(arcade, /progress\.completed \? 0 : 100/);
  assert.match(arcade, /navigator\.share/);
  assert.match(arcade, /link\.download/);
  assert.match(arcade, /PRACTICE MISSION — NOT PAID CLIENT WORK/);
  assert.match(arcade, /aria-live="polite"/);
  assert.match(arcade, /SHARE YOUR PROOF CARD/);
});
