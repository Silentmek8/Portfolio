// ================================
// INIT — activate scroll-reveal styles
// ================================
document.documentElement.classList.add('js');

// ================================
// BOOT SCREEN — show status then exit
// Prevents the overlay from blocking the page if JS is working
// ================================
document.addEventListener('DOMContentLoaded', () => {
  const boot = document.getElementById('boot-screen');
  const output = document.getElementById('boot-output');
  if (!boot || !output) return;

  const steps = [
    'Booting alaa.dev OS ...',
    'Loading UI modules ...',
    'Applying security hardening ...',
    'Ready.'
  ];

  steps.forEach((line, idx) => {
    setTimeout(() => {
      const p = document.createElement('p');
      p.textContent = line;
      output.appendChild(p);
    }, 350 * idx);
  });

  const exitDelay = steps.length * 350 + 700;
  setTimeout(() => {
    boot.classList.add('fade-out');
    setTimeout(() => boot.remove(), 700);
  }, exitDelay);
});

// ================================
// APPLY DASHBOARD SETTINGS
// Reads from window.PORTFOLIO_CONTENT (content.js)
// or falls back to localStorage preview set by admin.html
// ================================
(function applySettings() {
  let s = null;

  if (window.PORTFOLIO_CONTENT) {
    s = window.PORTFOLIO_CONTENT;          // permanent — from content.js
  } else {
    try {
      const raw = localStorage.getItem('pf_settings');
      if (raw) s = JSON.parse(raw);        // preview — from admin dashboard
    } catch { /* ignore */ }
  }

  if (!s) return;

  /* ── Availability ── */
  if (s.availability === false) {
    /* hero badge */
    document.querySelectorAll('.hero-tag').forEach(el => {
      el.textContent = 'NOT AVAILABLE';
    });
    /* terminal line */
    document.querySelectorAll('.t-output.t-green').forEach(el => {
      if (el.textContent.includes('OPEN')) {
        el.textContent = 'NOT AVAILABLE ✗';
        el.style.color = 'var(--red)';
      }
    });
    /* contact status badge */
    document.querySelectorAll('.contact-item-value.t-green').forEach(el => {
      el.textContent = 'NOT AVAILABLE';
      el.style.color = 'var(--red)';
    });
  }

  /* ── Hero text ── */
  if (s.hero) {
    // Hero name is intentionally skipped here.
    // The h1 splits the first name (text node) + last name (.hero-name span),
    // so injecting the full name into .hero-name would duplicate the first name.
    // To change the name, edit the h1 in index.html directly.

    document.querySelectorAll('.hero-bio').forEach(el => {
      if (s.hero.bio) el.textContent = s.hero.bio;
    });
    document.querySelectorAll('.hero-roles').forEach(el => {
      if (s.hero.role1 && s.hero.role2) {
        const sep = document.createElement('span');
        sep.textContent = '//';
        el.textContent = '';
        el.appendChild(document.createTextNode(s.hero.role1 + ' '));
        el.appendChild(sep);
        el.appendChild(document.createTextNode(' ' + s.hero.role2));
      }
    });
  }

  /* ── Contact info ── */
  if (s.contact) {
    /* email links */
    if (s.contact.email) {
      document.querySelectorAll('a[href^="mailto:"]').forEach(el => {
        el.href = 'mailto:' + s.contact.email;
        el.textContent = s.contact.email;
      });
    }
    /* social links — update href & visible handle text */
    document.querySelectorAll('[data-social="github"]').forEach(el => {
      if (s.contact.githubUrl)    el.href = s.contact.githubUrl;
      if (s.contact.githubHandle) el.textContent = s.contact.githubHandle;
    });
    document.querySelectorAll('[data-social="linkedin"]').forEach(el => {
      if (s.contact.linkedinUrl)    el.href = s.contact.linkedinUrl;
      if (s.contact.linkedinHandle) el.textContent = s.contact.linkedinHandle;
    });
  }

  /* ── Skill levels ── */
  if (s.skills) {
    document.querySelectorAll('.skill-fill[data-width]').forEach((fill, i) => {
      if (s.skills[i] !== undefined) {
        fill.dataset.width = s.skills[i].level;
        // Update aria value
        const bar = fill.closest('[role="progressbar"]');
        if (bar) bar.setAttribute('aria-valuenow', s.skills[i].level);
      }
    });
  }

  /* ── Project links ── */
  if (s.projects) {
    document.querySelectorAll('[data-project-github]').forEach(el => {
      const i = parseInt(el.dataset.projectGithub, 10);
      if (!isNaN(i) && s.projects[i]) el.href = s.projects[i].github || '#';
    });
    document.querySelectorAll('[data-project-live]').forEach(el => {
      const i = parseInt(el.dataset.projectLive, 10);
      if (!isNaN(i) && s.projects[i]) el.href = s.projects[i].live || '#';
    });
  }

  /* ── Appearance ── */
  if (s.appearance) {
    if (s.appearance.accentColor && s.appearance.accentColor !== '#00ff41') {
      document.documentElement.style.setProperty('--green', s.appearance.accentColor);
    }
    if (s.appearance.bgTexture === false) {
      document.body.style.backgroundImage = 'none';
    }
  }
})();

