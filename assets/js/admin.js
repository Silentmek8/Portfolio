'use strict';

/* ================================
   CONSTANTS
================================ */
const STORAGE_KEY = 'pf_settings';
const PASS_KEY    = 'pf_admin_pass';
const DEFAULT_PASS = 'admin123';

const DEFAULTS = {
  availability: true,
  hero: {
    name:  'ALAA ALMEKDAD',
    role1: 'FRONTEND DEV',
    role2: 'WEB APP PENTESTER',
    bio:   'I build interfaces that users trust — and then I try to break them.',
  },
  projects: [
    { title: 'Portfolio Website',          icon: 'fa-laptop-code',   github: '#', live: '#',  liveLabel: 'Live'  },
    { title: 'Web Vulnerability Scanner',  icon: 'fa-bug',           github: '#', live: '#',  liveLabel: 'Demo'  },
    { title: 'Secure Business Dashboard',  icon: 'fa-gauge-high',    github: '#', live: '#',  liveLabel: 'Live'  },
    { title: 'CTF Write-ups Blog',         icon: 'fa-flag',          github: '#', live: '',   liveLabel: ''      },
    { title: 'Dark UI Design System',      icon: 'fa-swatchbook',    github: '#', live: '#',  liveLabel: 'Figma' },
    { title: 'E-Commerce WordPress Theme', icon: 'fa-cart-shopping', github: '#', live: '#',  liveLabel: 'Live'  },
  ],
  skills: [
    { name: 'HTML / CSS',           cat: 'FRONTEND', level: 90 },
    { name: 'JavaScript',           cat: 'FRONTEND', level: 75 },
    { name: 'WordPress',            cat: 'CMS',      level: 85 },
    { name: 'Web App Pentesting',   cat: 'SECURITY', level: 80 },
    { name: 'Photoshop',            cat: 'DESIGN',   level: 80 },
    { name: 'Illustrator/InDesign', cat: 'DESIGN',   level: 75 },
  ],
  contact: {
    email:          'alaa@example.com',
    githubUrl:      '#',
    githubHandle:   '@alaa-almekdad',
    linkedinUrl:    '#',
    linkedinHandle: 'alaa-almekdad',
  },
  appearance: {
    accentColor: '#00ff41',
    bgTexture:   true,
  },
};

/* ================================
   STORAGE HELPERS
================================ */
function getSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : deepClone(DEFAULTS);
  } catch {
    return deepClone(DEFAULTS);
  }
}

function saveSettings(s) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

