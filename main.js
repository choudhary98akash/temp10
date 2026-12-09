/* RASOI — shared interactions */
(() => {
  'use strict';

  // Header scroll
  const header = document.getElementById('site-header');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 10);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile nav
  const toggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      toggle.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
      navLinks.classList.toggle('is-open', !open);
      document.body.classList.toggle('nav-open', !open);
    });

    // Close on link click (mobile)
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        if (window.innerWidth <= 980) {
          toggle.setAttribute('aria-expanded', 'false');
          toggle.setAttribute('aria-label', 'Open menu');
          navLinks.classList.remove('is-open');
          document.body.classList.remove('nav-open');
        }
      });
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        toggle.click();
        toggle.focus();
      }
    });

    // Reset on resize to desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth > 980) {
          toggle.setAttribute('aria-expanded', 'false');
          navLinks.classList.remove('is-open');
          document.body.classList.remove('nav-open');
        }
      }, 100);
    });
  }

  // Animated counters
  const counters = document.querySelectorAll('[data-count]');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const formatNum = (n) => n.toLocaleString('en-IN');

  const animateCount = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    if (prefersReduced || isNaN(target)) {
      el.textContent = prefix + formatNum(target) + suffix;
      return;
    }
    const duration = 1800;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      // ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(eased * target);
      el.textContent = prefix + formatNum(value) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (counters.length) {
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.3 });
      counters.forEach(c => obs.observe(c));
    } else {
      counters.forEach(animateCount);
    }
  }

  // Reveal on scroll
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && !prefersReduced && 'IntersectionObserver' in window) {
    const robs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          robs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => robs.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  // Today's day badge
  const badge = document.getElementById('today-badge');
  if (badge) {
    const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    badge.textContent = days[new Date().getDay()];
  }

  // Active day highlight on meals page
  const dayCards = document.querySelectorAll('[data-day]');
  if (dayCards.length) {
    const todayIndex = new Date().getDay(); // 0 Sun
    const map = {0:'sun',1:'mon',2:'tue',3:'wed',4:'thu',5:'fri',6:'sat'};
    const todayKey = map[todayIndex];
    dayCards.forEach(card => {
      if (card.dataset.day === todayKey) {
        card.classList.add('is-today');
        const label = card.querySelector('.day-label');
        if (label && !label.querySelector('.today-pill')) {
          const pill = document.createElement('span');
          pill.className = 'today-pill';
          pill.textContent = 'Today';
          label.appendChild(pill);
        }
      }
    });
  }

  // FAQ accordion
  const faqButtons = document.querySelectorAll('.faq-q');
  faqButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      // close others in same accordion
      const group = btn.closest('.faq-list');
      if (group) {
        group.querySelectorAll('.faq-q').forEach(other => {
          if (other !== btn) {
            other.setAttribute('aria-expanded', 'false');
            const p = document.getElementById(other.getAttribute('aria-controls'));
            if (p) { p.hidden = true; p.parentElement.classList.remove('is-open'); }
          }
        });
      }
      btn.setAttribute('aria-expanded', String(!expanded));
      if (panel) {
        panel.hidden = expanded;
        panel.parentElement.classList.toggle('is-open', !expanded);
      }
    });
  });

  // Menu day filter (meals page)
  const filterBtns = document.querySelectorAll('[data-filter-day]');
  const menuRows = document.querySelectorAll('[data-menu-day]');
  if (filterBtns.length && menuRows.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filterDay;
        filterBtns.forEach(b => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-selected', String(b === btn)); });
        menuRows.forEach(row => {
          const show = filter === 'all' || row.dataset.menuDay === filter;
          row.style.display = show ? '' : 'none';
        });
      });
    });
  }

  // Demo form handler
  document.querySelectorAll('[data-demo-form]').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const feedback = form.querySelector('.form-feedback');
      if (feedback) {
        feedback.hidden = false;
        feedback.textContent = 'Thank you! This is a demo — no information was sent. In a real version, this would go to the Rasoi team.';
        feedback.classList.add('is-visible');
        feedback.focus?.();
      }
      form.querySelectorAll('input, select, textarea, button[type="submit"]').forEach(el => {
        if (el.type !== 'submit') el.value = '';
      });
      const submit = form.querySelector('button[type="submit"]');
      if (submit) {
        submit.textContent = 'Message noted (demo)';
        submit.disabled = true;
      }
    });
  });

  // Smooth anchor offset for fixed header
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top: Math.max(top, 0), behavior: prefersReduced ? 'auto' : 'smooth' });
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  });
})();
