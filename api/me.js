// Family plan, referrals and the CA plan. One endpoint with actions (keeps the number of serverless functions low).
import { send, jsonBody, currentUser, getProfile, patchProfile, sb, route,
  FAMILY_MAX, live, paidLive, code, cleanEmail, isEmail, lifetimeLeft } from './_lib.js';

const q = encodeURIComponent;
const isFamilyOwner = p => !!p && String(p.plan || '').startsWith('family') && paidLive(p);
const pub = p => ({ id: p.id, email: p.email, name: p.name || '' });

async function ensureRefCode(p) {
  if (p.ref_code) return p.ref_code;
  for (let i = 0; i < 5; i++) {
    const c = code(6);
    try { const [r] = await patchProfile(p.id, { ref_code: c }); if (r?.ref_code) return r.ref_code; } catch (e) { /* taken, try again */ }
  }
  return null;
}

async function state(me) {
  const out = { lifetimeLeft: await lifetimeLeft() };
  // family
  const fam = { role: null, owner: null, members: [], invites: [], invitedBy: [] };
  if (isFamilyOwner(me)) {
    fam.role = 'owner';
    fam.members = (await sb(`/rest/v1/profiles?family_owner=eq.${q(me.id)}&select=id,email,name`)).map(pub);
    fam.invites = (await sb(`/rest/v1/family_invites?owner=eq.${q(me.id)}&select=email,created_at&order=created_at`)).map(r => r.email);
  } else if (me.family_owner) {
    const o = await getProfile(me.family_owner);
    if (o) { fam.role = 'member'; fam.owner = pub(o); fam.until = o.current_period_end; fam.ownerPlan = o.plan; }
  }
  if (!fam.role && me.email) {
    const inv = await sb(`/rest/v1/family_invites?email=eq.${q(cleanEmail(me.email))}&select=owner`);
    for (const i of inv) { const o = await getProfile(i.owner); if (o && isFamilyOwner(o)) fam.invitedBy.push(pub(o)); }
  }
  out.family = fam;
  // referral
  out.referral = { code: await ensureRefCode(me), rewards: me.ref_count || 0 };
  try { out.referral.joined = (await sb(`/rest/v1/profiles?referred_by=eq.${q(me.id)}&select=id,ref_rewarded`)).length; } catch (e) { out.referral.joined = 0; }
  // CA
  out.ca = { active: live(me.ca_until), until: me.ca_until, code: me.ca_code, name: me.ca_name, hasKey: !!me.ca_pub };
  out.sent = (await sb(`/rest/v1/ca_shares?client=eq.${q(me.id)}&select=ca,tax_year,created_at`));
  for (const s of out.sent) { const c = await getProfile(s.ca); s.ca_name = c?.ca_name || 'Your CA'; s.ca_code = c?.ca_code; delete s.ca; }
  return out;
}

