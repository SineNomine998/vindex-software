/* ============================================================
   Vindex Software, interactions
   Pages are pre-rendered per language (see scripts/build.mjs);
   Dutch pages ship a small window.VX_I18N with runtime strings.
   ============================================================ */

var VX_I18N = window.VX_I18N || {};
var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function vxT(key, fallback) {
  return VX_I18N[key] != null ? VX_I18N[key] : fallback;
}

/* Fire a conversion event to whatever analytics is installed (none by default). */
function vxTrack(name, params) {
  params = params || {};
  try {
    if (window.zaraz && typeof window.zaraz.track === 'function') window.zaraz.track(name, params);
    if (typeof window.gtag === 'function') window.gtag('event', name, params);
    if (typeof window.plausible === 'function') window.plausible(name, { props: params });
    if (Array.isArray(window.dataLayer)) window.dataLayer.push(Object.assign({ event: name }, params));
  } catch (e) {}
}

/* ---- Language switch: remember the choice so we don't auto-redirect again ---- */
document.querySelectorAll('[data-lang-switch]').forEach(function (a) {
  a.addEventListener('click', function () {
    try { localStorage.setItem('lang', a.getAttribute('data-lang-switch') || a.getAttribute('hreflang')); } catch (e) {}
  });
});

/* ---- Nav: shadow on scroll ---- */
(function () {
  var nav = document.getElementById('nav');
  if (!nav) return;
  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}());

/* ---- Mobile menu ---- */
(function () {
  var toggle = document.getElementById('nav-toggle');
  var menu = document.getElementById('mobile-menu');
  if (!toggle || !menu) return;

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? vxT('js.menu_close', 'Close menu') : vxT('js.menu_open', 'Open menu'));
    menu.hidden = !open;
  }
  setOpen(false);
  toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
  menu.querySelectorAll('a').forEach(function (link) { link.addEventListener('click', function () { setOpen(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
  });
}());

/* ---- Reveal on scroll (content is visible by default without JS) ---- */
(function () {
  var reveals = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }
  reveals.forEach(function (el) {
    var parent = el.parentElement;
    if (!parent) return;
    var sibs = Array.prototype.filter.call(parent.children, function (c) { return c.classList && c.classList.contains('reveal'); });
    var idx = sibs.indexOf(el);
    if (idx > 0) el.style.setProperty('--reveal-d', (Math.min(idx, 6) * 0.07) + 's');
  });
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  reveals.forEach(function (el) { observer.observe(el); });
}());

/* ---- Screenshot slider (VredeVeranda) ---- */
(function () {
  var track = document.getElementById('vv-track');
  if (!track) return;
  var slides = track.querySelectorAll('.screenshot-slide');
  var dots = document.querySelectorAll('[data-track="vv-track"]');
  var current = 0;
  function go(i) {
    current = i;
    slides.forEach(function (s, k) { s.classList.toggle('active', k === i); });
    dots.forEach(function (d, k) { d.classList.toggle('active', k === i); });
  }
  dots.forEach(function (dot) {
    dot.addEventListener('click', function () { go(parseInt(dot.dataset.index, 10)); });
  });
  if (!reduceMotion) setInterval(function () { go((current + 1) % slides.length); }, 3500);
}());

