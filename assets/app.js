(() => {
  'use strict';
  const KEY = 'paperwing-v2';
  const $ = (s) => document.querySelector(s);
  const PRESETS = {
    dart:   { name: 'The Dart',   span: 60,  nose: 70, sweep: 72, fold: 85 },
    glider: { name: 'The Glider', span: 122, nose: 30, sweep: 28, fold: 82 },
    stunt:  { name: 'The Stunt',  span: 86,  nose: 12, sweep: 50, fold: 45 },
    arrow:  { name: 'The Arrow',  span: 42,  nose: 92, sweep: 88, fold: 95 }
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
  const state = {
    plane: Object.assign({}, PRESETS.dart, saved.plane || {}),
    preset: saved.preset || 'dart',
    wind: saved.wind ?? 8, power: saved.power ?? 70,
    pins: Array.isArray(saved.pins) ? saved.pins.slice(0, 8) : [],
    mode: saved.mode === 'dusk' ? 'dusk' : 'sunny', custom: saved.custom || 0
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

  /* ---------- plane sheet (SVG) ---------- */
  const svg = $('#plane-svg');
  const NS = 'http://www.w3.org/2000/svg';
  function geom(p) {
    const noseY = 100 - (40 + p.nose * 0.5);
    const tipY = 118 + p.sweep * 0.7;
    return { noseY, tipY, tipR: 160 + p.span, tipL: 160 - p.span };
  }
  function planeSVG(p, small) {
    const g = geom(p);
    const pts = `160,${g.noseY} ${g.tipR},${g.tipY} 172,200 148,200 ${g.tipL},${g.tipY}`;
    return `<polygon points="${pts}" fill="#fff" stroke="#2b2a33" stroke-width="${small ? 4 : 2.5}" stroke-linejoin="round"/>` +
      `<line x1="160" y1="${g.noseY}" x2="160" y2="200" stroke="#d9412f" stroke-width="${small ? 3 : 2}" stroke-dasharray="${small ? '0' : '6 5'}"/>` +
      `<line x1="160" y1="${g.noseY + 12}" x2="${(g.tipR + 160) / 2 + 10}" y2="${(g.tipY + g.noseY) / 2 + 30}" stroke="#2b2a33" stroke-opacity=".25" stroke-width="1.5"/>` +
      `<line x1="160" y1="${g.noseY + 12}" x2="${(g.tipL + 160) / 2 - 10}" y2="${(g.tipY + g.noseY) / 2 + 30}" stroke="#2b2a33" stroke-opacity=".25" stroke-width="1.5"/>`;
  }
  function drawSheet() {
    const p = state.plane, g = geom(p);
    svg.innerHTML = planeSVG(p) +
      `<g class="handles">` +
      `<circle class="h" data-h="tip" cx="${g.tipR}" cy="${g.tipY}" r="11" fill="#d9412f" stroke="#fff" stroke-width="3" tabindex="0" role="slider" aria-label="Wingtip: wingspan ${Math.round(p.span)}, sweep ${Math.round(p.sweep)}. Arrow keys left and right change span, up and down change sweep." aria-valuenow="${Math.round(p.span)}" aria-valuemin="40" aria-valuemax="130"/>` +
      `<circle class="h" data-h="nose" cx="160" cy="${g.noseY}" r="11" fill="#d9412f" stroke="#fff" stroke-width="3" tabindex="0" role="slider" aria-label="Nose weight ${Math.round(p.nose)}. Arrow keys up and down." aria-valuenow="${Math.round(p.nose)}" aria-valuemin="0" aria-valuemax="100"/>` +
      `</g>` +
      `<text x="${clamp(g.tipR + 4, 0, 250)}" y="${g.tipY + 30}" font-size="14" fill="#5a5560" font-family="cursive">span ${Math.round(p.span)}</text>` +
      `<text x="176" y="${g.noseY + 6}" font-size="14" fill="#5a5560" font-family="cursive">nose ${Math.round(p.nose)}</text>`;
    $('#plane-name').textContent = p.name;
    document.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-pressed', String(t.dataset.preset === state.preset)));
  }
  let dragH = null;
  function svgPoint(e) {
    const r = svg.getBoundingClientRect();
    return { x: (e.clientX - r.left) * 320 / r.width, y: (e.clientY - r.top) * 220 / r.height };
  }
  function markCustom() {
    if (state.preset !== 'custom') { state.custom += 1; state.preset = 'custom'; state.plane.name = 'Custom #' + state.custom; }
  }
  function applyHandle(h, pt) {
    const p = state.plane;
    if (h === 'tip') { p.span = clamp(Math.abs(pt.x - 160), 40, 130); p.sweep = clamp((pt.y - 118) / 0.7, 0, 100); }
    else { p.nose = clamp((100 - pt.y - 40) / 0.5, 0, 100); }
    markCustom(); drawSheet();
  }
  svg.addEventListener('pointerdown', (e) => {
    const t = e.target.closest('.h'); if (!t) return;
    dragH = t.dataset.h; svg.setPointerCapture(e.pointerId); e.preventDefault();
  });
  svg.addEventListener('pointermove', (e) => { if (dragH) applyHandle(dragH, svgPoint(e)); });
  const endDrag = () => { if (dragH) { dragH = null; save(); drawSheet(); } };
  svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);
  svg.addEventListener('keydown', (e) => {
    const t = e.target.closest('.h'); if (!t) return;
    const p = state.plane, step = e.shiftKey ? 10 : 3; let used = true;
    if (t.dataset.h === 'tip') {
      if (e.key === 'ArrowRight') p.span = clamp(p.span + step, 40, 130);
      else if (e.key === 'ArrowLeft') p.span = clamp(p.span - step, 40, 130);
      else if (e.key === 'ArrowDown') p.sweep = clamp(p.sweep + step, 0, 100);
      else if (e.key === 'ArrowUp') p.sweep = clamp(p.sweep - step, 0, 100);
      else used = false;
    } else {
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') p.nose = clamp(p.nose + step, 0, 100);
      else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') p.nose = clamp(p.nose - step, 0, 100);
      else used = false;
    }
    if (!used) return;
    e.preventDefault(); markCustom(); save(); drawSheet();
    const again = svg.querySelector(`.h[data-h="${t.dataset.h}"]`); if (again) again.focus();
  });
  document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => {
    state.preset = b.dataset.preset; state.plane = Object.assign({}, PRESETS[b.dataset.preset]);
    $('#s-fold').value = state.plane.fold; $('#o-fold').textContent = state.plane.fold;
    save(); drawSheet(); drawSky();
  }));

  /* ---------- stickers ---------- */
  const bind = (id, fn) => { const el = $('#s-' + id), out = $('#o-' + id); el.addEventListener('input', () => { out.textContent = el.value; fn(+el.value); save(); }); };
  $('#s-fold').value = state.plane.fold; $('#o-fold').textContent = state.plane.fold;
  $('#s-wind').value = state.wind; $('#o-wind').textContent = state.wind;
  $('#s-power').value = state.power; $('#o-power').textContent = state.power;
  bind('fold', v => { state.plane.fold = v; markCustom(); drawSheet(); });
  bind('wind', v => { state.wind = v; });
  bind('power', v => { state.power = v; });

  /* ---------- sky ---------- */
  const cv = $('#sky'), ctx = cv.getContext('2d');
  const W = 1200, H = 420, GROUND = 360, PX = 9; // 9 px per metre
  const LAUNCH = { x: 4, y: 7 };
  let flight = null, trail = [], camX = 0, confetti = [], aim = null, raf = 0;
  const clouds = Array.from({ length: 9 }, (_, i) => ({ x: i * 34 + (i % 3) * 9, y: 4 + (i * 7) % 18, s: 0.7 + (i % 4) * 0.2 }));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function physics(p, wind) {
    const Lk = 0.10 + p.span * 0.0009 - p.sweep * 0.0002;
    const cl = 1.1 - p.nose / 100 * 0.5;
    const Dk = 0.022 + p.span * 0.00010 + (100 - p.fold) * 0.00022 - p.sweep * 0.00004;
    return { Lk, cl, Dk, wob: (100 - p.fold) / 100, wind: wind * 0.12 };
  }
  function startFlight(power, angleDeg) {
    const v0 = 6 + power * 0.14, a = angleDeg * Math.PI / 180;
    seed = 7 + Math.round(state.plane.span + state.plane.nose * 3 + state.plane.fold * 7);
    flight = { x: LAUNCH.x, y: LAUNCH.y, vx: Math.cos(a) * v0, vy: Math.sin(a) * v0, t: 0, k: physics(state.plane, state.wind), done: false, max: 0 };
    trail = [{ x: flight.x, y: flight.y }]; confetti = []; camX = 0;
    $('#r-grade').textContent = 'wheee…';
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function step(f, dt) {
    const k = f.k;
    const ax0 = f.vx - k.wind, ay0 = f.vy, v = Math.hypot(ax0, ay0) || 0.01;
    let lift = Math.min(k.Lk * k.cl * v * v, 9.8 * 2.2);
    const drag = k.Dk * v * v;
    let ax = (-ay0 / v) * lift - (ax0 / v) * drag;
    let ay = (ax0 / v) * lift - (ay0 / v) * drag - 9.8;
    ay += (rnd() - 0.5) * 9 * k.wob;
    f.vx += ax * dt; f.vy += ay * dt;
    if (f.vx < 0.6) f.vx = 0.6;
    f.x += f.vx * dt; f.y += f.vy * dt; f.t += dt;
    if (f.y > 36) { f.y = 36; f.vy = -Math.abs(f.vy) * 0.3; }
    if (f.y <= 0) { f.y = 0; f.done = true; }
    if (f.t > 30) f.done = true;
  }
  function grade(d) {
    if (d < 15) return 'nosedive! try a wider wing';
    if (d < 35) return 'nice toss';
    if (d < 60) return 'smooth flyer';
    if (d < 90) return 'sky surfer!';
    return 'LEGENDARY! 🎉';
  }
  function loop() {
    if (flight && !flight.done) {
      for (let i = 0; i < 4; i++) { step(flight, 1 / 120); if (flight.done) break; }
      trail.push({ x: flight.x, y: flight.y });
      camX = Math.max(0, flight.x - 70);
      $('#r-dist').textContent = flight.x.toFixed(1) + ' m';
      $('#r-time').textContent = flight.t.toFixed(1) + ' s';
      if (flight.done) {
        const d = flight.x - LAUNCH.x;
        $('#r-dist').textContent = d.toFixed(1) + ' m';
        $('#r-grade').textContent = grade(d);
        state.last = { dist: +d.toFixed(1), time: +flight.t.toFixed(1) };
        if (d >= 90) burst();
      }
    }
    confetti.forEach(c => { c.x += c.vx; c.y += c.vy; c.vy += 0.12; c.r += c.vr; });
    confetti = confetti.filter(c => c.y < H + 20);
    drawSky();
    if ((flight && !flight.done) || confetti.length || aim) raf = requestAnimationFrame(loop);
  }
  function burst() {
    const cols = ['#d9412f', '#3a8fd9', '#f2b632', '#5bb06b', '#ff8fb1'];
    for (let i = 0; i < 90; i++) confetti.push({ x: W / 2 + (Math.random() - 0.5) * 300, y: -10 - Math.random() * 60, vx: (Math.random() - 0.5) * 4, vy: Math.random() * 2, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: cols[i % 5], w: 6 + Math.random() * 8 });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); } else confetti = [];
  }
  const sx = (x) => (x - camX) * PX, sy = (y) => GROUND - y * PX;
  function drawPlane(x, y, ang, scale) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(scale, scale);
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-18, -12); ctx.lineTo(-10, 0); ctx.lineTo(-18, 10); ctx.closePath();
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#2b2a33'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-10, 0); ctx.strokeStyle = '#d9412f'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }
  function drawSky() {
    const cs = getComputedStyle(document.documentElement);
    const g = ctx.createLinearGradient(0, 0, 0, GROUND);
    g.addColorStop(0, cs.getPropertyValue('--sky1').trim()); g.addColorStop(1, cs.getPropertyValue('--sky2').trim());
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const dusk = state.mode === 'dusk';
    if (dusk) { ctx.fillStyle = '#fff7'; for (let i = 0; i < 40; i++) ctx.fillRect((i * 137) % W, (i * 53) % 160, 2, 2); }
    // sun / moon
    ctx.beginPath(); ctx.arc(1040, 80, 42, 0, 7); ctx.fillStyle = dusk ? '#ffe8b0' : '#ffd84a'; ctx.fill();
    // paper clouds (parallax)
    clouds.forEach(c => {
      const x = ((c.x * PX - camX * PX * 0.3) % (W + 300) + W + 300) % (W + 300) - 150, y = 30 + c.y * 6;
      ctx.save(); ctx.translate(x, y); ctx.scale(c.s, c.s);
      ctx.fillStyle = dusk ? '#f3ead8cc' : '#ffffffee'; ctx.strokeStyle = '#2b2a3333'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 26, Math.PI, 0); ctx.arc(34, -8, 32, Math.PI, 0); ctx.arc(70, 0, 24, Math.PI, 0); ctx.closePath(); ctx.shadowColor = '#0002'; ctx.shadowOffsetY = 3; ctx.fill();
      ctx.restore();
    });
    // hills + ground
    ctx.fillStyle = cs.getPropertyValue('--hill').trim();
    ctx.beginPath(); ctx.moveTo(0, GROUND);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, GROUND - 26 - Math.sin((x + camX * PX * 0.6) / 140) * 14);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    ctx.fillStyle = dusk ? '#2a2c50' : '#5fa04a'; ctx.fillRect(0, GROUND, W, H - GROUND);
    // distance flags every 10 m
    ctx.font = '16px "Marker Felt","Comic Sans MS",cursive'; ctx.textAlign = 'center';
    for (let m = Math.floor(camX / 10) * 10; m < camX + W / PX + 10; m += 10) {
      const x = sx(m + LAUNCH.x); if (x < -20) continue;
      ctx.fillStyle = '#fff'; ctx.fillRect(x - 1, GROUND - 22, 2, 22);
      ctx.fillStyle = m % 50 === 0 ? '#d9412f' : '#f2b632'; ctx.beginPath(); ctx.moveTo(x + 1, GROUND - 22); ctx.lineTo(x + 16, GROUND - 17); ctx.lineTo(x + 1, GROUND - 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(m + 'm', x, GROUND + 22);
    }
    // trail (dashed crayon)
    if (trail.length > 1) {
      ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.strokeStyle = dusk ? '#ffd38a' : '#d9412f'; ctx.beginPath();
      trail.forEach((p, i) => { const X = sx(p.x), Y = sy(p.y); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke(); ctx.setLineDash([]);
    }
    // launcher post
    const lx = sx(LAUNCH.x), ly = sy(LAUNCH.y);
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(lx - 30, ly + 14, 8, GROUND - ly - 14);
    if (aim) {
      ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(lx - 26, ly + 14); ctx.lineTo(aim.px, aim.py); ctx.stroke();
      ctx.setLineDash([4, 6]); ctx.strokeStyle = '#2b2a33aa'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, ly);
      ctx.lineTo(lx + Math.cos(aim.ang) * aim.pow * 2.2, ly - Math.sin(aim.ang) * aim.pow * 2.2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#2b2a33'; ctx.font = '18px "Marker Felt","Comic Sans MS",cursive'; ctx.textAlign = 'left';
      ctx.fillText(Math.round(aim.pow) + '% · ' + Math.round(aim.ang * 180 / Math.PI) + '°', lx + 20, ly - 30);
    }
    if (flight) {
      const last = trail[trail.length - 1], prev = trail[Math.max(0, trail.length - 3)];
      const ang = Math.atan2(-(last.y - prev.y), last.x - prev.x || 0.01);
      drawPlane(sx(flight.x), sy(flight.y), flight.done ? 0.25 : ang, 1.25);
    } else if (!aim) {
      drawPlane(lx, ly, -0.2, 1.25);
      ctx.fillStyle = dusk ? '#fff' : '#2b2a33'; ctx.font = '18px "Marker Felt","Comic Sans MS",cursive'; ctx.textAlign = 'left';
      ctx.fillText('← grab the plane and pull back', lx + 40, ly + 6);
    } else drawPlane(aim.px + 8, aim.py, -aim.ang, 1.25);
    confetti.forEach(c => { ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.fillStyle = c.c; ctx.fillRect(-c.w / 2, -3, c.w, 6); ctx.restore(); });
  }
  function canvasPoint(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  cv.addEventListener('pointerdown', (e) => {
    if (flight && !flight.done) return;
    const pt = canvasPoint(e), lx = sx(LAUNCH.x), ly = sy(LAUNCH.y);
    if (flight) { flight = null; trail = []; camX = 0; }
    if (Math.hypot(pt.x - sx(LAUNCH.x), pt.y - sy(LAUNCH.y)) > 160) { drawSky(); return; }
    cv.setPointerCapture(e.pointerId); aim = { px: lx, py: ly, ang: 0.2, pow: 0 }; updateAim(pt); e.preventDefault();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  });
  function updateAim(pt) {
    const lx = sx(LAUNCH.x), ly = sy(LAUNCH.y);
    let dx = lx - pt.x, dy = pt.y - ly; const len = Math.min(Math.hypot(dx, dy), 140);
    const ang = clamp(Math.atan2(dy, Math.max(dx, 1)), -0.35, 1.1);
    aim.ang = ang; aim.pow = clamp(len / 140 * 100, 0, 100);
    aim.px = lx - Math.cos(ang) * len; aim.py = ly + Math.sin(ang) * len;
  }
  cv.addEventListener('pointermove', (e) => { if (aim) updateAim(canvasPoint(e)); });
  const showSky = () => { if (matchMedia('(max-width: 760px)').matches) document.querySelector('.sky-wrap').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  cv.addEventListener('pointerup', () => {
    if (!aim) return; const a = aim; aim = null;
    if (a.pow < 12) { $('#r-grade').textContent = 'pull back further!'; drawSky(); return; }
    startFlight(a.pow, a.ang * 180 / Math.PI); showSky();
  });
  cv.addEventListener('pointercancel', () => { aim = null; drawSky(); });
  $('#throw').addEventListener('click', () => { startFlight(state.power, 14); showSky(); });
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space') return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'button' || e.target.closest('.h')) return;
    e.preventDefault(); startFlight(state.power, 14);
  });

  /* ---------- corkboard ---------- */
  const sig = (p) => [p.span, p.nose, p.sweep, p.fold].map(Math.round).join('-');
  function drawCork() {
    const ul = $('#cork-list'); ul.innerHTML = '';
    state.pins.forEach((pin, i) => {
      const li = document.createElement('li'); li.className = 'card';
      li.innerHTML = `<svg viewBox="0 0 320 220" aria-hidden="true">${planeSVG(pin.plane, true)}</svg><b></b><span></span><div class="row"><button data-a="load">Fly it</button><button data-a="del" aria-label="Unpin">Unpin</button></div>`;
      li.querySelector('b').textContent = pin.plane.name;
      li.querySelector('span').textContent = pin.best ? `best ${pin.best} m` : 'not flown yet';
      li.querySelector('[data-a=load]').addEventListener('click', () => { state.plane = Object.assign({}, pin.plane); state.preset = 'pinned'; $('#s-fold').value = pin.plane.fold; $('#o-fold').textContent = pin.plane.fold; save(); drawSheet(); startFlight(state.power, 14); document.querySelector('.sky-wrap').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
      li.querySelector('[data-a=del]').addEventListener('click', () => { state.pins.splice(i, 1); save(); drawCork(); $('#cork-note').textContent = 'Unpinned.'; });
      ul.appendChild(li);
    });
    $('#cork-count').textContent = `${state.pins.length} / 8`;
    $('#cork-empty').hidden = state.pins.length > 0;
  }
  $('#save').addEventListener('click', () => {
    const s = sig(state.plane), best = state.last ? state.last.dist : 0;
    const found = state.pins.find(p => sig(p.plane) === s);
    if (found) { found.best = Math.max(found.best || 0, best); $('#cork-note').textContent = `${found.plane.name} is already pinned, best distance updated.`; }
    else {
      let note = `Pinned ${state.plane.name}!`;
      if (state.pins.length >= 8) { const old = state.pins.shift(); note += ` The board was full, so ${old.plane.name} came down.`; }
      state.pins.push({ plane: Object.assign({}, state.plane), best });
      $('#cork-note').textContent = note;
    }
    save(); drawCork();
  });

  /* ---------- mode ---------- */
  function applyMode() {
    document.documentElement.dataset.mode = state.mode;
    const b = $('#mode'); b.setAttribute('aria-pressed', String(state.mode === 'dusk'));
    b.textContent = state.mode === 'dusk' ? '☀️ sunny flight' : '🌙 evening flight';
    document.querySelector('meta[name=theme-color]').content = state.mode === 'dusk' ? '#3b2f48' : '#d9b98a';
    drawSky();
  }
  $('#mode').addEventListener('click', () => { state.mode = state.mode === 'dusk' ? 'sunny' : 'dusk'; save(); applyMode(); });

  drawSheet(); drawCork(); applyMode();
  window.__paperwing = { physics, step, PRESETS, startFlight, state };
})();
