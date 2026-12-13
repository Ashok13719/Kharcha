// Creates a Razorpay subscription for the signed-in user.
// If the user is still in their free trial, the first charge is scheduled for the day the trial ends.
import { env, send, jsonBody, currentUser, getProfile, patchProfile, rzp, route } from './_lib.js';

export default route(async (req, res) => {
  const u = await currentUser(req);
  if (!u) return send(res, 401, { error: 'Please sign in again.' });
  const { plan } = await jsonBody(req);
  const yearly = plan === 'yearly';
  const plan_id = yearly ? env('RAZORPAY_PLAN_YEARLY') : env('RAZORPAY_PLAN_MONTHLY');

  const p = await getProfile(u.id);
  if (!p) return send(res, 400, { error: 'Profile not found. Sign out and sign in again.' });
  const live = ['active', 'authenticated'].includes(p.sub_status) &&
    (!p.current_period_end || new Date(p.current_period_end) > new Date());
  if (live) return send(res, 400, { error: 'You already have an active subscription.' });

  const body = {
    plan_id,
    total_count: yearly ? 10 : 120,   // how many billing cycles the mandate covers
    quantity: 1,
    customer_notify: 1,
    notes: { user_id: u.id, email: u.email },
  };
  const trialEnd = new Date(p.trial_ends_at).getTime();
  if (trialEnd - Date.now() > 60 * 60 * 1000) body.start_at = Math.floor(trialEnd / 1000);

  const s = await rzp('/subscriptions', { method: 'POST', body });
  await patchProfile(u.id, { sub_id: s.id, sub_status: s.status, plan: yearly ? 'yearly' : 'monthly', cancel_at_period_end: false });

  send(res, 200, {
    subscription_id: s.id,
    key: env('RAZORPAY_KEY_ID'),
    email: u.email,
    name: p.name || '',
    starts: body.start_at ? new Date(body.start_at * 1000).toISOString() : null,
  });
});
