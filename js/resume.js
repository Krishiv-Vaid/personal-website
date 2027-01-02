// Unlocks the full resume. public/resume.enc is the PDF encrypted with AES-256-GCM,
// laid out as 16-byte salt, 12-byte IV, ciphertext. The key comes from the access code
// through PBKDF2-SHA-256. The code itself is never stored in this repository.
(function () {
  var form = document.getElementById('unlock');
  var input = document.getElementById('code');
  var note = document.getElementById('code-note');
  var button = form.querySelector('button');
  var full = document.getElementById('full');
  var busy = false;

  function say(text, bad) {
    note.textContent = text;
    note.classList.toggle('bad', !!bad);
    input.setAttribute('aria-invalid', bad ? 'true' : 'false');
  }

  async function decrypt(code, data) {
    var base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']);
    var key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt: data.slice(0, 16), iterations: 1000000 },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(16, 28) }, key, data.slice(28));
  }

  async function unlock() {
    var code = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (busy) return;
    if (!code) { say('Enter the code first.', true); input.focus(); return; }
    busy = true;
    button.disabled = true;
    say('Opening…');
    try {
      var data;
      try {
        var res = await fetch('/public/resume.enc', { cache: 'no-cache' });
        if (!res.ok) throw new Error(res.status);
        data = await res.arrayBuffer();
      } catch (e) {
        say('The resume didn’t load. Check your connection and try again.', true);
        return;
      }
      var pdf;
      try { pdf = await decrypt(code, data); } catch (e) {
        say('That code didn’t work. Check it, or request the resume by email.', true);
        input.select();
        return;
      }
      var url = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
      document.getElementById('full-open').href = url;
      document.getElementById('full-save').href = url;
      // Phones can't show a PDF inside a page, so they only get the two links.
      if (navigator.pdfViewerEnabled && matchMedia('(min-width: 800px)').matches) {
        var frame = document.createElement('iframe');
        frame.title = 'Resume of Krishiv Vaid';
        frame.src = url;
        full.appendChild(frame);
      }
      document.getElementById('locked').hidden = true;
      document.getElementById('intro').textContent = 'Thanks for taking a look. You can open the full resume or download it as a PDF.';
      full.hidden = false;
      full.focus();
    } finally {
      busy = false;
      button.disabled = false;
    }
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); unlock(); });
  input.addEventListener('input', function () { say(''); });

  // A link such as /resume.html#CODE opens the resume in one click. The part after # is
  // never sent to a server, and it is cleared from the address bar straight away.
  if (location.hash.length > 1 && location.hash !== '#main') {
    input.value = location.hash.slice(1);
    history.replaceState(null, '', location.pathname);
    unlock();
  }
})();