// ================================
// NAVBAR — shrink on scroll
// ================================
const navbar = document.getElementById('navbar');

if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
}

// ================================
// HAMBURGER MENU
// ================================
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');

if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on any nav link click
  navLinks.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target) && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });
}

// ================================
// SCROLL REVEAL
// ================================
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll('.reveal').forEach((el) => {
  revealObserver.observe(el);
});

// ================================
// SKILL BARS — animate on scroll
// ================================
const skillObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const fill = entry.target;
        const width = parseInt(fill.dataset.width, 10);
        // Validate: only allow numeric values 0-100
        if (!isNaN(width) && width >= 0 && width <= 100) {
          fill.style.width = width + '%';
        }
        skillObserver.unobserve(fill);
      }
    });
  },
  { threshold: 0.3 }
);

document.querySelectorAll('.skill-fill').forEach((fill) => {
  skillObserver.observe(fill);
});

// ================================
// PROJECT FILTER (projects.html)
// ================================
const filterBtns    = document.querySelectorAll('.filter-btn');
const projectCards  = document.querySelectorAll('.project-card[data-category]');

if (filterBtns.length > 0 && projectCards.length > 0) {
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      projectCards.forEach((card) => {
        const categories = card.dataset.category || '';
        const visible = filter === 'all' || categories.split(' ').includes(filter);
        card.style.display = visible ? '' : 'none';
      });
    });
  });
}

// ================================
// CONTACT FORM — validate & sanitize
// ================================

/**
 * Strips HTML tags from a string to prevent XSS
 * when content is later inserted into the DOM.
 */
function stripTags(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

const contactForm = document.getElementById('contact-form');

if (contactForm) {
  const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,253}\.[^\s@]{2,}$/;

  const rules = [
    {
      id:      'name',
      errorId: 'name-error',
      msg:     'NAME_REQUIRED — minimum 2 characters',
      test:    (v) => v.length >= 2,
    },
    {
      id:      'email',
      errorId: 'email-error',
      msg:     'INVALID_EMAIL — check format',
      test:    (v) => EMAIL_RE.test(v),
    },
    {
      id:      'subject',
      errorId: 'subject-error',
      msg:     'SUBJECT_REQUIRED — minimum 3 characters',
      test:    (v) => v.length >= 3,
    },
    {
      id:      'message',
      errorId: 'message-error',
      msg:     'MESSAGE_TOO_SHORT — minimum 10 characters',
      test:    (v) => v.length >= 10,
    },
  ];

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    rules.forEach(({ id, errorId, msg, test }) => {
      const input   = document.getElementById(id);
      const errorEl = document.getElementById(errorId);
      if (!input || !errorEl) return;

      const value = input.value.trim();
      const ok    = test(value);

      if (!ok) {
        // textContent is used — never innerHTML — so no XSS risk
        errorEl.textContent = msg;
        errorEl.classList.add('visible');
        input.classList.add('invalid');
        valid = false;
      } else {
        errorEl.classList.remove('visible');
        input.classList.remove('invalid');
      }
    });

    if (!valid) return;

    // ── In production: replace this block with a Formspree / backend call ──
    // Example with Formspree:
    //   const data = new FormData(contactForm);
    //   await fetch('https://formspree.io/f/YOUR_ID', { method: 'POST', body: data });
    // ────────────────────────────────────────────────────────────────────────

    contactForm.reset();
    const successEl = document.getElementById('form-success');
    if (successEl) {
      successEl.classList.add('visible');
      setTimeout(() => successEl.classList.remove('visible'), 6000);
    }
  });

  // Clear error state on input
  contactForm.querySelectorAll('input, textarea').forEach((input) => {
    input.addEventListener('input', () => {
      const errorEl = document.getElementById(input.id + '-error');
      if (errorEl) errorEl.classList.remove('visible');
      input.classList.remove('invalid');
    });
  });
}
