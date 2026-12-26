const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const M = require('../js/match.js');
process.env.EMAC_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'emac-rooms-'));
process.env.EMAC_DESIGNER_EMAILS = 'designer@example.com';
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
test('server: health endpoints report liveness and readiness', async t => {
  await new Promise(r => server.listen(0, r)); t.after(() => server.close());
  const base = `http://localhost:${server.address().port}`;
  const live = await fetch(`${base}/health/live`);
  const liveBody = await live.json();
  assert.strictEqual(live.status, 200);
  assert.strictEqual(liveBody.status, 'alive');
  assert.strictEqual(live.headers.get('cache-control'), 'no-store');
  const ready = await fetch(`${base}/health/ready`);
  const readyBody = await ready.json();
  assert.strictEqual(ready.status, 200);
  assert.strictEqual(readyBody.status, 'ready');
  assert.strictEqual(readyBody.dataDirectoryWritable, true);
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

test('server: rooms survive a restart and retain seat tokens', async t => {
  await new Promise(r => server.listen(0, r)); t.after(() => server.close());
  server.clearRooms();
  server.persistRooms();
  await new Promise(resolve => setTimeout(resolve, 100));
  const base = `http://localhost:${server.address().port}`;
  const post = (path, body) => fetch(`${base}/api/${path}`, { method: 'POST', body: JSON.stringify(body) });
  const host = await (await post('create', { name: 'Ada' })).json();
  const guest = await (await post(`${host.code}/join`, { name: 'Obi', token: host.token })).json();
  await new Promise(resolve => setTimeout(resolve, 100));
  server.persistRooms();
  await new Promise(resolve => setTimeout(resolve, 100));
  assert.strictEqual(server.roomCount(), 1);
  server.clearRooms();
  server.restoreRooms();
  assert.strictEqual(server.roomCount(), 1);
  const room = server.rooms.get(host.code);
  assert.ok(room);
  assert.ok(room.tokens.get(host.token));
  assert.ok(room.tokens.get(guest.token));
  assert.strictEqual(room.players.length, 2);
});

test('server: referral code requires an account and prevents self-referral', async t => {
  await new Promise(r => server.listen(0, r)); t.after(() => server.close());
  const base = `http://localhost:${server.address().port}`;
  const register = async email => {
    const response = await fetch(`${base}/api/account/register`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'safe-password', name: 'Designer', progress: {} })
    });
    return { response, data: await response.json(), cookie: response.headers.get('set-cookie').split(';')[0] };
  };
  const first = await register(`referrer-${Date.now()}@example.com`);
  const second = await register(`referred-${Date.now()}@example.com`);
  const codeResponse = await fetch(`${base}/api/referrals/code`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: first.cookie },
    body: '{}'
  });
  assert.strictEqual(codeResponse.status, 200);
  const code = await codeResponse.json();
  const registerReferral = await fetch(`${base}/api/referrals/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: second.cookie },
    body: JSON.stringify({ code: code.code })
  });
  assert.strictEqual(registerReferral.status, 200);
  const self = await fetch(`${base}/api/referrals/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: first.cookie },
    body: JSON.stringify({ code: code.code })
  });
  assert.strictEqual(self.status, 400);
});

test('server: approved designer can draft and publish missions', async t => {
  await new Promise(r => server.listen(0, r)); t.after(() => server.close());
  const base = `http://localhost:${server.address().port}`;
  const register = await fetch(`${base}/api/account/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'designer@example.com', password: 'safe-password', name: 'Ada' })
  });
  assert.strictEqual(register.status, 201);
  const cookie = register.headers.get('set-cookie').split(';')[0];
  const save = await fetch(`${base}/api/missions/save`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ title: 'Bakery hierarchy', skill: 'Hierarchy', headline: 'Fresh Cakes', client: 'bakery', status: 'published', voice: ['Look at the headline.'] })
  });
  assert.strictEqual(save.status, 200);
  const published = await (await fetch(`${base}/api/missions/list`)).json();
  assert.strictEqual(published.missions.length, 1);
  assert.strictEqual(published.missions[0].headline, 'Fresh Cakes');
});

test('server: account registration, progress save and logout', async t => {
  await new Promise(r => server.listen(0, r)); t.after(() => server.close());
  const base = `http://localhost:${server.address().port}`;
  const email = `player-${Date.now()}@example.com`;
  const post = async (action, body, cookie) => {
    const response = await fetch(`${base}/api/account/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
      body: JSON.stringify(body)
    });
    return { response, data: await response.json(), cookie: response.headers.get('set-cookie') };
  };
  const registered = await post('register', { email, password: 'safe-password', name: 'Ada', progress: { pass: [1, 2, 2], visualModules: ['Write a powerful AI prompt'] } });
  assert.strictEqual(registered.response.status, 201);
  assert.deepStrictEqual(registered.data.progress.pass, [1, 2]);
  assert.deepStrictEqual(registered.data.progress.visualModules, ['Write a powerful AI prompt']);
  const cookie = registered.cookie.split(';')[0];
  const saved = await post('save', { name: 'Ada', progress: { pass: [1, 2, 3], wins: [0, 1], visualModules: ['Write a powerful AI prompt', 'Choose a visual direction'] } }, cookie);
  assert.strictEqual(saved.response.status, 200);
  assert.deepStrictEqual(saved.data.progress.pass, [1, 2, 3]);
  assert.deepStrictEqual(saved.data.progress.visualModules, ['Write a powerful AI prompt', 'Choose a visual direction']);
  const me = await post('me', {}, cookie);
  assert.strictEqual(me.response.status, 200);
  assert.strictEqual(me.data.email, email);
  const logout = await post('logout', {}, cookie);
  assert.strictEqual(logout.response.status, 200);
  const denied = await post('me', {}, cookie);
  assert.strictEqual(denied.response.status, 401);
});
