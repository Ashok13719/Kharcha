// Razorpay Standard Checkout, step 3: verify the payment signature, then unlock Pro.
// Signature = HMAC-SHA256(order_id + "|" + payment_id, KEY_SECRET).
import { env, send, jsonBody, currentUser, getProfile, patchProfile, sb, rzp, hmac, safeEqual, route } from './_lib.js';

const DAYS = { monthly: 30, yearly: 365 };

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
  const plan = DAYS[order.notes.plan] ? order.notes.plan : 'monthly';
  let pay = await rzp('/payments/' + encodeURIComponent(razorpay_payment_id));
  if (pay.order_id !== razorpay_order_id) return send(res, 400, { error: 'This payment does not match the order.' });
  if (pay.amount !== order.amount || pay.currency !== order.currency) return send(res, 400, { error: 'The amount paid does not match the plan price.' });

  // "authorized" = the bank has only blocked the money. Collect it now, so nobody gets Pro for a payment
  // that would later be released back to them. Only a fully "captured" payment unlocks Pro.
  if (pay.status === 'authorized') {
    try { pay = await rzp(`/payments/${encodeURIComponent(pay.id)}/capture`, { method: 'POST', body: { amount: pay.amount, currency: pay.currency } }); }
    catch (e) { console.error('capture', e); }
  }
  if (pay.status !== 'captured') {
    return send(res, 402, { error: 'Your payment has not been completed yet. If money was taken, it will be returned to you automatically by your bank.' });
  }

  // Record the payment once. If it was already recorded, don't extend access twice.
  const seen = await sb(`/rest/v1/payments?razorpay_payment_id=eq.${encodeURIComponent(pay.id)}&select=id`);
  if (!seen.length) {
    await sb('/rest/v1/payments', {
      method: 'POST',
      body: [{ user_id: u.id, razorpay_payment_id: pay.id, sub_id: order.id, amount: pay.amount / 100, currency: pay.currency, status: 'captured' }],
    });
    const p = await getProfile(u.id);
    const current = p?.sub_status === 'active' && p.current_period_end ? new Date(p.current_period_end).getTime() : 0;
    const from = Math.max(Date.now(), current);
    await patchProfile(u.id, {
      plan,
      sub_id: null,
      sub_status: 'active',
      cancel_at_period_end: false,
      current_period_end: new Date(from + DAYS[plan] * 864e5).toISOString(),
    });
  }
  send(res, 200, { ok: true, profile: await getProfile(u.id) });
});
