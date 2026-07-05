/**
 * Amit Baghel Portfolio — script.js
 * Modules:
 *  1. Navbar: scroll detection, active link highlighting
 *  2. Hamburger: mobile menu toggle
 *  3. Typing animation: hero role cycler
 *  4. Scroll reveal: Intersection Observer for .reveal elements
 *  5. Skill bars: animate width when scrolled into view
 *  6. Back-to-top: show/hide and smooth scroll
 *  7. Contact form: client-side validation
 *  8. Footer year: auto-update
 *  9. Smooth scroll: anchor clicks with nav offset
 */

'use strict';

/* ─────────────────────────────────────────────────
   1. NAVBAR — scroll class + active link tracking
──────────────────────────────────────────────────── */
(function initNavbar() {
  const navbar   = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');

  // Add .scrolled class when page is scrolled
  function onScroll() {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    updateActiveLink();
  }

  // Highlight nav link whose section is in the viewport
  function updateActiveLink() {
    const scrollY = window.scrollY + 120; // offset for navbar height

    navLinks.forEach(link => {
      const sectionId = link.getAttribute('data-section');
      const section   = document.getElementById(sectionId);
      if (!section) return;

      const top    = section.offsetTop;
      const bottom = top + section.offsetHeight;

      if (scrollY >= top && scrollY < bottom) {
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
})();


/* ─────────────────────────────────────────────────
   2. HAMBURGER MENU — mobile nav toggle
──────────────────────────────────────────────────── */
(function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  if (!hamburger || !navLinks) return;

  function toggleMenu() {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
    // Prevent body scroll when menu is open
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  function closeMenu() {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', toggleMenu);

  // Close menu when a link is clicked
  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close when clicking outside
  document.addEventListener('click', (e) => {
    if (navLinks.classList.contains('open') &&
        !navLinks.contains(e.target) &&
        !hamburger.contains(e.target)) {
      closeMenu();
    }
  });

  // Close on resize to desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 640) closeMenu();
  });
})();


/* ─────────────────────────────────────────────────
   3. TYPING ANIMATION — hero role cycler
──────────────────────────────────────────────────── */
(function initTypingAnimation() {
  const el = document.getElementById('typedText');
  if (!el) return;

  const roles = [
    'Java Backend Developer',
    'Spring Boot Engineer',
    'REST API Architect',
    'Problem Solver',
    'Open Source Enthusiast',
  ];

  let roleIndex  = 0;
  let charIndex  = 0;
  let isDeleting = false;
  let pause      = false;

  const TYPE_SPEED   = 80;   // ms per character (typing)
  const DELETE_SPEED = 45;   // ms per character (deleting)
  const HOLD_DELAY   = 1800; // ms to hold before deleting
  const NEXT_DELAY   = 400;  // ms after full delete before next word

  function tick() {
    const current = roles[roleIndex];

    if (isDeleting) {
      // Remove a character
      el.textContent = current.slice(0, charIndex - 1);
      charIndex--;

      if (charIndex === 0) {
        isDeleting = false;
        roleIndex  = (roleIndex + 1) % roles.length;
        setTimeout(tick, NEXT_DELAY);
        return;
      }
      setTimeout(tick, DELETE_SPEED);
    } else {
      // Add a character
      el.textContent = current.slice(0, charIndex + 1);
      charIndex++;

      if (charIndex === current.length) {
        // Finished typing — hold then delete
        setTimeout(() => {
          isDeleting = true;
          tick();
        }, HOLD_DELAY);
        return;
      }
      setTimeout(tick, TYPE_SPEED);
    }
  }

  // Small initial delay so user sees cursor blink first
  setTimeout(tick, 600);
})();


/* ─────────────────────────────────────────────────
   4. SCROLL REVEAL — Intersection Observer
──────────────────────────────────────────────────── */
(function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  // Respect prefers-reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealEls.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // once revealed, no need to observe
      }
    });
  }, {
    threshold:  0.12,
    rootMargin: '0px 0px -40px 0px',
  });

  revealEls.forEach(el => observer.observe(el));
})();


