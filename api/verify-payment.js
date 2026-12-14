// Razorpay Standard Checkout, step 3: verify the payment signature, then unlock what was bought.
// Signature = HMAC-SHA256(order_id + "|" + payment_id, KEY_SECRET).
import { env, send, jsonBody, currentUser, getProfile, patchProfile, sb, rzp, hmac, safeEqual, route,
  PLANS, LIFETIME_END, later, live, paidLive } from './_lib.js';

const MAX_REF_REWARDS = 12;

export default route(async (req, res) => {
  const u = await currentUser(req);
  if (!u) return send(res, 401, { error: 'Please sign in again.' });

  const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = await jsonBody(req);
  if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
    return send(res, 400, { error: 'Payment details are missing.' });
  }

  const expected = hmac(env('RAZORPAY_KEY_SECRET'), `${razorpay_order_id}|${razorpay_payment_id}`);
  if (!safeEqual(expected, razorpay_signature)) return send(res, 400, { error: 'Payment could not be verified.' });

  // The order must belong to this user, and the payment must be for this order.
  const order = await rzp('/orders/' + encodeURIComponent(razorpay_order_id));
  if (order?.notes?.user_id !== u.id) return send(res, 400, { error: 'This payment does not match your account.' });
  const plan = PLANS[order.notes.plan] ? order.notes.plan : 'monthly';
  const P = PLANS[plan];
  let pay = await rzp('/payments/' + encodeURIComponent(razorpay_payment_id));
  if (pay.order_id !== razorpay_order_id) return send(res, 400, { error: 'This payment does not match the order.' });
  if (pay.amount !== order.amount || pay.currency !== order.currency) return send(res, 400, { error: 'The amount paid does not match the plan price.' });

  // "authorized" = the bank has only blocked the money. Collect it now; only a "captured" payment unlocks anything.
  if (pay.status === 'authorized') {
    try { pay = await rzp(`/payments/${encodeURIComponent(pay.id)}/capture`, { method: 'POST', body: { amount: pay.amount, currency: pay.currency } }); }
    catch (e) { console.error('capture', e); }
  }
  if (pay.status !== 'captured') {
    return send(res, 402, { error: 'Your payment has not been completed yet. If money was taken, it will be returned to you automatically by your bank.' });
  }

  // Record the payment once. If it was already recorded, don't grant anything twice.
  const seen = await sb(`/rest/v1/payments?razorpay_payment_id=eq.${encodeURIComponent(pay.id)}&select=id`);
  if (!seen.length) {
    const row = { user_id: u.id, razorpay_payment_id: pay.id, sub_id: order.id, amount: pay.amount / 100, currency: pay.currency, status: 'captured', plan };
    try { await sb('/rest/v1/payments', { method: 'POST', body: [row] }); }
    catch (e) { delete row.plan; await sb('/rest/v1/payments', { method: 'POST', body: [row] }); }   // database not updated yet

    const p = await getProfile(u.id);
    if (P.addon) {
      await patchProfile(u.id, { tax_pro_until: later(p.tax_pro_until, 365) });
    } else if (P.ca) {
      const until = later(p.ca_until, P.days);
      await patchProfile(u.id, { ca_until: until, comp_until: live(p.comp_until) && p.comp_until > until ? p.comp_until : until });
    } else {
      const end = P.lifetime ? LIFETIME_END
        : new Date(Math.max(Date.now(), paidLive(p) && p.current_period_end ? new Date(p.current_period_end).getTime() : 0) + P.days * 864e5).toISOString();
      await patchProfile(u.id, { plan, sub_id: null, sub_status: 'active', cancel_at_period_end: false, current_period_end: end });
      // Family members get access for exactly as long as the owner's plan runs.
      if (P.family) {
        try { await sb(`/rest/v1/profiles?family_owner=eq.${encodeURIComponent(u.id)}`, { method: 'PATCH', body: { comp_until: end } }); }
        catch (e) { console.error('family extend', e); }
      }
    }

    // Referral: the first time a referred friend pays for a plan, the person who invited them gets a free month.
    if (!P.addon && p.referred_by && !p.ref_rewarded) {
      try {
        await patchProfile(u.id, { ref_rewarded: true });
        const r = await getProfile(p.referred_by);
        if (r && (r.ref_count || 0) < MAX_REF_REWARDS) {
          const patch = { ref_count: (r.ref_count || 0) + 1 };
          if (r.plan === 'lifetime' && live(r.current_period_end)) { /* already has everything */ }
          else if (paidLive(r) && r.current_period_end) patch.current_period_end = new Date(new Date(r.current_period_end).getTime() + 30 * 864e5).toISOString();
          else patch.comp_until = later(r.comp_until, 30);
          await patchProfile(r.id, patch);
        }
      } catch (e) { console.error('referral reward', e); }
    }
  }
  send(res, 200, { ok: true, plan, profile: await getProfile(u.id) });
});
