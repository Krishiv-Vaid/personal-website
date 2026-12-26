/* The sleep figure: scrub through a night and send a cue to a simulated sleeper.
   Stages, the shape of the night and what each cue does follow "Dream Engineering".
   Every signal here is synthetic. */
(() => {
  'use strict';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // [start minute, stage], after Figure 1 of the paper.
  const NIGHT = [[0, 'W'], [6, 'N1'], [15, 'N2'], [30, 'N3'], [60, 'N2'], [75, 'REM'], [87, 'N2'], [102, 'N3'], [138, 'N2'], [165, 'REM'],
    [183, 'N1'], [189, 'N2'], [216, 'N3'], [231, 'N2'], [258, 'REM'], [285, 'W'], [288, 'N1'], [297, 'N2'], [351, 'REM'], [387, 'N2'], [438, 'REM'], [477, 'W']];
  const LEVEL = { W: 0, REM: 1, N1: 2, N2: 3, N3: 4 };
  const INFO = {
    W: ['Awake', 'Play a sound', 'Fast, shallow brain waves. Drag into the night to fall asleep.'],
    N1: ['Falling asleep', 'Whisper a prompt', 'Sleepers can still hear, so a spoken prompt can slip into the dream.'],
    N2: ['Light sleep', 'Play a sound', 'Short bursts called spindles. Dreams here tend to be brief and thought-like.'],
    N3: ['Deep sleep', 'Play a click', 'Big, slow waves. Try to click right at the top of one.'],
    REM: ['REM sleep', 'Ask the dreamer', 'The eyes dart about and dreams turn vivid. Some lucid dreamers can answer questions here.']
  };
  const TAU = Math.PI * 2, RATE = 120, SPAN = 6, SIZE = RATE * SPAN;
  const hum = (t, fs) => fs.reduce((a, f, i) => a + Math.sin(TAU * f * t + i * 2.1), 0) / fs.length;

  document.querySelectorAll('.sleep').forEach(fig => {
    const cv = fig.querySelector('canvas'), ctx = cv.getContext('2d');
    const range = fig.querySelector('input'), btn = fig.querySelector('button');
    const name = fig.querySelector('.sleep-stage'), text = fig.querySelector('.sleep-text');
    const night = fig.querySelector('.sleep-night');
    const brain = new Float32Array(SIZE), eyes = new Float32Array(SIZE);
    let n = 0, stage = '', gain = 1, look = 0, nextLook = 0, kAt = -9, reply = null, cues = [];

    const d = NIGHT.map(([m, s], i) => `${i ? 'H' + m + 'V' : 'M0 '}${8 + LEVEL[s] * 16}`).join('') + 'H480';
    const rem = NIGHT.map(([m, s], i) => s === 'REM' ? `<rect x="${m}" y="0" width="${(NIGHT[i + 1] || [480])[0] - m}" height="80"/>` : '').join('');
    night.innerHTML = `<svg viewBox="0 0 480 80" preserveAspectRatio="none" aria-hidden="true">${rem}<path d="${d}"/><line y1="0" y2="80"/></svg>`;
    const line = night.querySelector('line');

    const stageAt = m => NIGHT.reduce((s, x) => x[0] <= m ? x[1] : s, 'W');
    const say = s => { text.textContent = s; };
    function scrub() {
      const m = Number(range.value), s = stageAt(m);
      line.setAttribute('x1', m); line.setAttribute('x2', m);
      range.setAttribute('aria-valuetext', `${Math.floor(m / 60)} h ${m % 60} min, ${INFO[s][0]}`);
      if (s !== stage) { stage = s; gain = 1; reply = null; name.textContent = INFO[s][0]; btn.textContent = INFO[s][1]; say(INFO[s][2]); }
      if (still) { advance(SPAN); draw(); }
    }

    function sample(t) {
      let b;
      if (stage === 'W') b = 0.24 * hum(t, [9.7, 11.3, 18.1, 23.9]);
      else if (stage === 'N1') b = 0.32 * hum(t, [4.3, 5.9, 7.1]);
      else if (stage === 'N2') { const u = (t % 4.6) - 2.3; b = 0.26 * hum(t, [3.1, 4.7, 6.1]) + 0.5 * Math.exp(-u * u * 9) * Math.sin(TAU * 13 * t); }
      else if (stage === 'N3') b = 0.46 * gain * Math.sin(TAU * 0.7 * t) + 0.12 * hum(t, [1.9, 3.7, 5.3]);
      else b = 0.22 * hum(t, [5.3, 6.7, 15.1, 21.7]);
      const k = t - kAt;
      if (k > 0 && k < 1.2) b += k < 0.4 ? 0.85 * Math.sin(Math.PI * k / 0.4) : -0.55 * Math.sin(Math.PI * (k - 0.4) / 0.8);
      let e = 0;
      if (reply && t > reply.from && t < reply.to) e = Math.floor((t - reply.from) / 0.28) % 2 ? 0.8 : -0.8;
      else if (stage === 'REM' && !reply) {
        if (t > nextLook) { look = (Math.random() * 2 - 1) * 0.6; nextLook = t + 0.15 + Math.random() * 0.8; }
        e = look;
      } else if (stage === 'W') e = Math.exp(-(((t % 2.7) - 1) ** 2) * 120) * 0.7;
      return [b, e];
    }
    function advance(sec) {
      for (let i = 0, c = Math.round(sec * RATE); i < c; i++) {
        const [b, e] = sample(n / RATE), p = eyes[(n + SIZE - 1) % SIZE];
        brain[n % SIZE] = b; eyes[n % SIZE] = p + (e - p) * 0.22;
        n++;
      }
      gain += (1 - gain) * 0.0009 * sec * RATE;
      if (reply && n / RATE > reply.to + 0.2) { say(reply.text); reply = null; }
      cues = cues.filter(c => n - c < SIZE);
    }
    btn.addEventListener('click', () => {
      const t = n / RATE;
      cues.push(n);
      if (stage === 'W') say('They heard that. Wait until they’re asleep.');
      else if (stage === 'N1') say('“Think of a tree.” In studies, prompts like this turned up in the dream reports.');
      else if (stage === 'N2') { kAt = t; say('The brain answers with one large wave, and stays asleep.'); }
      else if (stage === 'N3') {
        if (Math.sin(TAU * 0.7 * t) > 0.45) { gain = Math.min(1.9, gain + 0.28); say('Right on the peak, and the waves grow. In a 2013 study, clicks timed this way improved memory.'); }
        else say('Off the beat, so nothing changes. Aim for the top of a wave.');
      } else if (!reply) {
        const a = 1 + Math.floor(Math.random() * 3), b = 1 + Math.floor(Math.random() * 6), times = ['once', 'twice', 'three times'][a - 1];
        say(`You ask: what is ${a + b} − ${b}? Watch the eyes.`);
        reply = { from: t + 1, to: t + 1 + a * 0.56, text: `Left and right, ${times}. The answer is ${a}, from inside a dream.` };
      }
      if (still) { advance(3.4); draw(); }
    });

    let w = 0, h = 0, dpr = 1;
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; }
    function draw() {
      const cs = getComputedStyle(fig), col = k => cs.getPropertyValue(k).trim();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const trace = (buf, mid, amp, color, lw) => {
        ctx.beginPath();
        for (let i = Math.max(0, SIZE - n); i < SIZE; i++) {
          const y = mid - buf[(n + i) % SIZE] * amp;
          ctx.lineTo(i / SIZE * w, y);
        }
        ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
      };
      ctx.fillStyle = col('--accent');
      for (const c of cues) { const x = (SIZE - (n - c)) / SIZE * w; ctx.globalAlpha = 0.16; ctx.fillRect(x - 5, 0, 10, h); ctx.globalAlpha = 1; ctx.fillRect(x - 0.75, 0, 1.5, h); }
      trace(brain, h * 0.38, h * 0.3, col('--accent'), 1.6);
      trace(eyes, h * 0.86, h * 0.1, col('--fg-2'), 1.4);
      ctx.fillStyle = col('--muted'); ctx.font = `13px ${cs.fontFamily}`;
      ctx.fillText('Brain', 0, 13); ctx.fillText('Eyes', 0, h * 0.72);
    }

    range.addEventListener('input', scrub);
    size(); scrub(); if (!still) advance(SPAN); draw();
    new ResizeObserver(() => { size(); draw(); }).observe(cv);
    new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ['data-theme'] });
    if (still) return;
    let raf = 0, last = 0;
    const loop = now => { advance(Math.min(0.1, (now - last) / 1000)); last = now; draw(); raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(loop); } }).observe(cv);
  });
})();