/* ---- Spotlight glow that follows the cursor on cards ---- */
(function () {
  if (reduceMotion || !window.matchMedia('(hover: hover)').matches) return;
  document.addEventListener('pointermove', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('.spot') : null;
    if (!el) return;
    var r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
}());

/* ---- Project planner (multi-step contact form) ---- */
(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;
  var EMAIL = 'info@vindexsoft.com';
  var ENDPOINT = 'https://formsubmit.co/ajax/' + EMAIL; // FormSubmit delivers to EMAIL — no backend needed
  var steps = Array.prototype.slice.call(form.querySelectorAll('.planner-step'));
  var bar = document.getElementById('planner-bar');
  var stepNum = document.getElementById('planner-step-num');
  var note = document.getElementById('form-note');
  var noteDefault = note ? note.innerHTML : '';
  var success = document.getElementById('planner-success');
  var submitBtn = form.querySelector('button[type="submit"]');
  var current = 0;
  var startedTracked = false;

  function field(input) { return input.closest('.field'); }
  function ensureError(f) {
    var err = f.querySelector('.err');
    if (!err) { err = document.createElement('span'); err.className = 'err'; f.appendChild(err); }
    return err;
  }
  function validate(input, message) {
    var f = field(input);
    var ok = input.checkValidity() && input.value.trim() !== '';
    f.classList.toggle('invalid', !ok);
    ensureError(f).textContent = ok ? '' : message;
    if (ok) input.removeAttribute('aria-invalid'); else input.setAttribute('aria-invalid', 'true');
    return ok;
  }

  function show(i, focus) {
    current = i;
    steps.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
    if (bar) bar.style.width = ((i + 1) / steps.length * 100) + '%';
    if (stepNum) stepNum.textContent = String(i + 1);
    if (note) note.innerHTML = noteDefault;
    if (!focus) return;
    var top = form.getBoundingClientRect().top;
    if (top < 70) window.scrollBy({ top: top - 90, behavior: reduceMotion ? 'auto' : 'smooth' });
    var target = steps[i].querySelector('input[type="radio"]:checked') ||
      steps[i].querySelector('input:not([type="hidden"]), textarea');
    if (target) target.focus({ preventScroll: true });
  }

  function validateStep(i) {
    if (i === 0) {
      var picked = form.querySelector('input[name="type"]:checked');
      var err = form.querySelector('[data-err-for="type"]');
      if (err) err.textContent = picked ? '' : vxT('js.err_type', 'Please choose what we can help with.');
      return !!picked;
    }
    if (i === steps.length - 1) {
      var okName = validate(form.elements.name, vxT('js.err_name', 'Please tell us your name.'));
      var okEmail = validate(form.elements.email, vxT('js.err_email', 'Please enter a valid email address.'));
      var okMsg = validate(form.elements.message, vxT('js.err_message', 'Please add a few details about your project.'));
      if (!(okName && okEmail && okMsg)) {
        var first = form.querySelector('.field.invalid input, .field.invalid textarea');
        if (first) first.focus();
        if (note) note.textContent = vxT('js.fix', 'Please fill in the highlighted fields.');
        return false;
      }
    }
    return true;
  }

  function next() {
    if (!validateStep(current)) return;
    if (!startedTracked) { startedTracked = true; vxTrack('form_start', { form: 'project_planner' }); }
    if (current < steps.length - 1) show(current + 1, true);
  }

  form.querySelectorAll('[data-next]').forEach(function (b) { b.addEventListener('click', next); });
  form.querySelectorAll('[data-prev]').forEach(function (b) {
    b.addEventListener('click', function () { if (current > 0) show(current - 1, true); });
  });

  // Picking a project type with mouse/touch moves on automatically (keyboard users stay in control)
  var lastPointer = 0;
  var grid = form.querySelector('.choice-grid');
  if (grid) {
    grid.addEventListener('pointerdown', function () { lastPointer = Date.now(); });
    grid.addEventListener('change', function () {
      var err = form.querySelector('[data-err-for="type"]');
      if (err) err.textContent = '';
      if (Date.now() - lastPointer < 1000 && current === 0) setTimeout(next, 260);
    });
  }

  // Preselect a project type from the page, a ?service= link, or a CTA with data-plan
  function preselect(key) {
    if (!key) return;
    var r = form.querySelector('input[name="type"][data-plan="' + key + '"]');
    if (r) r.checked = true;
  }
  preselect(document.body.getAttribute('data-plan'));
  try { preselect(new URLSearchParams(location.search).get('service')); } catch (e) {}
  document.querySelectorAll('a[data-plan]').forEach(function (a) {
    a.addEventListener('click', function () { preselect(a.getAttribute('data-plan')); show(0, false); });
  });

  // Clear an error as soon as the field is fixed
  ['name', 'email', 'message'].forEach(function (n) {
    var input = form.elements[n];
    if (!input) return;
    input.addEventListener('input', function () {
      var f = field(input);
      if (f.classList.contains('invalid') && input.value.trim() !== '') {
        f.classList.remove('invalid');
        input.removeAttribute('aria-invalid');
        var err = f.querySelector('.err');
        if (err) err.textContent = '';
      }
    });
  });

  function val(name) {
    var el = form.elements[name];
    if (!el) return '';
    if (el instanceof RadioNodeList || (el.length && !el.tagName)) {
      var c = form.querySelector('input[name="' + name + '"]:checked');
      return c ? c.value : '';
    }
    return (el.value || '').trim();
  }

  function mailtoFallback(subject, body) {
    window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  function done() {
    form.hidden = true;
    if (success) { success.hidden = false; success.focus(); }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (current < steps.length - 1) { next(); return; }   // Enter key on earlier steps
    if (!validateStep(current)) return;

    var type = val('type') || 'Not specified';
    var lang = document.documentElement.getAttribute('lang') || 'en';

    // Honeypot: bots fill hidden fields. Pretend success, send nothing.
    if (val('_honey')) { done(); return; }

    var subject = vxT('js.subject', 'New project enquiry: ') + type;
    var lines = [
      [vxT('js.label_name', 'Name'), val('name')],
      [vxT('js.label_email', 'Email'), val('email')],
      [vxT('js.label_company', 'Company'), val('company')],
      [vxT('js.label_phone', 'Phone'), val('phone')],
      [vxT('js.label_looking', 'Looking for'), type],
      [vxT('js.label_budget', 'Budget'), val('budget')],
      [vxT('js.label_timeline', 'Timeline'), val('timeline')]
    ].filter(function (l) { return l[1]; }).map(function (l) { return l[0] + ': ' + l[1]; });
    var body = lines.join('\n') + '\n\n' + val('message') + '\n';

    var payload = {
      name: val('name'),
      email: val('email'),
      Company: val('company') || '-',
      Phone: val('phone') || '-',
      'Looking for': type,
      Budget: val('budget') || '-',
      Timeline: val('timeline') || '-',
      message: val('message'),
      Page: location.pathname,
      Language: lang.toUpperCase(),
      _subject: subject,
      _template: 'table',
      _captcha: 'false'
    };

    if (note) { note.classList.remove('ok'); note.textContent = vxT('js.sending', 'Sending your message…'); }
    if (submitBtn) submitBtn.disabled = true;

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        if (!res.ok) throw new Error('Bad response: ' + res.status);
        return res.json();
      })
      .then(function (json) {
        if (json && (json.success === false || json.success === 'false')) throw new Error(json.message || 'Rejected');
        vxTrack('generate_lead', { form: 'project_planner', project_type: type, budget: val('budget') || 'n/a', language: lang });
        form.reset();
        done();
      })
      .catch(function () {
        // Network/endpoint failure — fall back to the visitor's email app so the lead is never lost.
        if (note) note.textContent = vxT('js.send_error', 'We couldn’t send that automatically. Opening your email app instead…');
        mailtoFallback(subject, body);
      })
      .finally(function () { if (submitBtn) submitBtn.disabled = false; });
  });

  show(0, false);
}());

