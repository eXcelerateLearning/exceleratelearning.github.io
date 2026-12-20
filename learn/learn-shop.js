/* ============================================================
   Learn shop settings and Buy buttons
   ------------------------------------------------------------
   ✏️ EDIT HERE ONLY when payment links change.

   Paste each Revolut hosted payment page link between the quotes.
   While a link is empty, its Buy button opens a pre-filled email
   to hello@ instead, so nothing is ever a dead button.

   Buttons on the pages look like:
     <a data-buy="dse-training:branded" ...>
   ============================================================ */
window.EXL_SHOP = {
  email: 'hello@exceleratelearning.co.uk',

  // Flip to true once certificate payments are live (Phase 2).
  certificatesLive: true,

  courses: {
    'dse-training': {
      title: 'DSE: Working Safely with Screens',
      links: {
        unbranded: 'https://checkout.revolut.com/subscription/25f92889-1635-4c12-bd6b-adca65ebd1fb',  // £300 a year
        branded:   'https://checkout.revolut.com/subscription/e34b76bb-bcaa-4f17-bf81-5d1c5672bbf0',  // £450 first year, then £300 a year
        bespoke:   'https://checkout.revolut.com/subscription/f5c8ea8c-4298-4c75-ba84-05e13d226e20'   // £800 first year, then £300 a year
      }
    }
  },

  labels: {
    unbranded: 'Unbranded licence',
    branded: 'Branded licence',
    bespoke: 'Bespoke licence'
  }
};

(function () {
  'use strict';
  function track(name, params) {
    if (typeof window.exlTrack === 'function') window.exlTrack(name, params);
  }

  function wire() {
    var shop = window.EXL_SHOP;
    var buttons = document.querySelectorAll('[data-buy]');
    buttons.forEach(function (btn) {
      var parts = btn.getAttribute('data-buy').split(':');
      var slug = parts[0], tier = parts[1];
      var course = shop.courses[slug];
      if (!course) return;
      var link = course.links[tier];
      var label = shop.labels[tier] || tier;
      if (link) {
        btn.href = link;
        btn.target = '_blank';
        btn.rel = 'noopener';
      } else {
        var subject = encodeURIComponent(course.title + ' - ' + label);
        var body = encodeURIComponent(
          'Hello,\n\nWe would like to order the ' + label.toLowerCase() + ' for ' + course.title + '.\n\n' +
          'Organisation:\nContact name:\nPurchase order number (if needed):\n\nThanks'
        );
        btn.href = 'mailto:' + shop.email + '?subject=' + subject + '&body=' + body;
      }
      btn.addEventListener('click', function () {
        track('licence_click', { course: slug, tier: tier, method: link ? 'revolut' : 'email' });
      });
    });

    // Certificate status text
    document.querySelectorAll('[data-cert-status]').forEach(function (el) {
      el.textContent = shop.certificatesLive
        ? 'Learners can also buy their own at the end of the course'
        : 'Certificates open in January 2027';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wire);
  } else {
    wire();
  }
})();
