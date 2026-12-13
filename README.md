# Kharcha: expense tracker SaaS

A website with a 7-day free trial and paid plans (₹49/month or ₹399/year) through Razorpay.

| Page | What it is |
|---|---|
| `/` | Landing page: features, pricing, FAQ |
| `/app` | The tracker: sign-up, login, trial, paywall, account, cloud sync |
| `/admin` | Admin panel: MRR, sign-ups, revenue, funnel, user actions |
| `/terms` `/privacy` `/refund` `/contact` | Policy pages Razorpay requires before activating your account |
| `/api/*` | Serverless functions: config, subscribe, verify, webhook, cancel, account, admin |

Stack: static HTML + Vercel serverless functions (Node 20, no dependencies) + Supabase (Postgres, sign-in) + Razorpay Subscriptions.

## Go-live checklist

### 1. Supabase (database and sign-in), free tier
1. Create a project at supabase.com. Pick the **Mumbai (ap-south-1)** region.
2. **SQL Editor → New query**: paste all of `supabase/schema.sql` and click **Run**.
3. **Authentication → URL Configuration**: set Site URL to `https://YOUR-DOMAIN` and add `https://YOUR-DOMAIN/app` to Redirect URLs.
4. **Project Settings → API**: you'll need the Project URL, the `anon` public key and the `service_role` secret key.

### 2. Razorpay
1. Sign up at razorpay.com. Test Mode works straight away. Live Mode needs KYC (PAN, bank account, and this website with its policy pages).
2. **Subscriptions → Plans → Create plan**:
   - Monthly: ₹49, every 1 month
   - Yearly: ₹399, every 1 year
   Copy both plan IDs (`plan_...`).
3. **Account & Settings → API Keys → Generate key**: Key ID and Key Secret.
4. **Webhooks → Add**: URL `https://YOUR-DOMAIN/api/webhook`, choose a secret, and tick all `subscription.*` events plus `payment.failed`.

### 3. Vercel (hosting), free tier
Import this repository, then add these **Environment Variables**:

| Name | Value |
|---|---|
| `SUPABASE_URL` | Supabase Project URL |
| `SUPABASE_ANON_KEY` | Supabase anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service_role key (secret, keep it on the server only) |
| `RAZORPAY_KEY_ID` | Razorpay Key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay Key Secret |
| `RAZORPAY_WEBHOOK_SECRET` | The secret you typed for the webhook |
| `RAZORPAY_PLAN_MONTHLY` | Monthly plan ID |
| `RAZORPAY_PLAN_YEARLY` | Yearly plan ID |
| `PRICE_MONTHLY` / `PRICE_YEARLY` | Optional display prices (default 49 / 399). Keep them equal to the Razorpay plans |

Deploy. To use a custom domain, add it under **Settings → Domains**.

### 4. Make yourself admin
Sign up on your live site, then in Supabase SQL Editor run:
```sql
update public.profiles set is_admin = true where email = 'your@email.com';
```
Open `/admin`.

### 5. Before switching Razorpay to Live
- Edit `assets/site.js` with your legal name, address, support email and phone. These appear in the footer and policy pages.
- Replace test keys and plan IDs with live ones in Vercel, then redeploy.
- Get the policy pages reviewed by a professional.

## How access works
- Sign-up creates a profile with `trial_ends_at = now + 7 days`.
- Access is allowed if the user is in trial, gifted (`comp_until`), paying (`active` or `authenticated`), or an admin.
- This is enforced in the database: row-level security blocks saving once access ends, even if someone edits the page code.
- Subscribing during the trial schedules the first charge for the trial's end date.
- Webhooks keep renewals, failed payments and cancellations in sync.
