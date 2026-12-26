/* ============================================================================
 * IONITY GLOBAL · AETHER MATRIX v3 — Chromatic Halftone Wave Backdrop
 * Full-viewport WebGL micro-dot matrix with prismatic chromatic wave sweeps,
 * cursor caustic light, click shockwave ripples and 5 wave modes.
 *
 * Self-contained, zero dependencies, no external requests.
 * Layers above the existing site backdrop (z-index -1, screen blend) and sits
 * behind all content and glass tab bars; the SSR/static fallback stays intact.
 * Honors prefers-reduced-motion, document visibility and low-power GPUs.
 * ========================================================================== */
(function () {
  'use strict';

  if (window.__ionityAetherMatrixInit) return;
  window.__ionityAetherMatrixInit = true;

  if (!document.body) return; // loaded with defer, after the body exists

  var canvas = document.getElementById('aether-matrix');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'aether-matrix';
    canvas.className = 'aether-matrix';
    canvas.setAttribute('aria-hidden', 'true');
    // Insert as the first child so the existing .bg-grid / .grain (same z-index)
    // still paint softly on top, while the backdrop sits over bg3d / bg-field.
    document.body.insertBefore(canvas, document.body.firstChild);
  }

  var isTouchDevice = !!(
    (window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches) ||
    (window.innerWidth && window.innerWidth < 760)
  );

  canvas.style.cssText = [
    'position:fixed !important',
    'inset:0 !important',
    'width:100% !important',
    'height:100% !important',
    'display:block !important',
    'pointer-events:none !important',
    'z-index:-1 !important',
    // On mobile touch, avoid full-viewport mix-blend-mode:screen compositor readback every frame.
    // Balanced translucent opacity: gently faded for effortless copy legibility while keeping iridescent waves crisp.
    isTouchDevice ? 'mix-blend-mode:normal !important' : 'mix-blend-mode:screen !important',
    isTouchDevice ? 'opacity:0.49 !important' : 'opacity:0.46 !important',
    'transform:translateZ(0) !important',
    'will-change:transform !important',
    'background:#040710'
  ].join(';');

  var gl = null;
  try {
    gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: isTouchDevice ? 'default' : 'high-performance',
      preserveDrawingBuffer: false
    }) || canvas.getContext('experimental-webgl', { alpha: false, antialias: false, depth: false });
  } catch (_) {
    gl = null;
  }
  if (!gl) {
    document.documentElement.classList.add('no-aether-matrix');
    return;
  }
  document.documentElement.classList.add('has-aether-matrix');

  /* --------------------------------------------------------------------------
   * 1. SHADERS (GPU-ACCELERATED MICRO-DOT MATRIX + CHROMATIC WAVE ENGINE)
   * -------------------------------------------------------------------------- */
  var vertSrc = [
    'attribute vec2 aPos;',
    'void main() {',
    '  gl_Position = vec4(aPos, 0.0, 1.0);',
    '}'
  ].join('\n');

  var fragSrc = `
    precision highp float;

    uniform vec2  uRes;
    uniform float uTime;
    uniform vec2  uMouse;      // Normalized aspect-corrected cursor
    uniform float uMouseActive;
    uniform int   uMode;       // 0..4 wave styles
    uniform float uFrameMask;  // 0.0 = full viewport, 1.0 = rounded glass frame
    uniform vec4  uRipples[4]; // xy = center, z = age, w = active

    /* --- Smooth 2D Simplex-like Value Noise & fBM --- */
    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float amp = 0.5;
      mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
      for (int i = 0; i < 4; i++) {
        v += amp * noise(p);
        p = m * p * 2.02 + vec2(13.1, 7.7);
        amp *= 0.5;
      }
      return v;
    }

    /* --- Compute shared domain warp ONCE per dot (cuts fBM GPU work by 3x!) --- */
    vec2 computeWarp(vec2 p, float t) {
      return vec2(
        fbm(p * 1.35 + vec2(t * 0.16, -t * 0.12)),
        fbm(p * 1.35 + vec2(-t * 0.11 + 4.2, t * 0.15 + 1.8))
      );
    }

    /* --- Fluid Luminous Wave Field (5 Selectable Styles, reuses shared warp q) --- */
    float waveFieldWithWarp(vec2 p, vec2 q, float t) {
      float val = 0.0;

      if (uMode == 0) {
        // Mode 1: Iridescent Sweep (diagonal sweeping liquid-light ribbons)
        vec2 wp = p + (q - 0.5) * 0.62;
        float diag = dot(wp, vec2(0.7600, 0.6499));
        float sweep1 = sin(diag * 3.1 - t * 0.95 + q.x * 2.4);
        float sweep2 = sin(dot(wp, vec2(-0.5523, 0.8336)) * 2.4 + t * 0.62 + q.y * 2.0);
        float ribbon = smoothstep(-0.15, 0.92, sweep1 * 0.72 + sweep2 * 0.34);
        float fold = exp(-abs(sin(diag * 1.8 - t * 0.55 + q.y * 1.9)) * 3.2);
        val = clamp(ribbon * 0.88 + fold * 0.36, 0.0, 1.25);
      } else if (uMode == 1) {
        // Mode 2: Free-Floating Liquid Orbs roaming across the matrix
        float field = 0.0;
        for (int i = 0; i < 4; i++) {
          float fi = float(i);
          vec2 center = vec2(
            0.55 * sin(t * (0.28 + fi * 0.07) + fi * 1.7) + 0.22 * cos(t * 0.19 - fi),
            0.42 * cos(t * (0.23 + fi * 0.06) + fi * 2.3) + 0.18 * sin(t * 0.17 + fi * 1.1)
          );
          vec2 d = (p + (q - 0.5) * 0.32) - center;
          float r = 0.34 + 0.08 * sin(t * 0.7 + fi * 2.0);
          field += exp(-dot(d, d) / (r * r));
        }
        val = smoothstep(0.32, 1.45, field);
      } else if (uMode == 2) {
        // Mode 3: Aurora Interference (intersecting harmonic wave fronts)
        vec2 wp = p + (q - 0.5) * 0.48;
        float w1 = sin(wp.x * 4.2 + wp.y * 2.6 - t * 1.05);
        float w2 = cos(wp.x * 2.8 - wp.y * 4.4 + t * 0.82);
        float w3 = sin(length(wp) * 5.2 - t * 1.25);
        val = smoothstep(-0.25, 0.95, (w1 * 0.45 + w2 * 0.35 + w3 * 0.35));
      } else if (uMode == 3) {
        // Mode 4: Deep Plasma Caustics
        vec2 r = vec2(
          fbm(p * 1.7 + q * 1.4 + vec2(t * 0.20, 0.0)),
          fbm(p * 1.7 + q * 1.4 + vec2(0.0, -t * 0.18))
        );
        float f = fbm(p * 1.6 + r * 1.35);
        val = smoothstep(0.32, 0.82, f) * 1.15;
      } else {
        // Mode 5: Minimal Pearl Glass Sweep
        vec2 wp = p + (q - 0.5) * 0.35;
        float d = dot(wp, vec2(0.8211, 0.5708));
        float band = exp(-pow(sin(d * 1.9 - t * 0.65), 2.0) * 5.5);
        val = band * 1.08;
      }

      // Interactive cursor caustic illumination
      if (uMouseActive > 0.01) {
        vec2 md = p - uMouse;
        float glow = exp(-dot(md, md) * 7.5) * 0.65 * uMouseActive;
        val += glow;
      }

      // Click shockwave ripples across the dot matrix
      for (int i = 0; i < 4; i++) {
        vec4 rp = uRipples[i];
        if (rp.w > 0.5) {
          float dist = length(p - rp.xy);
          float radius = rp.z * 0.95;
          float dr = (dist - radius) * 11.0;
          float ring = exp(-dr * dr);
          float fade = max(0.0, 1.0 - rp.z * 0.65);
          val += ring * fade * 0.85;
        }
      }

      return clamp(val, 0.0, 1.35);
    }

    /* --- Signed Distance for Optional Rounded Squircle Glass Frame --- */
    float sdRoundedBox(vec2 p, vec2 b, float r) {
      vec2 q = abs(p) - b + r;
      return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / uRes;
      float minDim = min(uRes.x, uRes.y);
      vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / minDim;

      // Subtle optical lens curvature (tactile glass depth)
      float r2 = dot(p, p);
      vec2 lp = p * (1.0 + 0.065 * r2);

      // Rotated high-density diagonal micro-dot matrix
      float gridAngle = 0.68;
      float ca = cos(gridAngle), sa = sin(gridAngle);
      mat2 rot = mat2(ca, -sa, sa, ca);
      mat2 invRot = mat2(ca, sa, -sa, ca);

      // Adaptive dot density: crisp and fine on both 1080p and 4K
      float density = clamp(minDim * 0.115, 62.0, 118.0);
      vec2 gUV = rot * lp * density;
      vec2 cell = floor(gUV);
      vec2 local = fract(gUV) - 0.5;

      // World-space center of this physical dot
      vec2 cellP = invRot * ((cell + 0.5) / density);

      // Chromatic Aberration / Prismatic RGB Dispersion offset
      vec2 radialDir = normalize(cellP + vec2(0.0001));
      vec2 sweepDir = normalize(vec2(0.75, 0.66));
      float dispStrength = (uMode == 4) ? 0.014 : 0.032 + 0.028 * r2;
      vec2 disp = mix(sweepDir, radialDir, 0.45) * dispStrength;

      // Sample fluid wave at slightly separated R, G, B channels using ONE shared fBM warp
      // (identical chromatic dispersion & fluid wave geometry, 3x fewer fBM noise octaves per pixel)
      vec2 sharedWarp = computeWarp(cellP, uTime);
      float wR = waveFieldWithWarp(cellP + disp, sharedWarp, uTime);
      float wG = waveFieldWithWarp(cellP, sharedWarp, uTime);
      float wB = waveFieldWithWarp(cellP - disp, sharedWarp, uTime);

      // Subtle subpixel shift inside each dot for authentic CRT/OLED sheen
      float subShift = 0.075;
      float dR = length(local - vec2(subShift, 0.0));
      float dG = length(local);
      float dB = length(local + vec2(subShift, 0.0));

      // Brightness-reactive halftone dot radius (brighter = fuller, dark = tiny/invisible)
      float radR = mix(0.11, 0.44, clamp(wR, 0.0, 1.0));
      float radG = mix(0.11, 0.44, clamp(wG, 0.0, 1.0));
      float radB = mix(0.11, 0.44, clamp(wB, 0.0, 1.0));

      // Razor-sharp anti-aliased dot masks
      float aa = max(0.055, 1.15 / (minDim / density));
      float dotR = 1.0 - smoothstep(radR - aa, radR + aa, dR);
      float dotG = 1.0 - smoothstep(radG - aa, radG + aa, dG);
      float dotB = 1.0 - smoothstep(radB - aa, radB + aa, dB);

      // Balanced Ionity Blue + Original Prismatic Iridescence (scaled back from solid blue so subtle warm/cyan/violet shimmer shines through)
      float gradEdge = abs(wR - wB);
      vec3 prismTint = vec3(
        0.64 + 0.26 * sin(uTime * 0.4 + cellP.x * 3.0),
        0.84 + 0.16 * cos(uTime * 0.35 + cellP.y * 3.0),
        1.12 + 0.18 * sin(uTime * 0.45 - cellP.x * 2.5)
      );

      if (uMode == 3) {
        // Mode 4 richer cyan/violet/rose plasma tint
        prismTint = mix(vec3(0.35, 0.85, 1.18), vec3(0.95, 0.52, 1.10), 0.5 + 0.5 * sin(wG * 3.5 + uTime * 0.5));
      } else if (uMode == 4) {
        prismTint = vec3(0.76, 0.90, 1.08);
      }

      // Compose crisp illuminated dot RGB — balanced brightness for effortless text readability
      vec3 dotColor = vec3(
        dotR * pow(clamp(wR, 0.0, 1.2), 1.16),
        dotG * pow(clamp(wG, 0.0, 1.2), 1.16),
        dotB * pow(clamp(wB, 0.0, 1.2), 1.16)
      ) * prismTint;

      // Prismatic rainbow edge shimmer (cool blue + warm gold/cyan divergence)
      dotColor += vec3(dotR * wR * 0.88, dotG * wG * 0.96, dotB * wB * 1.12) * gradEdge * 1.32;

      // Soft translucent optical bloom diffused behind the dot matrix
      vec3 ambientDiffusion = vec3(wR, wG, wB) * prismTint * 0.14;

      // Deep midnight obsidian-blue base surface (scaled back from heavy solid blue)
      vec3 baseVoid = vec3(0.015, 0.022, 0.042);
      vec3 col = baseVoid + ambientDiffusion + dotColor * 0.82;

      // Subtle micro-dither film grain to prevent any 8-bit banding
      float grain = (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.018;
      col += grain;

      // Soft optical edge vignette
      float vig = smoothstep(1.25, 0.30, length(p * vec2(0.88, 1.0)));
      col *= mix(0.48, 1.0, vig);

      // Optional rounded squircle glass frame (kept for API parity; default off)
      if (uFrameMask > 0.01) {
        vec2 aspectBox = (uRes / minDim) * 0.46;
        float dBox = sdRoundedBox(p, aspectBox, 0.11);
        float mask = 1.0 - smoothstep(-0.008, 0.016, dBox);
        float rim = exp(-abs(dBox) * 90.0) * 0.08 * (0.4 + 0.6 * wG);
        col = mix(vec3(0.008, 0.009, 0.012), col + rim, mix(1.0, mask, uFrameMask));
      }

      // Subtle tone-mapping for silky highlights
      col = col / (1.0 + col * 0.18);
      col = pow(max(col, 0.0), vec3(0.95));

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compileShader(type, src) {
    var shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      if (window.console && console.warn) console.warn('AETHER matrix shader error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  var vShader = compileShader(gl.VERTEX_SHADER, vertSrc);
  var fShader = compileShader(gl.FRAGMENT_SHADER, fragSrc);
  if (!vShader || !fShader) {
    document.documentElement.classList.add('no-aether-matrix');
    return;
  }
  var prog = gl.createProgram();
  gl.attachShader(prog, vShader);
  gl.attachShader(prog, fShader);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    if (window.console && console.warn) console.warn('AETHER matrix link error:', gl.getProgramInfoLog(prog));
    document.documentElement.classList.add('no-aether-matrix');
    return;
  }
  gl.useProgram(prog);

  // Fullscreen quad
  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
    -1, -1,  1, -1,  -1, 1,
    -1,  1,  1, -1,   1, 1
  ]), gl.STATIC_DRAW);

  var aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  // Uniforms
  var uRes = gl.getUniformLocation(prog, 'uRes');
  var uTime = gl.getUniformLocation(prog, 'uTime');
  var uMouse = gl.getUniformLocation(prog, 'uMouse');
  var uMouseActive = gl.getUniformLocation(prog, 'uMouseActive');
  var uMode = gl.getUniformLocation(prog, 'uMode');
  var uFrameMask = gl.getUniformLocation(prog, 'uFrameMask');
  var uRipples = gl.getUniformLocation(prog, 'uRipples');

  /* --------------------------------------------------------------------------
   * 2. STATE & INTERACTION
   * -------------------------------------------------------------------------- */
  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var state = {
    width: window.innerWidth || 1,
    height: window.innerHeight || 1,
    dpr: 1,
    quality: 1,
    time: 0,
    mode: 0,
    frameMask: 0,
    mouseX: 0,
    mouseY: 0,
    targetMX: 0,
    targetMY: 0,
    mouseActive: 0,
    targetMouseActive: 0,
    reducedMotion: !!(motionQuery && motionQuery.matches),
    ripples: [
      { x: 0, y: 0, age: 0, active: 0 },
      { x: 0, y: 0, age: 0, active: 0 },
      { x: 0, y: 0, age: 0, active: 0 },
      { x: 0, y: 0, age: 0, active: 0 }
    ],
    nextRipple: 0,
    rafId: 0,
    lastTime: performance.now(),
    frameAvg: 16
  };

  var rippleData = new Float32Array(16);

  function toShaderCoords(clientX, clientY) {
    var minDim = Math.min(state.width, state.height) || 1;
    return [
      (clientX - state.width * 0.5) / minDim,
      ((state.height - clientY) - state.height * 0.5) / minDim
    ];
  }

  function spawnRipple(clientX, clientY) {
    if (state.reducedMotion) return;
    var c = toShaderCoords(clientX, clientY);
    var r = state.ripples[state.nextRipple];
    r.x = c[0];
    r.y = c[1];
    r.age = 0;
    r.active = 1;
    state.nextRipple = (state.nextRipple + 1) % state.ripples.length;
  }

  function computeDpr() {
    var maxDpr = isTouchDevice ? 1.0 : 1.5;
    var dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    // Keep the micro-dot shader razor sharp while respecting mobile GPU fill-rate.
    var maxPixels = (isTouchDevice ? 480000 : 2100000) * state.quality;
    var area = Math.max(1, state.width * state.height);
    var cap = Math.sqrt(maxPixels / area);
    if (cap < dpr) dpr = cap;
    return Math.max(0.55, dpr);
  }

  var resizeTimer = 0;
  function resizeNow() {
    var nw = window.innerWidth || 1;
    var nh = window.innerHeight || 1;
    // On mobile, ignore tiny URL-bar height jitter (< 75px) when width is unchanged
    if (isTouchDevice && nw === state.width && Math.abs(nh - state.height) < 75 && canvas.width > 0) {
      return;
    }
    state.width = nw;
    state.height = nh;
    state.dpr = computeDpr();
    canvas.width = Math.max(1, Math.floor(state.width * state.dpr));
    canvas.height = Math.max(1, Math.floor(state.height * state.dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (state.reducedMotion) renderOnce();
  }

  function resize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeNow, 120);
  }

  var isScrolling = false;
  var scrollStopTimer = 0;
  if (isTouchDevice) {
    window.addEventListener('scroll', function () {
      isScrolling = true;
      clearTimeout(scrollStopTimer);
      scrollStopTimer = setTimeout(function () { isScrolling = false; }, 130);
    }, { passive: true });
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('orientationchange', resizeNow, { passive: true });

  window.addEventListener('pointermove', function (e) {
    var c = toShaderCoords(e.clientX, e.clientY);
    state.targetMX = c[0];
    state.targetMY = c[1];
    state.targetMouseActive = 1;
  }, { passive: true });

  window.addEventListener('pointerleave', function () {
    state.targetMouseActive = 0;
  }, { passive: true });

  window.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    var t = e.target;
    if (t && t.closest && t.closest('input,textarea,select')) return;
    var c = toShaderCoords(e.clientX, e.clientY);
    state.targetMX = c[0];
    state.targetMY = c[1];
    state.targetMouseActive = 1;
    spawnRipple(e.clientX, e.clientY);
  }, { passive: true });

  window.addEventListener('pointerup', function (e) {
    if (e.pointerType === 'touch') state.targetMouseActive = 0;
  }, { passive: true });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (state.rafId) cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    } else if (!state.reducedMotion && !state.rafId) {
      state.lastTime = performance.now();
      state.rafId = requestAnimationFrame(render);
    }
  });

  /* --------------------------------------------------------------------------
   * 3. RENDER LOOP
   * -------------------------------------------------------------------------- */
  function uploadUniforms() {
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, state.time);
    gl.uniform2f(uMouse, state.mouseX, state.mouseY);
    gl.uniform1f(uMouseActive, state.mouseActive);
    gl.uniform1i(uMode, state.mode);
    gl.uniform1f(uFrameMask, state.frameMask);
    gl.uniform4fv(uRipples, rippleData);
  }

  function updateRipples(dt) {
    for (var i = 0; i < 4; i++) {
      var r = state.ripples[i];
      if (r.active) {
        r.age += dt;
        if (r.age > 1.65) r.active = 0;
      }
      rippleData[i * 4 + 0] = r.x;
      rippleData[i * 4 + 1] = r.y;
      rippleData[i * 4 + 2] = r.age;
      rippleData[i * 4 + 3] = r.active;
    }
  }

  function renderOnce() {
    updateRipples(0);
    uploadUniforms();
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  var lastDrawTime = 0;
  function render(now) {
    state.rafId = 0;
    if (document.hidden) return;
    if (state.reducedMotion) { renderOnce(); return; }

    // On mobile touch, pace shader at smooth 30fps (and 15fps during active finger scroll so scrolling stays butter-smooth)
    if (isTouchDevice) {
      var minFrameMs = isScrolling ? 66 : 33;
      if (lastDrawTime && (now - lastDrawTime) < minFrameMs) {
        state.rafId = requestAnimationFrame(render);
        return;
      }
      lastDrawTime = now;
    }

    var rawDt = (now - state.lastTime) / 1000;
    var dt = Math.min(rawDt, 0.06);
    state.lastTime = now;
    state.time += dt;

    // Smooth interpolation
    var ease = 1 - Math.exp(-8 * dt);
    state.mouseX += (state.targetMX - state.mouseX) * ease;
    state.mouseY += (state.targetMY - state.mouseY) * ease;
    state.mouseActive += (state.targetMouseActive - state.mouseActive) * (1 - Math.exp(-4 * dt));

    updateRipples(dt);
    uploadUniforms();
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // Gentle adaptive resolution guard if a low-end GPU struggles
    if (!isTouchDevice && rawDt > 0 && rawDt < 0.25) {
      state.frameAvg += (rawDt * 1000 - state.frameAvg) * 0.04;
      if (state.frameAvg > 34 && state.quality > 0.55) {
        state.quality = Math.max(0.55, state.quality * 0.86);
        state.frameAvg = 22;
        resizeNow();
      }
    }

    state.rafId = requestAnimationFrame(render);
  }

  function start() {
    if (state.rafId) return;
    if (state.reducedMotion) {
      renderOnce();
      return;
    }
    state.lastTime = performance.now();
    state.rafId = requestAnimationFrame(render);
  }

  function stop() {
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.rafId = 0;
  }

  if (motionQuery) {
    var onMotionChange = function () {
      state.reducedMotion = !!motionQuery.matches;
      if (state.reducedMotion) { stop(); renderOnce(); }
      else start();
    };
    if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionChange);
    else if (motionQuery.addListener) motionQuery.addListener(onMotionChange);
  }

  /* --------------------------------------------------------------------------
   * 4. PUBLIC API
   * -------------------------------------------------------------------------- */
  window.IonityMatrix = {
    canvas: canvas,
    NAMES: ['Iridescent Sweep', 'Liquid Orbs', 'Aurora Interference', 'Deep Plasma', 'Pearl Glass Sweep'],
    setMode: function (idx) {
      state.mode = ((Number(idx) % 5) + 5) % 5;
      if (state.reducedMotion) renderOnce();
    },
    getMode: function () { return state.mode; },
    cycleMode: function () {
      state.mode = (state.mode + 1) % 5;
      if (state.reducedMotion) renderOnce();
      return state.mode;
    },
    pulse: function (x, y) {
      spawnRipple(
        x === undefined || x === null ? state.width * 0.5 : x,
        y === undefined || y === null ? state.height * 0.5 : y
      );
    }
  };

  resizeNow();
  start();
})();
