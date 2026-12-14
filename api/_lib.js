// Shared helpers for the serverless API. Files starting with "_" are not routes on Vercel.
import crypto from 'node:crypto';

// Alternative names set by the Supabase ↔ Vercel integration.
const ALIASES = {
  SUPABASE_URL: ['NEXT_PUBLIC_SUPABASE_URL'],
  SUPABASE_ANON_KEY: ['NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_PUBLISHABLE_KEY', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'],
  SUPABASE_SERVICE_ROLE_KEY: ['SUPABASE_SECRET_KEY'],
};
export const env = (k, fallback) => {
  let v = process.env[k];
  for (const a of ALIASES[k] || []) if (v === undefined || v === '') v = process.env[a];
  if (v === undefined || v === '') {
    if (fallback !== undefined) return fallback;
    throw new Error(`Server is missing the ${k} setting`);
  }
  return v;
};

export async function rawBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(typeof c === 'string' ? Buffer.from(c) : c);
  return Buffer.concat(chunks).toString('utf8');
}
export async function jsonBody(req) {
  const r = await rawBody(req);
  try { return r ? JSON.parse(r) : {}; } catch { return {}; }
}

export function send(res, code, obj) {
  res.statusCode = code;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(obj));
}

const sbUrl = () => env('SUPABASE_URL').replace(/\/$/, '');

// Supabase REST call with the service-role key (bypasses row level security — server only!)
// New-style keys (sb_secret_…, sb_publishable_…) are not JWTs: send them only as apikey.
export const adminHeaders = () => {
  const key = env('SUPABASE_SERVICE_ROLE_KEY');
  return key.startsWith('sb_') ? { apikey: key } : { apikey: key, authorization: 'Bearer ' + key };
};
export async function sb(path, { method = 'GET', body, headers = {} } = {}) {
  const r = await fetch(sbUrl() + path, {
    method,
    headers: { ...adminHeaders(), 'content-type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`Database error ${r.status}: ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}

// Who is calling? Verifies the user's Supabase access token.
export async function currentUser(req) {
  const tok = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!tok) return null;
  const r = await fetch(sbUrl() + '/auth/v1/user', {
    headers: { apikey: env('SUPABASE_ANON_KEY'), authorization: 'Bearer ' + tok },
  });
  return r.ok ? r.json() : null;
}

export async function getProfile(id) {
  const rows = await sb(`/rest/v1/profiles?id=eq.${encodeURIComponent(id)}&select=*`);
  return rows[0] || null;
}
export async function patchProfile(id, patch) {
  return sb(`/rest/v1/profiles?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH', body: patch, headers: { prefer: 'return=representation' },
  });
}

// Razorpay REST call
export async function rzp(path, { method = 'GET', body } = {}) {
  const auth = Buffer.from(env('RAZORPAY_KEY_ID') + ':' + env('RAZORPAY_KEY_SECRET')).toString('base64');
  const r = await fetch('https://api.razorpay.com/v1' + path, {
    method,
    headers: { authorization: 'Basic ' + auth, 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const err = new Error(j?.error?.description || `Razorpay error ${r.status}`);
    err.status = r.status;
    throw err;
  }
  return j;
}

export const hmac = (secret, data) => crypto.createHmac('sha256', secret).update(data).digest('hex');
export const safeEqual = (a, b) => {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

// Razorpay subscription → profile columns
export function subToProfile(s) {
  return {
    sub_id: s.id,
    sub_status: s.status,
    plan: s.plan_id === process.env.RAZORPAY_PLAN_YEARLY ? 'yearly' : 'monthly',
    current_period_end: s.current_end ? new Date(s.current_end * 1000).toISOString() : null,
  };
}

export const prices = () => ({
  monthly: Number(env('PRICE_MONTHLY', '49')),
  yearly: Number(env('PRICE_YEARLY', '399')),
  family_monthly: Number(env('PRICE_FAMILY_MONTHLY', '99')),
  family_yearly: Number(env('PRICE_FAMILY_YEARLY', '799')),
  lifetime: Number(env('PRICE_LIFETIME', '999')),
  taxpro: Number(env('PRICE_TAXPRO', '199')),
  ca_monthly: Number(env('PRICE_CA_MONTHLY', '499')),
});

// What each plan unlocks. Amounts always come from prices() on the server, never from the browser.
export const PLANS = {
  monthly: { days: 30, name: 'Kharcha Pro, 1 month' },
  yearly: { days: 365, name: 'Kharcha Pro, 1 year', taxpro: true },
  family_monthly: { days: 30, family: true, name: 'Kharcha Family, 1 month' },
  family_yearly: { days: 365, family: true, taxpro: true, name: 'Kharcha Family, 1 year' },
  lifetime: { lifetime: true, taxpro: true, name: 'Kharcha Pro for life' },
  taxpro: { addon: true, name: 'Tax Pro for 1 year' },
  ca_monthly: { days: 30, ca: true, name: 'Kharcha for CAs, 1 month' },
};
export const LIFETIME_CAP = () => Number(env('LIFETIME_CAP', '500'));
export const FAMILY_MAX = 3;            // members besides the owner
export const LIFETIME_END = '2099-12-31T00:00:00.000Z';
export const later = (from, days) => new Date(Math.max(Date.now(), from ? new Date(from).getTime() : 0) + days * 864e5).toISOString();
export const live = d => !!d && new Date(d).getTime() > Date.now();
export const paidLive = p => !!p && ['active', 'authenticated'].includes(p.sub_status) && (!p.current_period_end || live(p.current_period_end));

// How many Lifetime deals are left. Returns null if it can't be counted.
export async function lifetimeLeft() {
  try {
    const rows = await sb('/rest/v1/payments?plan=eq.lifetime&status=eq.captured&select=id&limit=5000');
    return Math.max(0, LIFETIME_CAP() - rows.length);
  } catch (e) { return null; }
}

// Short codes people can type: no 0/O or 1/I.
export const code = (n = 6) => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; const b = crypto.randomBytes(n); for (const x of b) s += a[x % a.length]; return s; };
export const cleanEmail = e => String(e || '').trim().toLowerCase();
export const isEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 200;

export function route(fn, methods = ['POST']) {
  return async (req, res) => {
    try {
      if (!methods.includes(req.method)) return send(res, 405, { error: 'Method not allowed' });
      await fn(req, res);
    } catch (e) {
      console.error(e);
      send(res, 500, { error: e.message || 'Something went wrong' });
    }
  };
}
