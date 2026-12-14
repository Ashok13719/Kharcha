// Kharcha service worker: makes the app installable and lets it open without a connection.
// Pages load from the network first (so updates show at once) and fall back to the saved copy offline.
// It never caches the API, Supabase, Razorpay or anything with your data.
const V = 'kharcha-v4';
const SHELL = ['/', '/app', '/assets/i18n.js', '/assets/icon.svg', '/assets/icon-192.png', '/manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    if (u.pathname.startsWith('/api/') || u.pathname === '/sw.js') return;
    e.respondWith(fetch(r).then(res => {
      if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(V).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('/app') : Response.error()))));
    return;
  }
  // Other sites (Supabase library, fonts, Razorpay) are left to the browser: the site's security policy
  // would block the worker from fetching them, and they need the network anyway.

});
