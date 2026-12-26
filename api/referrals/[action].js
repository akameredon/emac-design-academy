const crypto = require('node:crypto');
const { json, readBody, bearer, call, authUser, profileFor } = require('../../lib/supabase');

function newReferralCode() {
  return 'EMAC' + crypto.randomBytes(6).toString('hex').toUpperCase();
}

async function ensureReferralCode(user, token, profile) {
  let code = profile.referral_code || '';
  for (let attempt = 0; attempt < 6; attempt++) {
    if (!code) code = newReferralCode();
    const existing = await call('/rest/v1/academy_referral_codes?code=eq.' + encodeURIComponent(code) + '&select=user_id&limit=1', { token });
    if (Array.isArray(existing) && existing.length) {
      if (existing[0].user_id === user.id) return code;
      code = '';
      continue;
    }
    try {
      await call('/rest/v1/academy_referral_codes', {
        method: 'POST', token, prefer: 'return=minimal',
        body: { user_id: user.id, code }
      });
    } catch (error) {
      const own = await call('/rest/v1/academy_referral_codes?user_id=eq.' + encodeURIComponent(user.id) + '&select=code&limit=1', { token });
      if (Array.isArray(own) && own.length) {
        code = own[0].code;
        break;
      }
      if ([409, 400].includes(Number(error.status))) { code = ''; continue; }
      throw error;
    }
    break;
  }
  if (!code) throw Object.assign(new Error('A unique referral code could not be created. Please try again.'), { status: 503 });
  await call('/rest/v1/academy_profiles?id=eq.' + encodeURIComponent(user.id), {
    method: 'PATCH', token, prefer: 'return=minimal',
    body: { referral_code: code, updated_at: new Date().toISOString() }
  });
  return code;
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
    const code = await ensureReferralCode(user, token, profile);

    if (action === 'code') return json(res, 200, { code });
    if (action === 'summary') {
      const referrals = await call('/rest/v1/academy_referrals?referrer_id=eq.' + encodeURIComponent(user.id) + '&select=id,code,status,qualified_at,created_at&order=created_at.desc&limit=100', { token });
      const earnings = await call('/rest/v1/academy_referral_earnings?referrer_id=eq.' + encodeURIComponent(user.id) + '&select=amount,status,created_at&order=created_at.desc&limit=100', { token });
      const rows = referrals || [];
      return json(res, 200, {
        code,
        joined: rows.length,
        qualified: rows.filter(row => row.status === 'qualified').length,
        earnings: (earnings || []).filter(row => row.status === 'approved' || row.status === 'paid').reduce((sum, row) => sum + Number(row.amount || 0), 0),
        referrals: rows.map(row => ({
          code: row.code,
          status: row.status,
          qualified: row.status === 'qualified',
          createdAt: row.created_at
        })),
        ledger: earnings || []
      });
    }
    if (action === 'register') {
      const supplied = String(body.code || '').trim().toUpperCase().slice(0, 16);
      if (!supplied) return json(res, 400, { error: 'Enter a referral code.' });
      const rows = await call('/rest/v1/academy_referral_codes?code=eq.' + encodeURIComponent(supplied) + '&select=user_id&limit=1', { token });
      if (!Array.isArray(rows) || !rows.length) return json(res, 404, { error: 'Referral code not found.' });
      if (rows[0].user_id === user.id) return json(res, 400, { error: 'You cannot refer yourself.' });
      const existing = await call('/rest/v1/academy_referrals?referred_id=eq.' + encodeURIComponent(user.id) + '&select=id&limit=1', { token });
      if (Array.isArray(existing) && existing.length) return json(res, 409, { error: 'This account already has a referral.' });
      await call('/rest/v1/academy_referrals', {
        method: 'POST', token, prefer: 'return=minimal',
        body: { referrer_id: rows[0].user_id, referred_id: user.id, code: supplied, status: 'joined' }
      });
      return json(res, 200, { ok: true, message: 'Referral applied. Success shares require approved client-paid work.' });
    }
    return json(res, 404, { error: 'Referral action not found.' });
  } catch (error) {
    return json(res, Number(error.status) || 500, { error: error.message || 'Referral request failed.' });
  }
};
