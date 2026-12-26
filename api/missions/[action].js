const { json, readBody, bearer, call, authUser, isDesigner } = require('../../lib/supabase');

const cleanText = (value, max) => typeof value === 'string' ? value.replace(/[<>{}\u0000-\u001f]/g, '').trim().slice(0, max) : '';
function missionView(row) {
  return { ...(row.payload || {}), id: row.id, status: row.status, updatedAt: row.updated_at };
}
function safePayload(body) {
  return {
    title: cleanText(body.title, 80),
    client: cleanText(body.client, 60),
    skill: cleanText(body.skill, 60),
    headline: cleanText(body.headline, 80),
    detail: cleanText(body.detail, 120),
    action: cleanText(body.action, 40),
    voice: Array.isArray(body.voice) ? body.voice.map(line => cleanText(line, 500)).filter(Boolean).slice(0, 6) : []
  };
}

module.exports = async function missionsHandler(req, res) {
  const action = String(req.query && req.query.action || '').toLowerCase();
  try {
    if (req.method === 'GET' && action === 'list') {
      const rows = await call('/rest/v1/academy_missions?status=eq.published&select=id,payload,status,updated_at&order=updated_at.desc&limit=100');
      return json(res, 200, { missions: (rows || []).map(missionView) });
    }
    if (req.method === 'GET' && action === 'mine') {
      const user = await authUser(bearer(req));
      if (!(await isDesigner(user.id, bearer(req)))) return json(res, 403, { error: 'An approved designer account is required.' });
      const rows = await call('/rest/v1/academy_missions?owner_id=eq.' + encodeURIComponent(user.id) + '&select=id,payload,status,updated_at&order=updated_at.desc&limit=100', { token: bearer(req) });
      return json(res, 200, { missions: (rows || []).map(missionView) });
    }
    if (req.method !== 'POST') {
      res.setHeader && res.setHeader('Allow', 'GET, POST');
      return json(res, 405, { error: 'Method not allowed.' });
    }
    const token = bearer(req);
    const user = await authUser(token);
    if (!(await isDesigner(user.id, token))) return json(res, 403, { error: 'An approved designer account is required.' });
    const body = readBody(req);

    if (action === 'save') {
      const payload = safePayload(body);
      if (!payload.title || !payload.skill || !payload.headline) return json(res, 400, { error: 'Title, skill and headline are required.' });
      const status = body.status === 'published' ? 'published' : 'draft';
      const id = String(body.id || '');
      if (id && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
        return json(res, 400, { error: 'Invalid mission ID.' });
      }
      const result = id
        ? await call('/rest/v1/academy_missions?id=eq.' + encodeURIComponent(id) + '&owner_id=eq.' + encodeURIComponent(user.id), {
            method: 'PATCH', token, prefer: 'return=representation',
            body: { payload, status, updated_at: new Date().toISOString() }
          })
        : await call('/rest/v1/academy_missions', {
            method: 'POST', token, prefer: 'return=representation',
            body: { owner_id: user.id, payload, status }
          });
      if (!Array.isArray(result) || !result.length) return json(res, id ? 404 : 500, { error: id ? 'Mission not found.' : 'Mission could not be saved.' });
      return json(res, 200, { mission: missionView(result[0]) });
    }

    if (action === 'delete') {
      const id = String(body.id || '');
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) return json(res, 400, { error: 'Invalid mission ID.' });
      const result = await call('/rest/v1/academy_missions?id=eq.' + encodeURIComponent(id) + '&owner_id=eq.' + encodeURIComponent(user.id), {
        method: 'DELETE', token, prefer: 'return=representation'
      });
      if (!Array.isArray(result) || !result.length) return json(res, 404, { error: 'Mission not found.' });
      return json(res, 200, { ok: true });
    }
    return json(res, 404, { error: 'Mission action not found.' });
  } catch (error) {
    return json(res, Number(error.status) || 500, { error: error.message || 'Mission request failed.' });
  }
};
