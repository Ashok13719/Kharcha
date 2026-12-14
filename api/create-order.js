// Razorpay Standard Checkout, step 1: create an order for a one-time payment.
// The amount is decided here from the plan, never taken from the browser.
import { env, send, jsonBody, currentUser, getProfile, rzp, prices, PLANS, lifetimeLeft, live, route } from './_lib.js';

export default route(async (req, res) => {
  const u = await currentUser(req);
  if (!u) return send(res, 401, { error: 'Please sign in again.' });

  const { plan } = await jsonBody(req);
  const P = PLANS[plan];
  if (!P) return send(res, 400, { error: 'Choose a plan.' });

  const amount = Math.round(prices()[plan] * 100);               // rupees → paise
  if (!Number.isInteger(amount) || amount < 100) return send(res, 400, { error: 'Amount must be at least ₹1.' });

  const p = await getProfile(u.id);
  const lifetime = p?.plan === 'lifetime' && live(p.current_period_end);
  if (lifetime && (P.days || P.lifetime) && !P.ca) return send(res, 400, { error: 'You already have Kharcha Pro for life. Nothing more to pay.' });
  if (P.addon && (lifetime || (['yearly', 'family_yearly'].includes(p?.plan) && live(p?.current_period_end)))) return send(res, 400, { error: 'Tax Pro is already included in your plan.' });
  if (P.lifetime) {
    const left = await lifetimeLeft();
    if (left === 0) return send(res, 410, { error: 'The Lifetime deal has sold out. The yearly plan is the next best value.' });
  }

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
      description: P.name,
    });
  } catch (e) {
    console.error('create-order', e);
    if (e.status === 401) return send(res, 401, { error: 'Payments are not set up correctly. Please contact support.' });
    send(res, 500, { error: 'Could not start the payment. Please try again.' });
  }
});
