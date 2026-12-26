const test = require('node:test');
const assert = require('node:assert');
const M = require('../js/match.js');
const server = require('../server.js');

const winning = room => ({ bg: '#14142b', items: M.brief(room).words.map((w, i) => ({ text: w, x: 500, y: 150 + i * 160, size: i ? 45 : 80, color: '#ffffff', bold: true })) });

test('the better designer keeps health and wins the round', () => {
  const room = M.create('T'); M.join(room, 'Ada'); M.join(room, 'Obi');
  M.start(room, 0); M.tick(room, 3000);
  assert.ok(M.submit(room, 1, winning(room), 4000));
  M.tick(room, 100000);
  const [a, b] = room.players;
  assert.strictEqual(a.score, 100); assert.strictEqual(a.hp, 100); assert.ok(b.hp < 100); assert.ok(a.points > b.points);
});
test('a match ends and late players cannot join', () => {
  const room = M.create('T'); M.join(room, 'Ada'); M.join(room, 'Bot', true); M.start(room, 0);
  assert.strictEqual(M.join(room, 'Late'), null);
  for (let now = 0; now < 400000 && room.phase !== 'over'; now += 500) M.tick(room, now);
  assert.strictEqual(room.phase, 'over');
});
test('names and designs from players are cleaned', () => {
  const room = M.create('T');
  assert.strictEqual(M.join(room, '<img src=x>').name, 'img srcx');
  const d = M.safeDoc({ bg: 'red;x', items: Array(50).fill({ text: 'a'.repeat(999), size: 1e9 }) });
  assert.strictEqual(d.bg, '#000000'); assert.strictEqual(d.items.length, 12); assert.strictEqual(d.items[0].text.length, 40); assert.strictEqual(d.items[0].size, 240);
  assert.doesNotThrow(() => M.safeDoc({ items: [null] }));
});
test('server: rooms, permissions and private files', async t => {
  await new Promise(r => server.listen(0, r)); t.after(() => server.close());
  const base = `http://localhost:${server.address().port}`;
  const post = (p, b) => fetch(`${base}/api/${p}`, { method: 'POST', body: JSON.stringify(b) });
  const host = await (await post('create', { name: 'Ada' })).json();
  assert.strictEqual((await post(`${host.code}/join`, { name: 'Obi' })).status, 200);
  assert.strictEqual((await post(`${host.code}/start`, { token: 'wrong' })).status, 403);
  assert.strictEqual((await post('NOPE1/join', {})).status, 404);
  assert.strictEqual((await fetch(`${base}/`)).status, 200);
  for (const p of ['/server.js', '/.git/config', '/js/../server.js', '/README.md']) assert.strictEqual((await fetch(base + p)).status, 404, p);
});
