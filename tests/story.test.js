const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/story.js');
const A = require('../js/lessons.js');

test('episode 1 stays under 3 minutes', () => {
  const words = S.EPISODE_1.map(s => s[2]).join(' ').split(/\s+/).length;
  assert.ok(words / 2 < 180);
});
test('there is always a client reaction', () => {
  for (let n = 0; n < 20; n++) assert.ok(S.reaction(true, n) && S.reaction(false, n));
});
test('captions describe practice work and promise no earnings', () => {
  for (const l of A.lessons) {
    const c = S.caption(l);
    assert.match(c, /practice design project/);
    assert.doesNotMatch(c, /\bearn|₦|certified|client paid/i);
  }
});
