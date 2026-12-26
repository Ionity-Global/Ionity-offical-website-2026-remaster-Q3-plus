/*!
 * IonityAetherTransition (assets/js/glitch.js) — Luminous Fade-Into-Backdrop Engine
 * Replaces the legacy analog-TV static storm while preserving the .crt-frame bezel
 * and public window.IonityGlitch API across all pages.
 *
 * Behavior:
 *  - Arrival / first paint: gentle translucent deep-blue/cyan AETHER veil dissolves
 *    smoothly into the live AETHER Matrix halftone backdrop + pulses a soft wave ripple.
 *  - Internal navigation: page content fades down into the live AETHER backdrop while
 *    a luminous ripple radiates from the click point, then hands off cleanly.
 *  - Hardware-accelerated (opacity + transform only) — silky 60fps on mobile & desktop.
 *  - Honors prefers-reduced-motion and never traps navigation.
 */
(function () {
  'use strict';

  if (window.IonityGlitch && window.IonityGlitch.__ready) return;

  var CONFIG = {
    zIndex: 2440,        // inside .crt-frame (2500) so the TV bezel stays crisp on top
    firstPaintMs: 520,   // gentle veil dissolve into the live AETHER backdrop on arrival
    navMs: 280,          // crisp fade-into-backdrop before navigating
    reducedFadeMs: 120
  };

  function reducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }

  var active = false;
  var veilEl = null;

  function ensureVeil() {
    if (veilEl && document.body.contains(veilEl)) return veilEl;
    veilEl = document.createElement('div');
    veilEl.id = 'ionity-aether-veil';
    veilEl.setAttribute('aria-hidden', 'true');
    veilEl.style.zIndex = String(CONFIG.zIndex);
    veilEl.innerHTML = '<span class="aether-veil-ring"></span>';
    document.body.appendChild(veilEl);
    return veilEl;
  }

  function removeVeil() {
    if (veilEl && veilEl.parentNode) {
      veilEl.parentNode.removeChild(veilEl);
    }
    veilEl = null;
    document.body.classList.remove('aether-leaving', 'aether-arriving', 'glitching');
  }

  function triggerBackdropPulse(x, y) {
    try {
      if (window.IonityMatrix && typeof window.IonityMatrix.pulse === 'function') {
        window.IonityMatrix.pulse(x, y);
      }
    } catch (e) {}
  }

  /* Smooth arrival dissolve: luminous veil fades away into the live AETHER backdrop */
  function playArrival(durationMs, callback) {
    if (active) {
      if (typeof callback === 'function') { try { callback(); } catch (e) {} }
      return;
    }
    active = true;
    var dur = reducedMotion() ? CONFIG.reducedFadeMs : (durationMs || CONFIG.firstPaintMs);
    try {
      var el = ensureVeil();
      document.body.classList.add('aether-arriving');
      el.classList.remove('is-in', 'is-out');
      el.classList.add('is-in');
      // Pulse the AETHER halftone wave softly from center as the veil dissolves
      if (!reducedMotion()) triggerBackdropPulse(window.innerWidth * 0.5, window.innerHeight * 0.45);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          if (el) {
            el.classList.remove('is-in');
            el.classList.add('is-out');
          }
        });
      });
      setTimeout(function () {
        active = false;
        removeVeil();
        if (typeof callback === 'function') { try { callback(); } catch (e) {} }
      }, dur + 40);
    } catch (e) {
      active = false;
      removeVeil();
      if (typeof callback === 'function') { try { callback(); } catch (e2) {} }
    }
  }

  /* Smooth departure fade: content fades smoothly into the live AETHER backdrop */
  function play(durationMs, callback, originX, originY) {
    if (active) {
      if (typeof callback === 'function') {
        setTimeout(function () { try { callback(); } catch (e) {} }, 40);
      }
      return;
    }
    active = true;
    var dur = reducedMotion() ? CONFIG.reducedFadeMs : (durationMs || CONFIG.navMs);
    try {
      var el = ensureVeil();
      if (typeof originX === 'number' && typeof originY === 'number') {
        el.style.setProperty('--vx', originX.toFixed(0) + 'px');
        el.style.setProperty('--vy', originY.toFixed(0) + 'px');
        if (!reducedMotion()) triggerBackdropPulse(originX, originY);
      } else {
        el.style.setProperty('--vx', '50%');
        el.style.setProperty('--vy', '50%');
        if (!reducedMotion()) triggerBackdropPulse(window.innerWidth * 0.5, window.innerHeight * 0.5);
      }

      document.body.classList.add('aether-leaving');
      el.classList.remove('is-out');
      void el.offsetWidth;
      el.classList.add('is-in');

      setTimeout(function () {
        active = false;
        if (typeof callback === 'function') {
          try { callback(); } catch (e) {}
        } else {
          // If called standalone without navigation, dissolve cleanly back into the backdrop
          el.classList.remove('is-in');
          el.classList.add('is-out');
          document.body.classList.remove('aether-leaving');
          setTimeout(removeVeil, 420);
        }
      }, dur);
    } catch (e) {
      active = false;
      removeVeil();
      if (typeof callback === 'function') { try { callback(); } catch (e2) {} }
    }
  }

  /* Handle browser Back/Forward bfcache restore cleanly (never leave page faded) */
  window.addEventListener('pageshow', function (ev) {
    if (ev && ev.persisted) {
      active = false;
      removeVeil();
    }
  });

  /* First-paint gentle dissolve when #loader dismisses */
  var firstPaintDone = false;
  function firstPaintBurst() {
    if (firstPaintDone) return;
    firstPaintDone = true;
    playArrival(CONFIG.firstPaintMs);
  }

  function wireFirstPaint() {
    var loader = document.getElementById('loader');
    if (loader && 'MutationObserver' in window) {
      var obs = new MutationObserver(function () {
        var hidden = !document.body.contains(loader) ||
          loader.classList.contains('done') ||
          loader.classList.contains('hidden') ||
          getComputedStyle(loader).display === 'none' ||
          getComputedStyle(loader).opacity === '0';
        if (hidden) {
          obs.disconnect();
          firstPaintBurst();
        }
      });
      try {
        obs.observe(loader, { attributes: true, attributeFilter: ['class', 'style'] });
        if (loader.parentNode) obs.observe(loader.parentNode, { childList: true });
      } catch (e) {}
    }
    window.addEventListener('load', function () { setTimeout(firstPaintBurst, 160); }, { once: true });
    setTimeout(firstPaintBurst, 1200);
  }

  /* Internal link interception — fades cleanly into the live AETHER backdrop */
  function isInternalNavigable(a, ev) {
    if (!a || !a.href) return false;
    if (ev && (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey)) return false;
    if (a.target && a.target !== '' && a.target !== '_self') return false;
    if (a.hasAttribute('download')) return false;
    if (a.getAttribute('rel') === 'external') return false;
    if (a.hasAttribute('data-no-glitch')) return false;

    var url;
    try { url = new URL(a.href, location.href); } catch (e) { return false; }
    if (url.hostname !== location.hostname) return false;
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
    if (url.pathname === location.pathname && url.search === location.search && url.hash && url.hash !== '#') return false;
    if (url.href === location.href) return false;
    return url.href;
  }

  function onDocClick(ev) {
    try {
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
      if (!a) return;
      var dest = isInternalNavigable(a, ev);
      if (!dest) return;

      ev.preventDefault();
      play(CONFIG.navMs, function () {
        window.location.href = dest;
      }, ev.clientX, ev.clientY);

      setTimeout(function () {
        if (window.location.href !== dest) {
          try { window.location.href = dest; } catch (e) {}
        }
      }, CONFIG.navMs + 500);
    } catch (e) {
      try {
        var a2 = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
        if (a2 && a2.href) window.location.href = a2.href;
      } catch (e2) {}
    }
  }

  function init() {
    wireFirstPaint();
    document.addEventListener('click', onDocClick, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  window.IonityGlitch = {
    __ready: true,
    config: CONFIG,
    play: play,
    playArrival: playArrival
  };
})();
