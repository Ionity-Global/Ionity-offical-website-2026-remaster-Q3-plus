/* ============================================================================
   IONITY · core.js — navigation, scroll choreography, reveals, the "adventure"
   Vanilla JS. No dependencies. Progressive-enhancement first.
   ========================================================================== */
(() => {
  'use strict';
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- loader out → glitch.js detects #loader.done and fires the
         randomized static-glitch burst (single source of glitch truth) ----- */
  const root = document.documentElement;
  window.addEventListener('load', () => {
    const l = $('#loader');
    if (!l) return;
    setTimeout(() => {
      l.classList.add('done');
      // CRT "tune-in": the page resolves from blocky pixels to clear once.
      if (!reduce) {
        root.classList.add('crt-boot');
        setTimeout(() => root.classList.remove('crt-boot'), 1100);
      }
    }, reduce ? 250 : 320);
  });

  /* ---- CRT scanline shimmer while scrolling (brief, faint) --------------- */
  if (!reduce) {
    let crtT = 0;
    addEventListener('scroll', () => {
      root.classList.add('crt-scroll');
      clearTimeout(crtT);
      crtT = setTimeout(() => root.classList.remove('crt-scroll'), 220);
    }, { passive: true });
  }

  /* ---- nav: scrolled state + mobile menu -------------------------------- */
  const nav = $('.nav');
  const onScroll = () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 24);
    const p = $('#progressTop');
    if (p) {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      p.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    }
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = $('#burger'), links = $('#navLinks');
  if (burger && links) {
    burger.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
      document.body.classList.toggle('nav-open', open);
    });
    $$('a', links).forEach(a => a.addEventListener('click', () => {
      links.classList.remove('open'); burger.setAttribute('aria-expanded', false);
      document.body.classList.remove('nav-open');
    }));
    // tap outside the centred panel (or Esc) closes it
    document.addEventListener('click', (e) => {
      if (!links.classList.contains('open')) return;
      if (links.contains(e.target) || burger.contains(e.target)) return;
      links.classList.remove('open'); burger.setAttribute('aria-expanded', false);
      document.body.classList.remove('nav-open');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && links.classList.contains('open')) {
        links.classList.remove('open'); burger.setAttribute('aria-expanded', false);
        document.body.classList.remove('nav-open');
      }
    });
  }

  /* ---- hero ecosystem video: pause when off-screen ---------------------- */
  const heroVid = $('.sheet-video__media');
  if (heroVid && 'IntersectionObserver' in window) {
    const vio = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { heroVid.play && heroVid.play().catch(() => {}); }
        else { heroVid.pause && heroVid.pause(); }
      });
    }, { threshold: 0.1 });
    vio.observe(heroVid);
  }

  /* ---- Latest: lazy YouTube embed — autoplay (muted) on scroll-in or click - */
  const yt = $('#ytEmbed');
  if (yt) {
    const ids = (yt.dataset.yt || '').split(',').map(s => s.trim()).filter(Boolean);
    const id = ids[0];
    let loaded = false;
    const load = (auto) => {
      if (loaded || !id) return; loaded = true;
      const f = document.createElement('iframe');
      f.className = 'yt-frame'; f.title = 'Ionity video';
      f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
      f.setAttribute('allowfullscreen', '');
      const playlistParam = ids.length > 1 ? '&loop=1&playlist=' + ids.join(',') : '';
      f.src = 'https://www.youtube-nocookie.com/embed/' + id +
        '?rel=0&modestbranding=1&playsinline=1' + playlistParam + (auto ? '&autoplay=1&mute=1' : '&autoplay=1');
      yt.appendChild(f); yt.classList.add('loaded');
    };
    yt.addEventListener('click', () => load(false));   // click = with sound
    yt.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); load(false); } });
    if (!reduce && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => {
        es.forEach(e => { if (e.isIntersecting) { load(true); io.disconnect(); } });   // scroll-in = muted autoplay
      }, { threshold: 0.5 });
      io.observe(yt);
    }
  }

  /* ---- portal "Access System" opens the AEDi assistant ------------------ */
  const access = $('#portalAccess');

  /* ---- Bulletproof sticky marquee banner on scroll ---------------------- */
  const mq = document.querySelector('.marquee.marquee-sticky');
  if (mq) {
    const ph = document.createElement('div');
    ph.style.display = 'none';
    mq.parentNode.insertBefore(ph, mq);
    const navEl = document.getElementById('nav');
    const onScrollMq = () => {
      const navH = navEl ? navEl.offsetHeight : 76;
      const triggerY = ph.style.display === 'none'
        ? mq.getBoundingClientRect().top + window.scrollY - navH
        : ph.getBoundingClientRect().top + window.scrollY - navH;
      if (window.scrollY >= triggerY) {
        if (ph.style.display === 'none') {
          ph.style.height = mq.offsetHeight + 'px';
          ph.style.display = 'block';
          mq.style.position = 'fixed';
          mq.style.top = navH + 'px';
          mq.style.left = '0';
          mq.style.right = '0';
          mq.style.zIndex = '800';
        }
      } else if (ph.style.display !== 'none') {
        ph.style.display = 'none';
        mq.style.position = '';
        mq.style.top = '';
        mq.style.left = '';
        mq.style.right = '';
        mq.style.zIndex = '';
      }
    };
    window.addEventListener('scroll', onScrollMq, { passive: true });
    window.addEventListener('resize', onScrollMq, { passive: true });
    onScrollMq();
  }
  if (access) access.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();   // else this click bubbles to AEDi's outside-click handler and re-closes it
    const t = document.getElementById('aediToggle');
    if (t) t.click();
  });

  /* ---- reveal on scroll -------------------------------------------------- */
  const reveals = $$('.reveal');
  if (reveals.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      reveals.forEach(el => el.classList.add('in'));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
      reveals.forEach(el => io.observe(el));
    }
  }

  /* ---- adventure scroll-rail (active section dot) ----------------------- */
  const acts = $$('[data-act]');
  const rail = $('#scrollRail');
  if (acts.length && rail) {
    rail.innerHTML = acts.map(a =>
      `<a href="#${a.id}" data-for="${a.id}" aria-label="${a.dataset.act}"><span>${a.dataset.act}</span></a>`
    ).join('');
    const dots = $$('a', rail);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            dots.forEach(d => d.classList.toggle('active', d.dataset.for === e.target.id));
          }
        });
      }, { threshold: 0.5 });
      acts.forEach(a => io.observe(a));
    }
  }

  /* ---- count-up numbers -------------------------------------------------- */
  const counters = $$('[data-count]');
  if (counters.length && !reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        const el = e.target, end = parseFloat(el.dataset.count), suf = el.dataset.suffix || '';
        const dec = (el.dataset.count.split('.')[1] || '').length;
        let t0 = null;
        const tick = (t) => {
          if (!t0) t0 = t;
          const p = Math.min((t - t0) / 1400, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (end * eased).toFixed(dec) + suf;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 });
    counters.forEach(c => io.observe(c));
  } else { counters.forEach(c => c.textContent = c.dataset.count + (c.dataset.suffix || '')); }

  /* ---- hero parallax (pointer) ------------------------------------------ */
  const orbit = $('.orbit-field');
  if (orbit && !reduce && matchMedia('(pointer:fine)').matches) {
    addEventListener('pointermove', (e) => {
      const x = (e.clientX / innerWidth - .5), y = (e.clientY / innerHeight - .5);
      orbit.style.transform = `translate(${x * 18}px, ${y * 18}px)`;
    }, { passive: true });
  }

  /* ---- year stamp -------------------------------------------------------- */
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

  /* ---- expose tiny event bus for blips ---------------------------------- */
  window.Ionity = window.Ionity || {};
  $$('a.btn, .nav-cta .btn, .icon-btn').forEach(b => {
    b.addEventListener('mouseenter', () => window.Ionity.blip && window.Ionity.blip('hover'));
    b.addEventListener('click',      () => window.Ionity.blip && window.Ionity.blip('click'));
  });

  /* ---- PWA: register the service worker (installable + offline) ---------- */
  if ('serviceWorker' in navigator) {
    addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
  }
})();
