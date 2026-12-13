// Admin-only actions. The caller must have profiles.is_admin = true.
import { env, send, jsonBody, currentUser, getProfile, patchProfile, sb, rzp, subToProfile, prices, route } from './_lib.js';

const later = (from, days) => new Date(Math.max(Date.now(), from ? new Date(from).getTime() : 0) + days * 864e5).toISOString();

export default route(async (req, res) => {
  const u = await currentUser(req);
  if (!u) return send(res, 401, { error: 'Please sign in again.' });
  const me = await getProfile(u.id);
  if (!me?.is_admin) return send(res, 403, { error: 'Admins only.' });

  const { action, user_id, days = 7, value } = await jsonBody(req);

  if (action === 'list') {
    const users = await sb('/rest/v1/profiles?select=id,email,name,created_at,trial_ends_at,comp_until,plan,sub_id,sub_status,current_period_end,cancel_at_period_end,is_admin,last_seen_at&order=created_at.desc&limit=10000');
    const payments = await sb('/rest/v1/payments?select=id,user_id,razorpay_payment_id,amount,currency,status,created_at&order=created_at.desc&limit=5000');
    return send(res, 200, { users, payments, prices: prices(), now: new Date().toISOString() });
  }

  if (!user_id) return send(res, 400, { error: 'No user selected.' });
  const p = await getProfile(user_id);
  if (!p) return send(res, 404, { error: 'User not found.' });

  let patch = null;
  switch (action) {
    case 'extend_trial': patch = { trial_ends_at: later(p.trial_ends_at, Number(days) || 7) }; break;
    case 'grant': patch = { comp_until: later(p.comp_until, Number(days) || 30) }; break;
    case 'revoke': patch = { trial_ends_at: new Date().toISOString(), comp_until: null }; break;
    case 'set_admin':
      if (user_id === u.id && !value) return send(res, 400, { error: "You can't remove your own admin access." });
      patch = { is_admin: !!value }; break;
    case 'cancel_sub': {
      if (!p.sub_id) return send(res, 400, { error: 'This user has no subscription.' });
      const s = await rzp(`/subscriptions/${encodeURIComponent(p.sub_id)}/cancel`, { method: 'POST', body: { cancel_at_cycle_end: 0 } });
      patch = { ...subToProfile(s), cancel_at_period_end: false }; break;
    }
    case 'delete_user': {
      if (user_id === u.id) return send(res, 400, { error: "You can't delete your own admin account here." });
      if (p.sub_id && ['active', 'authenticated', 'pending'].includes(p.sub_status)) {
        try { await rzp(`/subscriptions/${encodeURIComponent(p.sub_id)}/cancel`, { method: 'POST', body: { cancel_at_cycle_end: 0 } }); } catch (e) { console.error(e); }
      }
      const key = env('SUPABASE_SERVICE_ROLE_KEY');
      const r = await fetch(env('SUPABASE_URL').replace(/\/$/, '') + '/auth/v1/admin/users/' + user_id, { method: 'DELETE', headers: { apikey: key, authorization: 'Bearer ' + key } });
      if (!r.ok) return send(res, 500, { error: 'Delete failed.' });
      return send(res, 200, { ok: true, deleted: user_id });
    }
    default: return send(res, 400, { error: 'Unknown action.' });
  }
  const [updated] = await patchProfile(user_id, patch);
  send(res, 200, { ok: true, user: updated });
});
