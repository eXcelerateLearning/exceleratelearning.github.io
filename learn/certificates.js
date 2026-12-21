/* ============================================================
   Certificates: shared settings and helper for the certificate
   and verify pages. Talks to the "certificates" Supabase Edge
   Function. Needs supabase-config.js loaded first.
   ✏️ Change pricePence here AND the CERT_PRICE_PENCE secret in
   Supabase together (e.g. 1200 once VAT applies).
   ============================================================ */
window.EXL_CERTS = {
  pricePence: 1000,
  // ✏️ Card payments for certificates. Set to true once the Revolut Merchant
  // API secret key is in Supabase and tested. While false, single certificates
  // and team packs are requested by email (packs are invoiced), and team codes
  // still work as normal.
  cardPaymentsLive: true, // switched on 21 Dec 2026 after a successful Revolut test order
  email: 'hello@exceleratelearning.co.uk',
  courses: {
    'dse-training': { title: 'DSE: Working Safely with Screens' }
  },
  learner: function (slug) {
    try { return JSON.parse(localStorage.getItem('exl_learner_' + slug) || 'null'); } catch (e) { return null; }
  },
  call: function (payload) {
    var url = window.SUPABASE_URL + '/functions/v1/certificates';
    return fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + window.SUPABASE_ANON_KEY,
        'apikey': window.SUPABASE_ANON_KEY
      },
      body: JSON.stringify(payload)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok || data.error) throw new Error(data.error || 'Something went wrong. Please try again.');
        return data;
      });
    }, function () {
      throw new Error('We couldn\u2019t reach our server. Check your connection and try again.');
    });
  }
};
