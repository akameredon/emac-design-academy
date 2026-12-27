const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('the first design exercise is clearly identified as a fictional practice brief', () => {
  const mission = read('src/gamified/MissionArcade.tsx');
  assert.match(mission, /Fictional City Food Festival/);
  assert.match(mission, /FICTIONAL PRACTICE SCENARIO/);
  assert.match(mission, /not client work/);
  assert.match(mission, /YOUR DESIGN/);
  assert.doesNotMatch(mission, /LIVE BRIEF|LIVE ARTWORK PREVIEW|<span>CLIENT<\/span>/);
  assert.match(mission, /YOUR DESIGN STUDIO/);
  assert.match(mission, /TASTE THE CITY/);
  assert.match(mission, /18—19 JULY/);
  assert.match(mission, /UNITY PARK/);
  assert.match(mission, /SUBMIT DESIGN/);
  assert.match(mission, /4:5/);
});

test('mission assessment checks headline, format, call to action and hierarchy', () => {
  const mission = read('src/gamified/MissionArcade.tsx');
  for (const requirement of ['A readable headline', 'Correct social format', 'A clear call to action', 'Strong visual hierarchy']) {
    assert.ok(mission.includes(requirement), `missing rubric criterion: ${requirement}`);
  }
  assert.match(mission, /score === checks\.length/);
  assert.match(mission, /if \(!passed\)/);
});

test('practice XP is awarded once and is not represented as client earnings', () => {
  const mission = read('src/gamified/MissionArcade.tsx');
  assert.match(mission, /progress\.completed \? progress\.xp : progress\.xp \+ 100/);
  assert.match(mission, /Practice XP is an in-course progress measure only/);
  assert.match(mission, /no cash value/);
});

test('mission progress is stored additively without replacing existing visual course progress', () => {
  const app = read('src/gamified/App.tsx');
  assert.match(app, /emac-ai-design-modules/);
  assert.match(app, /emac-mission-arcade-v1/);
  assert.match(app, /missionArcade: missionProgress/);
  assert.match(app, /visualModules: completed, missionArcade: missionProgress/);
  assert.doesNotMatch(app, /localStorage\.clear/);
});

test('mission arcade is responsive and honors reduced motion', () => {
  const css = read('src/gamified/styles.css');
  assert.match(css, /\.mission-workspace/);
  assert.match(css, /@media\(max-width:760px\)/);
  assert.match(css, /@media\(max-width:420px\)/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)/);
  const mission = read('src/gamified/App.tsx');
  assert.match(mission, /<MissionArcade progress=\{missionProgress\}/);
});
