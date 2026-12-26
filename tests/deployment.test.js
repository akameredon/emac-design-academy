const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('Vercel config contains static output and security headers', () => {
  const config = JSON.parse(read('vercel.json'));
  assert.strictEqual(config.outputDirectory, '.');
  assert.ok(config.headers.some(group => group.source === '/(.*)'));
  assert.ok(config.rewrites.some(rule => rule.source === '/api/runtime-config'));
});

test('Supabase migration enables RLS and defines core tables', () => {
  const migrations = fs.readdirSync(path.join(root, 'supabase/migrations'));
  assert.ok(migrations.length >= 1);
  const sql = read(path.join('supabase/migrations', migrations[0]));
  assert.match(sql, /enable row level security/);
  assert.match(sql, /emac_profiles/);
  assert.match(sql, /emac_progress/);
  assert.match(sql, /emac_missions/);
  assert.doesNotMatch(sql, /service_role/);
});
