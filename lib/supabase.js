const baseUrl = () => String(process.env.SUPABASE_URL || '').replace(/\/$/, '');
const publishableKey = () => process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '';

function json(res, status, value) {
  res.setHeader && res.setHeader('Cache-Control', 'no-store');
  if (typeof res.status === 'function' && typeof res.json === 'function') return res.status(status).json(value);
  res.statusCode = status;
  res.setHeader && res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.end(JSON.stringify(value));
}

function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body || '{}'); } catch (_) { return {}; }
  }
  return {};
}

function bearer(req) {
  const header = req.headers && (req.headers.authorization || req.headers.Authorization);
  const match = /^Bearer\s+(.+)$/i.exec(String(header || ''));
  return match ? match[1] : '';
}

async function call(path, options = {}) {
  const url = baseUrl();
  const key = publishableKey();
  if (!url || !key) throw Object.assign(new Error('Supabase is not configured on this deployment.'), { status: 503 });
  const headers = { apikey: key };
  if (options.token) headers.Authorization = 'Bearer ' + options.token;
  else if (/^eyJ[A-Za-z0-9_-]*\./.test(key)) headers.Authorization = 'Bearer ' + key;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.prefer) headers.Prefer = options.prefer;
  const response = await fetch(url + path, {
    method: options.method || 'GET',
    headers,
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {})
  });
  const raw = await response.text();
  let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch (_) { data = { message: raw }; }
  if (!response.ok) {
    const message = data && (data.msg || data.message || data.error_description || data.error) || 'Supabase request failed.';
    throw Object.assign(new Error(String(message)), { status: response.status, details: data });
  }
  return data;
}

async function authUser(accessToken) {
  if (!accessToken) throw Object.assign(new Error('Sign in to continue.'), { status: 401 });
  return call('/auth/v1/user', { token: accessToken });
}

function safeName(value) {
  const clean = String(value || 'Designer').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 14);
  return clean || 'Designer';
}

function cleanProgress(progress = {}) {
  const ints = value => Array.isArray(value) ? [...new Set(value.map(Number).filter(n => Number.isInteger(n) && n >= 0))].slice(0, 500) : [];
  const text = (value, max = 100) => typeof value === 'string' ? value.slice(0, max) : '';
  const missionArcade = progress.missionArcade && typeof progress.missionArcade === 'object' && !Array.isArray(progress.missionArcade)
    ? progress.missionArcade
    : {};
  const safe = {
    name: text(progress.name, 14), paid: !!progress.paid,
    done: ints(progress.done), pass: ints(progress.pass),
    cash: Math.max(0, Math.min(100000000, Number(progress.cash) || 0)),
    fee: [15, 20].includes(Number(progress.fee)) ? Number(progress.fee) : 20,
    jobs: progress.jobs && typeof progress.jobs === 'object' && !Array.isArray(progress.jobs) ? progress.jobs : {},
    wins: ints(progress.wins),
    portfolio: Array.isArray(progress.portfolio) ? progress.portfolio.slice(0, 12) : [],
    arenaWins: Math.max(0, Math.min(100000, Number(progress.arenaWins) || 0)),
    demoUnlock: !!progress.demoUnlock, privacyAccepted: !!progress.privacyAccepted,
    guardianApproved: !!progress.guardianApproved, analyticsEnabled: !!progress.analyticsEnabled,
    activity: Array.isArray(progress.activity) ? progress.activity.slice(0, 100) : [],
    visualModules: Array.isArray(progress.visualModules) ? [...new Set(progress.visualModules.filter(item => typeof item === 'string').map(item => item.slice(0, 100)))].slice(0, 6) : [],
    lastPlayed: text(progress.lastPlayed), streak: Math.max(0, Math.min(36500, Number(progress.streak) || 0)),
    missionArcade: {
      completed: !!missionArcade.completed,
      xp: Math.max(0, Math.min(100000000, Number(missionArcade.xp) || 0)),
      bestScore: Math.max(0, Math.min(100, Number(missionArcade.bestScore) || 0)),
      attempts: Math.max(0, Math.min(1000000, Number(missionArcade.attempts) || 0))
    }
  };
  return safe;
}

async function profileFor(user, accessToken) {
  const query = '?id=eq.' + encodeURIComponent(user.id) + '&select=id,name,progress,referral_code,updated_at&limit=1';
  let rows = await call('/rest/v1/academy_profiles' + query, { token: accessToken });
  if (!Array.isArray(rows) || !rows.length) {
    const metadata = user.user_metadata || {};
    await call('/rest/v1/academy_profiles', {
      method: 'POST', token: accessToken, prefer: 'resolution=ignore-duplicates,return=minimal',
      body: { id: user.id, name: safeName(metadata.display_name || metadata.name), progress: {} }
    });
    rows = await call('/rest/v1/academy_profiles' + query, { token: accessToken });
  }
  if (!Array.isArray(rows) || !rows.length) throw Object.assign(new Error('Your profile could not be loaded. Please try again.'), { status: 500 });
  return rows[0];
}

async function isDesigner(userId, accessToken) {
  const rows = await call('/rest/v1/academy_designers?user_id=eq.' + encodeURIComponent(userId) + '&select=user_id&limit=1', { token: accessToken });
  return Array.isArray(rows) && rows.length > 0;
}

function accountView(user, profile, role) {
  return {
    id: user.id,
    name: profile.name || safeName((user.user_metadata || {}).display_name || user.email),
    email: user.email || '',
    role: role ? 'designer' : 'learner',
    progress: cleanProgress(profile.progress || {})
  };
}

module.exports = { json, readBody, bearer, call, authUser, safeName, cleanProgress, profileFor, isDesigner, accountView };
