/* A toy brain-computer interface: imagine moving a hand and the dot follows.
   Imagining one hand weakens the 8–12 Hz mu rhythm over the opposite side of the motor cortex.
   The signals are simulated, but the dot moves only on what the decoder reads from them. */
(() => {
  'use strict';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RATE = 100, SIZE = 400, TAU = Math.PI * 2;
  document.querySelectorAll('.steer').forEach(fig => {
    const cv = fig.querySelector('canvas'), ctx = cv.getContext('2d'), text = fig.querySelector('.steer-text');
    const btns = [...fig.querySelectorAll('button')];
    const buf = [new Float32Array(SIZE), new Float32Array(SIZE)], amp = [1, 1], power = [0.5, 0.5];
    let n = 0, think = 0, x = 0, goal = 0.7, dwell = 0, wins = 0;

    function advance(count) {
      for (let k = 0; k < count; k++, n++) {
        const t = n / RATE;
        for (const s of [0, 1]) { // 0: left side of the brain, 1: right side
          const want = (think === -1 && s === 1) || (think === 1 && s === 0) ? 0.22 : 1;
          amp[s] += (want - amp[s]) * 0.025;
          const swell = 0.82 + 0.18 * Math.sin(TAU * (0.31 + 0.12 * s) * t + s);
          const v = amp[s] * swell * Math.sin(TAU * (10 + 0.6 * s) * t) * 0.8 + (Math.random() - 0.5) * 0.5;
          buf[s][n % SIZE] = v;
          power[s] += (v * v - power[s]) * 0.02;
        }
        // Decoder: compare the strength of the two sides.
        const d = (power[1] - power[0]) / (power[0] + power[1]);
        x = Math.max(-1, Math.min(1, x + (Math.abs(d) > 0.3 ? d : 0) * 0.008));
        dwell = Math.abs(x - goal) < 0.12 ? dwell + 1 : 0;
        if (dwell > 12) {
          wins++; dwell = 0;
          goal = (goal > 0 ? -1 : 1) * (0.35 + Math.random() * 0.5);
          text.textContent = `Target reached${wins > 1 ? `, ${wins} so far` : ''}. Now try the next one.`;
        }
      }
    }
    btns.forEach(b => b.addEventListener('click', () => {
      const d = Number(b.dataset.think);
      think = think === d ? 0 : d;
      btns.forEach(o => o.setAttribute('aria-pressed', String(Number(o.dataset.think) === think)));
      text.textContent = think ? `Imagining your ${d < 0 ? 'left' : 'right'} hand. The rhythm fades on the ${d < 0 ? 'right' : 'left'} side of the brain, and the dot moves ${d < 0 ? 'left' : 'right'}.`
        : 'At rest. Both rhythms return and the dot stops.';
      if (still) { advance(120); draw(); }
    }));
    let w = 0, h = 0, dpr = 1;
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; }
    function draw() {
      const cs = getComputedStyle(fig), col = k => cs.getPropertyValue(k).trim(), gap = 32, tw = (w - gap) / 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.font = `13px ${cs.fontFamily}`; ctx.lineJoin = 'round';
      for (const s of [0, 1]) {
        const x0 = s * (tw + gap), quiet = amp[s] < 0.6;
        ctx.fillStyle = col('--muted'); ctx.fillText(s ? 'Right side of brain' : 'Left side of brain', x0, 13);
        ctx.beginPath();
        for (let i = 0; i < SIZE; i++) ctx.lineTo(x0 + i / SIZE * tw, 68 - buf[s][(n + i) % SIZE] * 34);
        ctx.strokeStyle = quiet ? col('--muted') : col('--accent'); ctx.lineWidth = 1.4; ctx.stroke();
      }
      const y = h - 30, X = v => w / 2 + v * (w / 2 - 20);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.strokeStyle = col('--line'); ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(X(goal), y, 17, 0, 7); ctx.strokeStyle = col('--fg'); ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(X(x), y, 9, 0, 7); ctx.fillStyle = col('--accent'); ctx.fill();
    }
    size(); advance(SIZE); draw();
    new ResizeObserver(() => { size(); draw(); }).observe(cv);
    new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ['data-theme'] });
    if (still) return;
    let raf = 0, last = 0, owed = 0;
    const loop = now => { owed += Math.min(0.1, (now - last) / 1000) * RATE; last = now; const c = Math.floor(owed); owed -= c; advance(c); draw(); raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(loop); } }).observe(cv);
  });
})();
