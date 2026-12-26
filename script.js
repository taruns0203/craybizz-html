/**
 * Craybizz — Minimal progressive enhancement script
 * Zero dependencies · Respects prefers-reduced-motion
 */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Sticky header scrolled state ────────────────────────────── */
  var header = document.querySelector('.site-header');
  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 18);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* ── Accessible mobile navigation drawer ─────────────────────── */
  var menuBtn = document.getElementById('menuToggle');
  var closeBtn = document.getElementById('drawerClose');
  var drawer = document.getElementById('mobileDrawer');
  var drawerLinks = drawer ? drawer.querySelectorAll('a') : [];

  function setDrawerOpen(open) {
    if (!drawer || !menuBtn) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';

    if (open) {
      var firstLink = drawer.querySelector('a, button');
      if (firstLink) firstLink.focus();
    } else {
      menuBtn.focus();
    }
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () {
      var isOpen = drawer.classList.contains('is-open');
      setDrawerOpen(!isOpen);
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      setDrawerOpen(false);
    });
  }

  drawerLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      if (drawer && drawer.classList.contains('is-open')) {
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) {
      setDrawerOpen(false);
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth >= 900 && drawer && drawer.classList.contains('is-open')) {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  /* ── Active section nav indicator ────────────────────────────── */
  var sections = document.querySelectorAll('main section[id]');
  var navLinks = document.querySelectorAll('.header-nav .nav-link');

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.getAttribute('id');
          navLinks.forEach(function (link) {
            var active = link.getAttribute('href') === '#' + id;
            link.classList.toggle('is-active', active);
            if (active) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach(function (sec) {
      navObserver.observe(sec);
    });
  }

  /* ── Gentle section reveal (respects reduced motion) ─────────── */
  var revealEls = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -48px 0px', threshold: 0.08 }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ── Copy email address utility ──────────────────────────────── */
  var copyBtn = document.getElementById('copyEmailBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email') || 'hello@craybizz.com';
      var label = copyBtn.querySelector('.copy-label');

      function markCopied() {
        if (!label) return;
        var prev = label.textContent;
        label.textContent = 'Copied';
        setTimeout(function () {
          label.textContent = prev;
        }, 2000);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(markCopied).catch(function () {
          fallbackCopy(email);
          markCopied();
        });
      } else {
        fallbackCopy(email);
        markCopied();
      }
    });
  }

  function fallbackCopy(text) {
    var temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
    } catch (_) {
      // Clipboard unsupported
    }
    document.body.removeChild(temp);
  }

  /* ── GA4 non-blocking custom click tracking ─────────────────── */
  var ALLOWED_EVENTS = {
    whatsapp_click: true,
    phone_click: true,
    email_click: true,
    portfolio_click: true
  };

  if (!window.__craybizzAnalyticsBound) {
    window.__craybizzAnalyticsBound = true;

    document.addEventListener('click', function (e) {
      if (window.craybizzAnalyticsConsent === false) return;
      if (typeof window.gtag !== 'function') return;

      var target = e.target && e.target.closest
        ? e.target.closest('[data-analytics-event]')
        : null;
      if (!target) return;

      var eventName = target.getAttribute('data-analytics-event');
      if (!eventName || !ALLOWED_EVENTS[eventName]) return;

      var params = {
        page_path: window.location.pathname
      };

      var location = target.getAttribute('data-analytics-location');
      if (location) {
        params.cta_location = location;
      }

      var project = target.getAttribute('data-analytics-project');
      if (project) {
        params.project_name = project;
      }

      try {
        window.gtag('event', eventName, params);
      } catch (_) {
        // Never block navigation if analytics fails
      }
    });
  }
})();