/* ─────────────────────────────────────────────────
   5. SKILL BAR ANIMATION — width on intersection
──────────────────────────────────────────────────── */
(function initSkillBars() {
  const fills = document.querySelectorAll('.skill-fill');
  if (!fills.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    fills.forEach(fill => {
      fill.style.width = fill.getAttribute('data-width') + '%';
    });
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill      = entry.target;
        const targetPct = fill.getAttribute('data-width');
        // Defer a frame to ensure CSS transition fires
        requestAnimationFrame(() => {
          fill.style.width = targetPct + '%';
        });
        observer.unobserve(fill);
      }
    });
  }, { threshold: 0.3 });

  fills.forEach(fill => observer.observe(fill));
})();


/* ─────────────────────────────────────────────────
   6. BACK TO TOP — visibility + scroll
──────────────────────────────────────────────────── */
(function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ─────────────────────────────────────────────────
   7. CONTACT FORM — client-side validation
──────────────────────────────────────────────────── */
(function initContactForm() {
  const form       = document.getElementById('contactForm');
  if (!form) return;

  const fields = {
    fname:    { el: document.getElementById('fname'),    err: document.getElementById('fnameError') },
    femail:   { el: document.getElementById('femail'),   err: document.getElementById('femailError') },
    fsubject: { el: document.getElementById('fsubject'), err: document.getElementById('fsubjectError') },
    fmessage: { el: document.getElementById('fmessage'), err: document.getElementById('fmessageError') },
  };

  const submitBtn  = document.getElementById('submitBtn');
  const btnText    = submitBtn.querySelector('.btn-text');
  const btnLoading = submitBtn.querySelector('.btn-loading');
  const successMsg = document.getElementById('formSuccess');

  // Validators
  const validators = {
    fname:    v => v.trim().length >= 2  ? '' : 'Please enter your full name (min 2 characters).',
    femail:   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.',
    fsubject: v => v.trim().length >= 3  ? '' : 'Subject must be at least 3 characters.',
    fmessage: v => v.trim().length >= 10 ? '' : 'Message must be at least 10 characters.',
  };

  // Show / clear a field error
  function setError(key, message) {
    const { el, err } = fields[key];
    if (message) {
      el.classList.add('error');
      err.textContent = message;
    } else {
      el.classList.remove('error');
      err.textContent = '';
    }
    return !message;
  }

  // Validate a single field (on blur)
  function validateField(key) {
    const value = fields[key].el.value;
    const msg   = validators[key](value);
    setError(key, msg);
    return !msg;
  }

  // Live clear-on-type
  Object.keys(fields).forEach(key => {
    fields[key].el.addEventListener('input', () => {
      if (fields[key].el.classList.contains('error')) validateField(key);
    });
    fields[key].el.addEventListener('blur', () => validateField(key));
  });

  // Validate entire form
  function validateAll() {
    return Object.keys(fields).reduce((valid, key) => {
      return validateField(key) && valid;
    }, true);
  }

  // Simulate async submission (replace with real fetch in production)
  function simulateSubmit() {
    return new Promise(resolve => setTimeout(resolve, 1800));
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    successMsg.style.display = 'none';

    if (!validateAll()) return;

    // Loading state
    submitBtn.disabled  = true;
    btnText.style.display    = 'none';
    btnLoading.style.display = 'inline-flex';

    try {
      await simulateSubmit();

      // Reset form
      form.reset();
      Object.keys(fields).forEach(key => setError(key, ''));

      // Show success
      successMsg.style.display = 'flex';
      setTimeout(() => { successMsg.style.display = 'none'; }, 5000);
    } catch (err) {
      console.error('Submission error:', err);
    } finally {
      submitBtn.disabled       = false;
      btnText.style.display    = 'inline-flex';
      btnLoading.style.display = 'none';
    }
  });
})();


/* ─────────────────────────────────────────────────
   8. FOOTER YEAR — auto-update
──────────────────────────────────────────────────── */
(function initFooterYear() {
  const el = document.getElementById('footerYear');
  if (el) el.textContent = new Date().getFullYear();
})();


/* ─────────────────────────────────────────────────
   9. SMOOTH SCROLL — anchor links with nav offset
──────────────────────────────────────────────────── */
(function initSmoothScroll() {
  const navH = parseInt(
    getComputedStyle(document.documentElement).getPropertyValue('--nav-h') || '68'
  );

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href').slice(1);
      const target   = document.getElementById(targetId);
      if (!target) return;

      e.preventDefault();

      const offsetTop = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top: offsetTop, behavior: 'smooth' });
    });
  });
})();
