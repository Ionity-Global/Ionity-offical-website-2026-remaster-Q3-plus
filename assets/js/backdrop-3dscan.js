/* ============================================================================
   IONITY GLOBAL · backdrop-3dscan.js
   Bespoke 3D LiDAR Point-Cloud, Structured-Light & Spatial Mapping Backdrop
   Morphs smoothly between:
     1. part       — Precision Turbine / Impeller Metrology (±0.02 mm)
     2. factory    — Industrial Plant & Factory Terrestrial LiDAR (±2.0 mm)
     3. commercial — Commercial Complex & Topographic Aerial Mapping (±5.0 mm)
   Zero external dependencies · High-DPI 60fps · Reduced-motion friendly.
   ========================================================================== */
(() => {
  'use strict';

  const canvas = document.getElementById('bg3d');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = matchMedia('(max-width: 760px)').matches;
  const COUNT = isMobile ? 950 : 1850;

  /* ---------- deterministic PRNG so geometry is crisp & repeatable -------- */
  let seed = 9862026;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  /* ---------- 3D procedural dataset builders ------------------------------ */
  // Each point: { x, y, z, role } where role: 0=cyan, 1=blue, 2=orange accent, 3=ice wireframe
  function buildPartCloud(n) {
    const pts = [];
    const blades = 9;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      let x = 0, y = 0, z = 0, role = 0;

      if (u < 0.38) {
        // Helical turbine blades (9 curved airfoils)
        const b = Math.floor(rand() * blades);
        const r = 0.42 + rand() * 1.18;
        const h = (rand() - 0.5) * 0.72;
        const twist = h * 0.78 + r * 0.34;
        const angle = (b / blades) * Math.PI * 2 + twist + (rand() - 0.5) * 0.05;
        x = Math.cos(angle) * r;
        z = Math.sin(angle) * r;
        y = h * (1.0 - (r - 0.4) * 0.25);
        role = r > 1.38 ? 2 : 0;
      } else if (u < 0.58) {
        // Outer precision shroud ring + flange bevel
        const angle = rand() * Math.PI * 2;
        const ringBand = rand();
        const r = ringBand < 0.7 ? 1.62 + (rand() - 0.5) * 0.06 : 1.72 + (rand() - 0.5) * 0.05;
        const h = (rand() - 0.5) * (ringBand < 0.7 ? 0.52 : 0.14);
        x = Math.cos(angle) * r;
        z = Math.sin(angle) * r;
        y = ringBand < 0.7 ? h : -0.26 + h;
        role = ringBand < 0.7 ? 1 : 3;
      } else if (u < 0.76) {
        // Central machined hub & inner spline bore
        const angle = rand() * Math.PI * 2;
        const isInner = rand() < 0.45;
        const r = isInner ? 0.24 : 0.44 + (rand() - 0.5) * 0.03;
        const h = (rand() - 0.5) * (isInner ? 0.92 : 0.84);
        x = Math.cos(angle) * r;
        z = Math.sin(angle) * r;
        y = h;
        role = isInner ? 2 : 3;
      } else if (u < 0.88) {
        // 12 precision flange bolt holes + top cap rings
        const hole = Math.floor(rand() * 12);
        const a0 = (hole / 12) * Math.PI * 2;
        const bx = Math.cos(a0) * 1.48;
        const bz = Math.sin(a0) * 1.48;
        const ba = rand() * Math.PI * 2;
        const br = 0.065;
        x = bx + Math.cos(ba) * br;
        z = bz + Math.sin(ba) * br;
        y = -0.28 + (rand() - 0.5) * 0.12;
        role = 2;
      } else {
        // Metrology bounding wireframe & calibration datum rails
        const edge = Math.floor(rand() * 12);
        const t = (rand() - 0.5) * 3.7;
        const s = 1.85;
        const h = 0.68;
        if (edge < 4) {
          x = t; z = (edge % 2 ? 1 : -1) * s; y = (edge < 2 ? 1 : -1) * h;
        } else if (edge < 8) {
          z = t; x = (edge % 2 ? 1 : -1) * s; y = (edge < 6 ? 1 : -1) * h;
        } else {
          y = (rand() - 0.5) * (h * 2);
          x = ((edge - 8) % 2 ? 1 : -1) * s;
          z = ((edge - 8) < 2 ? 1 : -1) * s;
        }
        role = 3;
      }
      pts.push({ x: x * 1.05, y: y * 1.05, z: z * 1.05, role });
    }
    return pts;
  }

  function buildFactoryCloud(n) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const u = i / n;
      let x = 0, y = 0, z = 0, role = 0;

      if (u < 0.28) {
        // Factory floor LiDAR grid & aisle lanes
        const gx = Math.floor(rand() * 17) - 8;
        const gz = Math.floor(rand() * 13) - 6;
        if (rand() < 0.5) {
          x = gx * 0.28 + (rand() - 0.5) * 0.04;
          z = (rand() - 0.5) * 3.4;
        } else {
          z = gz * 0.28 + (rand() - 0.5) * 0.04;
          x = (rand() - 0.5) * 4.4;
        }
        y = -0.82;
        role = 1;
      } else if (u < 0.52) {
        // Pitched steel portal frames & trusses (5 structural bays)
        const bay = Math.floor(rand() * 5);
        const bx = -2.0 + bay * 1.0;
        const seg = rand();
        if (seg < 0.34) {
          // Left & right steel I-columns
          x = bx;
          z = rand() < 0.5 ? -1.45 : 1.45;
          y = -0.82 + rand() * 1.42;
          role = 3;
        } else if (seg < 0.78) {
          // Pitched gable roof truss
          const side = rand() < 0.5 ? -1 : 1;
          const t = rand();
          x = bx;
          z = side * (1.45 * (1 - t));
          y = 0.60 + t * 0.52;
          role = 0;
        } else {
          // Longitudinal purlins & ridge beam
          x = -2.0 + rand() * 4.0;
          const rail = Math.floor(rand() * 3);
          z = rail === 0 ? 0 : (rail === 1 ? -1.45 : 1.45);
          y = rail === 0 ? 1.12 : 0.60;
          role = 0;
        }
      } else if (u < 0.72) {
        // Twin industrial silos + hopper cones
        const silo = rand() < 0.5 ? -1 : 1;
        const cx = silo < 0 ? -1.25 : -0.45;
        const cz = -0.68;
        const a = rand() * Math.PI * 2;
        const h = rand();
        if (h < 0.78) {
          const r = 0.32;
          x = cx + Math.cos(a) * r;
          z = cz + Math.sin(a) * r;
          y = -0.78 + (h / 0.78) * 1.25;
        } else {
          const t = (h - 0.78) / 0.22;
          const r = 0.32 * (1 - t);
          x = cx + Math.cos(a) * r;
          z = cz + Math.sin(a) * r;
          y = 0.47 + t * 0.26;
        }
        role = 2;
      } else if (u < 0.90) {
        // Automated conveyor gantry & overhead piping runs
        const line = rand();
        if (line < 0.55) {
          // Production line machinery blocks + conveyor
          x = -0.2 + rand() * 2.1;
          z = 0.45 + (rand() - 0.5) * 0.48;
          y = -0.45 + (rand() < 0.5 ? 0 : -0.35 * rand());
          role = 0;
        } else {
          // Overhead MEP pipe run (3 parallel pipes)
          const pIdx = Math.floor(rand() * 3);
          x = -1.6 + rand() * 3.4;
          z = -0.15 + pIdx * 0.14;
          y = 0.36 + (rand() - 0.5) * 0.04;
          role = 2;
        }
      } else {
        // Central terrestrial LiDAR tripod scanner beacon + radial scan rays
        const t = rand();
        const a = rand() * Math.PI * 2;
        const r = t * 1.7;
        x = 0.65 + Math.cos(a) * r;
        z = 0.0 + Math.sin(a) * r;
        y = -0.48 + (rand() - 0.5) * 0.14;
        role = 2;
      }
      pts.push({ x, y, z, role });
    }
    return pts;
  }

  function buildCommercialCloud(n) {
    const pts = [];
    // Multi-tower commercial precinct + undulating topographic site mesh
    const towers = [
      { cx: -0.95, cz: -0.25, w: 0.95, d: 0.82, h: 1.55, floors: 6 },
      { cx:  0.15, cz: -0.45, w: 1.10, d: 0.95, h: 1.98, floors: 8 },
      { cx:  1.22, cz:  0.10, w: 0.86, d: 1.15, h: 1.20, floors: 4 },
      { cx: -0.35, cz:  0.85, w: 1.35, d: 0.68, h: 0.72, floors: 3 },
    ];

    for (let i = 0; i < n; i++) {
      const u = i / n;
      let x = 0, y = 0, z = 0, role = 0;

      if (u < 0.56) {
        // Commercial buildings: wireframe edges, floor slabs & curtain-wall mullions
        const b = towers[Math.floor(rand() * towers.length)];
        const baseY = -0.82;
        const pick = rand();
        if (pick < 0.45) {
          // Horizontal floor slab perimeters
          const fl = Math.floor(rand() * (b.floors + 1));
          const fy = baseY + (fl / b.floors) * b.h;
          const side = Math.floor(rand() * 4);
          const t = rand() - 0.5;
          if (side === 0) { x = b.cx + t * b.w; z = b.cz - b.d * 0.5; }
          else if (side === 1) { x = b.cx + t * b.w; z = b.cz + b.d * 0.5; }
          else if (side === 2) { x = b.cx - b.w * 0.5; z = b.cz + t * b.d; }
          else { x = b.cx + b.w * 0.5; z = b.cz + t * b.d; }
          y = fy;
          role = fl === b.floors ? 2 : 0;
        } else if (pick < 0.80) {
          // Vertical corner & facade mullions
          const side = Math.floor(rand() * 4);
          const t = (Math.floor(rand() * 5) / 4) - 0.5;
          if (side === 0) { x = b.cx + t * b.w; z = b.cz - b.d * 0.5; }
          else if (side === 1) { x = b.cx + t * b.w; z = b.cz + b.d * 0.5; }
          else if (side === 2) { x = b.cx - b.w * 0.5; z = b.cz + t * b.d; }
          else { x = b.cx + b.w * 0.5; z = b.cz + t * b.d; }
          y = baseY + rand() * b.h;
          role = 3;
        } else {
          // Rooftop solar / HVAC + datum markers
          x = b.cx + (rand() - 0.5) * b.w * 0.78;
          z = b.cz + (rand() - 0.5) * b.d * 0.78;
          y = baseY + b.h + (rand() < 0.35 ? 0.08 : 0);
          role = 2;
        }
      } else if (u < 0.92) {
        // Topographic terrain elevation contours around the precinct
        const angle = rand() * Math.PI * 2;
        const rad = 1.05 + rand() * 1.45;
        x = Math.cos(angle) * rad * 1.15;
        z = Math.sin(angle) * rad * 0.92;
        const elev = Math.sin(x * 1.4) * Math.cos(z * 1.4) * 0.22 + Math.sin((x + z) * 2.2) * 0.08;
        y = -0.84 + elev;
        role = elev > 0.08 ? 0 : 1;
      } else {
        // Aerial UAV photogrammetry flight path & frustum rays
        const t = rand();
        const a = t * Math.PI * 2;
        x = Math.cos(a) * 1.65;
        z = Math.sin(a) * 1.25;
        y = 1.38 + Math.sin(a * 2) * 0.1;
        role = 2;
      }
      pts.push({ x, y, z, role });
    }
    return pts;
  }

  const MODES = ['part', 'factory', 'commercial'];
  const META = {
    part:       { label: 'PART METROLOGY',    tol: '±0.02 mm', sensor: 'BLUE LASER + STRUCTURED LIGHT', pts: '4.8M PTS' },
    factory:    { label: 'FACTORY LiDAR',     tol: '±2.0 mm',  sensor: 'TERRESTRIAL SLAM + 360° LiDAR', pts: '142M PTS' },
    commercial: { label: 'COMMERCIAL MAP',    tol: '±5.0 mm',  sensor: 'BIM LiDAR + UAV PHOTOGRAMMETRY', pts: '88M PTS' },
  };

  const clouds = {
    part:       buildPartCloud(COUNT),
    factory:    buildFactoryCloud(COUNT),
    commercial: buildCommercialCloud(COUNT),
  };

  let activeMode = 'part';
  let fromCloud = clouds.part;
  let toCloud = clouds.part;
  let morphT = 1;
  let autoSwitchTimer = 0;
  let userPinned = false;

  // Working interpolated positions
  const curX = new Float32Array(COUNT);
  const curY = new Float32Array(COUNT);
  const curZ = new Float32Array(COUNT);
  const curRole = new Uint8Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    curX[i] = clouds.part[i].x;
    curY[i] = clouds.part[i].y;
    curZ[i] = clouds.part[i].z;
    curRole[i] = clouds.part[i].role;
  }

  function updateHud(mode) {
    const m = META[mode];
    if (!m) return;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('scanHudMode', m.label);
    set('scanHudTol', m.tol);
    set('scanHudSensor', m.sensor);
    set('scanHudPts', m.pts);
    document.querySelectorAll('[data-scan-mode]').forEach((btn) => {
      const isOn = btn.dataset.scanMode === mode;
      btn.classList.toggle('active', isOn);
      btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
    });
  }

  function setMode(name, fromUser = false) {
    if (!clouds[name] || name === activeMode) return;
    // Snapshot current interpolated positions as new origin
    fromCloud = new Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      fromCloud[i] = { x: curX[i], y: curY[i], z: curZ[i], role: curRole[i] };
    }
    toCloud = clouds[name];
    activeMode = name;
    morphT = 0;
    autoSwitchTimer = 0;
    if (fromUser) userPinned = true;
    updateHud(name);
  }

  window.IonityScan3D = { setMode, getMode: () => activeMode };

  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('[data-scan-mode]') : null;
    if (!btn) return;
    setMode(btn.dataset.scanMode, true);
  });

  /* ---------- pointer parallax + viewport sizing -------------------------- */
  let w = 0, h = 0, dpr = 1;
  let targetMx = 0, targetMy = 0, mx = 0, my = 0;
  let scrollNorm = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  window.addEventListener('pointermove', (e) => {
    targetMx = (e.clientX / Math.max(1, w) - 0.5) * 2;
    targetMy = (e.clientY / Math.max(1, h) - 0.5) * 2;
    document.documentElement.style.setProperty('--scan-mx', (e.clientX / Math.max(1, w) * 100).toFixed(1) + '%');
    document.documentElement.style.setProperty('--scan-my', (e.clientY / Math.max(1, h) * 100).toFixed(1) + '%');
  }, { passive: true });

  window.addEventListener('scroll', () => {
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollNorm = Math.min(1, Math.max(0, window.scrollY / maxS));
  }, { passive: true });

  /* ---------- colour palette (Ionity Brand: Cyan, Blue, Orange, Ice) ------ */
  const ROLE_RGB = [
    [0, 210, 255],   // 0: cyan
    [28, 132, 255],  // 1: ionity blue
    [255, 149, 0],   // 2: global orange
    [168, 224, 255], // 3: ice precision wireframe
  ];

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  let rotY = 0.4;
  let lastTs = performance.now();
  let hudTick = 0;

  function drawFrame(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (!reduceMotion) {
      rotY += dt * 0.24;
      autoSwitchTimer += dt;
      if (!userPinned && autoSwitchTimer > 13.5) {
        const nextIdx = (MODES.indexOf(activeMode) + 1) % MODES.length;
        setMode(MODES[nextIdx], false);
      }
      if (morphT < 1) {
        morphT = Math.min(1, morphT + dt * 1.05);
      }
    }

    mx += (targetMx - mx) * 0.06;
    my += (targetMy - my) * 0.06;

    const eMorph = easeOutCubic(morphT);
    for (let i = 0; i < COUNT; i++) {
      const a = fromCloud[i];
      const b = toCloud[i];
      curX[i] = a.x + (b.x - a.x) * eMorph;
      curY[i] = a.y + (b.y - a.y) * eMorph;
      curZ[i] = a.z + (b.z - a.z) * eMorph;
      curRole[i] = eMorph > 0.5 ? b.role : a.role;
    }

    ctx.clearRect(0, 0, w, h);

    // Subtle volumetric studio glow behind the point cloud
    const cx = w * 0.5 + mx * -26;
    const cy = h * (isMobile ? 0.44 : 0.48) + my * -18 - scrollNorm * 34;
    const scale = Math.min(w, h) * (isMobile ? 0.36 : 0.39);
    const fov = 4.6;

    const radGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, scale * 1.45);
    radGrad.addColorStop(0, 'rgba(0, 180, 255, 0.14)');
    radGrad.addColorStop(0.45, 'rgba(0, 121, 227, 0.06)');
    radGrad.addColorStop(0.75, 'rgba(255, 149, 0, 0.03)');
    radGrad.addColorStop(1, 'rgba(7, 8, 13, 0)');
    ctx.fillStyle = radGrad;
    ctx.fillRect(0, 0, w, h);

    // Rotation matrix (yaw + subtle pitch)
    const yaw = rotY + mx * 0.52;
    const pitch = 0.34 + my * 0.24 + scrollNorm * 0.28;
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    // Sweeping laser scan plane (vertical for part/commercial, radial for factory)
    const sweepPhase = (now * 0.00055) % 1;
    const sweepY = -1.25 + sweepPhase * 2.5;
    const sweepAngle = (now * 0.0014) % (Math.PI * 2);

    // Subtle 3D calibration floor ring
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.11)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const ringSteps = 64;
    for (let s = 0; s <= ringSteps; s++) {
      const a = (s / ringSteps) * Math.PI * 2;
      const rx0 = Math.cos(a) * 2.35;
      const rz0 = Math.sin(a) * 2.35;
      const ry0 = -0.92;
      const rx1 = rx0 * cyaw - rz0 * syaw;
      const rz1 = rx0 * syaw + rz0 * cyaw;
      const ry2 = ry0 * cp - rz1 * sp;
      const rz2 = ry0 * sp + rz1 * cp;
      const p = fov / (fov + rz2 + 2.4);
      const sx = cx + rx1 * scale * p;
      const sy = cy - ry2 * scale * p;
      if (s === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    // Laser sweep plane ring
    if (activeMode !== 'factory') {
      ctx.strokeStyle = 'rgba(0, 232, 255, 0.22)';
      ctx.beginPath();
      for (let s = 0; s <= 48; s++) {
        const a = (s / 48) * Math.PI * 2;
        const rx0 = Math.cos(a) * 1.95;
        const rz0 = Math.sin(a) * 1.95;
        const ry0 = sweepY;
        const rx1 = rx0 * cyaw - rz0 * syaw;
        const rz1 = rx0 * syaw + rz0 * cyaw;
        const ry2 = ry0 * cp - rz1 * sp;
        const rz2 = ry0 * sp + rz1 * cp;
        const p = fov / (fov + rz2 + 2.4);
        const sx = cx + rx1 * scale * p;
        const sy = cy - ry2 * scale * p;
        if (s === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    } else {
      // Factory 360° LiDAR beam wedge
      const bx0 = 0.65, by0 = -0.46, bz0 = 0;
      const ex0 = bx0 + Math.cos(sweepAngle) * 2.4;
      const ez0 = bz0 + Math.sin(sweepAngle) * 2.4;
      const proj = (px, py, pz) => {
        const x1 = px * cyaw - pz * syaw;
        const z1 = px * syaw + pz * cyaw;
        const y2 = py * cp - z1 * sp;
        const z2 = py * sp + z1 * cp;
        const k = fov / (fov + z2 + 2.4);
        return [cx + x1 * scale * k, cy - y2 * scale * k];
      };
      const [ox, oy] = proj(bx0, by0, bz0);
      const [tx1, ty1] = proj(ex0, by0 + 0.65, ez0);
      const [tx2, ty2] = proj(ex0, by0 - 0.35, ez0);
      const g = ctx.createLinearGradient(ox, oy, (tx1 + tx2) * 0.5, (ty1 + ty2) * 0.5);
      g.addColorStop(0, 'rgba(255, 149, 0, 0.34)');
      g.addColorStop(0.6, 'rgba(0, 210, 255, 0.14)');
      g.addColorStop(1, 'rgba(0, 210, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(tx1, ty1);
      ctx.lineTo(tx2, ty2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Render all 3D scan points with laser-hit luminance
    for (let i = 0; i < COUNT; i++) {
      const px = curX[i];
      const py = curY[i];
      const pz = curZ[i];

      const x1 = px * cyaw - pz * syaw;
      const z1 = px * syaw + pz * cyaw;
      const y2 = py * cp - z1 * sp;
      const z2 = py * sp + z1 * cp;

      const depth = fov + z2 + 2.4;
      if (depth <= 0.3) continue;
      const persp = fov / depth;
      const sx = cx + x1 * scale * persp;
      const sy = cy - y2 * scale * persp;
      if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;

      // Laser hit highlight calculation
      let hit = 0;
      if (activeMode === 'factory') {
        const pa = Math.atan2(pz, px - 0.65);
        let diff = Math.abs(pa - sweepAngle);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff < 0.28) hit = 1 - diff / 0.28;
      } else {
        const dist = Math.abs(py - sweepY);
        if (dist < 0.19) hit = 1 - dist / 0.19;
      }

      const rgb = ROLE_RGB[curRole[i]];
      const alpha = Math.min(0.95, Math.max(0.12, (persp * 0.72) + hit * 0.55));
      const radius = Math.max(0.9, (persp * 1.85) + hit * 1.45);

      if (hit > 0.35) {
        ctx.fillStyle = `rgba(215, 250, 255, ${alpha.toFixed(2)})`;
      } else {
        ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(2)})`;
      }

      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Subtle glowing halo on brightest laser-intercepted datum points
      if (hit > 0.72 && (i & 3) === 0) {
        ctx.fillStyle = curRole[i] === 2
          ? 'rgba(255, 160, 40, 0.22)'
          : 'rgba(0, 225, 255, 0.22)';
        ctx.beginPath();
        ctx.arc(sx, sy, radius * 3.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Update live azimuth telemetry every ~12 frames
    if (!reduceMotion && (++hudTick % 12 === 0)) {
      const deg = ((yaw * 180 / Math.PI) % 360 + 360) % 360;
      const azEl = document.getElementById('scanHudAz');
      if (azEl) azEl.textContent = deg.toFixed(1).padStart(5, '0') + '°';
    }

    if (!reduceMotion) requestAnimationFrame(drawFrame);
  }

  updateHud('part');
  requestAnimationFrame(drawFrame);
})();
