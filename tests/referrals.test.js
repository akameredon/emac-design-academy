const test = require('node:test');
const assert = require('node:assert/strict');
const referralsHandler = require('../api/referrals/[action].js');

function resMock() {
  return { statusCode: 200, body: null, status(code) { this.statusCode = code; return this; }, json(value) { this.body = value; return this; }, setHeader() {} };
}
const response = (data, status = 200) => ({ ok: status >= 200 && status < 300, status, text: async () => JSON.stringify(data) });

test('referral code endpoint requires a signed-in user and provisions a public lookup row', async t => {
  process.env.SUPABASE_URL = 'https://academy.example.supabase.co';
  process.env.SUPABASE_PUBLISHABLE_KEY = 'test-publishable-key';
  const user = { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', email: 'referrer@example.com', user_metadata: {} };
  const requests = [];
  const old = global.fetch;
  global.fetch = async (url, options = {}) => {
    const path = String(url); requests.push({ path, options });
    if (path.endsWith('/auth/v1/user')) return response(user);
    if (path.includes('/academy_profiles?') && path.includes('select=id,name,progress,referral_code')) return response([{ id: user.id, name: 'Ada', progress: {}, referral_code: null }]);
    if (path.includes('/academy_referral_codes?code=eq.')) return response([]);
    if (path.endsWith('/academy_referral_codes') && options.method === 'POST') return response(null, 201);
    if (path.includes('/academy_profiles?') && options.method === 'PATCH') return response([]);
    throw new Error('Unexpected request ' + path);
  };
  t.after(() => { global.fetch = old; });
  const res = resMock();
  await referralsHandler({ method: 'POST', query: { action: 'code' }, headers: { authorization: 'Bearer signed-user-token' }, body: {} }, res);
  assert.equal(res.statusCode, 200);
  assert.match(res.body.code, /^EMAC[A-F0-9]{12}$/);
  assert.ok(requests.every(request => request.options.headers.apikey === 'test-publishable-key'));
  assert.ok(requests.every(request => request.options.headers.Authorization === 'Bearer signed-user-token'));
  assert.ok(requests.some(request => request.path.endsWith('/academy_referral_codes') && request.options.method === 'POST'));
});

test('referral request without a bearer token is rejected before database access', async t => {
  process.env.SUPABASE_URL = 'https://academy.example.supabase.co';
  process.env.SUPABASE_PUBLISHABLE_KEY = 'test-publishable-key';
  const old = global.fetch;
  global.fetch = async () => { throw new Error('Should not make a request'); };
  t.after(() => { global.fetch = old; });
  const res = resMock();
  await referralsHandler({ method: 'POST', query: { action: 'code' }, headers: {}, body: {} }, res);
  assert.equal(res.statusCode, 401);
});

test('browser referral requests attach the current Supabase access token', () => {
  const app = require('node:fs').readFileSync(require('node:path').resolve(__dirname, '../js/app.js'), 'utf8');
  assert.match(app, /async function referralRequest\(action, body = \{\}\)[\s\S]*?Authorization: `Bearer \$\{session\.access_token\}`/);
  assert.match(app, /if \(!Account\) return `<div class="card"><h2>eMac Referral Network/);
});
