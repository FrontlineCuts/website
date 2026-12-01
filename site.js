(function () {
  var doc = document.documentElement;
  var lang = doc.lang === 'en' ? 'en' : 'de';
  var t = {
    de: { pause: 'Pause', play: 'Abspielen', copied: 'Link kopiert', copy: 'Link kopieren' },
    en: { pause: 'Pause', play: 'Play', copied: 'Link copied', copy: 'Copy link' }
  }[lang];

  /* Hero reel: muted loop, only when motion is welcome and data is not limited */
  var reel = document.querySelector('[data-reel]');
  if (reel) {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var saveData = navigator.connection && navigator.connection.saveData;
    var toggle = document.querySelector('.reel-toggle');
    if (!reduce && !saveData) {
      var v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
      v.preload = 'auto';
      v.src = reel.getAttribute('data-reel');
      v.addEventListener('playing', function () { v.classList.add('on'); });
      reel.appendChild(v);
      var userPaused = false;
      var p = v.play(); if (p && p.catch) { p.catch(function () {}); }
      if (toggle) {
        toggle.hidden = false;
        toggle.addEventListener('click', function () {
          if (v.paused) { userPaused = false; v.play(); toggle.textContent = t.pause; toggle.setAttribute('aria-pressed', 'false'); }
          else { userPaused = true; v.pause(); toggle.textContent = t.play; toggle.setAttribute('aria-pressed', 'true'); }
        });
      }
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) { if (!userPaused) { var q = v.play(); if (q && q.catch) { q.catch(function () {}); } } }
            else { v.pause(); }
          });
        }).observe(reel);
      }
    }
  }

  /* Sample players: load the video only on click, with sound and controls */
  function stopOthers(except) {
    document.querySelectorAll('.player video').forEach(function (o) { if (o !== except && !o.paused) { o.pause(); } });
  }
  document.querySelectorAll('.player[data-src]').forEach(function (player) {
    var btn = player.querySelector('.play');
    btn.addEventListener('click', function () {
      var img = player.querySelector('img');
      var video = document.createElement('video');
      video.setAttribute('playsinline', '');
      video.controls = true;
      video.preload = 'auto';
      if (img) { video.poster = img.currentSrc || img.src; }
      video.src = player.getAttribute('data-src');
      video.setAttribute('aria-label', btn.getAttribute('aria-label'));
      video.addEventListener('play', function () { stopOthers(video); });
      if (img) { img.replaceWith(video); } else { player.appendChild(video); }
      btn.hidden = true;
      stopOthers(video);
      var p = video.play(); if (p && p.catch) { p.catch(function () {}); }
      video.focus && video.focus();
    });
  });

  /* Copy direct links to single samples (for outreach) */
  document.querySelectorAll('.copy-link[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var url = location.origin + location.pathname + '#' + b.getAttribute('data-copy');
      var done = function () { b.textContent = t.copied; setTimeout(function () { b.textContent = t.copy; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () { location.hash = b.getAttribute('data-copy'); });
      } else { location.hash = b.getAttribute('data-copy'); }
    });
  });
})();