function getPass() {
  return localStorage.getItem(PASS_KEY) || DEFAULT_PASS;
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/* ================================
   XSS SAFE TEXT
================================ */
function safe(str) {
  const d = document.createElement('div');
  d.textContent = String(str);
  return d.innerHTML;
}

/* ================================
   TOAST
================================ */
let toastTimer = null;

function toast(msg, type = 'ok') {
  const el = document.getElementById('toast');
  if (!el) return;
  const icon = type === 'err' ? 'triangle-exclamation' : 'circle-check';
  el.innerHTML = `<i class="fa-solid fa-${icon}"></i> ${safe(msg)}`;
  el.className = `show${type === 'err' ? ' err' : ''}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = ''; }, 3200);
}

/* ================================
   APP
================================ */
const App = {

  /* ── Init ─────────────────── */
  init() {
    if (sessionStorage.getItem('pf_auth') === '1') {
      this.openDashboard();
    }

    /* Login */
    document.getElementById('login-btn')
      ?.addEventListener('click', () => this.login());
    document.getElementById('pass-input')
      ?.addEventListener('keydown', e => { if (e.key === 'Enter') this.login(); });

    /* Logout */
    document.getElementById('logout-btn')
      ?.addEventListener('click', () => this.logout());

    /* Nav */
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => this.switchPanel(btn.dataset.panel));
    });

    /* Overview quick actions */
    document.getElementById('ov-toggle-btn')?.addEventListener('click', () => this.toggleAvailability());
    document.getElementById('ov-export-btn')?.addEventListener('click', () => this.exportSettings());
    document.getElementById('ov-reset-btn') ?.addEventListener('click', () => this.resetAll());

    /* Hero */
    document.getElementById('avail-btn')    ?.addEventListener('click', () => this.toggleAvailability());
    document.getElementById('save-hero-btn')?.addEventListener('click', () => this.saveHero());

    /* Projects */
    document.getElementById('save-projects-btn')?.addEventListener('click', () => this.saveProjects());

    /* Skills */
    document.getElementById('save-skills-btn')?.addEventListener('click', () => this.saveSkills());

    /* Contact */
    document.getElementById('save-contact-btn')?.addEventListener('click', () => this.saveContact());

    /* Appearance */
    document.getElementById('texture-btn')        ?.addEventListener('click', () => this.toggleTexture());
    document.getElementById('save-appearance-btn')?.addEventListener('click', () => this.saveAppearance());

    const pick = document.getElementById('color-pick');
    const hex  = document.getElementById('color-hex');
    pick?.addEventListener('input', () => { if (hex) hex.value = pick.value; });
    hex ?.addEventListener('input', () => {
      if (/^#[0-9a-fA-F]{6}$/.test(hex.value)) pick.value = hex.value;
    });

    /* Security */
    document.getElementById('save-sec-btn')?.addEventListener('click', () => this.changePassword());
  },

  /* ── Auth ─────────────────── */
  login() {
    const input = document.getElementById('pass-input');
    const errEl = document.getElementById('login-error');
    if (!input || !errEl) return;

    if (input.value === getPass()) {
      sessionStorage.setItem('pf_auth', '1');
      errEl.textContent = '';
      this.openDashboard();
    } else {
      errEl.textContent = 'ACCESS_DENIED — invalid password';
      input.value = '';
      input.focus();
    }
  },

  logout() {
    sessionStorage.removeItem('pf_auth');
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
    const inp = document.getElementById('pass-input');
    if (inp) inp.value = '';
  },

  openDashboard() {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
    this.loadAll();
  },

  /* ── Panel switching ──────── */
  switchPanel(name) {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));

    document.querySelector(`.nav-btn[data-panel="${name}"]`)?.classList.add('active');
    document.getElementById(`panel-${name}`)?.classList.add('active');

    const title = document.getElementById('panel-title');
    if (title) title.textContent = name.toUpperCase();
  },

  /* ── Load all forms ───────── */
  loadAll() {
    const s = getSettings();
    this.renderOverview(s);
    this.renderHero(s);
    this.renderProjects(s);
    this.renderSkills(s);
    this.renderContact(s);
    this.renderAppearance(s);
  },

  /* ── Overview ─────────────── */
  renderOverview(s) {
    const el = document.getElementById('ov-avail');
    if (el) {
      el.textContent = s.availability ? 'OPEN' : 'CLOSED';
      el.style.color = s.availability ? 'var(--green)' : 'var(--red)';
    }
  },

  /* ── Hero ─────────────────── */
  renderHero(s) {
    const h = s.hero;
    this._val('hero-name',  h.name);
    this._val('hero-role1', h.role1);
    this._val('hero-role2', h.role2);
    this._val('hero-bio',   h.bio);
    this._setAvailToggle(s.availability);
  },

  _setAvailToggle(open) {
    const btn   = document.getElementById('avail-btn');
    const label = document.getElementById('avail-label');
    if (btn)   btn.classList.toggle('active', open);
    if (label) label.textContent = open ? 'OPEN TO WORK' : 'NOT AVAILABLE';
  },

  toggleAvailability() {
    const s = getSettings();
    s.availability = !s.availability;
    saveSettings(s);
    this._setAvailToggle(s.availability);
    this.renderOverview(s);
    toast(s.availability ? 'Status → OPEN TO WORK' : 'Status → NOT AVAILABLE');
  },

  saveHero() {
    const s = getSettings();
    s.hero = {
      name:  (this._get('hero-name')  || DEFAULTS.hero.name).trim(),
      role1: (this._get('hero-role1') || DEFAULTS.hero.role1).trim(),
      role2: (this._get('hero-role2') || DEFAULTS.hero.role2).trim(),
      bio:   (this._get('hero-bio')   || DEFAULTS.hero.bio).trim(),
    };
    saveSettings(s);
    toast('HERO_SAVED ✓');
  },

  /* ── Projects ─────────────── */
  renderProjects(s) {
    const container = document.getElementById('projects-list');
    if (!container) return;

    container.textContent = '';
    s.projects.forEach((p, i) => {
      const wrap = document.createElement('div');
      wrap.className = 'proj-item';

      const title = document.createElement('div');
      title.className = 'proj-item-title';
      const icon = document.createElement('i');
      icon.className = `fa-solid ${p.icon || ''}`;
      title.appendChild(icon);
      title.appendChild(document.createTextNode(' ' + (p.title || '')));

      const fields = document.createElement('div');
      fields.className = 'proj-fields';

      const mkField = (labelTxt, pf, placeholder, value) => {
        const field = document.createElement('div');
        field.className = 'proj-field';
        const label = document.createElement('label');
        label.textContent = labelTxt;
        const input = document.createElement('input');
        input.type = 'url';
        input.dataset.pi = String(i);
        input.dataset.pf = pf;
        input.value = value || '';
        input.placeholder = placeholder;
        field.append(label, input);
        return field;
      };

      fields.append(
        mkField('GITHUB URL_', 'github', 'https://github.com/...', p.github),
        mkField('LIVE / DEMO URL_', 'live', 'https://...', p.live)
      );

      wrap.append(title, fields);
      container.appendChild(wrap);
    });
  },

  saveProjects() {
    const s = getSettings();
    document.querySelectorAll('#projects-list input[data-pi]').forEach(inp => {
      const i = parseInt(inp.dataset.pi, 10);
      const f = inp.dataset.pf;
      if (!isNaN(i) && s.projects[i] && f) {
        s.projects[i][f] = inp.value.trim();
      }
    });
    saveSettings(s);
    toast('PROJECT_LINKS_SAVED ✓');
  },

  /* ── Skills ───────────────── */
  renderSkills(s) {
    const container = document.getElementById('skills-list');
    if (!container) return;

    container.textContent = '';
    s.skills.forEach((sk, i) => {
      const item = document.createElement('div');
      item.className = 'skill-item';

      const name = document.createElement('div');
      name.className = 'skill-item-name';
      name.textContent = sk.name || '';
      const small = document.createElement('small');
      small.textContent = sk.cat || '';
      name.appendChild(small);

      const input = document.createElement('input');
      input.type = 'number';
      input.className = 'skill-level';
      input.dataset.si = String(i);
      input.min = '0';
      input.max = '100';
      input.value = String(sk.level ?? '');
      input.setAttribute('aria-label', `${sk.name || 'Skill'} level`);

      item.append(name, input);
      container.appendChild(item);
    });
  },

  saveSkills() {
    const s = getSettings();
    document.querySelectorAll('.skill-level[data-si]').forEach(inp => {
      const i   = parseInt(inp.dataset.si, 10);
      const val = parseInt(inp.value, 10);
      if (!isNaN(i) && !isNaN(val) && val >= 0 && val <= 100 && s.skills[i]) {
        s.skills[i].level = val;
      }
    });
    saveSettings(s);
    toast('SKILLS_SAVED ✓');
  },

  /* ── Contact ──────────────── */
  renderContact(s) {
    const c = s.contact;
    this._val('c-email',           c.email);
    this._val('c-github-url',      c.githubUrl);
    this._val('c-github-handle',   c.githubHandle);
    this._val('c-linkedin-url',    c.linkedinUrl);
    this._val('c-linkedin-handle', c.linkedinHandle);
  },

  saveContact() {
    const s = getSettings();
    s.contact = {
      email:          this._get('c-email'),
      githubUrl:      this._get('c-github-url'),
      githubHandle:   this._get('c-github-handle'),
      linkedinUrl:    this._get('c-linkedin-url'),
      linkedinHandle: this._get('c-linkedin-handle'),
    };
    saveSettings(s);
    toast('CONTACT_SAVED ✓');
  },

  /* ── Appearance ───────────── */
  renderAppearance(s) {
    const a  = s.appearance;
    const pk = document.getElementById('color-pick');
    const hx = document.getElementById('color-hex');
    if (pk) pk.value = a.accentColor || '#00ff41';
    if (hx) hx.value = a.accentColor || '#00ff41';
    this._setTextureToggle(a.bgTexture);
  },

  _setTextureToggle(on) {
    const btn   = document.getElementById('texture-btn');
    const label = document.getElementById('texture-label');
    if (btn)   btn.classList.toggle('active', on);
    if (label) label.textContent = on ? 'ENABLED' : 'DISABLED';
  },

  toggleTexture() {
    const s = getSettings();
    s.appearance.bgTexture = !s.appearance.bgTexture;
    saveSettings(s);
    this._setTextureToggle(s.appearance.bgTexture);
    toast(s.appearance.bgTexture ? 'Texture → ENABLED' : 'Texture → DISABLED');
  },

  saveAppearance() {
    const s  = getSettings();
    const hx = document.getElementById('color-hex')?.value.trim() || '#00ff41';
    s.appearance = {
      accentColor: /^#[0-9a-fA-F]{6}$/.test(hx) ? hx : '#00ff41',
      bgTexture:   document.getElementById('texture-btn')?.classList.contains('active') ?? true,
    };
    saveSettings(s);
    toast('APPEARANCE_SAVED ✓');
  },

  /* ── Security ─────────────── */
  changePassword() {
    const cur     = document.getElementById('sec-current')?.value || '';
    const next    = document.getElementById('sec-new')?.value     || '';
    const confirm = document.getElementById('sec-confirm')?.value || '';
    const msgEl   = document.getElementById('sec-msg');

    const setMsg = (txt, type) => {
      if (msgEl) { msgEl.textContent = txt; msgEl.className = `sec-msg ${type}`; }
    };

    if (cur !== getPass())        { setMsg('ERROR — current password is incorrect', 'err'); return; }
    if (next.length < 6)          { setMsg('ERROR — minimum 6 characters',          'err'); return; }
    if (next !== confirm)         { setMsg('ERROR — passwords do not match',         'err'); return; }

    localStorage.setItem(PASS_KEY, next);
    setMsg('PASSWORD_UPDATED ✓', 'ok');
    ['sec-current','sec-new','sec-confirm'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    toast('PASSWORD_UPDATED ✓');
  },

  /* ── Export ───────────────── */
  exportSettings() {
    const s = getSettings();
    const js = [
      '/* ================================================',
      '   content.js — Portfolio Settings',
      '   Generated by Admin Dashboard',
      '',
      '   SETUP:',
      '   1. Place this file in: assets/js/content.js',
      '   2. Add before main.js in EVERY HTML page:',
      '      <script src="assets/js/content.js"><\\/script>',
      '================================================ */',
      '',
      `window.PORTFOLIO_CONTENT = ${JSON.stringify(s, null, 2)};`,
    ].join('\n');

    const blob = new Blob([js], { type: 'text/javascript' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'content.js'; a.click();
    URL.revokeObjectURL(url);
    toast('content.js DOWNLOADED ✓');
  },

  /* ── Reset ────────────────── */
  resetAll() {
    if (!confirm('Reset ALL settings to defaults? This cannot be undone.')) return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(PASS_KEY);         // revert to DEFAULT_PASS
    sessionStorage.removeItem('pf_auth');       // force re-login
    this.loadAll();
    const loginScreen = document.getElementById('login-screen');
    const dashboard   = document.getElementById('dashboard');
    if (loginScreen && dashboard) {
      dashboard.classList.add('hidden');
      loginScreen.classList.remove('hidden');
    }
    const inp = document.getElementById('pass-input');
    if (inp) inp.value = '';
    toast('SETTINGS_RESET — default password restored');
  },

  /* ── DOM helpers ──────────── */
  _val(id, value) {
    const el = document.getElementById(id);
    if (el) el.value = value || '';
  },

  _get(id) {
    return (document.getElementById(id)?.value || '').trim();
  },
};

App.init();
