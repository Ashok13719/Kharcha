// Public pay page data for one split share. No sign-in: the link itself is the key (10 random characters).
// GET ?c=CODE → what the friend needs to pay. POST {c, action:'claim'} → friend says "I've paid".
import { send, jsonBody, sb, route } from './_lib.js';

const ok = c => /^[A-Za-z0-9]{10}$/.test(c || '');

export default route(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const body = req.method === 'POST' ? await jsonBody(req) : {};
  const c = String(body.c || url.searchParams.get('c') || '');
  if (!ok(c)) return send(res, 404, { error: 'This payment link is not valid.' });
  const [r] = await sb(`/rest/v1/pay_links?code=eq.${encodeURIComponent(c)}&select=payee_name,upi,title,person_name,amount,status,created_at`);
  if (!r) return send(res, 404, { error: 'This payment link has been removed or is not valid.' });
  if (req.method === 'POST' && body.action === 'claim') {
    if (r.status !== 'paid' && r.status !== 'claimed') {
      await sb(`/rest/v1/pay_links?code=eq.${encodeURIComponent(c)}`, { method: 'PATCH', body: { status: 'claimed', claimed_at: new Date().toISOString() } });
      r.status = 'claimed';
    }
  }
  res.setHeader('Cache-Control', 'no-store');
  send(res, 200, { ok: true, ...r, amount: Number(r.amount) });
}, ['GET', 'POST']);
