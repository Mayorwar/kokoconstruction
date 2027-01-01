/**
 * Koko Construction Company — Liquid Glass & Real-Time UI Logic
 * - Live Nigeria (WAT / Africa/Lagos) clock & office/site operational status
 * - Interactive Liquid Glass specular reflection tracking on cards
 * - Responsive mobile drawer navigation with Esc key support
 * - Active section nav highlighting & featured project status filters
 * - Service quick-inquire dropdown auto-selection & accessible quote validation
 */

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-cta');
  const navLinks = document.querySelectorAll('.desktop-nav .nav-link');
  const sections = document.querySelectorAll('main section[id]');

  // 1. Automatic Copyright Year
  const yearEl = document.getElementById('copyright-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Real-Time Nigeria (WAT / Africa/Lagos) Clock & Site Status
  const liveWatEl = document.getElementById('live-wat-time');
  const mobileWatEl = document.getElementById('mobile-wat-time');
  const officeStatusTextEl = document.getElementById('office-status-text');

  const updateNigeriaLiveStatus = () => {
    try {
      const now = new Date();
      const timeFormatter = new Intl.DateTimeFormat('en-NG', {
        timeZone: 'Africa/Lagos',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
      const dayParts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Africa/Lagos',
        weekday: 'short',
        hour: 'numeric',
        minute: 'numeric',
        hour12: false,
      }).formatToParts(now);

      const weekday = dayParts.find((p) => p.type === 'weekday')?.value || 'Mon';
      const hour24 = Number(dayParts.find((p) => p.type === 'hour')?.value || 12);
      const minute = Number(dayParts.find((p) => p.type === 'minute')?.value || 0);
      const minutesSinceMidnight = hour24 * 60 + minute;
      const isWorkDay = weekday !== 'Sun';
      const isOpen = isWorkDay && minutesSinceMidnight >= 450 && minutesSinceMidnight <= 1050; // 7:30 AM – 5:30 PM WAT

      const formattedTime = timeFormatter.format(now);
      if (liveWatEl) {
        liveWatEl.textContent = `Nigeria ${formattedTime} WAT`;
      }
      if (mobileWatEl) {
        mobileWatEl.textContent = isOpen
          ? `Nigeria Sites Active • ${formattedTime} WAT`
          : `Nigeria ${formattedTime} WAT • Opens 7:30 AM`;
      }
      if (officeStatusTextEl) {
        officeStatusTextEl.textContent = isOpen
          ? `Open Now • ${formattedTime} WAT`
          : `After Hours • ${formattedTime} WAT`;
      }
    } catch {
      if (liveWatEl) liveWatEl.textContent = 'Nigeria • Live';
      if (officeStatusTextEl) officeStatusTextEl.textContent = 'Mon–Sat • 7:30 AM – 5:30 PM WAT';
    }
  };

  updateNigeriaLiveStatus();
  window.setInterval(updateNigeriaLiveStatus, 30000);

  // 3. Liquid Glass Pointer-Tracked Specular Glow (Desktop pointer devices)
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  if (!prefersReducedMotion && finePointer) {
    document.querySelectorAll('.glass-card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty('--gx', `${x}px`);
        card.style.setProperty('--gy', `${y}px`);
      });
    });
  }

  // 4. Floating Header Scroll State
  const updateHeaderState = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 18);
  };
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  // 5. Mobile Navigation Drawer
  const setMenuOpen = (isOpen) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
    mobileDrawer.hidden = !isOpen;
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const currentlyOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 780) {
        setMenuOpen(false);
      }
    });
  }

  // 6. Active Nav Link Highlighting
  if ('IntersectionObserver' in window && navLinks.length && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('is-active', matches);
          });
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  // 7. Featured Projects Filter
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.dataset.filter;

      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });

      projectCards.forEach((card) => {
        const matches = selected === 'all' || card.dataset.status === selected;
        card.classList.toggle('is-hidden', !matches);
      });
    });
  });

  // 8. Service Quick-Inquire Pre-Selection
  const serviceSelect = document.getElementById('service-needed');
  const quoteForm = document.getElementById('quote-form');
  const formSuccess = document.getElementById('form-success');

  document.querySelectorAll('.js-inquire-service').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const chosenService = trigger.dataset.service;
      if (!serviceSelect || !chosenService) return;

      if (quoteForm && formSuccess && quoteForm.hidden) {
        quoteForm.hidden = false;
        formSuccess.hidden = true;
      }

      const matchingOption = Array.from(serviceSelect.options).find(
        (opt) => opt.value === chosenService
      );

      if (matchingOption) {
        serviceSelect.value = chosenService;
        clearFieldError(serviceSelect, 'error-service');
        serviceSelect.classList.add('is-highlighted');
        window.setTimeout(() => {
          serviceSelect.classList.remove('is-highlighted');
        }, 1800);
      }
    });
  });

  // 9. Accessible Quote Form Validation & Confirmation
  const nameInput = document.getElementById('client-name');
  const contactInput = document.getElementById('client-contact');
  const locationInput = document.getElementById('project-location');
  const messageInput = document.getElementById('project-message');
  const resetFormBtn = document.getElementById('reset-form-btn');

  const setFieldError = (inputEl, errorId, message) => {
    const errorEl = document.getElementById(errorId);
    if (inputEl) {
      inputEl.classList.add('is-invalid');
      inputEl.setAttribute('aria-invalid', 'true');
    }
    if (errorEl) {
      errorEl.textContent = message;
    }
  };

  function clearFieldError(inputEl, errorId) {
    const errorEl = document.getElementById(errorId);
    if (inputEl) {
      inputEl.classList.remove('is-invalid');
      inputEl.removeAttribute('aria-invalid');
    }
    if (errorEl) {
      errorEl.textContent = '';
    }
  }

  const isValidContact = (value) => {
    const trimmed = value.trim();
    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    const digitsOnly = trimmed.replace(/\D/g, '');
    const looksLikePhone = digitsOnly.length >= 7 && digitsOnly.length <= 15;
    return looksLikeEmail || looksLikePhone;
  };

  const fieldConfig = [
    {
      el: nameInput,
      errorId: 'error-name',
      validate: (val) =>
        val.trim().length >= 2 ? '' : 'Please enter your name so we know who to ask for.',
    },
    {
      el: contactInput,
      errorId: 'error-contact',
      validate: (val) =>
        isValidContact(val)
          ? ''
          : 'Please enter a valid email address or Nigerian/international phone number.',
    },
    {
      el: serviceSelect,
      errorId: 'error-service',
      validate: (val) => (val ? '' : 'Please choose the service that best fits your project.'),
    },
    {
      el: locationInput,
      errorId: 'error-location',
      validate: (val) =>
        val.trim().length >= 2 ? '' : 'Please share the area or state (e.g., Lekki, Abuja).',
    },
    {
      el: messageInput,
      errorId: 'error-message',
      validate: (val) =>
        val.trim().length >= 10
          ? ''
          : 'Please add a short note about what you would like to build or renovate.',
    },
  ];

  fieldConfig.forEach(({ el, errorId, validate }) => {
    if (!el) return;
    const eventName = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(eventName, () => {
      if (el.classList.contains('is-invalid') && !validate(el.value)) {
        clearFieldError(el, errorId);
      }
    });
  });

  if (quoteForm && formSuccess) {
    quoteForm.addEventListener('submit', (event) => {
      event.preventDefault();
      let firstInvalid = null;

      fieldConfig.forEach(({ el, errorId, validate }) => {
        if (!el) return;
        const errorMsg = validate(el.value);
        if (errorMsg) {
          setFieldError(el, errorId, errorMsg);
          if (!firstInvalid) firstInvalid = el;
        } else {
          clearFieldError(el, errorId);
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const firstName = nameInput.value.trim().split(/\s+/)[0];
      document.getElementById('success-name').textContent = firstName;
      document.getElementById('success-service').textContent = serviceSelect.value;
      document.getElementById('success-location').textContent = locationInput.value.trim();
      document.getElementById('success-contact').textContent = contactInput.value.trim();

      quoteForm.hidden = true;
      formSuccess.hidden = false;
      formSuccess.focus();
    });

    if (resetFormBtn) {
      resetFormBtn.addEventListener('click', () => {
        quoteForm.reset();
        fieldConfig.forEach(({ el, errorId }) => clearFieldError(el, errorId));
        formSuccess.hidden = true;
        quoteForm.hidden = false;
        if (nameInput) nameInput.focus();
      });
    }
  }

  // 10. Subtle Scroll Reveal Transitions
  const revealItems = document.querySelectorAll('.reveal');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  }
});