export default route(async (req, res) => {
  const u = await currentUser(req);
  if (!u) return send(res, 401, { error: 'Please sign in again.' });
  const me = await getProfile(u.id);
  if (!me) return send(res, 404, { error: 'Account not found.' });
  const b = await jsonBody(req);
  const ok = async extra => send(res, 200, { ok: true, ...(extra || {}), state: await state(await getProfile(u.id)) });

  switch (b.action) {
    case 'state': return send(res, 200, { ok: true, state: await state(me) });

    /* ---------- family ---------- */
    case 'family_invite': {
      if (!isFamilyOwner(me)) return send(res, 403, { error: 'Invites need an active Family plan.' });
      const email = cleanEmail(b.email);
      if (!isEmail(email)) return send(res, 400, { error: 'Enter a valid email address.' });
      if (email === cleanEmail(me.email)) return send(res, 400, { error: "That's your own email. You're already on the plan." });
      const members = await sb(`/rest/v1/profiles?family_owner=eq.${q(me.id)}&select=id,email`);
      const invites = await sb(`/rest/v1/family_invites?owner=eq.${q(me.id)}&select=email`);
      if (members.some(m => cleanEmail(m.email) === email) || invites.some(i => i.email === email)) return send(res, 400, { error: 'This person is already invited.' });
      if (members.length + invites.length >= FAMILY_MAX) return send(res, 400, { error: `The Family plan covers you and ${FAMILY_MAX} others. Remove someone to invite a new person.` });
      await sb('/rest/v1/family_invites', { method: 'POST', body: [{ owner: me.id, email }] });
      return ok();
    }
    case 'family_cancel_invite': {
      await sb(`/rest/v1/family_invites?owner=eq.${q(me.id)}&email=eq.${q(cleanEmail(b.email))}`, { method: 'DELETE' });
      return ok();
    }
    case 'family_remove': {
      const m = await getProfile(String(b.member_id || ''));
      if (!m || m.family_owner !== me.id) return send(res, 404, { error: 'That person is not on your plan.' });
      await patchProfile(m.id, { family_owner: null, comp_until: null });
      return ok();
    }
    case 'family_accept': {
      if (me.family_owner) return send(res, 400, { error: "You're already on a Family plan." });
      const owner = await getProfile(String(b.owner || ''));
      const inv = owner ? await sb(`/rest/v1/family_invites?owner=eq.${q(owner.id)}&email=eq.${q(cleanEmail(me.email))}&select=email`) : [];
      if (!owner || !inv.length) return send(res, 404, { error: 'This invitation is no longer available.' });
      if (!isFamilyOwner(owner)) return send(res, 400, { error: "This Family plan isn't active right now. Ask the person who invited you to renew it." });
      const members = await sb(`/rest/v1/profiles?family_owner=eq.${q(owner.id)}&select=id`);
      if (members.length >= FAMILY_MAX) return send(res, 400, { error: 'This Family plan is already full.' });
      const until = live(me.comp_until) && me.comp_until > owner.current_period_end ? me.comp_until : owner.current_period_end;
      await patchProfile(me.id, { family_owner: owner.id, comp_until: until });
      await sb(`/rest/v1/family_invites?email=eq.${q(cleanEmail(me.email))}`, { method: 'DELETE' });
      return ok({ joined: pub(owner) });
    }
    case 'family_decline': {
      await sb(`/rest/v1/family_invites?email=eq.${q(cleanEmail(me.email))}${b.owner ? '&owner=eq.' + q(b.owner) : ''}`, { method: 'DELETE' });
      return ok();
    }
    case 'family_leave': {
      if (!me.family_owner) return send(res, 400, { error: "You're not on a Family plan." });
      await patchProfile(me.id, { family_owner: null, comp_until: null });
      return ok();
    }

    /* ---------- referral ---------- */
    case 'ref_claim': {
      const c = String(b.code || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{4,10}$/.test(c)) return send(res, 400, { error: 'That invite code is not valid.' });
      if (me.referred_by) return send(res, 200, { ok: true, already: true });
      if (Date.now() - new Date(me.created_at).getTime() > 3 * 864e5) return send(res, 400, { error: 'Invite codes work only for new accounts.' });
      const [r] = await sb(`/rest/v1/profiles?ref_code=eq.${q(c)}&select=id`);
      if (!r || r.id === me.id) return send(res, 400, { error: 'That invite code is not valid.' });
      await patchProfile(me.id, { referred_by: r.id, trial_ends_at: new Date(new Date(me.trial_ends_at).getTime() + 7 * 864e5).toISOString() });
      return ok({ bonusDays: 7 });
    }

    /* ---------- CA plan ---------- */
    case 'ca_setup': {
      if (!live(me.ca_until)) return send(res, 403, { error: 'Start the CA plan first.' });
      const name = String(b.name || '').trim().slice(0, 80);
      if (name.length < 2) return send(res, 400, { error: 'Enter the name clients know you by.' });
      const patch = { ca_name: name };
      if (b.pub && (!me.ca_pub || b.reset)) {
        const k = b.pub;
        if (k.kty !== 'RSA' || typeof k.n !== 'string' || k.n.length < 300 || k.e !== 'AQAB') return send(res, 400, { error: 'Bad key.' });
        patch.ca_pub = { kty: 'RSA', n: k.n, e: k.e, alg: 'RSA-OAEP-256', ext: true, key_ops: ['encrypt'] };
      }
      if (b.reset && me.ca_pub) await sb(`/rest/v1/ca_shares?ca=eq.${q(me.id)}`, { method: 'DELETE' });   // old summaries can't be opened with a new key
      if (!me.ca_code) {
        for (let i = 0; i < 5; i++) { try { const [r] = await patchProfile(me.id, { ...patch, ca_code: 'CA' + code(5) }); if (r?.ca_code) return ok(); } catch (e) { /* retry */ } }
        return send(res, 500, { error: 'Could not create a CA code. Try again.' });
      }
      await patchProfile(me.id, patch);
      return ok();
    }
    case 'ca_lookup': {
      const c = String(b.code || '').trim().toUpperCase();
      const [ca] = /^CA[A-Z0-9]{5}$/.test(c) ? await sb(`/rest/v1/profiles?ca_code=eq.${q(c)}&select=id,ca_name,ca_pub,ca_until`) : [];
      if (!ca || !ca.ca_pub) return send(res, 404, { error: "No CA uses that code. Check it with your CA." });
      if (!live(ca.ca_until)) return send(res, 400, { error: "This CA's Kharcha account isn't active right now." });
      if (ca.id === me.id) return send(res, 400, { error: "That's your own CA code." });
      return send(res, 200, { ok: true, name: ca.ca_name, pub: ca.ca_pub });
    }
    case 'ca_send': {
      const c = String(b.code || '').trim().toUpperCase();
      const [ca] = /^CA[A-Z0-9]{5}$/.test(c) ? await sb(`/rest/v1/profiles?ca_code=eq.${q(c)}&select=id,ca_until`) : [];
      if (!ca || !live(ca.ca_until)) return send(res, 404, { error: "No active CA uses that code." });
      const ty = Number(b.tax_year);
      const blob = b.blob;
      if (!Number.isInteger(ty) || ty < 2000 || ty > 2100) return send(res, 400, { error: 'Bad tax year.' });
      if (!blob || typeof blob.k !== 'string' || typeof blob.iv !== 'string' || typeof blob.ct !== 'string' || JSON.stringify(blob).length > 400000) return send(res, 400, { error: 'The summary could not be sent.' });
      await sb('/rest/v1/ca_shares?on_conflict=ca,client,tax_year', {
        method: 'POST', headers: { prefer: 'resolution=merge-duplicates' },
        body: [{ ca: ca.id, client: me.id, tax_year: ty, client_name: me.name || '', client_email: me.email, blob: { k: blob.k, iv: blob.iv, ct: blob.ct }, created_at: new Date().toISOString() }],
      });
      return ok();
    }
    case 'ca_withdraw': {
      const c = String(b.code || '').trim().toUpperCase();
      const [ca] = await sb(`/rest/v1/profiles?ca_code=eq.${q(c)}&select=id`);
      if (ca) await sb(`/rest/v1/ca_shares?ca=eq.${q(ca.id)}&client=eq.${q(me.id)}&tax_year=eq.${q(Number(b.tax_year))}`, { method: 'DELETE' });
      return ok();
    }
    case 'ca_inbox': {
      if (!me.ca_code) return send(res, 403, { error: 'This account is not set up as a CA.' });
      const rows = await sb(`/rest/v1/ca_shares?ca=eq.${q(me.id)}&select=client,tax_year,client_name,client_email,blob,created_at&order=created_at.desc&limit=500`);
      return send(res, 200, { ok: true, shares: rows, active: live(me.ca_until) });
    }
    case 'ca_delete': {
      await sb(`/rest/v1/ca_shares?ca=eq.${q(me.id)}&client=eq.${q(String(b.client || ''))}&tax_year=eq.${q(Number(b.tax_year))}`, { method: 'DELETE' });
      return send(res, 200, { ok: true });
    }
    /* ---------- split bills: UPI pay links ---------- */
    case 'split_create': {
      const upi = String(b.upi || '').trim();
      const payee = String(b.payee_name || '').trim().slice(0, 60);
      const title = String(b.title || '').trim().slice(0, 60);
      const people = Array.isArray(b.people) ? b.people.slice(0, 20) : [];
      if (!/^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,63}$/.test(upi)) return send(res, 400, { error: 'Enter a valid UPI ID, like name@okhdfcbank.' });
      if (payee.length < 2) return send(res, 400, { error: 'Enter your name as friends know you.' });
      if (title.length < 2) return send(res, 400, { error: 'Say what the bill was for.' });
      if (!people.length) return send(res, 400, { error: 'Add at least one person.' });
      const grp = code(8), rows = [];
      for (const p of people) {
        const name = String(p.name || '').trim().slice(0, 40), amount = Math.round(Number(p.amount) * 100) / 100;
        if (name.length < 1) return send(res, 400, { error: 'Every person needs a name.' });
        if (!(amount >= 1 && amount <= 100000)) return send(res, 400, { error: `${name}'s share must be between ₹1 and ₹1,00,000.` });
        rows.push({ code: code(10), grp, owner: me.id, payee_name: payee, upi, title, person_name: name, amount, status: 'open' });
      }
      await sb('/rest/v1/pay_links', { method: 'POST', body: rows });
      return send(res, 200, { ok: true, grp, links: rows.map(r => ({ code: r.code, person_name: r.person_name, amount: r.amount })) });
    }
    case 'split_list': {
      const rows = await sb(`/rest/v1/pay_links?owner=eq.${q(me.id)}&select=code,grp,title,person_name,amount,status,upi,payee_name,claimed_at,paid_at,created_at&order=created_at.desc&limit=300`);
      return send(res, 200, { ok: true, links: rows.map(r => ({ ...r, amount: Number(r.amount) })) });
    }
    case 'split_mark': {
      const st = b.status === 'paid' ? 'paid' : 'open';
      await sb(`/rest/v1/pay_links?owner=eq.${q(me.id)}&code=eq.${q(String(b.code || ''))}`, { method: 'PATCH', body: { status: st, paid_at: st === 'paid' ? new Date().toISOString() : null, ...(st === 'open' ? { claimed_at: null } : {}) } });
      return send(res, 200, { ok: true });
    }
    case 'split_delete': {
      await sb(`/rest/v1/pay_links?owner=eq.${q(me.id)}&grp=eq.${q(String(b.grp || ''))}`, { method: 'DELETE' });
      return send(res, 200, { ok: true });
    }
    default: return send(res, 400, { error: 'Unknown action.' });
  }
});
