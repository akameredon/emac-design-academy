const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('legacy arena source remains available but is not loaded by the visual academy', () => {
  const index = read('index.html');
  const source = read('gamified.source.html');
  const main = read('src/gamified/main.tsx');
  assert.ok(fs.existsSync(path.join(root, 'js/arena.js')));
  assert.ok(fs.existsSync(path.join(root, 'js/match.js')));
  assert.doesNotMatch(index, /js\/arena\.js|js\/app\.js|@supabase\/supabase-js/);
  assert.doesNotMatch(source, /js\/arena\.js|js\/app\.js|@supabase\/supabase-js/);
  assert.match(main, /from '\.\/App'/);
});

test('existing realtime arena implementation is preserved for compatibility', () => {
  const arena = read('js/arena.js');
  assert.match(arena, /client\.channel\('emac-arena-'/);
  assert.match(arena, /event: 'join_request'/);
  assert.match(arena, /event: 'seat'/);
  assert.match(arena, /event: 'action'/);
  assert.match(arena, /event: 'state'/);
  assert.doesNotMatch(arena, /new EventSource/);
});

test('legacy room identifiers retain cryptographic randomness', () => {
  const arena = read('js/arena.js');
  assert.match(arena, /function randomId\(\)/);
  assert.match(arena, /crypto\.getRandomValues/);
  assert.match(arena, /const code = roomCode\(\)/);
});
