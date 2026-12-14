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

  // Refund of a one-time payment: mark it refunded and end the Pro time it paid for.
  const refund = evt.payload?.refund?.entity;
  if (refund && (evt.event === 'refund.processed' || evt.event === 'refund.created')) {
    const rows = await sb(`/rest/v1/payments?razorpay_payment_id=eq.${encodeURIComponent(refund.payment_id)}&select=*`);
    const row = rows[0];
    if (row) {
      await sb(`/rest/v1/payments?razorpay_payment_id=eq.${encodeURIComponent(refund.payment_id)}`, { method: 'PATCH', body: { status: 'refunded' } });
      if (row.user_id && row.status !== 'refunded') {
        const now = new Date().toISOString();
        if (row.plan === 'taxpro') await patchProfile(row.user_id, { tax_pro_until: now });
        else if (row.plan === 'ca_monthly') await patchProfile(row.user_id, { ca_until: now, comp_until: null });
        else {
          await patchProfile(row.user_id, { sub_status: 'refunded', current_period_end: now });
          if (String(row.plan || '').startsWith('family')) {
            try { await sb(`/rest/v1/profiles?family_owner=eq.${encodeURIComponent(row.user_id)}`, { method: 'PATCH', body: { comp_until: now } }); } catch (e) { console.error(e); }
          }
        }
      }
    }
  }

  send(res, 200, { ok: true });
});