/* ---- Track direct contact clicks (WhatsApp / email) ---- */
document.addEventListener('click', function (e) {
  var a = e.target.closest ? e.target.closest('a[href^="https://wa.me"], a[href^="mailto:"]') : null;
  if (a) vxTrack('contact_click', { method: a.href.indexOf('mailto:') === 0 ? 'email' : 'whatsapp' });
});

/* ---- Count-up for any [data-to] number when it scrolls into view ---- */
(function () {
  var nums = document.querySelectorAll('[data-to]');
  if (!nums.length || reduceMotion || !('IntersectionObserver' in window)) return;
  function countUp(el) {
    var to = parseFloat(el.dataset.to);
    var dec = parseInt(el.dataset.dec || '0', 10);
    var pre = el.dataset.prefix || '';
    var suf = el.dataset.suffix || '';
    var duration = 1500;
    var start = performance.now();
    (function tick(now) {
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + (to * eased).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = pre + to.toFixed(dec) + suf;
    })(performance.now());
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var el = entry.target;
        el.textContent = (el.dataset.prefix || '') + '0' + (el.dataset.suffix || '');
        requestAnimationFrame(function () { countUp(el); });
        io.unobserve(el);
      }
    });
  }, { threshold: 0.6 });
  nums.forEach(function (n) { io.observe(n); });
}());

