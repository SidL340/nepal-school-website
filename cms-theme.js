/* ============================================================================
   Shree Nepal Secondary School — Dynamic CMS Theme & Section Loader
   Applies Firestore `settings/theme` (colors, fonts, radius, ticker speed,
   splash settings, section visibility) on EVERY public page safely.
   - Allowlisted Google Fonts only (zero arbitrary URL injection)
   - Strict hex/size validation before writing CSS custom properties
   - Instant localStorage cache prevents color/font flash on reload
   ============================================================================ */
(() => {
  'use strict';

  const ALLOWED_DISPLAY_FONTS = {
    Eczar: "'Eczar', 'Mukta', Georgia, serif",
    'Noto Serif Devanagari': "'Noto Serif Devanagari', 'Eczar', Georgia, serif",
    'Rozha One': "'Rozha One', 'Eczar', Georgia, serif",
    Poppins: "'Poppins', 'Mukta', system-ui, sans-serif",
    'Playfair Display': "'Playfair Display', 'Noto Serif Devanagari', Georgia, serif",
    Mukta: "'Mukta', system-ui, sans-serif"
  };

  const ALLOWED_BODY_FONTS = {
    Mukta: "'Mukta', system-ui, -apple-system, 'Noto Sans Devanagari', sans-serif",
    'Noto Sans Devanagari': "'Noto Sans Devanagari', 'Mukta', system-ui, sans-serif",
    Hind: "'Hind', 'Noto Sans Devanagari', system-ui, sans-serif",
    Inter: "'Inter', 'Noto Sans Devanagari', system-ui, sans-serif",
    Poppins: "'Poppins', 'Noto Sans Devanagari', system-ui, sans-serif"
  };

  const PRESETS = {
    classic: {
      name: 'School Classic (Blue & Gold)',
      nameNe: 'विद्यालय क्लासिक (नीलो र पहेँलो)',
      primary: '#143a7a', primaryDeep: '#0e2857', primaryLine: '#295296',
      accent: '#ebb91c', accentDark: '#d49a14',
      secondary: '#9e2f59', secondaryDeep: '#7d2245',
      paper: '#fbf9f4', mist: '#f2efe7', blush: '#fcf2f5',
      ink: '#131c2e', muted: '#4b5563', line: '#d4d7de',
      fontDisplay: 'Eczar', fontBody: 'Mukta', baseFontSize: 17, radius: 8
    },
    crimson: {
      name: 'Heritage Crimson',
      nameNe: 'नेपाली सिन्दूर (रातो र सुनौलो)',
      primary: '#7c1d2e', primaryDeep: '#56111e', primaryLine: '#9e2b3f',
      accent: '#e5a918', accentDark: '#c48c0d',
      secondary: '#143a7a', secondaryDeep: '#0e2857',
      paper: '#fdf9f5', mist: '#f5ede7', blush: '#fdf1f2',
      ink: '#1e1618', muted: '#574c50', line: '#dfd4d0',
      fontDisplay: 'Noto Serif Devanagari', fontBody: 'Mukta', baseFontSize: 17, radius: 8
    },
    forest: {
      name: 'Himalayan Forest Green',
      nameNe: 'हरियाली वन (हरियो र सुनौलो)',
      primary: '#14533c', primaryDeep: '#0b3828', primaryLine: '#1f6f52',
      accent: '#eab308', accentDark: '#ca8a04',
      secondary: '#9a3412', secondaryDeep: '#7c2d12',
      paper: '#f8faf6', mist: '#edf2ea', blush: '#fef6ee',
      ink: '#13211b', muted: '#485950', line: '#cdd8cf',
      fontDisplay: 'Eczar', fontBody: 'Noto Sans Devanagari', baseFontSize: 17, radius: 8
    },
    royal: {
      name: 'Royal Indigo & Amber',
      nameNe: 'शाही इन्डिगो र अम्बर',
      primary: '#26296b', primaryDeep: '#181a4a', primaryLine: '#3b4099',
      accent: '#f59e0b', accentDark: '#d97706',
      secondary: '#be185d', secondaryDeep: '#9d174d',
      paper: '#f8f8fc', mist: '#eeeef6', blush: '#fdf2f8',
      ink: '#14162b', muted: '#4c506b', line: '#d4d6e6',
      fontDisplay: 'Poppins', fontBody: 'Hind', baseFontSize: 16, radius: 10
    },
    slate: {
      name: 'Minimal Modern Slate',
      nameNe: 'आधुनिक मिनिमल स्लेट',
      primary: '#1e293b', primaryDeep: '#0f172a', primaryLine: '#334155',
      accent: '#0284c7', accentDark: '#0369a1',
      secondary: '#0f766e', secondaryDeep: '#115e59',
      paper: '#f8fafc', mist: '#eef2f6', blush: '#f0fdfa',
      ink: '#0f172a', muted: '#475569', line: '#cbd5e1',
      fontDisplay: 'Poppins', fontBody: 'Inter', baseFontSize: 16, radius: 10
    },
    saffron: {
      name: 'Festival Saffron & Maroon',
      nameNe: 'उत्सव केसरी र म्यारून',
      primary: '#9a3412', primaryDeep: '#6c210b', primaryLine: '#c2410c',
      accent: '#facc15', accentDark: '#eab308',
      secondary: '#831843', secondaryDeep: '#500724',
      paper: '#fffcf5', mist: '#fbf2e1', blush: '#fdf2f8',
      ink: '#241710', muted: '#5e4b3f', line: '#e5d5c3',
      fontDisplay: 'Rozha One', fontBody: 'Mukta', baseFontSize: 17, radius: 12
    }
  };

  const DEFAULT_SECTIONS = {
    utilityBar: true,
    ticker: true,
    heroSlideshow: true,
    signboard: true,
    factsStrip: true,
    quickLinks: true,
    eventsSection: true,
    aboutPreview: true,
    noticesPreview: true,
    principalCard: true,
    campusShowcase: true,
    digitalStrip: true,
    customSections: true,
    contactMap: true,
    footer: true
  };

  const isHex = v => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v.trim());
  const clamp = (n, min, max, fb) => {
    const x = Number(n);
    return Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : fb;
  };

  function loadGoogleFont(name) {
    if (!name || name === 'Eczar' || name === 'Mukta') return;
    if (!ALLOWED_DISPLAY_FONTS[name] && !ALLOWED_BODY_FONTS[name]) return;
    const id = 'snss-gfont-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    const weights = name === 'Rozha One' ? '' : ':wght@400;500;600;700;800';
    link.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(name).replace(/%20/g, '+') + weights + '&display=swap';
    document.head.appendChild(link);
  }

  function apply(rawTheme, skipCache = false) {
    const t = Object.assign({}, PRESETS.classic, rawTheme && typeof rawTheme === 'object' ? rawTheme : {});
    const root = document.documentElement;
    const varMap = {
      '--blue': t.primary,
      '--blue-deep': t.primaryDeep,
      '--blue-line': t.primaryLine,
      '--yellow': t.accent,
      '--yellow-ochre': t.accentDark,
      '--rose': t.secondary,
      '--rose-deep': t.secondaryDeep,
      '--paper': t.paper,
      '--mist': t.mist,
      '--blush': t.blush,
      '--ink': t.ink,
      '--muted': t.muted,
      '--line': t.line,
      '--line-strong': t.primary
    };
    for (const [k, v] of Object.entries(varMap)) {
      if (isHex(v)) root.style.setProperty(k, v.trim());
    }
    if (ALLOWED_DISPLAY_FONTS[t.fontDisplay]) {
      loadGoogleFont(t.fontDisplay);
      root.style.setProperty('--font-display', ALLOWED_DISPLAY_FONTS[t.fontDisplay]);
    }
    if (ALLOWED_BODY_FONTS[t.fontBody]) {
      loadGoogleFont(t.fontBody);
      root.style.setProperty('--font-body', ALLOWED_BODY_FONTS[t.fontBody]);
    }
    const rad = clamp(t.radius, 0, 18, 8);
    root.style.setProperty('--radius', rad + 'px');
    root.style.setProperty('--radius-sm', Math.max(0, Math.round(rad * 0.5)) + 'px');
    const fs = clamp(t.baseFontSize, 15, 19, 17);
    root.style.setProperty('--base-font-size', fs + 'px');
    if (isHex(t.primary)) {
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', t.primary.trim());
    }
    if (t.splashDimOpacity !== undefined) {
      root.style.setProperty('--splash-dim', String(clamp(t.splashDimOpacity, 0, 0.5, 0.22)));
    }
    if (isHex(t.headerBg)) root.style.setProperty('--header-bg', t.headerBg.trim());
    else root.style.removeProperty('--header-bg');
    if (isHex(t.footerBg)) root.style.setProperty('--footer-bg', t.footerBg.trim());
    else root.style.removeProperty('--footer-bg');

    // Toggle home sections visibility safely
    const secs = Object.assign({}, DEFAULT_SECTIONS, t.sections && typeof t.sections === 'object' ? t.sections : {});
    const selMap = {
      utilityBar: '.utility-bar',
      ticker: '#announce-bar',
      heroSlideshow: '#hero-carousel',
      signboard: 'section.signboard',
      quickLinks: '.quick-strip',
      noticesPreview: '#notices-section',
      eventsSection: '#home-events-section',
      aboutPreview: '[data-cms-section="academics"]',
      factsStrip: '.facts-band',
      principalCard: '[data-cms-section="principalCard"]',
      campusShowcase: '[data-cms-section="campusShowcase"]',
      digitalStrip: '.digital-strip',
      customSections: '#cms-custom-sections',
      contactMap: '[data-cms-section="contactMap"]',
      footer: '.site-footer'
    };
    for (const [key, sel] of Object.entries(selMap)) {
      document.querySelectorAll(sel).forEach(node => {
        if (key === 'ticker' && secs[key]) return; // ticker visibility controlled by content + dismiss state
        node.hidden = secs[key] === false;
      });
    }

    if (!skipCache) {
      try { localStorage.setItem('snss_theme_cache', JSON.stringify(rawTheme || {})); } catch (e) {}
    }
    window.SNSS_ACTIVE_THEME = t;
    return t;
  }

  // Apply cached theme immediately on parse to minimize color/font flicker
  try {
    const cached = localStorage.getItem('snss_theme_cache');
    if (cached) apply(JSON.parse(cached), true);
  } catch (e) {}

  window.SNSSTheme = {
    PRESETS,
    ALLOWED_DISPLAY_FONTS,
    ALLOWED_BODY_FONTS,
    DEFAULT_SECTIONS,
    apply
  };
})();
