// Razorpay → your server. Keeps subscriptions in sync (renewals, failures, cancellations) and records payments.
// In Razorpay Dashboard → Settings → Webhooks, point to https://YOUR-DOMAIN/api/webhook
// and tick: subscription.authenticated, subscription.activated, subscription.charged, subscription.pending,
// subscription.halted, subscription.cancelled, subscription.completed, subscription.updated, payment.failed
import { env, send, rawBody, sb, patchProfile, hmac, safeEqual, subToProfile, route } from './_lib.js';

export default route(async (req, res) => {
  const raw = await rawBody(req);
  const sig = req.headers['x-razorpay-signature'];
  if (!safeEqual(hmac(env('RAZORPAY_WEBHOOK_SECRET'), raw), sig)) return send(res, 400, { error: 'Bad signature' });

  const evt = JSON.parse(raw);
  const sub = evt.payload?.subscription?.entity;
  const pay = evt.payload?.payment?.entity;

  let userId = sub?.notes?.user_id || pay?.notes?.user_id || null;
  const subId = sub?.id || pay?.subscription_id || null;
  if (!userId && subId) {
    const rows = await sb(`/rest/v1/profiles?sub_id=eq.${encodeURIComponent(subId)}&select=id`);
    userId = rows[0]?.id || null;
  }

  if (sub && userId) {
    const patch = subToProfile(sub);
    if (evt.event === 'subscription.cancelled') patch.cancel_at_period_end = false;
    await patchProfile(userId, patch);
  }

  if (pay && (evt.event === 'subscription.charged' || evt.event === 'payment.failed' || evt.event === 'payment.captured')) {
    await sb('/rest/v1/payments?on_conflict=razorpay_payment_id', {
      method: 'POST',
      headers: { prefer: 'resolution=merge-duplicates' },
      body: [{
        user_id: userId,
        razorpay_payment_id: pay.id,
        sub_id: subId,
        amount: (pay.amount || 0) / 100,
        currency: pay.currency || 'INR',
        status: pay.status,
        created_at: pay.created_at ? new Date(pay.created_at * 1000).toISOString() : new Date().toISOString(),
      }],
    });
  }

  send(res, 200, { ok: true });
});
