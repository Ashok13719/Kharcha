// User cancels their own subscription. Access continues until the end of the paid period.
import { send, currentUser, getProfile, patchProfile, rzp, subToProfile, route } from './_lib.js';

export default route(async (req, res) => {
  const u = await currentUser(req);
  if (!u) return send(res, 401, { error: 'Please sign in again.' });
  const p = await getProfile(u.id);
  if (!p?.sub_id) return send(res, 400, { error: 'You have no subscription to cancel.' });

  const atEnd = p.sub_status === 'active';           // not-yet-started subscriptions cancel immediately
  const s = await rzp(`/subscriptions/${encodeURIComponent(p.sub_id)}/cancel`, {
    method: 'POST', body: { cancel_at_cycle_end: atEnd ? 1 : 0 },
  });
  const [updated] = await patchProfile(u.id, { ...subToProfile(s), cancel_at_period_end: atEnd });
  send(res, 200, { profile: updated });
});
