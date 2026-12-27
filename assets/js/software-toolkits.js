/* ============================================================================
   IONITY · software-toolkits.js — immersive quick-link pills + pointer-follow
   (2026-12-27)
   · pills on the software page stand out (gradient sheen, glow, magnet)
   · a soft light follows the pointer across the pill row (--px / --py)
   · the glow dot on the neon row + the scroll-rail hover follow the cursor
   Degrades silently; respects prefers-reduced-motion.
   ========================================================================== */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  /* ---- 1. pointer-following light on every .ion-quick row ---------------- */
  const rows = [...document.querySelectorAll('.ion-quick')];
  rows.forEach(host => {
    if (!fine || reduce) return;
    host.classList.add('is-live');
    let raf = 0, ev = null;
    const paint = () => {
      raf = 0;
      if (!ev) return;
      const r = host.getBoundingClientRect();
      host.style.setProperty('--px', ((ev.clientX - r.left) / r.width * 100).toFixed(2) + '%');
      host.style.setProperty('--py', ((ev.clientY - r.top) / r.height * 100).toFixed(2) + '%');
    };
    host.addEventListener('pointermove', e => {
      ev = e;
      host.classList.add('is-hot');
      if (raf) return;
      raf = requestAnimationFrame(paint);
    }, { passive: true });
    host.addEventListener('pointerleave', () => { host.classList.remove('is-hot'); ev = null; });
  });

  /* ---- 2. magnetic pills: each pill leans toward the cursor ------------- */
  const pills = [...document.querySelectorAll('[data-ion-pill]')];
  if (fine && !reduce) {
    pills.forEach(p => {
      let raf = 0, last = null;
      const move = () => {
        raf = 0;
        if (!last) return;
        const r = p.getBoundingClientRect();
        const dx = (last.clientX - (r.left + r.width / 2)) / r.width;   // -0.5 .. 0.5
        const dy = (last.clientY - (r.top + r.height / 2)) / r.height;
        p.style.setProperty('--tx', (dx * 10).toFixed(2) + 'px');
        p.style.setProperty('--ty', (dy * 8).toFixed(2) + 'px');
      };
      p.addEventListener('pointermove', e => {
        last = e; p.classList.add('is-mag');
        if (raf) return; raf = requestAnimationFrame(move);
      }, { passive: true });
      p.addEventListener('pointerleave', () => {
        last = null; p.classList.remove('is-mag');
        p.style.removeProperty('--tx'); p.style.removeProperty('--ty');
      });
    });
  }

  /* ---- 3. glow dot that chases the pointer inside the row ---------------- */
  rows.forEach(host => {
    if (!fine || reduce || host.querySelector(':scope > .ion-quick-glow')) return;
    const g = document.createElement('i');
    g.className = 'ion-quick-glow';
    g.setAttribute('aria-hidden', 'true');
    host.appendChild(g);
  });

  /* ---- 3b. scroll-rail "tabs" follow the pointer ------------------------- */
  const rail = document.getElementById('scrollRail');
  if (rail && fine && !reduce) {
    let raf = 0, ev = null;
    const paint = () => {
      raf = 0;
      if (!ev) return;
      const r = rail.getBoundingClientRect();
      const pct = Math.max(0, Math.min(100, ((ev.clientY - r.top) / Math.max(1, r.height)) * 100));
      rail.style.setProperty('--ry', pct.toFixed(1) + '%');
      const dot = document.elementFromPoint(ev.clientX, ev.clientY);
      const a = dot && dot.closest ? dot.closest('#scrollRail a') : null;
      rail.querySelectorAll('a').forEach(x => x.classList.toggle('is-hot', x === a));
    };
    rail.addEventListener('pointermove', e => {
      ev = e; rail.classList.add('is-live');
      if (raf) return; raf = requestAnimationFrame(paint);
    }, { passive: true });
    rail.addEventListener('pointerleave', () => {
      rail.classList.remove('is-live'); ev = null;
      rail.querySelectorAll('a').forEach(x => x.classList.remove('is-hot'));
    });
  }

  /* ---- 4. a floating cursor light at the viewport level (very soft) ------ */
  if (fine && !reduce && !document.getElementById('ion-cursor-glow')) {
    const g = document.createElement('div');
    g.id = 'ion-cursor-glow';
    g.setAttribute('aria-hidden', 'true');
    document.body.appendChild(g);
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, raf = 0;
    const loop = () => {
      raf = 0;
      x += (tx - x) * 0.14; y += (ty - y) * 0.14;
      g.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.5) raf = requestAnimationFrame(loop);
    };
    addEventListener('pointermove', e => {
      tx = e.clientX; ty = e.clientY;
      g.classList.add('on');
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    addEventListener('pointerleave', () => g.classList.remove('on'));
  }
})();
