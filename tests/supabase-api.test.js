const test = require('node:test');
const assert = require('node:assert/strict');
const accountHandler = require('../api/account/[action].js');
const missionsHandler = require('../api/missions/[action].js');
const { call, cleanProgress } = require('../lib/supabase');

function resMock() {
  return { statusCode: 200, body: null, status(code) { this.statusCode = code; return this; }, json(value) { this.body = value; return this; }, setHeader() {} };
}
const mockResponse = (data, status = 200) => ({ ok: status >= 200 && status < 300, status, text: async () => JSON.stringify(data) });
function mockFetch(t, fn) { const old = global.fetch; global.fetch = fn; t.after(() => { global.fetch = old; }); }

test('registration provisions a profile and saves initial learner progress', async t => {
  process.env.SUPABASE_URL = 'https://academy.example.supabase.co';
  process.env.SUPABASE_PUBLISHABLE_KEY = 'test-publishable-key';
  const user = { id: '11111111-1111-4111-8111-111111111111', email: 'learner@example.com', user_metadata: { display_name: 'Ada' } };
  let profile = null;
  mockFetch(t, async (url, options = {}) => {
    const path = String(url);
    if (path.endsWith('/auth/v1/signup')) return mockResponse({ user, session: { access_token: 'access-1', refresh_token: 'refresh-1' } });
    if (path.endsWith('/auth/v1/user')) return mockResponse(user);
    if (path.includes('/academy_profiles?') && options.method === 'PATCH') { profile = { ...profile, ...JSON.parse(options.body) }; return mockResponse([profile]); }
    if (path.endsWith('/academy_profiles') && options.method === 'POST') { profile = JSON.parse(options.body); return mockResponse([profile], 201); }
    if (path.includes('/academy_profiles?')) return mockResponse(profile ? [profile] : []);
    if (path.includes('/academy_designers?')) return mockResponse([]);
    throw new Error('Unexpected mocked request: ' + path);
  });
  const res = resMock();
  await accountHandler({ method: 'POST', query: { action: 'register' }, headers: {}, body: { email: user.email, password: 'secure-password', name: 'Ada', progress: { pass: [1, 2, 2], visualModules: ['Write a powerful AI prompt'] } } }, res);
  assert.equal(res.statusCode, 201);
  assert.equal(res.body.id, user.id);
  assert.equal(res.body.role, 'learner');
  assert.deepEqual(res.body.progress.pass, [1, 2]);
  assert.deepEqual(res.body.progress.visualModules, ['Write a powerful AI prompt']);
  assert.equal(res.body.session.access_token, 'access-1');
});

test('new Supabase publishable keys are sent as apikey, not as Bearer JWTs', async t => {
  process.env.SUPABASE_URL = 'https://academy.example.supabase.co';
  process.env.SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_test-key';
  const requests = [];
  mockFetch(t, async (url, options = {}) => {
    requests.push(options);
    return mockResponse({});
  });

  await call('/auth/v1/signup', { method: 'POST', body: { email: 'learner@example.com' } });
  assert.equal(requests[0].headers.apikey, 'sb_publishable_test-key');
  assert.equal(requests[0].headers.Authorization, undefined);
});

test('legacy anon JWT and signed-in access tokens remain valid authorization headers', async t => {
  process.env.SUPABASE_URL = 'https://academy.example.supabase.co';
  const requests = [];
  mockFetch(t, async (url, options = {}) => {
    requests.push(options);
    return mockResponse({});
  });

  process.env.SUPABASE_PUBLISHABLE_KEY = 'eyJhbGci.eyJyb2xlIjoiYW5vbiJ9.signature';
  await call('/rest/v1/academy_profiles');
  assert.equal(requests[0].headers.Authorization, `Bearer ${process.env.SUPABASE_PUBLISHABLE_KEY}`);

  process.env.SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_test-key';
  await call('/rest/v1/academy_profiles', { token: 'user-access-token' });
  assert.equal(requests[1].headers.Authorization, 'Bearer user-access-token');
});

