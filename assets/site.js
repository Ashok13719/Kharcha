// ✏️ EDIT THESE before going live. Razorpay checks that your website shows
// your legal business name, address, email and phone. They fill in the footer and the legal pages.
window.BIZ = {
  brand: 'Kharcha',
  legalName: 'G Ashok Kumar (trading as Kharcha Labs)', // e.g. "G. Ashok Kumar" (sole proprietor) or your company name
  address: '',              // full postal address, e.g. "12, Main Road, Anna Nagar, Chennai, Tamil Nadu 600040"
  email: '',                // e.g. "support@yourdomain.in"
  phone: '',                // e.g. "+91 98xxxxxxxx"
  city: 'Chennai',          // courts for Terms disputes
  updated: '13 December 2026',
  priceMonthly: 49,
  priceYearly: 399,
};

(function () {
  const B = window.BIZ;
  const fill = (k, fallback) => B[k] || fallback;
  document.querySelectorAll('[data-biz]').forEach((el) => {
    const k = el.dataset.biz, v = B[k];
    if (v) { el.textContent = v; if (k === 'email' && el.tagName === 'A') el.href = 'mailto:' + v; if (k === 'phone' && el.tagName === 'A') el.href = 'tel:' + v.replace(/\s/g, ''); }
    else { el.textContent = '(' + ({ legalName: 'business name', address: 'business address', email: 'support email', phone: 'support phone' }[k] || k) + ' not added yet)'; el.classList.add('todo'); }
  });
  const y = document.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();
})();
