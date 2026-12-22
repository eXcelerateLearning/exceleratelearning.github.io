/* ============================================================
   eXcelerate Learning - case study and testimonial tracking (22 Dec 2026)
   ------------------------------------------------------------
   Load after revamp.js (or after the homepage's inline scripts):
     <script src="/cs-track.js" defer></script>

   What it records, so Chris can see which case studies earn a video:
   1. Google Analytics 4 events (only for visitors who accepted analytics,
      sent through window.exlTrack from analytics.js):
        case_study_open        case_study, source (card | link), page_path
        testimonial_open       testimonial, page_path
        case_study_video_play  case_study, page_path
        work_link_click        link_text, link_url, page_path (homepage hero tiles and work wall)
   2. An anonymous count of pop-up opens in Supabase (table case_study_opens):
      case study name, page and time only. No cookies, no local storage and
      no personal data, so it counts every visitor, not just those who
      accepted analytics. Run learn/supabase-case-study-opens.sql once first.
   ============================================================ */
(function () {
  'use strict';
  var SB = 'https://qmquokylzvvpwtlqfqow.supabase.co';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFtcXVva3lsenZ2cHd0bHFmcW93Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMyNjk1MDIsImV4cCI6MjA5ODg0NTUwMn0.NKJ4mfKamAcmZo3wao4icR9ZsKeEgpHqXWBMeZwHhw0';

  function ga(name, params) {
    params = params || {};
    params.page_path = location.pathname;
    if (typeof window.exlTrack === 'function') window.exlTrack(name, params);
  }
  function count(cs, source) {
    try {
      fetch(SB + '/rest/v1/case_study_opens', {
        method: 'POST', keepalive: true,
        headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ case_study: cs, page_path: location.pathname.slice(0, 150), source: source })
      }).catch(function () {});
    } catch (e) {}
  }
  function name(id) { return String(id).replace(/^(cs|tq)-/, ''); }

  /* 1. Wrap openCaseStudy so every pop-up open is recorded */
  var orig = window.openCaseStudy;
  if (typeof orig === 'function' && !orig.__exlTracked) {
    var wrapped = function (id) {
      var source = window.__exlCsSource || 'card';
      window.__exlCsSource = null;
      if (/^tq-/.test(id)) {
        ga('testimonial_open', { testimonial: name(id) });
      } else if (/^cs-/.test(id)) {
        ga('case_study_open', { case_study: name(id), source: source });
        count(name(id), source);
      }
      return orig.apply(this, arguments);
    };
    wrapped.__exlTracked = true;
    window.openCaseStudy = wrapped;
  }

  /* 2. Video plays inside pop-ups, on case study cards and avatar examples (first play only) */
  document.addEventListener('play', function (e) {
    var v = e.target;
    if (!v || v.tagName !== 'VIDEO' || v.__exlPlayed) return;
    v.__exlPlayed = true;
    var id = v.getAttribute('data-track');
    if (!id) {
      var modal = v.closest('.cs-modal-overlay');
      if (modal) id = modal.id;
    }
    if (!id) {
      var card = v.closest('.feat-card');
      var btn = card && card.querySelector('[onclick*="openCaseStudy"]');
      var m = btn && btn.getAttribute('onclick').match(/openCaseStudy\('([^']+)'\)/);
      if (m) id = m[1];
    }
    ga('case_study_video_play', { case_study: name(id || 'unknown') });
  }, true);

  /* 3. Homepage hero tiles and "More of our work" links */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.ww, a.shot');
    if (!a) return;
    var label = a.querySelector('.ww-client, .shot-tag');
    ga('work_link_click', { link_text: (label ? label.textContent : a.textContent).trim().slice(0, 90), link_url: a.getAttribute('href') });
  });
})();
