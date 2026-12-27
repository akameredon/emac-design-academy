const { json, readBody, bearer, call, authUser, safeName, cleanProgress, profileFor, isDesigner, accountView } = require('../../lib/supabase');

module.exports = async function accountHandler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader && res.setHeader('Allow', 'POST');
    return json(res, 405, { error: 'POST only.' });
  }
  const action = String(req.query && req.query.action || '').toLowerCase();
  const body = readBody(req);
  try {
    if (action === 'register') {
      const email = String(body.email || '').trim().toLowerCase().slice(0, 254);
      const password = String(body.password || '');
      const name = safeName(body.name);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(res, 400, { error: 'Enter a valid email address.' });
      if (password.length < 8) return json(res, 400, { error: 'Password must be at least 8 characters.' });
      const result = await call('/auth/v1/signup', {
        method: 'POST',
        body: { email, password, data: { display_name: name } }
      });
      if (!result || !result.user) throw Object.assign(new Error('Supabase did not return a user account.'), { status: 502 });
      if (!result.session || !result.session.access_token) {
        return json(res, 201, { verificationRequired: true, email, message: 'Check your email to verify your account, then sign in.' });
      }
      const accessToken = result.session.access_token;
      const user = await authUser(accessToken);
      let profile = await profileFor(user, accessToken);
      if (body.progress && Object.keys(body.progress).length) {
        const progress = cleanProgress(body.progress);
        const updated = await call('/rest/v1/academy_profiles?id=eq.' + encodeURIComponent(user.id), {
          method: 'PATCH', token: accessToken, prefer: 'return=representation',
          body: { name, progress, updated_at: new Date().toISOString() }
        });
        profile = Array.isArray(updated) && updated[0] || { ...profile, name, progress };
      }
      const designer = await isDesigner(user.id, accessToken);
      return json(res, 201, { ...accountView(user, profile, designer), session: result.session });
    }

    if (action === 'login') {
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const result = await call('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } });
      if (!result || !result.access_token) throw Object.assign(new Error('Email or password is incorrect.'), { status: 401 });
      const user = result.user || await authUser(result.access_token);
      let profile = await profileFor(user, result.access_token);
      const hasLocalProgress = body.progress && typeof body.progress === 'object' && Object.keys(body.progress).length > 0;
      const hasProfileProgress = profile.progress && typeof profile.progress === 'object' && Object.keys(profile.progress).length > 0;
      if (hasLocalProgress && !hasProfileProgress) {
        const progress = cleanProgress(body.progress);
        const updated = await call('/rest/v1/academy_profiles?id=eq.' + encodeURIComponent(user.id), {
          method: 'PATCH', token: result.access_token, prefer: 'return=representation',
          body: { name: profile.name || safeName((user.user_metadata || {}).display_name || user.email), progress, updated_at: new Date().toISOString() }
        });
        profile = Array.isArray(updated) && updated[0] || { ...profile, progress };
      }
      const designer = await isDesigner(user.id, result.access_token);
      const session = {
        access_token: result.access_token, refresh_token: result.refresh_token,
        token_type: result.token_type, expires_in: result.expires_in, expires_at: result.expires_at,
        user
      };
      return json(res, 200, { ...accountView(user, profile, designer), session });
    }

    if (action === 'refresh') {
      const refreshToken = String(body.refresh_token || '');
      if (!refreshToken) return json(res, 400, { error: 'A refresh token is required.' });
      const session = await call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: refreshToken } });
      return json(res, 200, { session });
    }

    if (action === 'logout') {
      const accessToken = bearer(req);
      if (accessToken) {
        try { await call('/auth/v1/logout', { method: 'POST', token: accessToken }); } catch (_) {}
      }
      return json(res, 200, { ok: true });
    }

    const accessToken = bearer(req);
    const user = await authUser(accessToken);
    let profile = await profileFor(user, accessToken);
    if (action === 'me') {
      const designer = await isDesigner(user.id, accessToken);
      return json(res, 200, accountView(user, profile, designer));
    }
    if (action === 'save') {
      const progress = cleanProgress(body.progress || profile.progress || {});
      const name = body.name ? safeName(body.name) : profile.name;
      const updated = await call('/rest/v1/academy_profiles?id=eq.' + encodeURIComponent(user.id), {
        method: 'PATCH', token: accessToken, prefer: 'return=representation',
        body: { name, progress, updated_at: new Date().toISOString() }
      });
      profile = Array.isArray(updated) && updated[0] || { ...profile, name, progress };
      const designer = await isDesigner(user.id, accessToken);
      return json(res, 200, accountView(user, profile, designer));
    }
    return json(res, 404, { error: 'Account action not found.' });
  } catch (error) {
    return json(res, Number(error.status) || 500, { error: error.message || 'Account request failed.' });
  }
};
