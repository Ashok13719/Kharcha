// Called by the browser right after Razorpay Checkout succeeds. Verifies the signature and unlocks the account.
import { env, send, jsonBody, currentUser, getProfile, patchProfile, rzp, hmac, safeEqual, subToProfile, route } from './_lib.js';

export default route(async (req, res) => {
  const u = await currentUser(req);
  if (!u) return send(res, 401, { error: 'Please sign in again.' });
  const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature } = await jsonBody(req);
  const p = await getProfile(u.id);
  if (!p || p.sub_id !== razorpay_subscription_id) return send(res, 400, { error: 'This payment does not match your account.' });

  const expected = hmac(env('RAZORPAY_KEY_SECRET'), `${razorpay_payment_id}|${razorpay_subscription_id}`);
  if (!safeEqual(expected, razorpay_signature)) return send(res, 400, { error: 'Payment could not be verified.' });

  const s = await rzp('/subscriptions/' + encodeURIComponent(razorpay_subscription_id));
  const [updated] = await patchProfile(u.id, subToProfile(s));
  send(res, 200, { profile: updated });
});
