/* Paperwing · Flight Playground — local designs only, no network. */
(function () {
  const KEY = 'paperwing-demo-v1';
  const NAV = [
    { id: 'workshop', label: 'Workshop', ic: '✎' },
    { id: 'flight', label: 'Sky', ic: '✈' },
    { id: 'hangar', label: 'Hangar', ic: '⌂' }
  ];
  const PRESETS = {
    dart: { name: 'Dart', span: 28, nose: 72, dihedral: 18, angle: 16, power: 78, fold: 86, wind: 20 },
    glider: { name: 'Glider', span: 78, nose: 38, dihedral: 42, angle: 12, power: 54, fold: 70, wind: 18 },
    stunt: { name: 'Stunt', span: 55, nose: 48, dihedral: 8, angle: 28, power: 88, fold: 60, wind: 35 },
    arrow: { name: 'Arrow', span: 36, nose: 64, dihedral: 28, angle: 10, power: 70, fold: 90, wind: 12 }
  };
  const FIELDS = [
    { id: 'span', label: 'Wingspan', min: 20, max: 90, unit: '' },
    { id: 'nose', label: 'Nose weight', min: 20, max: 90, unit: '' },
    { id: 'dihedral', label: 'Wing lift (dihedral)', min: 0, max: 70, unit: '' },
    { id: 'angle', label: 'Throw angle', min: 0, max: 40, unit: '°' },
    { id: 'power', label: 'Throw power', min: 30, max: 100, unit: '' },
    { id: 'fold', label: 'Fold crispness', min: 30, max: 100, unit: '' },
    { id: 'wind', label: 'Wind', min: 0, max: 70, unit: '' }
  ];

  function defaultCraft() { return Object.assign({ name: 'Custom' }, PRESETS.dart); }
  function load() {
    const base = { theme: 'dark', craft: defaultCraft(), hangar: [], last: null };
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!raw) return base;
      if (raw.theme === 'light' || raw.theme === 'dark') base.theme = raw.theme;
      if (raw.craft && typeof raw.craft === 'object') base.craft = Object.assign(defaultCraft(), raw.craft);
      if (Array.isArray(raw.hangar)) base.hangar = raw.hangar.slice(0, 8);
    } catch (e) {}
    return base;
  }
  const state = load();
  function save() {
    localStorage.setItem(KEY, JSON.stringify({ theme: state.theme, craft: state.craft, hangar: state.hangar }));
  }

  function viewId() {
    const h = (location.hash || '#workshop').slice(1);
    return NAV.some(n => n.id === h) ? h : 'workshop';
  }
  function go(id) { if (location.hash !== '#' + id) location.hash = id; else render(); }
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.getElementById('toasts').appendChild(t);
    setTimeout(() => t.remove(), 2200);
  }

  const flight = {
    running: false, raf: 0, plane: null, trail: [], result: null, t0: 0
  };

  function simulateInit() {
    const c = state.craft;
    const ang = (c.angle * Math.PI) / 180;
    const spd = 3.6 + c.power / 22;
    flight.plane = {
      x: 10, y: 40, vx: Math.cos(ang) * spd, vy: -Math.sin(ang) * spd,
      rot: -c.angle, live: true, dist: 0, air: 0, wobble: 0, smooth: 0, flips: 0
    };
    flight.trail = [{ x: 10, y: 40 }];
    flight.result = null;
    flight.t0 = performance.now();
    flight.running = true;
  }

  function stepPhysics(dt) {
    const p = flight.plane, c = state.craft;
    if (!p || !p.live) return;
    const g = 5.4 + (c.nose - 50) * 0.018;
    const liftK = 0.08 + c.span / 400 + c.dihedral / 700 + c.fold / 800;
    const dragK = 0.018 + c.span / 1400 - c.fold / 4000;
    const wind = (c.wind - 10) * 0.04;
    const speed = Math.hypot(p.vx, p.vy);
    const aoa = Math.atan2(-p.vy, p.vx);
    const lift = liftK * speed * speed * Math.sin(aoa + 0.15);
    const drag = dragK * speed * speed;
    const stab = 0.4 + c.dihedral / 80;
    p.vx += (wind - Math.cos(aoa) * drag + Math.sin(aoa) * lift * 0.15) * dt;
    p.vy += (g - Math.sin(aoa) * drag - Math.cos(aoa) * lift * stab) * dt;
    p.x += p.vx * dt * 7.2;
    p.y += p.vy * dt * 5.2;
    p.air += dt;
    p.dist = Math.max(p.dist, p.x - 8);
    const newRot = Math.atan2(p.vy, p.vx) * 180 / Math.PI;
    const drot = newRot - p.rot;
    p.wobble += Math.abs(drot);
    if (Math.abs(drot) < 8) p.smooth += dt;
    if (Math.abs(drot) > 140) p.flips += 1;
    p.rot = newRot;
    if (flight.trail.length === 0 || Math.hypot(p.x - flight.trail.at(-1).x, p.y - flight.trail.at(-1).y) > 1.2) {
      flight.trail.push({ x: p.x, y: p.y });
      if (flight.trail.length > 240) flight.trail.shift();
    }
    if (p.y < 2) { p.y = 2; p.vy = Math.max(p.vy, 0.4); }
    if (p.y >= 52 || p.x > 200 || p.air > 16) {
      p.y = Math.min(52, p.y);
      p.live = false;
      flight.running = false;
      const style = Math.max(0, Math.min(100, Math.round(40 + p.smooth * 18 + c.fold / 5 - p.wobble / 14 + p.flips * 6)));
      flight.result = {
        dist: p.dist * 0.85,
        air: p.air,
        style
      };
      state.last = flight.result;
    }
  }

  function skyColors() {
    const light = state.theme === 'light';
    return light
      ? { top: '#c8def8', mid: '#efe6d4', bot: '#d7ecc8', paper: '#f7efe0', line: '#c9b48a', trail: 'rgba(80,110,160,.45)' }
      : { top: '#141c34', mid: '#243056', bot: '#3a2a3a', paper: '#f3e6c8', line: '#d9b56a', trail: 'rgba(240,195,107,.45)' };
  }

  function drawSky() {
    const canvas = document.getElementById('sky');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const col = skyColors();
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, col.top); g.addColorStop(0.62, col.mid); g.addColorStop(1, col.bot);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // distant hills
    ctx.fillStyle = state.theme === 'light' ? 'rgba(80,120,70,.25)' : 'rgba(20,16,28,.35)';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.78);
    for (let x = 0; x <= w; x += 16) ctx.lineTo(x, h * 0.72 + Math.sin(x / 70) * 12);
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
    const sx = (x) => (x / 160) * w;
    const sy = (y) => (y / 56) * h;
    if (flight.trail.length > 1) {
      ctx.strokeStyle = col.trail; ctx.lineWidth = 2; ctx.beginPath();
      flight.trail.forEach((pt, i) => i ? ctx.lineTo(sx(pt.x), sy(pt.y)) : ctx.moveTo(sx(pt.x), sy(pt.y)));
      ctx.stroke();
    }
    const p = flight.plane || { x: 8, y: 18, rot: -state.craft.angle };
    ctx.save();
    ctx.translate(sx(p.x), sy(p.y));
    ctx.rotate((p.rot || 0) * Math.PI / 180);
    const s = 0.7 + state.craft.span / 220;
    ctx.fillStyle = col.paper;
    ctx.strokeStyle = col.line;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(18 * s, 0);
    ctx.lineTo(-14 * s, 7 * s);
    ctx.lineTo(-8 * s, 0);
    ctx.lineTo(-14 * s, -7 * s);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
    updateHud();
  }

  function updateHud() {
    const hud = document.getElementById('hud');
    if (!hud) return;
    const p = flight.plane;
    const r = flight.result;
    const dist = r ? r.dist : (p ? p.dist * 0.85 : 0);
    const air = r ? r.air : (p ? p.air : 0);
    const style = r ? r.style : '—';
    hud.innerHTML = `<span>${dist.toFixed(1)} m</span><span>${air.toFixed(1)} s</span><span>Style ${style}</span>`;
  }

  function loop() {
    if (flight.running && flight.plane && flight.plane.live) {
      stepPhysics(1 / 60);
    }
    drawSky();
    if (flight.running && flight.plane && flight.plane.live) flight.raf = requestAnimationFrame(loop);
    else {
      flight.raf = 0;
      if (flight.result) {
        const r = flight.result;
        toast(`${r.dist.toFixed(1)} m · ${r.air.toFixed(1)} s · style ${r.style}`);
        render();
      }
    }
  }

  function throwPlane() {
    if (flight.raf) cancelAnimationFrame(flight.raf);
    if (viewId() !== 'flight') {
      location.hash = 'flight';
      // render happens on hashchange; start after paint
      requestAnimationFrame(() => { simulateInit(); loop(); });
      return;
    }
    simulateInit();
    loop();
  }

  function sliders() {
    return FIELDS.map(f => {
      const v = state.craft[f.id];
      return `<div class="control">
        <label for="f-${f.id}">${f.label}</label>
        <output for="f-${f.id}">${v}${f.unit}</output>
        <input id="f-${f.id}" type="range" min="${f.min}" max="${f.max}" value="${v}" data-field="${f.id}">
      </div>`;
    }).join('');
  }

  function renderWorkshop() {
    const presets = Object.entries(PRESETS).map(([k, p]) =>
      `<button class="btn ghost" type="button" data-preset="${k}">${p.name}</button>`
    ).join('');
    return `<div class="split">
      <article class="card">
        <h2>Folds</h2>
        <div class="presets">${presets}</div>
        ${sliders()}
        <div class="top-actions" style="margin-top:12px">
          <button class="btn primary" type="button" data-act="throw">Throw</button>
          <button class="btn ghost" type="button" data-act="save">Save to hangar</button>
        </div>
        <p class="help" style="margin:12px 0 0">Wider wings stay up longer. A heavier nose dives sooner. Higher dihedral keeps the path calmer. Wind pushes the flight downfield.</p>
      </article>
      <div class="sky-wrap">
        <canvas id="sky" width="800" height="420" aria-label="Sky and paper plane"></canvas>
        <div class="hud" id="hud"></div>
      </div>
    </div>`;
  }

  function renderFlight() {
    const r = flight.result || state.last;
    const rec = r ? `<p class="help">Last throw: ${r.dist.toFixed(1)} m in ${r.air.toFixed(1)} s, style ${r.style}.</p>` : `<p class="help">Press Throw or Space to launch.</p>`;
    return `<div class="sky-wrap">
      <canvas id="sky" width="900" height="420" aria-label="Sky and paper plane"></canvas>
      <div class="hud" id="hud"></div>
    </div>
    <div class="top-actions" style="margin-top:12px">
      <button class="btn primary" type="button" data-act="throw">Throw again</button>
      <button class="btn ghost" type="button" data-act="save">Save this design</button>
    </div>
    ${rec}`;
  }

  function renderHangar() {
    if (!state.hangar.length) {
      return `<div class="card empty"><h2>The hangar is empty</h2><p>Save a design from the workshop and it will wait here, in this browser only.</p>
        <button class="btn primary" type="button" data-nav="workshop">Back to the workshop</button></div>`;
    }
    const cards = state.hangar.map((c, i) => `<article class="plane-card">
      <h3>${c.name}</h3>
      <p>Span ${c.span} · Nose ${c.nose} · Angle ${c.angle}°</p>
      <div class="top-actions">
        <button class="btn primary" type="button" data-load="${i}">Load</button>
        <button class="btn ghost" type="button" data-forget="${i}">Remove</button>
      </div>
    </article>`).join('');
    return `<div class="hangar">${cards}</div>`;
  }

  const titles = {
    workshop: ['Workshop', 'Tune the plane, then throw.'],
    flight: ['Sky', 'Watch the path, then throw again.'],
    hangar: ['Hangar', 'Designs stay in this browser.']
  };

  function render() {
    document.documentElement.dataset.theme = state.theme;
    const v = viewId();
    document.getElementById('greet-title').textContent = titles[v][0];
    document.getElementById('greet-sub').textContent = titles[v][1];
    document.getElementById('nav').innerHTML = NAV.map(n => `<button class="nav-item${n.id === v ? ' active' : ''}" data-nav="${n.id}" type="button"><span class="ic">${n.ic}</span>${n.label}</button>`).join('');
    document.getElementById('tabbar').innerHTML = NAV.map(n => `<button class="${n.id === v ? 'active' : ''}" data-nav="${n.id}" type="button">${n.ic}<span>${n.label}</span></button>`).join('');
    const fn = { workshop: renderWorkshop, flight: renderFlight, hangar: renderHangar };
    document.getElementById('view').innerHTML = fn[v]();
    save();
    if (v !== 'hangar') requestAnimationFrame(drawSky);
  }

  function saveCraft() {
    const name = state.craft.name && state.craft.name !== 'Custom' ? state.craft.name : 'Design ' + (state.hangar.length + 1);
    const copy = Object.assign({}, state.craft, { name });
    state.hangar.unshift(copy);
    state.hangar = state.hangar.slice(0, 8);
    save();
    toast('Saved to the hangar');
  }

  document.addEventListener('input', e => {
    const f = e.target.getAttribute('data-field');
    if (!f) return;
    state.craft[f] = Number(e.target.value);
    state.craft.name = 'Custom';
    const out = e.target.parentElement.querySelector('output');
    const meta = FIELDS.find(x => x.id === f);
    if (out) out.textContent = state.craft[f] + (meta.unit || '');
    save();
  });
  document.addEventListener('click', e => {
    const nav = e.target.closest('[data-nav]');
    if (nav) { go(nav.getAttribute('data-nav')); return; }
    const pre = e.target.closest('[data-preset]');
    if (pre) {
      Object.assign(state.craft, PRESETS[pre.getAttribute('data-preset')]);
      render(); toast('Loaded ' + state.craft.name); return;
    }
    const load = e.target.closest('[data-load]');
    if (load) {
      const c = state.hangar[Number(load.getAttribute('data-load'))];
      if (c) { state.craft = Object.assign(defaultCraft(), c); go('flight'); requestAnimationFrame(throwPlane); }
      return;
    }
    const forget = e.target.closest('[data-forget]');
    if (forget) {
      state.hangar.splice(Number(forget.getAttribute('data-forget')), 1);
      save(); render(); return;
    }
    const act = e.target.closest('[data-act]');
    if (!act) return;
    const a = act.getAttribute('data-act');
    if (a === 'throw') throwPlane();
    if (a === 'save') saveCraft();
  });
  document.getElementById('throw-btn').addEventListener('click', throwPlane);
  document.getElementById('theme-btn').addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; render(); });
  document.addEventListener('keydown', e => {
    const tag = (e.target.tagName || '');
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (e.key === 't' || e.key === 'T') { state.theme = state.theme === 'dark' ? 'light' : 'dark'; render(); return; }
    if (e.key >= '1' && e.key <= '3') { go(NAV[Number(e.key) - 1].id); return; }
    if ((e.key === ' ' || e.code === 'Space') && tag !== 'BUTTON') { e.preventDefault(); throwPlane(); }
  });
  window.addEventListener('hashchange', render);
  window.addEventListener('resize', () => drawSky());
  if (!location.hash) location.hash = 'workshop';
  render();
})();
