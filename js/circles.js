/* The maximal average figure: pick a point, then find the circle around it with the largest average.
   Doing that at every point gives the spherical maximal function. The picture is made up; the averages are computed. */
(() => {
  'use strict';
  const W = 1.8, RMIN = 0.02, RMAX = 0.9, STEPS = 176; // the picture is 1.8 wide and 1 tall
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

  document.querySelectorAll('.circles').forEach(fig => {
    const cv = fig.querySelector('canvas'), ctx = cv.getContext('2d');
    const range = fig.querySelector('input'), out = fig.querySelector('output');
    const text = fig.querySelector('.circles-text'), btn = fig.querySelector('button');
    const off = document.createElement('canvas'); off.width = 180; off.height = 100;
    let blobs, at, avg, best, moved = false;

    const f = (x, y) => Math.min(1, blobs.reduce((s, [a, b, r, k]) => s + k * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (r * r)), 0));
    const mean = r => {
      let s = 0;
      for (let i = 0; i < 180; i++) s += f(at[0] + r * Math.cos(i * Math.PI / 90), at[1] + r * Math.sin(i * Math.PI / 90));
      return s / 180;
    };
    const radius = i => RMIN + (RMAX - RMIN) * i / (STEPS - 1);
    function measure() {
      avg = Array.from({ length: STEPS }, (_, i) => mean(radius(i)));
      best = avg.indexOf(Math.max(...avg));
    }
    function fresh() {
      // Bright spots on a rough ring, so a good circle exists but isn't obvious.
      do {
        at = [0.6 + Math.random() * 0.6, 0.42 + Math.random() * 0.16];
        const ring = 0.2 + Math.random() * 0.14, turn = Math.random() * 6.3;
        blobs = Array.from({ length: 5 }, (_, i) => {
          const a = turn + i * 1.257 + (Math.random() - 0.5) * 0.5, r = ring * (0.92 + Math.random() * 0.16);
          return [at[0] + r * Math.cos(a), at[1] + r * Math.sin(a), 0.05 + Math.random() * 0.05, 0.7 + Math.random() * 0.3];
        });
        for (let i = 0; i < 3; i++) blobs.push([Math.random() * W, Math.random(), 0.05 + Math.random() * 0.07, 0.4 + Math.random() * 0.5]);
        measure();
      } while (best < 25 || best > 90);
      range.value = 8; moved = false;
      paint(); draw();
    }
    let w = 0, h = 0, dpr = 1, ph = 0;
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ph = w / W; }
    function paint() {
      const o = off.getContext('2d'), img = o.createImageData(180, 100), cs = getComputedStyle(fig);
      const bg = rgb(cs.getPropertyValue('--raised').trim()), ac = rgb(cs.getPropertyValue('--accent').trim());
      for (let y = 0; y < 100; y++) for (let x = 0; x < 180; x++) {
        const v = f((x + 0.5) / 100, (y + 0.5) / 100) * 0.8, i = 4 * (y * 180 + x);
        for (let k = 0; k < 3; k++) img.data[i + k] = bg[k] + (ac[k] - bg[k]) * v;
        img.data[i + 3] = 255;
      }
      o.putImageData(img, 0, 0);
    }
    function draw() {
      const i = Number(range.value), r = radius(i), cs = getComputedStyle(fig), col = k => cs.getPropertyValue(k).trim();
      const hit = Math.abs(i - best) <= 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.beginPath(); ctx.roundRect(0, 0, w, ph, 8); ctx.clip();
      ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, w, ph);
      const x = at[0] * ph, y = at[1] * ph;
      ctx.beginPath(); ctx.arc(x, y, r * ph, 0, 7);
      ctx.strokeStyle = col('--fg'); ctx.lineWidth = hit ? 3.5 : 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fillStyle = col('--fg'); ctx.fill();
      ctx.strokeStyle = col('--bg'); ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
      // Average against radius, drawn up to the largest radius tried so far.
      const top = ph + 16, H = h - top - 6, X = j => 5 + j / (STEPS - 1) * (w - 10), Y = v => top + H - v / Math.max(...avg) * (H - 8);
      ctx.beginPath(); ctx.moveTo(0, h - 5.5); ctx.lineTo(w, h - 5.5); ctx.strokeStyle = col('--line'); ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); avg.forEach((v, j) => ctx.lineTo(X(j), Y(v)));
      ctx.strokeStyle = hit ? col('--accent') : col('--muted'); ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.arc(X(i), Y(avg[i]), 5, 0, 7); ctx.fillStyle = col('--accent'); ctx.fill();
      out.textContent = r.toFixed(2);
      const a = avg[i].toFixed(2);
      text.textContent = hit ? `That’s the largest average, ${a}. Repeat at every point and you get the maximal function.`
        : moved ? `The average on this circle is ${a}. The largest is ${avg[best].toFixed(2)}.`
          : 'Stronger colour means larger. Resize the circle until its average is as large as it can be, or drag the point.';
    }
    range.max = STEPS - 1;
    range.addEventListener('input', () => { moved = true; draw(); });
    btn.addEventListener('click', fresh);
    let held = false;
    const move = e => {
      const b = cv.getBoundingClientRect();
      at = [Math.min(W, Math.max(0, (e.clientX - b.left) / ph)), Math.min(1, Math.max(0, (e.clientY - b.top) / ph))];
      moved = true; measure(); draw();
    };
    cv.addEventListener('pointerdown', e => { if (e.clientY - cv.getBoundingClientRect().top > ph) return; held = true; cv.setPointerCapture(e.pointerId); move(e); });
    cv.addEventListener('pointermove', e => { if (held) move(e); });
    ['pointerup', 'pointercancel'].forEach(k => cv.addEventListener(k, () => { held = false; }));
    size(); fresh();
    new ResizeObserver(() => { size(); draw(); }).observe(cv);
    new MutationObserver(() => { paint(); draw(); }).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  });
})();
