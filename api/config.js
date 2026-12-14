// Public settings the browser needs. Never put secret keys here.
import { env, send, prices, lifetimeLeft, LIFETIME_CAP, route } from './_lib.js';

export default route(async (req, res) => {
  send(res, 200, {
    supabaseUrl: env('SUPABASE_URL'),
    supabaseAnonKey: env('SUPABASE_ANON_KEY'),
    razorpayKeyId: env('RAZORPAY_KEY_ID', ''),
    prices: prices(),
    trialDays: 7,
    lifetimeLeft: await lifetimeLeft(),
    lifetimeCap: LIFETIME_CAP(),
  });
}, ['GET']);
