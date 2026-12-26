const { json, readBody, bearer, call, authUser, profileFor } = require('../../lib/supabase');

function referralCode(userId) {
  let hash = 2166136261;
  for (const char of String(userId)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return `EMAC${(hash >>> 0).toString(36).toUpperCase().slice(-6).padStart(6, '0')}`;
}

module.exports = async function referralsHandler(req, res) {
  const action = String(req.query && req.query.action || '').toLowerCase();
  const body = readBody(req);
  const token = bearer(req);
  try {
    if (req.method !== 'POST') {
      res.setHeader && res.setHeader('Allow', 'POST');
      return json(res, 405, { error: 'POST only.' });
    }
    const user = await authUser(token);
    const profile = await profileFor(user, token);
    const code = profile.referral_code || referralCode(user.id);

    if (!profile.referral_code) {
      await call('/rest/v1/academy_profiles?id=eq.' + encodeURIComponent(user.id), {
        method: 'PATCH',
        token,
        prefer: 'return=minimal',
        body: { referral_code: code, updated_at: new Date().toISOString() }
      });
    }

    if (action === 'code') return json(res, 200, { code });
    if (action === 'summary') {
      const referrals = await call('/rest/v1/academy_referrals?referrer_id=eq.' + encodeURIComponent(user.id) + '&select=id,code,status,qualified_at,created_at&order=created_at.desc&limit=100', { token });
      const earnings = await call('/rest/v1/academy_referral_earnings?referrer_id=eq.' + encodeURIComponent(user.id) + '&select=amount,status,created_at&order=created_at.desc&limit=100', { token });
      return json(res, 200, {
        code,
        joined: (referrals || []).length,
        qualified: (referrals || []).filter(row => row.status === 'qualified').length,
        earnings: (earnings || []).filter(row => row.status === 'approved' || row.status === 'paid').reduce((sum, row) => sum + Number(row.amount || 0), 0),
        referrals: referrals || [],
        ledger: earnings || []
      });
    }
    if (action === 'register') {
      const supplied = String(body.code || '').trim().toUpperCase().slice(0, 16);
      if (!supplied) return json(res, 400, { error: 'Enter a referral code.' });
      const rows = await call('/rest/v1/academy_profiles?referral_code=eq.' + encodeURIComponent(supplied) + '&select=id&limit=1', { token });
      if (!Array.isArray(rows) || !rows.length) return json(res, 404, { error: 'Referral code not found.' });
      if (rows[0].id === user.id) return json(res, 400, { error: 'You cannot refer yourself.' });
      const existing = await call('/rest/v1/academy_referrals?referred_id=eq.' + encodeURIComponent(user.id) + '&select=id&limit=1', { token });
      if (Array.isArray(existing) && existing.length) return json(res, 409, { error: 'This account already has a referral.' });
      await call('/rest/v1/academy_referrals', {
        method: 'POST',
        token,
        prefer: 'return=minimal',
        body: { referrer_id: rows[0].id, referred_id: user.id, code: supplied, status: 'joined' }
      });
      return json(res, 200, { ok: true, message: 'Referral applied. Success shares require approved client-paid work.' });
    }
    return json(res, 404, { error: 'Referral action not found.' });
  } catch (error) {
    return json(res, Number(error.status) || 500, { error: error.message || 'Referral request failed.' });
  }
};
