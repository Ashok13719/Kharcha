// User deletes their own account and all their data (right to erasure under India's DPDP Act).
import { env, send, jsonBody, currentUser, getProfile, rzp, route } from './_lib.js';

export default route(async (req, res) => {
  const u = await currentUser(req);
  if (!u) return send(res, 401, { error: 'Please sign in again.' });
  const { confirm } = await jsonBody(req);
  if (confirm !== 'DELETE') return send(res, 400, { error: 'Type DELETE to confirm.' });

  const p = await getProfile(u.id);
  if (p?.sub_id && ['active', 'authenticated', 'pending', 'created'].includes(p.sub_status)) {
    try { await rzp(`/subscriptions/${encodeURIComponent(p.sub_id)}/cancel`, { method: 'POST', body: { cancel_at_cycle_end: 0 } }); }
    catch (e) { console.error('cancel on delete', e); }
  }
  const key = env('SUPABASE_SERVICE_ROLE_KEY');
  const r = await fetch(env('SUPABASE_URL').replace(/\/$/, '') + '/auth/v1/admin/users/' + u.id, {
    method: 'DELETE', headers: { apikey: key, authorization: 'Bearer ' + key },
  });
  if (!r.ok) return send(res, 500, { error: 'Could not delete the account. Please contact support.' });
  send(res, 200, { ok: true });
});
