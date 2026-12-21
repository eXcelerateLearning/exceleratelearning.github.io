/* ============================================================
   eXcelerate Learning - enquiry form
   ------------------------------------------------------------
   Adds a short enquiry form to the contact band (#contact) on
   any page that loads this file:
     <script src="/enquiry.js" defer></script>

   Submissions go to Web3Forms, which emails them to
   hello@exceleratelearning.co.uk. The visitor's email is set as
   the reply-to, so you can reply straight from your inbox.

   ✏️ EDIT: paste the Web3Forms access key below. Until it is set,
   this file does nothing and the page shows the email and
   Calendly buttons as before.

   Tracking: on a successful send it fires the GA4 event
   "generate_lead" through window.exlTrack (see analytics.js),
   which only sends anything if the visitor accepted analytics.

   Spam (updated 2026-12-20): two hidden trap fields (a checkbox and
   a text box) plus a minimum fill time. A submission that trips any
   of them is not sent and not tracked; the visitor still sees the
   thank-you message, so bots get no signal to retry.
   ============================================================ */
(function () {
  'use strict';

  // ✏️ EDIT: Web3Forms access key (it is designed to be public, safe to keep in the page)
  var ACCESS_KEY = '4e5c7816-ff1e-4d01-9d81-6ccdbb43095f';

  var ENDPOINT = 'https://api.web3forms.com/submit';
  var FALLBACK_EMAIL = 'hello@exceleratelearning.co.uk';
  var MIN_FILL_MS = 4000; // faster than this from page load = almost certainly a bot
  var loadedAt = Date.now();

  if (!ACCESS_KEY || ACCESS_KEY.indexOf('PASTE-') === 0) return;

  var PROJECT_TYPES = [
    'A bespoke course or module',
    'A learning academy or pathway',
    'LMS setup or management',
    'A toolkit',
    'An off-the-shelf course or licence',
    'Fractional L&D support',
    'Video or AI avatar content',
    'Something else, or not sure yet'
  ];
  var BUDGETS = [
    'Not sure yet',
    'Under £5,000',
    '£5,000 to £15,000',
    '£15,000 to £30,000',
    'Over £30,000'
  ];

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function options(list, placeholder) {
    var html = placeholder ? '<option value="">' + esc(placeholder) + '</option>' : '';
    for (var i = 0; i < list.length; i++) {
      html += '<option>' + esc(list[i]) + '</option>';
    }
    return html;
  }

  function injectStyles() {
    if (document.getElementById('exl-enquiry-styles')) return;
    var css = '' +
      '.exl-enquiry{max-width:720px;margin:0 auto 32px;text-align:left;position:relative;z-index:1;}' +
      '.exl-enquiry .exl-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px 20px;}' +
      '.exl-enquiry .exl-full{grid-column:1 / -1;}' +
      '.exl-enquiry label{display:block;font-size:13px;font-weight:700;color:var(--fg1,#fff);margin-bottom:6px;}' +
      '.exl-enquiry .exl-opt{font-weight:400;color:var(--fg2,#9B9BC4);}' +
      '.exl-enquiry input,.exl-enquiry select,.exl-enquiry textarea{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;' +
        'border:1px solid rgba(255,255,255,0.16);background:var(--surface-alt,#252542);color:var(--fg1,#fff);' +
        'font-family:"Open Sans",sans-serif;font-size:15px;line-height:1.4;}' +
      '.exl-enquiry select{appearance:auto;}' +
      '.exl-enquiry textarea{min-height:120px;resize:vertical;}' +
      '.exl-enquiry input:focus,.exl-enquiry select:focus,.exl-enquiry textarea:focus{outline:3px solid var(--blue,#02A9EB);outline-offset:1px;border-color:transparent;}' +
      '.exl-enquiry .exl-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden;}' +
      '.exl-enquiry .exl-note{font-size:13px;color:var(--fg2,#9B9BC4);margin:16px 0 20px;line-height:1.6;}' +
      '.exl-enquiry .exl-note a{color:var(--blue,#02A9EB);}' +
      '.exl-enquiry .exl-actions{display:flex;justify-content:center;}' +
      '.exl-enquiry button[disabled]{opacity:0.6;cursor:wait;}' +
      '.exl-enquiry .exl-status{margin-top:16px;font-size:15px;text-align:center;min-height:1px;}' +
      '.exl-enquiry .exl-status.err{color:#FF8FB5;}' +
      '.exl-thanks{max-width:640px;margin:0 auto 32px;padding:28px;border-radius:20px;background:var(--surface-alt,#252542);' +
        'border:1px solid rgba(40,186,169,0.35);color:var(--fg1,#fff);font-size:17px;line-height:1.6;position:relative;z-index:1;}' +
      '.exl-thanks strong{color:var(--green,#28BAA9);}' +
      '.exl-or{font-size:14px;color:var(--fg2,#9B9BC4);margin:0 0 16px;position:relative;z-index:1;}' +
      '@media (max-width:640px){.exl-enquiry .exl-grid{grid-template-columns:1fr;}.exl-enquiry .exl-actions .btn-primary{width:100%;}}';
    var style = document.createElement('style');
    style.id = 'exl-enquiry-styles';
    style.textContent = css;
    document.head.appendChild(style);
  }

  function buildForm() {
    var form = document.createElement('form');
    form.className = 'exl-enquiry';
    form.setAttribute('aria-label', 'Enquiry form');
    form.innerHTML = '' +
      '<div class="exl-grid">' +
        '<div><label for="exl-name">Your name</label>' +
          '<input id="exl-name" name="name" type="text" autocomplete="name" required></div>' +
        '<div><label for="exl-email">Work email</label>' +
          '<input id="exl-email" name="email" type="email" autocomplete="email" required></div>' +
        '<div><label for="exl-org">Organisation <span class="exl-opt">(optional)</span></label>' +
          '<input id="exl-org" name="organisation" type="text" autocomplete="organization"></div>' +
        '<div><label for="exl-type">What do you need?</label>' +
          '<select id="exl-type" name="project_type" required>' + options(PROJECT_TYPES, 'Choose one') + '</select></div>' +
        '<div class="exl-full"><label for="exl-budget">Rough budget <span class="exl-opt">(optional)</span></label>' +
          '<select id="exl-budget" name="budget">' + options(BUDGETS) + '</select></div>' +
        '<div class="exl-full"><label for="exl-msg">Tell us a little about the project</label>' +
          '<textarea id="exl-msg" name="message" required></textarea></div>' +
      '</div>' +
      '<div class="exl-hp" aria-hidden="true"><label for="exl-bc">Leave this empty</label>' +
        '<input id="exl-bc" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off">' +
        '<label for="exl-hp2">Leave this blank too</label>' +
        '<input id="exl-hp2" type="text" name="exl_confirm_field" tabindex="-1" autocomplete="off" value=""></div>' +
      '<p class="exl-note">We use your details only to reply to your enquiry. See our <a href="/privacy-policy.html">privacy policy</a>.</p>' +
      '<div class="exl-actions"><button type="submit" class="btn-primary">Send enquiry</button></div>' +
      '<div class="exl-status" role="status" aria-live="polite"></div>';
    return form;
  }

  function track(name, params) {
    if (typeof window.exlTrack === 'function') window.exlTrack(name, params);
  }

  function showThanks(form, name) {
    var thanks = document.createElement('div');
    thanks.className = 'exl-thanks';
    thanks.setAttribute('role', 'status');
    thanks.setAttribute('tabindex', '-1');
    thanks.innerHTML = '<strong>Thanks' + (name ? ', ' + esc(name.split(' ')[0]) : '') + '.</strong> Your enquiry has reached us and we’ll be in touch soon.';
    form.parentNode.replaceChild(thanks, form);
    thanks.focus();
  }

  function looksLikeBot(f) {
    if (f.botcheck && f.botcheck.checked) return true;                 // ticked the hidden checkbox
    if (f.exl_confirm_field && f.exl_confirm_field.value) return true; // filled the hidden text box
    if (Date.now() - loadedAt < MIN_FILL_MS) return true;              // filled in impossibly fast
    return false;
  }

  function onSubmit(e) {
    e.preventDefault();
    var form = e.currentTarget;
    var status = form.querySelector('.exl-status');
    var button = form.querySelector('button[type="submit"]');

    var f = form.elements; // use .elements: form.name would return the form's own name, not the field
    if (looksLikeBot(f)) { showThanks(form, ''); return; } // drop quietly: not sent, not tracked

    var name = f['name'].value.trim();
    var org = f.organisation.value.trim();
    var data = {
      access_key: ACCESS_KEY,
      subject: 'Website enquiry: ' + name + (org ? ' (' + org + ')' : ''),
      from_name: 'eXcelerate Learning website',
      name: name,
      email: f.email.value.trim(),
      organisation: org || 'Not given',
      project_type: f.project_type.value,
      budget: f.budget.value,
      message: f.message.value.trim(),
      page: window.location.pathname,
      botcheck: false
    };

    button.disabled = true;
    button.textContent = 'Sending...';
    status.className = 'exl-status';
    status.textContent = '';

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (res) { return res.json().catch(function () { return {}; }); })
      .then(function (json) {
        if (!json || json.success !== true) throw new Error('send failed');
        track('generate_lead', {
          form_location: window.location.pathname,
          project_type: data.project_type,
          budget: data.budget
        });
        showThanks(form, name);
      })
      .catch(function () {
        button.disabled = false;
        button.textContent = 'Send enquiry';
        status.className = 'exl-status err';
        status.innerHTML = 'Sorry, that didn’t send. Please email us at <a href="mailto:' + FALLBACK_EMAIL +
          '" style="color:inherit;">' + FALLBACK_EMAIL + '</a> instead.';
      });
  }

  function init() {
    var band = document.getElementById('contact');
    if (!band || band.querySelector('.exl-enquiry')) return;
    injectStyles();
    var form = buildForm();
    form.addEventListener('submit', onSubmit);
    // Pre-select "What do you need?" from <body data-enquiry="..."> so each service page starts in the right place
    var pre = document.body.getAttribute('data-enquiry');
    var sel = form.querySelector('#exl-type');
    if (pre && sel) {
      for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].text === pre) { sel.selectedIndex = i; break; }
      }
    }
    var buttons = band.querySelector('.cta-buttons');
    var or = document.createElement('p');
    or.className = 'exl-or';
    or.textContent = 'Prefer to talk first? Email us or book a call.';
    if (buttons) {
      band.insertBefore(form, buttons);
      band.insertBefore(or, buttons);
    } else {
      band.appendChild(form);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
