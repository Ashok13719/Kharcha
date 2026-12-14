// Razorpay Standard Checkout, step 1: create an order for a one-time payment.
// The amount is decided here from the plan, never taken from the browser.
import { env, send, jsonBody, currentUser, getProfile, rzp, prices, route } from './_lib.js';

const DAYS = { monthly: 30, yearly: 365 };

export default route(async (req, res) => {
  const u = await currentUser(req);
  if (!u) return send(res, 401, { error: 'Please sign in again.' });

  const { plan } = await jsonBody(req);
  if (!DAYS[plan]) return send(res, 400, { error: 'Choose the monthly or yearly plan.' });

  const amount = Math.round(prices()[plan] * 100);               // rupees → paise
  if (!Number.isInteger(amount) || amount < 100) return send(res, 400, { error: 'Amount must be at least ₹1.' });

  const p = await getProfile(u.id);
  try {
    const order = await rzp('/orders', {
      method: 'POST',
      body: {
        amount,
        currency: 'INR',
        receipt: `kh_${u.id.slice(0, 8)}_${Date.now()}`.slice(0, 40),
        notes: { user_id: u.id, email: u.email, plan },
      },
    });
    send(res, 200, {
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key: env('RAZORPAY_KEY_ID'),
      email: u.email,
      name: p?.name || '',
      plan,
    });
  } catch (e) {
    console.error('create-order', e);
    if (e.status === 401) return send(res, 401, { error: 'Payments are not set up correctly. Please contact support.' });
    send(res, 500, { error: 'Could not start the payment. Please try again.' });
  }
});
