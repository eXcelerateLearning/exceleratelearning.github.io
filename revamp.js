/* eXcelerate Learning revamp: nav dropdowns and pop-ups (Dec 2026) */
(function(){
  var dds=[].slice.call(document.querySelectorAll('.nav-dd')); if(!dds.length) return;
  var hoverMode=window.matchMedia('(hover: hover) and (min-width: 1101px)').matches;
  function set(dd,o){ dd.classList.toggle('open',o); dd.querySelector('.nav-dd-btn').setAttribute('aria-expanded',o?'true':'false'); }
  function closeAll(except){ dds.forEach(function(d){ if(d!==except) set(d,false); }); }
  dds.forEach(function(dd){
    var btn=dd.querySelector('.nav-dd-btn');
    btn.addEventListener('click',function(e){ e.stopPropagation(); closeAll(dd); set(dd, hoverMode ? true : !dd.classList.contains('open')); });
    if(hoverMode){ /* short delay before closing, so a slow or diagonal move into the panel never shuts it */
      var t=null;
      dd.addEventListener('mouseenter',function(){ clearTimeout(t); closeAll(dd); set(dd,true); });
      dd.addEventListener('mouseleave',function(){ clearTimeout(t); t=setTimeout(function(){ set(dd,false); },350); });
    }
  });
  document.addEventListener('click',function(e){ dds.forEach(function(d){ if(!d.contains(e.target)) set(d,false); }); });
  document.addEventListener('keydown',function(e){ if(e.key!=='Escape') return; dds.forEach(function(d){ if(d.classList.contains('open')){ set(d,false); d.querySelector('.nav-dd-btn').focus(); } }); });
})();
(function(){
  if(typeof window.openCaseStudy==='function') return; /* the homepage defines its own */
  var last=null;
  window.openCaseStudy=function(id){
    var m=document.getElementById(id); if(!m) return;
    last=document.activeElement; m.classList.add('is-open'); document.body.classList.add('cs-modal-open');
    var b=m.querySelector('.cs-modal-close'); if(b) setTimeout(function(){ b.focus(); },50);
  };
  window.closeCaseStudy=function(t){
    var m=(t instanceof Element)?t.closest('.cs-modal-overlay'):document.querySelector('.cs-modal-overlay.is-open');
    if(!m) return; m.classList.remove('is-open'); document.body.classList.remove('cs-modal-open');
    var v=m.querySelector('video'); if(v){ try{ v.pause(); }catch(e){} }
    if(last&&last.focus) last.focus();
  };
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') window.closeCaseStudy(); });
  document.addEventListener('click',function(e){ if(e.target&&e.target.classList&&e.target.classList.contains('cs-modal-overlay')) window.closeCaseStudy(e.target); });
})();
/* Deep links: page.html#cs-xxx opens that case study pop-up on arrival (used by the homepage work wall) */
(function(){
  function go(){ var h=location.hash.slice(1); if(!/^cs-[a-z0-9-]+$/.test(h)) return; var m=document.getElementById(h);
    if(m&&m.classList.contains('cs-modal-overlay')&&typeof window.openCaseStudy==='function'){ window.__exlCsSource='link'; window.openCaseStudy(h); } }
  /* wait for DOMContentLoaded so cs-track.js (deferred, loaded after this file) has wrapped openCaseStudy first */
  if(document.readyState==='complete') go(); else document.addEventListener('DOMContentLoaded',go);
})();
/* Vimeo: the player loads only when someone presses play (no Vimeo request or cookies before that) */
(function(){
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a.vimeo-play'); if(!a||e.ctrlKey||e.metaKey||e.shiftKey) return;
    e.preventDefault();
    var f=document.createElement('iframe');
    f.src='https://player.vimeo.com/video/'+encodeURIComponent(a.getAttribute('data-vimeo'))+'?autoplay=1&title=0&byline=0&portrait=0&dnt=1';
    f.title=a.getAttribute('data-title')||'Video'; f.allow='autoplay; fullscreen; picture-in-picture'; f.allowFullscreen=true; f.className='vimeo-frame';
    if(typeof window.exlTrack==='function') window.exlTrack('case_study_video_play',{case_study:(a.getAttribute('data-title')||'').toLowerCase().replace(/[^a-z0-9]+/g,'-'),page_path:location.pathname});
    a.parentNode.replaceChild(f,a); f.focus();
  });
})();
