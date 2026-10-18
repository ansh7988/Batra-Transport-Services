/* Batra Transport Services – site behaviour.
   Every block is isolated so one failure can never block the rest of the page. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function safe(fn) { try { fn(); } catch (e) { if (window.console) console.warn('BTS:', e); } }

  /* ---------- Intro overlay ---------- */
  safe(function () {
    var intro = document.getElementById('bts-intro');
    if (!intro) return;
    var skip = document.getElementById('bts-skip-intro');
    var done = false;

    function remember() { try { sessionStorage.setItem('bts_intro_dismissed', 'true'); } catch (e) {} }

    function dismiss() {
      if (done) return;
      done = true;
      remember();
      intro.classList.add('is-leaving');
      setTimeout(function () { intro.style.display = 'none'; }, reduceMotion ? 0 : 750);
    }

    if (root.classList.contains('intro-seen')) { intro.style.display = 'none'; return; }

    var timer = setTimeout(dismiss, reduceMotion ? 1000 : 2400);
    if (skip) {
      skip.addEventListener('click', function () { clearTimeout(timer); dismiss(); });
      try { skip.focus({ preventScroll: true }); } catch (e) {}
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { clearTimeout(timer); dismiss(); }
    });
  });

  /* ---------- Footer year ---------- */
  safe(function () {
    var y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  });

  /* ---------- Mobile menu ---------- */
  safe(function () {
    var btn = document.getElementById('mobile-menu-btn');
    var menu = document.getElementById('mobile-menu');
    var iconOpen = document.getElementById('icon-open');
    var iconClose = document.getElementById('icon-close');
    if (!btn || !menu) return;

    function setOpen(open) {
      menu.classList.toggle('hidden', !open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      if (iconOpen) iconOpen.classList.toggle('hidden', open);
      if (iconClose) iconClose.classList.toggle('hidden', !open);
    }
    btn.addEventListener('click', function () { setOpen(menu.classList.contains('hidden')); });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.classList.contains('hidden')) { setOpen(false); btn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (!menu.classList.contains('hidden') && !menu.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });
    window.matchMedia('(min-width: 1280px)').addEventListener('change', function (m) { if (m.matches) setOpen(false); });
  });

  /* ---------- Photo fallbacks: hide a failed remote photo so the backdrop shows ---------- */
  safe(function () {
    document.querySelectorAll('img[data-fallback="hide"]').forEach(function (img) {
      function fail() { img.style.display = 'none'; }
      img.addEventListener('error', fail);
      if (img.complete && img.naturalWidth === 0) fail();
    });
  });

  /* ---------- Navbar compacts on scroll ---------- */
  safe(function () {
    var nav = document.getElementById('navbar');
    if (!nav) return;
    function update() { nav.classList.toggle('py-1', window.scrollY > 40); }
    window.addEventListener('scroll', update, { passive: true });
    update();
  });

  /* ---------- Custom cursor: precise dot + smoothly trailing ring (mouse/trackpad only) ---------- */
  safe(function () {
    var dot = document.getElementById('cursor-dot');
    var ring = document.getElementById('cursor-ring');
    if (!dot || !ring || !window.matchMedia) return;

    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var INTERACTIVE = 'a, button, input, select, textarea, label, summary, [role="button"]';
    var FIELDS = 'input:not([type="radio"]):not([type="checkbox"]), textarea, select';

    var mx = 0, my = 0;          // real mouse position
    var rx = 0, ry = 0, rs = 1;  // ring position + scale (eased)
    var tx = 0, ty = 0, ts = 1;  // ring targets
    var running = false, seen = false, enabled = false;

    function frame() {
      rx += (tx - rx) * 0.18;
      ry += (ty - ry) * 0.18;
      rs += (ts - rs) * 0.2;
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0) scale(' + rs + ')';
      // keep animating only while the ring is still catching up (no idle loop)
      if (Math.abs(tx - rx) > 0.1 || Math.abs(ty - ry) > 0.1 || Math.abs(ts - rs) > 0.003) {
        requestAnimationFrame(frame);
      } else {
        running = false;
      }
    }
    function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }

    function onMove(e) {
      mx = e.clientX; my = e.clientY;
      if (!seen) { seen = true; rx = tx = mx; ry = ty = my; root.classList.add('cursor-visible'); }
      if (!pull) { tx = mx; ty = my; }
      kick();
    }

    var pull = null; // element the ring is magnetically drawn toward
    function onOver(e) {
      var t = e.target;
      if (!t || !t.closest) return;
      root.classList.toggle('cursor-field', !!t.closest(FIELDS));
      var el = t.closest(INTERACTIVE);
      var card = !el && t.closest('.lift-card');
      pull = null;
      if (el) {
        var r = el.getBoundingClientRect();
        // small controls get a gentle magnetic pull toward their centre; big ones just scale
        if (r.width < 320 && r.height < 90) pull = { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
        ts = 1.5;
        root.classList.add('cursor-active');
      } else if (card) {
        ts = 1.25;
        root.classList.add('cursor-active');
      } else {
        ts = 1;
        root.classList.remove('cursor-active');
      }
      tx = pull ? mx + (pull.cx - mx) * 0.22 : mx;
      ty = pull ? my + (pull.cy - my) * 0.22 : my;
      kick();
    }
    function onMoveMagnet() { if (pull) { tx = mx + (pull.cx - mx) * 0.22; ty = my + (pull.cy - my) * 0.22; } }

    function onLeave() { root.classList.remove('cursor-visible'); }
    function onEnter() { if (seen) root.classList.add('cursor-visible'); }

    function enable() {
      if (enabled) return; enabled = true;
      root.classList.add('has-fine-pointer');
      window.addEventListener('mousemove', onMove, { passive: true });
      window.addEventListener('mousemove', onMoveMagnet, { passive: true });
      document.addEventListener('mouseover', onOver, { passive: true });
      document.documentElement.addEventListener('mouseleave', onLeave);
      document.documentElement.addEventListener('mouseenter', onEnter);
    }
    function disable() {
      if (!enabled) return; enabled = false; seen = false; pull = null;
      root.classList.remove('has-fine-pointer', 'cursor-visible', 'cursor-active', 'cursor-field');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousemove', onMoveMagnet);
      document.removeEventListener('mouseover', onOver);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.documentElement.removeEventListener('mouseenter', onEnter);
    }
    function sync() { if (finePointer.matches && !reduced.matches) enable(); else disable(); }

    sync();
    [finePointer, reduced].forEach(function (m) {
      if (m.addEventListener) m.addEventListener('change', sync);
    });
  });

  /* ---------- Service buttons preselect the quote form ---------- */
  safe(function () {
    var select = document.getElementById('serviceType');
    if (!select) return;
    document.querySelectorAll('[data-service]').forEach(function (a) {
      a.addEventListener('click', function () { select.value = a.getAttribute('data-service'); });
    });
  });

  /* ---------- Quotation form -> WhatsApp ---------- */
  safe(function () {
    var form = document.getElementById('quoteForm');
    if (!form) return;
    var status = document.getElementById('formStatus');

    var fields = {
      pickup: { el: document.getElementById('pickupLocation'), err: document.getElementById('err-pickup'), msg: 'Enter the pickup location.' },
      delivery: { el: document.getElementById('deliveryLocation'), err: document.getElementById('err-delivery'), msg: 'Enter the delivery destination.' },
      name: { el: document.getElementById('senderName'), err: document.getElementById('err-name'), msg: 'Enter your company or name.' },
      phone: { el: document.getElementById('senderPhone'), err: document.getElementById('err-phone') }
    };

    /* Returns a clean number string, or '' if invalid. Accepts 10-digit Indian mobiles
       (with optional 0 / 91 / +91 prefix) and other international numbers written with +. */
    function cleanPhone(raw) {
      var s = (raw || '').trim();
      var intl = s.charAt(0) === '+';
      var d = s.replace(/\D/g, '');
      if (intl) {
        if (d.indexOf('91') === 0 && d.length === 12) return '+91 ' + d.slice(2);
        return d.length >= 8 && d.length <= 15 ? '+' + d : '';
      }
      if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
      else if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
      return /^[6-9]\d{9}$/.test(d) ? '+91 ' + d : '';
    }

    function setError(f, message) {
      f.err.textContent = message || '';
      if (message) f.el.setAttribute('aria-invalid', 'true'); else f.el.removeAttribute('aria-invalid');
    }

    function validate() {
      var firstBad = null, values = {};
      ['pickup', 'delivery', 'name'].forEach(function (k) {
        var v = fields[k].el.value.trim();
        values[k] = v;
        if (!v) { setError(fields[k], fields[k].msg); firstBad = firstBad || fields[k].el; } else setError(fields[k]);
      });
      var phone = cleanPhone(fields.phone.el.value);
      if (!phone) {
        setError(fields.phone, 'Enter a valid 10-digit mobile number, or include +country code.');
        firstBad = firstBad || fields.phone.el;
      } else { setError(fields.phone); values.phone = phone; }
      return { ok: !firstBad, firstBad: firstBad, values: values };
    }

    Object.keys(fields).forEach(function (k) {
      fields[k].el.addEventListener('input', function () { if (fields[k].el.getAttribute('aria-invalid')) setError(fields[k]); });
    });

    /* Clear Form: native reset empties the fields; this also clears messages and error states */
    form.addEventListener('reset', function () {
      Object.keys(fields).forEach(function (k) { setError(fields[k]); });
      status.textContent = 'Form cleared.';
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.textContent = '';
      var r = validate();
      if (!r.ok) { r.firstBad.focus(); status.textContent = 'Please correct the highlighted fields.'; return; }

      var target = (form.querySelector('input[name="dispatchPhone"]:checked') || {}).value || '918288827818';
      var service = document.getElementById('serviceType').value;
      var cargo = document.getElementById('cargoDetails').value.trim();
      var notes = document.getElementById('messageText').value.trim();

      var lines = [
        '*New Transport Quote Request – Batra Transport Services*',
        '',
        '• *Company / Name:* ' + r.values.name,
        '• *Contact Number:* ' + r.values.phone,
        '• *Pickup:* ' + r.values.pickup,
        '• *Destination:* ' + r.values.delivery,
        '• *Service:* ' + service
      ];
      if (cargo) lines.push('• *Cargo / Approx Weight:* ' + cargo);
      if (notes) lines.push('• *Notes:* ' + notes);
      lines.push('', 'Please share vehicle availability and an estimated quotation.');

      var url = 'https://wa.me/' + target + '?text=' + encodeURIComponent(lines.join('\n'));
      var w = window.open(url, '_blank', 'noopener');
      status.textContent = '';
      if (w) {
        status.textContent = 'WhatsApp is opening with your details. Press send there to reach BTS.';
      } else {
        var a = document.createElement('a');
        a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.className = 'underline font-semibold';
        a.textContent = 'Tap here to open WhatsApp';
        status.appendChild(document.createTextNode('Your browser blocked the pop-up. '));
        status.appendChild(a);
      }
    });
  });
})();