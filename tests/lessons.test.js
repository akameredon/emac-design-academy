const test = require('node:test');
const assert = require('node:assert');
const A = require('../js/lessons.js');

test('there are 500 lessons with unique ids, titles and scripts', () => {
  assert.strictEqual(A.lessons.length, 500);
  A.lessons.forEach((l, i) => assert.strictEqual(l.id, i));
  assert.strictEqual(new Set(A.lessons.map(l => l.title)).size, 500);
  assert.strictEqual(new Set(A.lessons.map(l => l.voice.join(' '))).size, 500);
});
test('every voiceover is well under 3 minutes (at 2 words a second)', () => {
  for (const l of A.lessons) assert.ok(l.voice.join(' ').split(/\s+/).length / 2 < 180, l.title);
});
test('every project can be passed, and fails untouched', () => {
  for (const l of A.lessons) {
    for (const [k, v] of Object.entries(l.target)) {
      assert.ok(A.CONTROLS[k][1].includes(v), `${l.title}: ${k}=${v}`);
      assert.notStrictEqual(v, A.DEFAULTS[k], `${l.title}: ${k} is already the default`);
    }
    assert.ok(A.check(l, A.sceneState(l, 2)).every(r => r.ok));
    assert.ok(A.check(l, A.startState(l)).every(r => !r.ok));
  }
});
test('payouts never exceed what the client paid', () => {
  for (const [paid, fee, n] of [[20000, 20, 20], [15000, 15, 7], [999, 20, 4]]) {
    const m = A.split(paid, fee, n);
    assert.strictEqual(m.platform + m.each * n, paid);
  }
  assert.deepStrictEqual(A.split(0, 20, 10), { platform: 0, each: 0 });
});
