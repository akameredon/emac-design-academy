const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('Vercel config routes the static site and Supabase API handlers', () => {
  const config = JSON.parse(read('vercel.json'));
  assert.strictEqual(config.outputDirectory, '.');
  assert.strictEqual(config.buildCommand, 'npm run vercel:build');
  assert.ok(config.headers.some(group => group.source === '/(.*)'));
  assert.ok(config.rewrites.some(rule => rule.source === '/api/runtime-config'));
  assert.ok(fs.existsSync(path.join(root, 'api/account/[action].js')));
  assert.ok(fs.existsSync(path.join(root, 'api/missions/[action].js')));
  assert.ok(fs.existsSync(path.join(root, 'api/referrals/[action].js')));
  assert.ok(fs.existsSync(path.join(root, 'lib/supabase.js')));
});

test('Supabase migration matches deployed academy tables and enforces least-privilege RLS', () => {
  const migrations = fs.readdirSync(path.join(root, 'supabase/migrations'));
  const sql = migrations.map(name => read(path.join('supabase/migrations', name))).join('\n');
  assert.match(sql, /academy_profiles/);
  assert.match(sql, /academy_designers/);
  assert.match(sql, /academy_missions/);
  assert.match(sql, /enable row level security/);
  assert.match(sql, /revoke all on public\.academy_profiles from anon, authenticated/i);
  assert.match(sql, /grant select on public\.academy_missions to anon, authenticated/i);
  assert.match(sql, /academy_referrals/);
  assert.match(sql, /academy_referral_earnings/);
  assert.doesNotMatch(sql, /create table if not exists public\.emac_/);
});

test('runtime config exposes only the public publishable key', () => {
  const runtime = read('api/runtime-config.js');
  assert.match(runtime, /SUPABASE_PUBLISHABLE_KEY/);
  assert.doesNotMatch(runtime, /service_role|secret key/i);
});
