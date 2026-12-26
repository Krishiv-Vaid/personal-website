(() => {
  'use strict';
  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- theme ---------- */
  const THEMES = ['light', 'dark', 'ivory'];
  const buttons = [...document.querySelectorAll('.themes button')];
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const themeListeners = [];

  let current = null; // set at once; the page itself changes when the transition starts
  function setTheme(next, persist) {
    current = next;
    const apply = () => {
      root.dataset.theme = next;
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.set === next)));
      const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
      document.querySelectorAll('meta[name="theme-color"]').forEach(m => { m.content = bg; });
      themeListeners.forEach(fn => fn());
    };
    if (persist) { try { localStorage.setItem('theme', next); } catch (e) {} }
    if (document.startViewTransition && !reduceMotion && persist) document.startViewTransition(apply).ready.catch(() => {}); // a quick second click skips the first fade
    else apply();
  }
  setTheme(THEMES.includes(root.dataset.theme) ? root.dataset.theme : 'light', false);
  buttons.forEach(b => b.addEventListener('click', () => { if (b.dataset.set !== current) setTheme(b.dataset.set, true); }));
  const bar = document.querySelector('.themes');
  if (bar) lens(bar);
  systemDark.addEventListener('change', e => {
    let saved = null;
    try { saved = localStorage.getItem('theme'); } catch (err) {}
    if (!saved) setTheme(e.matches ? 'dark' : 'light', false);
  });

  // The glass lens: a damped spring chases the pointer, or the current theme when nobody is pointing.
  function lens(bar) {
    const centre = i => buttons[i].offsetLeft + buttons[i].offsetWidth / 2;
    const chosen = () => centre(THEMES.indexOf(current));
    let x = chosen(), v = 0, goal = x, held = false, raf = 0, last = 0;
    function paint() {
      bar.style.setProperty('--x', `${x.toFixed(2)}px`);
      bar.style.setProperty('--s', Math.min(1, Math.abs(v) / 900).toFixed(3));
      // Icons swell as the lens passes over them.
      buttons.forEach((b, i) => b.style.setProperty('--m', (1 + 0.3 * Math.exp(-(((x - centre(i)) / 17) ** 2))).toFixed(3)));
    }
    function tick(now) {
      let dt = Math.min(0.05, (now - last) / 1000); last = now;
      for (; dt > 0; dt -= 0.004) { const h = Math.min(dt, 0.004); v += ((goal - x) * 420 - v * 26) * h; x += v * h; }
      const rest = Math.abs(goal - x) < 0.05 && Math.abs(v) < 2;
      if (rest) { x = goal; v = 0; }
      paint();
      raf = rest ? 0 : requestAnimationFrame(tick);
    }
    function go(to) {
      goal = Math.min(centre(THEMES.length - 1), Math.max(centre(0), to));
      if (reduceMotion) { x = goal; paint(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    }
    const at = e => e.clientX - bar.getBoundingClientRect().left;
    bar.addEventListener('pointerdown', e => { held = true; go(at(e)); });
    bar.addEventListener('pointermove', e => { if (held || e.pointerType === 'mouse') go(at(e)); });
    bar.addEventListener('pointerleave', () => { held = false; go(chosen()); });
    bar.addEventListener('pointercancel', () => { held = false; go(chosen()); });
    bar.addEventListener('pointerup', e => { // letting go after a drag picks the nearest theme
      if (!held) return;
      held = false;
      const near = THEMES.reduce((a, t, i) => Math.abs(centre(i) - goal) < Math.abs(centre(a) - goal) ? i : a, 0);
      if (THEMES[near] !== current) setTheme(THEMES[near], true);
      if (e.pointerType !== 'mouse') go(centre(near));
    });
    themeListeners.push(() => { if (!bar.matches(':hover')) go(chosen()); });
    paint();
  }

  /* ---------- visitor counter ----------
     The request was already sent from <head> (window.__visit); this only renders it. */
  const visits = document.getElementById('visits');
  if (visits) counter(visits);

  function counter(visits) {
    // The eye follows the pointer.
    const eye = visits.querySelector('.eye'), ball = visits.querySelector('.eye-ball');
    addEventListener('pointermove', e => {
      const r = eye.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
      const k = 1 / Math.max(40, Math.hypot(dx, dy));
      ball.style.transform = `translate(${dx * k * 8}px, ${dy * k * 4}px)`;
    }, { passive: true });
    const odo = visits.querySelector('.odo');
    const visitsSr = document.getElementById('visits-sr');

    function renderOdometer(n) {
      const text = n.toLocaleString('en-US');
      odo.textContent = '';
      const reels = [];
      for (const ch of text) {
        if (ch === ',') { const c = document.createElement('span'); c.textContent = ','; odo.append(c); continue; }
        const d = document.createElement('span');
        d.className = 'd';
        const reel = document.createElement('span');
        reel.innerHTML = '0123456789'.split('').map(x => `<span>${x}</span>`).join('');
        d.append(reel);
        odo.append(d);
        reels.push([reel, Number(ch)]);
      }
      visitsSr.textContent = `You are visitor number ${text}.`;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        reels.forEach(([reel, digit], i) => {
          reel.style.transitionDelay = `${i * 40}ms`;
          reel.style.transform = `translateY(-${digit}em)`;
        });
      }));
    }

    odo.textContent = '···';
    Promise.resolve(window.__visit)
      .then(n => { if (!Number.isSafeInteger(n) || n < 1) throw new Error('bad count'); renderOdometer(n); })
      .catch(() => visits.classList.add('hidden'));
  }

  /* ---------- double pendulum ---------- */
  const canvas = document.getElementById('pendulum');
  if (canvas) pendulum(canvas);

  function pendulum(cv) {
    const ctx = cv.getContext('2d');
    const g = 9.81, L1 = 1, L2 = 1, M1 = 1, M2 = 1;
    const MAX_TRAIL = 520;
    // Two pendulums, 0.001 rad apart. State: θ1, ω1, θ2, ω2.
    let pair = [];
    function release() {
      const a = 2.2 + Math.random() * 0.4, b = 2.7 + Math.random() * 0.4;
      pair = [{ s: [a + 0.001, 0, b, 0], trail: [], color: 'muted' }, { s: [a, 0, b, 0], trail: [], color: 'accent' }];
    }
    release();
    let colors = {};
    let size = 0, dpr = 1;

    function readColors() {
      const cs = getComputedStyle(root);
      colors = { fg: cs.getPropertyValue('--fg').trim(), accent: cs.getPropertyValue('--accent').trim(), muted: cs.getPropertyValue('--muted').trim() };
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = cv.clientWidth || 168;
      cv.width = size * dpr;
      cv.height = size * dpr;
    }
    function deriv([t1, w1, t2, w2]) {
      const d = t1 - t2;
      const den = 2 * M1 + M2 - M2 * Math.cos(2 * t1 - 2 * t2);
      const a1 = (-g * (2 * M1 + M2) * Math.sin(t1) - M2 * g * Math.sin(t1 - 2 * t2)
        - 2 * Math.sin(d) * M2 * (w2 * w2 * L2 + w1 * w1 * L1 * Math.cos(d))) / (L1 * den);
      const a2 = (2 * Math.sin(d) * (w1 * w1 * L1 * (M1 + M2) + g * (M1 + M2) * Math.cos(t1)
        + w2 * w2 * L2 * M2 * Math.cos(d))) / (L2 * den);
      return [w1, a1, w2, a2];
    }
    function rk4(s, h) {
      const add = (a, b, k) => a.map((v, i) => v + b[i] * k);
      const k1 = deriv(s);
      const k2 = deriv(add(s, k1, h / 2));
      const k3 = deriv(add(s, k2, h / 2));
      const k4 = deriv(add(s, k3, h));
      return s.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    }
    // Trails are kept in units of canvas size, so they survive a resize.
    function positions(s) {
      const r = 0.22, c = 0.5;
      const x1 = c + r * Math.sin(s[0]), y1 = c + r * Math.cos(s[0]);
      return { c, x1, y1, x2: x1 + r * Math.sin(s[2]), y2: y1 + r * Math.cos(s[2]) };
    }
    function step() {
      for (const p of pair) {
        for (let i = 0; i < 6; i++) p.s = rk4(p.s, 1 / 360);
        const q = positions(p.s);
        p.trail.push([q.x2, q.y2]);
        if (p.trail.length > MAX_TRAIL) p.trail.shift();
      }
    }
    function draw() {
      const k = size * dpr, px = 1 / size;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.clearRect(0, 0, 1, 1);
      ctx.lineCap = ctx.lineJoin = 'round';
      const dot = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r * px, 0, Math.PI * 2); ctx.fill(); };
      for (const { s, trail, color } of pair) {
        // Fading trail: older segments are fainter.
        const chunks = 26, per = Math.ceil(trail.length / chunks);
        ctx.strokeStyle = colors[color];
        ctx.lineWidth = 1.2 * px;
        for (let c = 0; c < chunks; c++) {
          const start = c * per, end = Math.min(trail.length, start + per + 1);
          if (end - start < 2) continue;
          ctx.globalAlpha = Math.pow((c + 1) / chunks, 1.6) * 0.85;
          ctx.beginPath();
          ctx.moveTo(...trail[start]);
          for (let i = start + 1; i < end; i++) ctx.lineTo(...trail[i]);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        const p = positions(s);
        ctx.strokeStyle = ctx.fillStyle = color === 'accent' ? colors.fg : colors.muted;
        ctx.lineWidth = 1.5 * px;
        ctx.beginPath();
        ctx.moveTo(p.c, p.c); ctx.lineTo(p.x1, p.y1); ctx.lineTo(p.x2, p.y2);
        ctx.stroke();
        dot(p.c, p.c, 2); dot(p.x1, p.y1, 4);
        ctx.fillStyle = colors[color];
        dot(p.x2, p.y2, 5);
      }
    }

    readColors();
    resize();
    themeListeners.push(() => { readColors(); draw(); });
    addEventListener('resize', () => { resize(); draw(); });

    const settle = () => { if (reduceMotion) for (let i = 0; i < MAX_TRAIL; i++) step(); draw(); };
    document.getElementById('again')?.addEventListener('click', () => { release(); settle(); });
    if (reduceMotion) { settle(); return; }
    let visible = false, raf = 0;
    const loop = () => { step(); draw(); raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    }).observe(cv);
    document.addEventListener('visibilitychange', () => {
      cancelAnimationFrame(raf);
      if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    });
    draw();
  }
})();
