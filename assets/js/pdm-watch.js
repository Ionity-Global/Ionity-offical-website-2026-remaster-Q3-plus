/* ============================================================================
   IONITY · pdm-watch.js — PREDICTIVE MAINTENANCE WATCH (Edge Lab tool)
   The same idea an Ionity PdM node runs in the field: learn a machine's normal
   vibration signature, then flag drift before it becomes a breakdown.
   PRINCIPLE: REAL SIGNAL ONLY. NO SIMULATION. NOTHING LEAVES THE DEVICE.
     • source 1: accelerometer (DeviceMotion) — real linear acceleration, m/s²
     • source 2: microphone (getUserMedia + AnalyserNode) — real RMS amplitude
   Baseline is learned from ~3 s of live signal; the anomaly score is the
   rolling level divided by that learned baseline. Audio is never recorded.
   ========================================================================== */
(() => {
  'use strict';
  const root = document.getElementById('pdm');
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const cv = $('#pdCanvas'), term = $('#pdTerm'), statusEl = $('#pdStatus');
  const startBtn = $('#pdStart'), relearnBtn = $('#pdRelearn'), srcBtn = $('#pdSrc');
  const elLevel = $('#pdLevel'), elScore = $('#pdScore'), elHealth = $('#pdHealth'),
        elHealthBar = $('#pdHealthBar'), elSource = $('#pdSource'), elHint = $('#pdHint');
  if (!cv) return;
  const cx = cv.getContext('2d');

  const HZ = 20, N = 240, WIN = 16, LEARN = 60;          // 20 Hz · 12 s window · 3 s learn
  const FLOOR = { motion: 0.08, sound: 0.004 };          // noise floors so a silent baseline can't divide by ~0
  const UNIT  = { motion: ' m/s²', sound: ' FS' };
  const DRIFT = 1.8, ANOM = 3.0;

  let data = [], learn = [], base = 0, ema = 1, state = 'idle', src = null, timer = null;
  let motionPeak = 0, motionSeen = false, motionOn = false;
  let stream = null, actx = null, analyser = null, buf = null;
  let W = 0, H = 0;

  const stamp = () => { const d = new Date(); return [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':'); };
  function log(msg, cls) {
    if (!term) return;
    const ln = document.createElement('div'); ln.className = 'ln';
    const ts = document.createElement('span'); ts.className = 'ts'; ts.textContent = `[${stamp()}] `;
    const tx = document.createElement('span'); if (cls) tx.className = cls; tx.textContent = msg;
    ln.append(ts, tx); term.appendChild(ln); term.scrollTop = term.scrollHeight;
    while (term.children.length > 60) term.firstChild.remove();
  }
  const setStatus = (t, k) => { if (statusEl) { statusEl.textContent = t; statusEl.dataset.kind = k || ''; } };
  const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1);

  /* ---- real sources -------------------------------------------------------- */
  function onMotion(e) {
    const a = e.acceleration;
    let m;
    if (a && a.x != null) m = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
    else { const g = e.accelerationIncludingGravity || {}; m = Math.abs(Math.hypot(g.x || 0, g.y || 0, g.z || 0) - 9.81); }
    motionSeen = true; if (m > motionPeak) motionPeak = m;
  }
  async function openMotion() {
    try {
      if (typeof DeviceMotionEvent === 'undefined') return false;
      if (DeviceMotionEvent.requestPermission) { const p = await DeviceMotionEvent.requestPermission(); if (p !== 'granted') return false; }
      if (!motionOn) { window.addEventListener('devicemotion', onMotion); motionOn = true; }
      motionSeen = false;
      await new Promise((r) => setTimeout(r, 900));        // desktops expose the API but never fire it
      return motionSeen;
    } catch { return false; }
  }
  async function openSound() {
    try {
      if (analyser) return true;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      actx = new (window.AudioContext || window.webkitAudioContext)();
      analyser = actx.createAnalyser(); analyser.fftSize = 1024;
      actx.createMediaStreamSource(stream).connect(analyser);   // analysed only — never recorded or played back
      buf = new Float32Array(analyser.fftSize);
      return true;
    } catch { return false; }
  }
  function closeSound() {
    try { stream && stream.getTracks().forEach((t) => t.stop()); actx && actx.close(); } catch {}
    stream = actx = analyser = buf = null;
  }
  function read() {
    if (src === 'motion') { const v = motionPeak; motionPeak = 0; return v; }
    if (!analyser) return 0;
    analyser.getFloatTimeDomainData(buf);
    let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    return Math.sqrt(s / buf.length);
  }

  /* ---- detector ------------------------------------------------------------ */
  function setLevel(score) {
    const next = score > ANOM ? 'anomaly' : score > DRIFT ? 'drift' : 'watch';
    if (next === state) return;
    const prev = state; state = next;
    if (next === 'drift')   { setStatus('● DRIFT DETECTED', 'live'); log(`drift — signature ${score.toFixed(2)}× learned baseline. watching.`, 'warn'); }
    if (next === 'anomaly') { setStatus('● ANOMALY · SERVICE NOW', 'live'); log('anomaly confirmed — in the field this raises a work order.', 'warn'); window.Ionity && window.Ionity.blip && window.Ionity.blip('warn'); }
    if (next === 'watch' && prev !== 'learn') { setStatus('● NORMAL · WATCHING', 'live'); log('signature back within learned baseline.', 'ok'); }
  }
  function beginLearn() {
    learn = []; ema = 1; base = 0; state = 'learn';
    setStatus('● LEARNING BASELINE', 'live');
    log(`learning normal signature from ${src === 'motion' ? 'accelerometer' : 'microphone'} — keep the device ${src === 'motion' ? 'still' : 'in normal conditions'} for 3 s…`);
    if (elHint) elHint.textContent = src === 'motion' ? 'Then shake or tap the device to introduce a fault.' : 'Then tap the desk, clap or run something noisy to introduce a fault.';
  }
  function tick() {
    const v = read();
    data.push(v); if (data.length > N) data.shift();
    if (state === 'learn') {
      learn.push(v);
      if (learn.length >= LEARN) {
        base = Math.max(mean(learn), FLOOR[src]);
        state = 'watch'; setStatus('● NORMAL · WATCHING', 'live');
        log(`baseline learned: ${base.toFixed(src === 'motion' ? 2 : 4)}${UNIT[src]} from ${LEARN} real samples.`, 'ok');
      }
    } else if (base) {
      const lvl = mean(data.slice(-WIN));
      ema = ema * 0.8 + (lvl / base) * 0.2;
      const health = Math.max(0, Math.min(100, Math.round(100 - (ema - 1) * 45)));
      if (elScore) elScore.textContent = ema.toFixed(2) + '×';
      if (elHealth) elHealth.textContent = health + '%';
      if (elHealthBar) { elHealthBar.style.width = health + '%'; elHealthBar.style.background = ema > ANOM ? 'var(--bad)' : ema > DRIFT ? 'var(--warn)' : 'var(--good)'; }
      setLevel(ema);
    }
    if (elLevel) elLevel.textContent = v.toFixed(src === 'motion' ? 2 : 4) + UNIT[src];
    draw();
  }

  /* ---- trace --------------------------------------------------------------- */
  function size() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return;
    cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
  }
  function draw() {
    if (!W) return;
    cx.clearRect(0, 0, W, H);
    cx.strokeStyle = 'rgba(120,170,255,.12)'; cx.lineWidth = 1;
    for (let y = 1; y < 4; y++) { cx.beginPath(); cx.moveTo(0, y * H / 4); cx.lineTo(W, y * H / 4); cx.stroke(); }
    for (let x = 1; x < 8; x++) { cx.beginPath(); cx.moveTo(x * W / 8, 0); cx.lineTo(x * W / 8, H); cx.stroke(); }
    if (!data.length) return;
    const ref = base || Math.max(mean(data), FLOOR[src] || 0.01);
    const top = Math.max(ref * ANOM * 1.25, Math.max.apply(null, data) * 1.1);
    const Y = (v) => H - 4 - (v / top) * (H - 10);
    if (base) {
      cx.fillStyle = 'rgba(43,229,160,.08)'; cx.fillRect(0, Y(base * DRIFT), W, H - Y(base * DRIFT));
      cx.strokeStyle = 'rgba(43,229,160,.5)'; cx.setLineDash([6, 6]); cx.beginPath(); cx.moveTo(0, Y(base * DRIFT)); cx.lineTo(W, Y(base * DRIFT)); cx.stroke();
      cx.strokeStyle = 'rgba(255,40,40,.45)'; cx.beginPath(); cx.moveTo(0, Y(base * ANOM)); cx.lineTo(W, Y(base * ANOM)); cx.stroke(); cx.setLineDash([]);
      cx.fillStyle = 'rgba(234,240,249,.7)'; cx.font = '10px JetBrains Mono, monospace';
      cx.fillText('learned normal band', 8, Y(base * DRIFT) - 5);
    }
    const col = state === 'anomaly' ? '#FF2828' : state === 'drift' ? '#FF9500' : '#00D2FF';
    cx.strokeStyle = col; cx.lineWidth = 2; cx.shadowColor = col; cx.shadowBlur = 8; cx.beginPath();
    const off = N - data.length;
    data.forEach((v, i) => { const x = (i + off) / (N - 1) * W, y = Y(v); i ? cx.lineTo(x, y) : cx.moveTo(x, y); });
    cx.stroke(); cx.shadowBlur = 0;
  }

  /* ---- controls ------------------------------------------------------------ */
  async function use(which) {
    const ok = which === 'motion' ? await openMotion() : await openSound();
    if (!ok) return false;
    if (which === 'motion') closeSound();
    src = which; data = [];
    if (elSource) elSource.textContent = which === 'motion' ? 'ACCELEROMETER' : 'MICROPHONE';
    if (srcBtn) { srcBtn.hidden = false; srcBtn.textContent = which === 'motion' ? 'Use microphone' : 'Use motion sensor'; }
    beginLearn();
    if (!timer) timer = setInterval(tick, 1000 / HZ);
    return true;
  }
  function stop() {
    clearInterval(timer); timer = null; closeSound();
    if (motionOn) { window.removeEventListener('devicemotion', onMotion); motionOn = false; }
    state = 'idle'; src = null; setStatus('DORMANT', 'idle');
    if (startBtn) startBtn.textContent = 'Start PdM watch';
    if (relearnBtn) relearnBtn.hidden = true; if (srcBtn) srcBtn.hidden = true;
    log('watch stopped — sensors released.');
  }
  async function start() {
    if (timer) { stop(); return; }
    startBtn.disabled = true; setStatus('● ACTIVATING', 'live');
    const ok = (await use('motion')) || (await use('sound'));
    startBtn.disabled = false;
    if (!ok) { setStatus('NO SENSOR AVAILABLE', 'idle'); log('no accelerometer or microphone available (or permission declined). nothing to measure — and we do not fake it.', 'warn'); return; }
    startBtn.textContent = 'Stop watch'; if (relearnBtn) relearnBtn.hidden = false;
    window.Ionity && window.Ionity.blip && window.Ionity.blip('ok');
  }
  startBtn && startBtn.addEventListener('click', start);
  relearnBtn && relearnBtn.addEventListener('click', () => { if (src) beginLearn(); });
  srcBtn && srcBtn.addEventListener('click', async () => {
    const want = src === 'motion' ? 'sound' : 'motion';
    srcBtn.disabled = true;
    if (!(await use(want))) log(`${want === 'motion' ? 'accelerometer' : 'microphone'} not available on this device — staying on current source.`, 'warn');
    srcBtn.disabled = false;
  });
  if ('ResizeObserver' in window) { const ro = new ResizeObserver(() => { size(); draw(); }); ro.observe(cv); } else { size(); }
  window.addEventListener('pagehide', () => { if (timer) stop(); });
})();
