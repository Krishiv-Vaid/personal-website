/* The radio burst figure: undo the right amount of dispersion and a hidden burst lines up.
   Simulated noise over CHIME's 400–800 MHz band. The delay is the standard cold-plasma law,
   4.149 ms × DM × (1/ν² − 1/ν₀²) with ν in GHz. The burst is widened so it shows on screen. */
(() => {
  'use strict';
  const NF = 64, NT = 240, DT = 60; // channels, time bins, ms per bin
  const delay = (dm, f) => { const nu = 0.8 - 0.4 * (f + 0.5) / NF; return 4.149 * dm * (1 / (nu * nu) - 1 / 0.64) / DT; };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

  document.querySelectorAll('.burst').forEach(fig => {
    const cv = fig.querySelector('canvas'), ctx = cv.getContext('2d');
    const range = fig.querySelector('input'), out = fig.querySelector('output');
    const text = fig.querySelector('.burst-text'), btn = fig.querySelector('button');
    const off = document.createElement('canvas'); off.width = NT; off.height = NF;
    const octx = off.getContext('2d'), img = octx.createImageData(NT, NF);
    let sky, truth, found;

    function fresh() {
      truth = 220 + Math.floor(Math.random() * 320);
      const t0 = 25 + Math.random() * 20;
      sky = Array.from({ length: NF }, (_, f) => {
        const c = t0 + delay(truth, f);
        return Float32Array.from({ length: NT }, (_, t) => gauss() + 1.25 * Math.exp(-((t - c) ** 2) / 2.4));
      });
      range.value = 100;
      found = false;
      text.textContent = 'Somewhere in this noise is a burst. Low frequencies arrive late, so it’s smeared out. Drag to undo the delay.';
      draw();
    }
    function draw() {
      const dm = Number(range.value), cs = getComputedStyle(fig), col = k => cs.getPropertyValue(k).trim();
      const bg = rgb(col('--raised')), ac = rgb(col('--accent'));
      const sum = new Float32Array(NT);
      for (let f = 0; f < NF; f++) {
        const s = Math.round(delay(dm, f));
        for (let t = 0; t < NT; t++) {
          const v = sky[f][(t + s) % NT], a = Math.min(1, Math.max(0, (v + 0.6) / 4)), i = 4 * (f * NT + t);
          sum[t] += v;
          for (let k = 0; k < 3; k++) img.data[i + k] = bg[k] + (ac[k] - bg[k]) * a;
          img.data[i + 3] = 255;
        }
      }
      octx.putImageData(img, 0, 0);
      const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const top = h * 0.36;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, top, w, h - top);
      let peak = 0;
      ctx.beginPath();
      for (let t = 0; t < NT; t++) {
        const s = sum[t] / Math.sqrt(NF);
        peak = Math.max(peak, s);
        ctx.lineTo((t + 0.5) / NT * w, top - 12 - Math.max(-1.5, s) / 11 * (top - 18));
      }
      ctx.strokeStyle = peak > 7 ? col('--accent') : col('--fg-2'); ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke();
      out.textContent = dm;
      if (peak > 7) { found = true; text.textContent = `Found it, ${peak.toFixed(1)} times louder than the noise. Now the burst arrives at every frequency at once.`; }
      else if (found) text.textContent = 'And it’s gone again. Real searches try many delays at once, fast enough to keep up with the telescope.';
    }
    range.addEventListener('input', draw);
    btn.addEventListener('click', fresh);
    fresh();
    new ResizeObserver(draw).observe(cv);
    new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  });
})();