test('sign-in exchanges email and password and returns the learner session', async t => {
  process.env.SUPABASE_URL = 'https://academy.example.supabase.co';
  process.env.SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_test-key';
  const user = { id: '55555555-5555-4555-8555-555555555555', email: 'learner@example.com', user_metadata: { display_name: 'Ada' } };
  const existingProfile = { id: user.id, name: 'Ada', progress: { visualModules: ['Write a powerful AI prompt'] } };
  let authRequest;
  mockFetch(t, async (url, options = {}) => {
    const path = String(url);
    if (path.endsWith('/auth/v1/token?grant_type=password')) {
      authRequest = { headers: options.headers, body: JSON.parse(options.body) };
      return mockResponse({ access_token: 'signed-in-token', refresh_token: 'refresh-token', user });
    }
    if (path.includes('/academy_profiles?')) return mockResponse([existingProfile]);
    if (path.includes('/academy_designers?')) return mockResponse([]);
    throw new Error('Unexpected mocked request: ' + path);
  });

  const res = resMock();
  await accountHandler({ method: 'POST', query: { action: 'login' }, headers: {}, body: { email: ' LEARNER@example.com ', password: 'secure-password' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(authRequest.body.email, 'learner@example.com');
  assert.equal(authRequest.body.password, 'secure-password');
  assert.equal(authRequest.headers.apikey, 'sb_publishable_test-key');
  assert.equal(authRequest.headers.Authorization, undefined);
  assert.equal(res.body.session.access_token, 'signed-in-token');
  assert.deepEqual(res.body.progress.visualModules, ['Write a powerful AI prompt']);
});

test('profile normalization preserves validated playable mission progress', () => {
  const progress = cleanProgress({
    missionArcade: { completed: true, xp: 125, bestScore: 4, attempts: 3, ignored: 'unsafe' }
  });
  assert.deepEqual(progress.missionArcade, { completed: true, xp: 125, bestScore: 4, attempts: 3 });
});

test('designer mission publishing stores an owner-scoped payload', async t => {
  process.env.SUPABASE_URL = 'https://academy.example.supabase.co';
  process.env.SUPABASE_PUBLISHABLE_KEY = 'test-publishable-key';
  const user = { id: '22222222-2222-4222-8222-222222222222', email: 'designer@example.com' };
  let inserted;
  mockFetch(t, async (url, options = {}) => {
    const path = String(url);
    if (path.endsWith('/auth/v1/user')) return mockResponse(user);
    if (path.includes('/academy_designers?')) return mockResponse([{ user_id: user.id }]);
    if (path.endsWith('/academy_missions') && options.method === 'POST') {
      inserted = JSON.parse(options.body);
      return mockResponse([{ id: '33333333-3333-4333-8333-333333333333', ...inserted, updated_at: '2026-12-26T12:00:00Z' }], 201);
    }
    throw new Error('Unexpected mocked request: ' + path);
  });
  const res = resMock();
  await missionsHandler({ method: 'POST', query: { action: 'save' }, headers: { authorization: 'Bearer designer-token' }, body: { title: 'Bakery mission', skill: 'Hierarchy', headline: 'Fresh Cakes', status: 'published', voice: ['Use contrast.'] } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(inserted.owner_id, user.id);
  assert.equal(inserted.status, 'published');
  assert.equal(res.body.mission.title, 'Bakery mission');
});

test('mission publishing is denied to users without designer approval', async t => {
  process.env.SUPABASE_URL = 'https://academy.example.supabase.co';
  process.env.SUPABASE_PUBLISHABLE_KEY = 'test-publishable-key';
  const user = { id: '44444444-4444-4444-8444-444444444444', email: 'learner@example.com' };
  mockFetch(t, async url => {
    if (String(url).endsWith('/auth/v1/user')) return mockResponse(user);
    if (String(url).includes('/academy_designers?')) return mockResponse([]);
    throw new Error('Unexpected mocked request: ' + url);
  });
  const res = resMock();
  await missionsHandler({ method: 'POST', query: { action: 'save' }, headers: { authorization: 'Bearer learner-token' }, body: { title: 'Nope' } }, res);
  assert.equal(res.statusCode, 403);
});
