const test = require('node:test');
const assert = require('node:assert');
const J = require('../js/judge.js');
const bosses = require('../js/bosses.js');
const season = require('../js/season.js');

const good = words => ({ bg: '#14142b', items: words.map((w, i) => ({ text: w, x: 500, y: 150 + i * 160, size: i ? 45 : 80, color: '#ffffff', bold: true })) });

test('contrast ratio matches the WCAG extremes', () => {
  assert.strictEqual(Math.round(J.contrast('#000000', '#ffffff')), 21);
  assert.strictEqual(J.contrast('#777777', '#777777'), 1);
});
test('every battle starts failing and can be won with a clean design', () => {
  for (const b of bosses) {
    assert.ok(J.judge(b.doc, b).score < b.pass, `${b.name} starts solved`);
    assert.strictEqual(J.judge(good(b.words), b).score, 100, b.name);
  }
});
test('ignoring the brief caps the score', () => {
  assert.ok(J.judge(good(['hello', 'there']), bosses[0]).score <= 60);
});
test('an empty artboard scores zero', () => {
  assert.strictEqual(J.judge({ bg: '#ffffff', items: [] }, bosses[0]).score, 0);
});
test('every later episode has pidgin, a choice and a real battle', () => {
  for (const e of season.LATER) {
    assert.ok(e.lines.every(l => l.length === 5 && l[4]));
    assert.strictEqual(e.choice.length, 2);
    assert.ok(bosses[e.boss]);
  }
  assert.strictEqual(season.EPISODE_1_PCM.length, require('../js/story.js').EPISODE_1.length);
});