/* ---- Dark / light theme toggle ---- */
(function () {
  var btn = document.getElementById('theme-toggle');
  if (!btn) return;
  function current() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function apply(theme, save) {
    document.documentElement.setAttribute('data-theme', theme);
    if (save) { try { localStorage.setItem('theme', theme); } catch (e) {} }
    btn.setAttribute('aria-label', theme === 'dark' ? vxT('js.theme_light', 'Switch to light mode') : vxT('js.theme_dark', 'Switch to dark mode'));
  }
  apply(current(), false);
  btn.addEventListener('click', function () { apply(current() === 'dark' ? 'light' : 'dark', true); });
}());

/* ---- Scroll-spy (home page only) ---- */
(function () {
  if (document.body.getAttribute('data-page') !== 'home' || !('IntersectionObserver' in window)) return;
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href*="#"]'));
  var map = {};
  var sections = [];
  links.forEach(function (a) {
    var id = a.getAttribute('href').split('#')[1];
    var sec = id && document.getElementById(id);
    if (sec) { map[id] = a; sections.push(sec); }
  });
  if (!sections.length) return;
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        links.forEach(function (l) { l.classList.remove('active'); l.removeAttribute('aria-current'); });
        if (map[e.target.id]) { map[e.target.id].classList.add('active'); map[e.target.id].setAttribute('aria-current', 'true'); }
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
  sections.forEach(function (s) { spy.observe(s); });
}());

/* ---- Back-to-top + scroll progress + hero parallax (one rAF-throttled scroll handler) ---- */
(function () {
  var toTop = document.getElementById('to-top');
  var bar = document.getElementById('scroll-progress');
  var visual = reduceMotion ? null : document.querySelector('.hero-visual');
  var ticking = false;
  function update() {
    var y = window.scrollY;
    if (toTop) toTop.classList.toggle('show', y > 600);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
    if (visual && y < 1200) visual.style.transform = 'translateY(' + (y * 0.06) + 'px)';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });
}());

/* ---- Gentle one-time WhatsApp hint (desktop, once per session, after real engagement) ---- */
(function () {
  var fab = document.getElementById('wa-fab');
  if (!fab || !window.matchMedia('(hover: hover)').matches) return;
  try { if (sessionStorage.getItem('vx_wa_tip')) return; } catch (e) { return; }
  var shown = false;
  function maybeShow() {
    if (shown) return;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (h > 0 && window.scrollY / h > 0.45) {
      shown = true;
      try { sessionStorage.setItem('vx_wa_tip', '1'); } catch (e) {}
      fab.classList.add('tip');
      setTimeout(function () { fab.classList.remove('tip'); }, 4500);
      window.removeEventListener('scroll', maybeShow);
    }
  }
  window.addEventListener('scroll', maybeShow, { passive: true });
}());

/* ---- Language menu: close when clicking elsewhere ---- */
document.addEventListener('click', function (e) {
  document.querySelectorAll('.lang-menu details[open]').forEach(function (d) {
    if (!d.contains(e.target)) d.removeAttribute('open');
  });
});

/* Old one-page anchors (/#faq, /#team, /#process, /#why) now live on their own pages */
(function () {
  var map = { why: 'process', process: 'process', team: 'team', faq: 'faq' };
  var h = location.hash.slice(1);
  if (!map[h] || document.getElementById(h)) return;
  var a = document.querySelector('.nav-links a[data-nav="' + map[h] + '"]');
  if (a) location.replace(a.href);
})();
