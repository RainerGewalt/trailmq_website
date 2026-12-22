// TrailMQ — site interactions
(function () {
  'use strict';

  // Header scroll state (transparent → solid).
  // Reading scrollY straight out of the scroll handler forces a reflow on
  // every event, because the previous setAttribute already invalidated
  // style. Sampling inside rAF and writing only on an actual state change
  // keeps the read and the write on opposite sides of the frame boundary.
  var header = document.getElementById('siteHeader');
  var headerScrolled = null;
  var headerTicking = false;
  function applyScrollState() {
    headerTicking = false;
    var scrolled = window.scrollY > 24;
    if (scrolled === headerScrolled) return;
    headerScrolled = scrolled;
    header.setAttribute('data-scrolled', scrolled ? 'true' : 'false');
  }
  function onScroll() {
    if (!header || headerTicking) return;
    headerTicking = true;
    window.requestAnimationFrame(applyScrollState);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile nav
  var toggle = document.getElementById('navToggle');
  var mobile = document.getElementById('navMobile');
  if (toggle && mobile) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      mobile.classList.toggle('open', !open);
    });
    mobile.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        toggle.setAttribute('aria-expanded', 'false');
        mobile.classList.remove('open');
      });
    });
  }

  // Reveal on scroll
  var io;
  var revealEls = [];
  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function reveal(el) {
    el.classList.add('in');
    if (io) io.unobserve(el);
  }
  function revealVisibleNow() {
    // Read every rect before touching a single class, so the loop does not
    // alternate layout reads with style writes.
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var pending = [];
    revealEls.forEach(function (el) {
      if (el.classList.contains('in')) return;
      var rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.92 && rect.bottom > 0) pending.push(el);
    });
    pending.forEach(reveal);
  }
  // Arriving on "#section": the page still shifts while it settles, so the
  // target is put back in place a few times. The browser does the placing
  // (scroll-padding and scroll-margin apply), and it stops for good once the
  // reader touches the page, so a late re-sync never pulls them back.
  var readerActed = false;
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (type) {
    window.addEventListener(type, function () { readerActed = true; }, { passive: true, once: true });
  });
  function syncHashTarget() {
    if (readerActed) return;
    if (!window.location.hash || window.location.hash.length < 2) return;
    var id = window.location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch (e) {}
    var target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView();
    window.setTimeout(revealVisibleNow, 80);
  }
  function scheduleHashSync(delay) {
    window.setTimeout(syncHashTarget, delay);
  }
  document.querySelectorAll('.section .section__head, .cards, .code-block, .qs-grid, .faq, .closing-quote, .flow, .gates, .tech-grid, .demo-proof').forEach(function (el) {
    el.classList.add('reveal');
    revealEls.push(el);
  });
  if (reduceMotion) {
    revealEls.forEach(reveal);
  } else if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) reveal(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
    window.setTimeout(revealVisibleNow, 80);
    scheduleHashSync(160);
    scheduleHashSync(700);
    window.addEventListener('load', function () {
      scheduleHashSync(120);
    });
    window.addEventListener('hashchange', function () {
      scheduleHashSync(120);
    });
  } else {
    revealEls.forEach(reveal);
  }

  // Active nav link on scroll, for links into the page being read (in
  // practice the homepage). Elsewhere the header marks the current page in
  // the markup, and that mark has to survive.
  var here = window.location;
  var spyLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__links a'))
    .filter(function (a) { return a.hash && a.host === here.host && a.pathname === here.pathname; });
  var sections = ['why', 'demo', 'try', 'flow', 'trust', 'technical', 'faq']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  if ('IntersectionObserver' in window && sections.length && spyLinks.length) {
    var inBand = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { inBand[e.target.id] = e.isIntersecting; });
      // A thin strip mid-viewport: the later of the sections touching it
      // wins, and outside all of them no link is marked.
      var current = '';
      sections.forEach(function (s) { if (inBand[s.id]) current = s.id; });
      spyLinks.forEach(function (a) {
        a.classList.toggle('active', current !== '' && a.hash === '#' + current);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  // Boxes that scroll sideways (code, wide tables) must be reachable by
  // keyboard. One is a tab stop only while it overflows and holds nothing
  // focusable itself, so a sample that fits costs no extra key press.
  var scrollers = Array.prototype.slice.call(
    document.querySelectorAll('pre, .code-block, .doc-table-wrap'));
  function syncScrollers() {
    scrollers.forEach(function (el) {
      var ours = el.hasAttribute('data-scroll-focus');
      var needed = el.scrollWidth > el.clientWidth + 1 &&
        !el.querySelector('a[href], button, input, select, textarea, [tabindex]');
      if (needed && !ours && !el.hasAttribute('tabindex')) {
        el.setAttribute('tabindex', '0');
        el.setAttribute('data-scroll-focus', '');
      } else if (!needed && ours) {
        el.removeAttribute('tabindex');
        el.removeAttribute('data-scroll-focus');
      }
    });
  }
  if (scrollers.length) {
    if ('ResizeObserver' in window) {
      // Fires on observe and whenever a box changes size (a demo step
      // opening); measuring in the callback costs no extra layout.
      var scrollerSizes = new ResizeObserver(syncScrollers);
      scrollers.forEach(function (el) { scrollerSizes.observe(el); });
    } else {
      syncScrollers();
      window.addEventListener('resize', syncScrollers);
    }
    // The web font changes a line's width without resizing its box.
    window.addEventListener('load', syncScrollers);
  }

  // In-page links are left to the browser: smooth scrolling and the header
  // offset come from the stylesheet, the URL and history update, and focus
  // moves to the target (which is what makes the skip link work). Only a URL
  // with a query string needs help: there "/#demo" would reload the page.
  document.querySelectorAll('a[href*="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 ||
          e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (!anchor.hash || anchor.host !== here.host ||
          anchor.pathname !== here.pathname || anchor.search === here.search) return;
      var id = anchor.hash.slice(1);
      try { id = decodeURIComponent(id); } catch (err) {}
      if (!document.getElementById(id)) return;
      e.preventDefault();
      // assign(), because setting an unchanged hash would not scroll again.
      here.assign(here.pathname + here.search + anchor.hash);
    });
  });

})();
