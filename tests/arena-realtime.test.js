const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('Supabase Realtime SDK loads before the app initializes its client', () => {
  const html = read('index.html');
  const sdk = html.indexOf('@supabase/supabase-js@2.121.0');
  const app = html.indexOf('js/app.js');
  assert.ok(sdk >= 0 && app > sdk);
  assert.doesNotMatch(html.slice(sdk, app), /defer|async/);
});

test('online rooms use Realtime Broadcast instead of long-lived Vercel SSE', () => {
  const arena = read('js/arena.js');
  assert.match(arena, /client\.channel\('emac-arena-'/);
  assert.match(arena, /private: false/);
  assert.match(arena, /event: 'join_request'/);
  assert.match(arena, /event: 'seat'/);
  assert.match(arena, /event: 'action'/);
  assert.match(arena, /event: 'state'/);
  assert.doesNotMatch(arena, /new EventSource/);
  assert.doesNotMatch(arena, /api\/\$\{seat\.code\}/);
});

test('room creator hosts match state and robot practice remains available', () => {
  const arena = read('js/arena.js');
  assert.match(arena, /host: true/);
  assert.match(arena, /applyHostAction\(host, id, action/);
  assert.match(arena, /Match\.tick\(room, Date\.now\(\)\)/);
  assert.match(arena, /function localMatch\(\)/);
  assert.match(arena, /Robo-Oga/);
  assert.match(arena, /8-character room code/);
});

test('room and seat identifiers use browser cryptographic randomness', () => {
  const arena = read('js/arena.js');
  assert.match(arena, /function randomId\(\)/);
  assert.match(arena, /crypto\.getRandomValues/);
  assert.match(arena, /const code = roomCode\(\)/);
});
