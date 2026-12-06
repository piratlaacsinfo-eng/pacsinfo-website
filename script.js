/* P A C S — site behaviour: "The Audit Trail" scroll transition, menu, services tabs, filters */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) root.classList.add('js');

  var TICK = 'M226 196 L652 76 Q668 74 660 88 L330 236 L357 340 Q360 362 350 354 L230 210 Q218 202 226 196 Z';

  /* mobile menu */
  var menuBtn = document.querySelector('.menu-btn');
  var nav = document.querySelector('.nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.textContent = open ? 'Close' : 'Menu';
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Menu'; }
    });
  }

  /* page transition: the Verification Sweep with the CA tick, on menu clicks and page changes */
  var LABELS = { top: 'Welcome', about: 'About', services: 'Services', vcfo: 'Virtual CFO', why: 'Why P A C S', experience: 'Experience', tools: 'Tools', faq: 'Questions', contact: 'Book an assignment' };
  var PAGES = { 'index.html': 'Home', '': 'Home', 'tools.html': 'Free tools', 'privacy.html': 'Privacy', 'terms.html': 'Terms', 'disclaimer.html': 'Disclaimer' };
  var busy = false;
  function sweepEl(label, arrive) {
    var id = 'swm' + Date.now();
    var d = document.createElement('div');
    d.className = 'sweep' + (arrive ? ' arrive' : '');
    d.setAttribute('aria-hidden', 'true');
    var lines = '';
    [10, 18, 26, 34, 42, 58, 66, 74, 82, 90].forEach(function (t, i) { lines += '<div class="ln" style="top:' + t + '%;animation-delay:' + (i * 40) + 'ms"></div>'; });
    d.innerHTML = '<div class="paper"><div class="margin"></div>' + lines +
      '<div class="cap"><svg width="96" height="62" viewBox="215 68 460 300"><defs><mask id="' + id + '" maskUnits="userSpaceOnUse" x="215" y="68" width="460" height="300"><path class="stroke" d="M352 352 L246 206 L656 82" fill="none" stroke="#fff" stroke-width="80" stroke-linecap="round" stroke-linejoin="round"></path></mask></defs><path d="' + TICK + '" fill="#E0392A" mask="url(#' + id + ')"></path></svg>' +
      '<div><small>VERIFIED</small><strong>' + label + '<span class="dot">.</span></strong></div></div></div>';
    document.body.appendChild(d);
    return d;
  }
  function jumpTo(id) {
    var el = id ? document.getElementById(id) : null;
    if (!el) return;
    var y = id === 'top' ? 0 : el.getBoundingClientRect().top + window.pageYOffset - 70;
    window.scrollTo({ top: y, behavior: 'auto' });
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  }
  function samePage(url) { return url.pathname.replace(/index\.html$/, '') === location.pathname.replace(/index\.html$/, ''); }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var href = a.getAttribute('href');
    if (/^(mailto:|tel:|https?:)/i.test(href)) return;
    var url = new URL(a.href, location.href);
    var hash = url.hash.slice(1);
    var onThisPage = samePage(url);
    if (onThisPage && hash && !document.getElementById(hash)) return;
    e.preventDefault();
    if (busy) return;
    if (reduce) { if (onThisPage) jumpTo(hash); else location.href = url.href; return; }
    busy = true;
    var file = url.pathname.split('/').pop();
    var label = onThisPage ? (LABELS[hash] || a.textContent.trim()) : (hash && LABELS[hash] ? LABELS[hash] : (PAGES[file] || a.textContent.trim()));
    var d = sweepEl(label, false);
    if (onThisPage) {
      setTimeout(function () { jumpTo(hash); }, 560);
      setTimeout(function () { d.remove(); busy = false; }, 1220);
    } else {
      try { sessionStorage.setItem('pacs-sweep', label); } catch (err) {}
      setTimeout(function () { location.href = url.href; }, 600);
    }
  });
  /* arriving from another page: the paper lifts off the new page */
  try {
    var came = sessionStorage.getItem('pacs-sweep');
    if (came && !reduce) {
      sessionStorage.removeItem('pacs-sweep');
      var d0 = sweepEl(came, true);
      setTimeout(function () { d0.remove(); }, 800);
    }
  } catch (err) {}
  window.addEventListener('pageshow', function (ev) { if (ev.persisted) { busy = false; document.querySelectorAll('.sweep').forEach(function (s) { s.remove(); }); } });

  /* reveal on scroll: sections ink in from the left, contents rise */
  if (root.classList.contains('js')) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('[data-reveal]').forEach(function (el) { io.observe(el); });
  }

  /* the audit trail: a fixed rail that ticks off each section as it is passed */
  var sections = Array.prototype.slice.call(document.querySelectorAll('[data-trail]'));
  var bar = document.querySelector('.progress');
  var trail = null, links = [], fill = null;
  if (sections.length) {
    trail = document.createElement('nav');
    trail.className = 'trail';
    trail.setAttribute('aria-label', 'Page sections');
    trail.innerHTML = '<div class="track"></div><div class="fill"></div>';
    sections.forEach(function (s) {
      var a = document.createElement('a');
      a.href = '#' + s.id;
      a.innerHTML = '<span>' + s.getAttribute('data-trail') + '</span><i class="node"><svg width="13" height="9" viewBox="215 68 460 300" aria-hidden="true"><path fill="#E0392A" d="' + TICK + '"></path></svg></i>';
      trail.appendChild(a);
      links.push(a);
    });
    document.body.appendChild(trail);
    fill = trail.querySelector('.fill');
    var label = document.createElement('div');
    label.className = 'trail-label';
    label.setAttribute('aria-hidden', 'true');
    label.textContent = 'AUDIT TRAIL';
    document.body.appendChild(label);
  }

  function onScroll() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? Math.min(1, window.pageYOffset / h) : 0;
    if (bar) bar.style.width = (p * 100) + '%';
    if (!links.length) return;
    var mid = window.innerHeight * 0.45, current = -1;
    sections.forEach(function (s, i) {
      var r = s.getBoundingClientRect();
      if (r.top < mid) current = i;
    });
    links.forEach(function (a, i) {
      a.classList.toggle('now', i === current);
      a.classList.toggle('done', i < current || (i === current && p > 0.985));
    });
    if (fill && links.length > 1) {
      var first = links[0].offsetTop, last = links[links.length - 1].offsetTop;
      var pos = current < 0 ? 0 : (links[current].offsetTop - first) / (last - first);
      fill.style.height = Math.max(0, pos * (last - first)) + 'px';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* hero watermark drifts slowly with scroll */
  var bg = document.querySelector('.hero .bgtick');
  if (bg && !reduce) {
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset;
      if (y < 900) bg.style.transform = 'translate3d(' + (-y * 0.08) + 'px,' + (y * 0.18) + 'px,0) rotate(' + (y * 0.01) + 'deg)';
    }, { passive: true });
  }

  /* services tabs */
  var tabs = document.querySelectorAll('.tab');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (o) { o.setAttribute('aria-selected', 'false'); o.tabIndex = -1; });
      t.setAttribute('aria-selected', 'true'); t.tabIndex = 0;
      document.querySelectorAll('.panel').forEach(function (p) { p.classList.toggle('on', p.id === t.getAttribute('aria-controls')); });
    });
    t.addEventListener('keydown', function (e) {
      var list = Array.prototype.slice.call(tabs), i = list.indexOf(t);
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); list[(i + 1) % list.length].focus(); list[(i + 1) % list.length].click(); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); list[(i - 1 + list.length) % list.length].click(); }
    });
  });
  /* deep link from service buttons: data-tab="panel-id" */
  document.querySelectorAll('[data-tab]').forEach(function (b) {
    b.addEventListener('click', function () { var t = document.querySelector('.tab[aria-controls="' + b.getAttribute('data-tab') + '"]'); if (t) t.click(); });
  });

  /* experience filters */
  var chips = document.querySelectorAll('.chip');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      chips.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      c.setAttribute('aria-pressed', 'true');
      var f = c.getAttribute('data-f');
      document.querySelectorAll('.xp').forEach(function (x) { x.hidden = !(f === 'ALL' || x.getAttribute('data-c') === f); });
    });
  });

  /* booking form: thank-you page on whichever domain the site runs, and the service the visitor picked */
  var form = document.querySelector('form.book');
  if (form) {
    var next = form.querySelector('input[name="_next"]');
    if (next && location.protocol.indexOf('http') === 0) next.value = location.origin + '/thank-you.html';
    form.addEventListener('submit', function () {
      var s = form.querySelector('select[name="service"]'), subj = form.querySelector('input[name="_subject"]');
      if (s && subj) subj.value = 'New assignment booking: ' + s.value + ' (pacsinfo.com)';
    });
  }
  document.querySelectorAll('[data-service]').forEach(function (b) {
    b.addEventListener('click', function () { var s = document.querySelector('select[name="service"]'); if (s) s.value = b.getAttribute('data-service'); });
  });

  /* founder photo: show the placeholder until images/sumanth-portrait.jpg is added */
  document.querySelectorAll('img[data-fallback]').forEach(function (img) {
    function miss() { img.style.display = 'none'; var ph = img.parentNode.querySelector('.ph'); if (ph) ph.hidden = false; }
    if (img.complete && img.naturalWidth === 0) miss(); else img.addEventListener('error', miss);
  });

  var yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
