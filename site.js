/* ============================================================================
   Shree Nepal Secondary School — Safe Client & Real-Time Firestore Loader
   - Nepali first (default), instant English switch persisted in localStorage
   - ZERO unescaped innerHTML (DOM APIs + textContent + strict URL checks)
   - Preserves Firestore collections: settings/school, settings/principal,
     notices, staff, committee, gallery
   - Never displays pass rate or unconfirmed placeholder phone (9845000000)
   ============================================================================ */
(() => {
  'use strict';

  if (location.hostname.toLowerCase() === 'admin.nepalssb.edu.np') {
    location.replace('/manage.html');
    return;
  }

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  let lang = 'ne';
  try {
    if (localStorage.getItem('lang') === 'en') lang = 'en';
  } catch (e) {}

  const t = (ne, en) => (lang === 'ne' ? ne : en);
  const toNeDigits = v => String(v).replace(/\d/g, d => '०१२३४५६७८९'[d]);
  const num = v => (lang === 'ne' ? toNeDigits(v) : String(v));

  const el = (tag, props = {}, kids = []) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'className') n.className = v;
      else if (k === 'textContent') n.textContent = v;
      else if (k === 'onClick') n.addEventListener('click', v);
      else if (k.startsWith('data-') || k.startsWith('aria-')) n.setAttribute(k, v);
      else if (k in n) n[k] = v;
      else n.setAttribute(k, v);
    }
    if (kids.length) n.append(...kids);
    return n;
  };

  // Allow only http(s) or local /images/ & /notices/ paths (blocks javascript:, data:, etc.)
  function safeUrl(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const u = raw.trim();
    if (/^(https?:\/\/)/i.test(u)) return u;
    if (/^\/?(images|notices)\/[a-zA-Z0-9._\-\/ %]+$/i.test(u) && !u.includes('..')) {
      return u.startsWith('/') ? u : '/' + u;
    }
    return '';
  }

  function optimizeImg(raw) {
    const u = safeUrl(raw);
    if (!u) return '';
    if (u.includes('/image/upload/') && !u.includes('c_limit') && !/\.pdf(\?|$)/i.test(u)) {
      return u.replace('/image/upload/', '/image/upload/c_limit,w_1200,q_auto,f_auto/');
    }
    return u;
  }

  const isPlaceholderPhone = p => {
    const digits = String(p || '').replace(/\D/g, '');
    return !digits || digits.length < 7 || digits === '9845000000' || digits === '9779845000000';
  };

  const toMillis = d => (d && d.createdAt && typeof d.createdAt.toMillis === 'function' ? d.createdAt.toMillis() : 0);

  const CAT_NE = {
    All: 'सबै',
    General: 'सामान्य',
    Exam: 'परीक्षा',
    Exams: 'परीक्षा',
    Admissions: 'भर्ना',
    Admission: 'भर्ना',
    Result: 'नतिजा',
    Holiday: 'बिदा',
    Meeting: 'बैठक',
    Urgent: 'अत्यन्त जरुरी',
    Notice: 'सूचना',
    Class: 'पठनपाठन',
    Building: 'भवन',
    Lab: 'कम्प्युटर ल्याब',
    Classroom: 'कक्षाकोठा',
    Events: 'कार्यक्रम',
    Sports: 'खेलकुद',
    Ground: 'खेल मैदान',
    Other: 'अन्य'
  };
  const catLabel = c => (lang === 'ne' ? (CAT_NE[c] || c || 'सामान्य') : (c || 'General'));

  // Only verified real notice from /notices/classstart.jpg as offline/initial fallback
  const REAL_FALLBACK_NOTICES = [
    {
      title: 'कक्षा ११ र १२ को नियमित पठनपाठन सञ्चालन सम्बन्धमा।',
      titleEn: 'Regarding regular classes for Grade 11 and 12.',
      date: '2083/03/16',
      category: 'Class',
      description: 'यस विद्यालयमा अध्ययनरत कक्षा ११ र १२ का सम्पूर्ण विद्यार्थी तथा अभिभावकहरूलाई जानकारी गराइन्छ कि मिति २०८३-०३-१७ गते बिहान ६ बजेदेखि कक्षा ११ र १२ को नियमित पठनपाठन सञ्चालन हुने भएकाले सबै विद्यार्थीहरू विद्यालय पोसाकमा समयमै उपस्थित भई नियमित रूपमा कक्षामा सहभागी हुन अनुरोध गरिन्छ।\n\n— प्रेमलाल प्रसाद राउत, प्रधानाध्यापक',
      descriptionEn: 'All Grade 11 and 12 students and parents are informed that regular classes run from 6:00 AM starting 2083-03-17 B.S. Students are requested to attend on time in school uniform.\n\n— Premlal Prasad Raut, Principal',
      imageUrl: '/notices/classstart.jpg',
      important: false,
      isFallback: true
    }
  ];

  const state = {
    school: null,
    principal: null,
    theme: null,
    notices: null,
    events: null,
    customSections: null,
    staff: null,
    committee: null,
    gallery: null,
    results: null
  };
  let noticeCat = 'All';
  let photoCat = 'All';
  let resultClass = 'All';
  let resultSearch = '';
  let splashShown = false;
  let countdownTimer = null;

  const EVENT_STYLES = {
    classic:   { ne: 'आधिकारिक सूचना', en: 'Official Notice' },
    festival:  { ne: 'चाडपर्व शुभकामना', en: 'Festival Greeting' },
    admission: { ne: 'भर्ना खुला', en: 'Admission Open' },
    exam:      { ne: 'परीक्षा सूचना', en: 'Exam Alert' },
    holiday:   { ne: 'बिदा सूचना', en: 'Holiday Notice' },
    result:    { ne: 'नतिजा प्रकाशित', en: 'Result Published' },
    sports:    { ne: 'खेलकुद / सांस्कृतिक', en: 'Sports & Culture' },
    award:     { ne: 'सम्मान / उपलब्धि', en: 'Award & Honour' },
    poster:    { ne: 'पोस्टर / ब्यानर', en: 'Poster Announcement' },
    countdown: { ne: 'काउन्टडाउन कार्यक्रम', en: 'Countdown Event' },
    urgent:    { ne: 'अत्यन्त जरुरी', en: 'Urgent Alert' },
    minimal:   { ne: 'विशेष जानकारी', en: 'Announcement' }
  };
  const validStyle = s => (EVENT_STYLES[s] ? s : 'classic');
  const styleLabel = s => {
    const meta = EVENT_STYLES[validStyle(s)];
    return lang === 'ne' ? meta.ne : meta.en;
  };
  const isNotExpired = item => {
    if (!item || !item.endDate) return true;
    const end = Date.parse(item.endDate + (String(item.endDate).length <= 10 ? 'T23:59:59+05:45' : ''));
    return Number.isNaN(end) || end >= Date.now();
  };

  function makeCountdownBoxes(targetIso) {
    const wrap = el('div', { className: 'splash-countdown', 'data-countdown-to': targetIso });
    const units = [
      ['d', t('दिन', 'Days')],
      ['h', t('घण्टा', 'Hrs')],
      ['m', t('मिनेट', 'Min')],
      ['s', t('सेकेन्ड', 'Sec')]
    ];
    units.forEach(([k, lbl]) => {
      wrap.append(el('div', { className: 'splash-cd-box' }, [
        el('strong', { 'data-cd-unit': k, textContent: '00' }),
        el('span', { textContent: lbl })
      ]));
    });
    return wrap;
  }

  function tickCountdowns() {
    const nodes = $$('[data-countdown-to]');
    if (!nodes.length) {
      if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
      return;
    }
    nodes.forEach(node => {
      const raw = node.dataset.countdownTo || '';
      const target = Date.parse(raw + (raw.length <= 10 ? 'T09:00:00+05:45' : ''));
      if (Number.isNaN(target)) return;
      const diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      const map = { d, h, m, s };
      for (const [k, val] of Object.entries(map)) {
        const elU = node.querySelector(`[data-cd-unit="${k}"]`);
        if (elU) elU.textContent = num(String(val).padStart(2, '0'));
      }
    });
  }

  function ensureCountdownTimer() {
    tickCountdowns();
    if (!countdownTimer && $$('[data-countdown-to]').length) {
      countdownTimer = setInterval(tickCountdowns, 1000);
    }
  }

  // ── Compact Centered Splash Card (never blacks out entire page!) ──────────
  function openSplash(item, isEvent = false) {
    if (!item || !isNotExpired(item)) return;
    if (state.theme && state.theme.splashEnabled === false) return;
    const existing = $('#snss-splash-overlay');
    if (existing) existing.remove();

    const style = validStyle(item.style || (state.theme && state.theme.splashDefaultStyle) || 'classic');
    const url = safeUrl(item.imageUrl);
    const isPdf = /\.pdf(\?|$)/i.test(url);
    const titleRaw = (lang === 'en' && item.titleEn) ? item.titleEn : (item.title || styleLabel(style));
    const descRaw = (lang === 'en' && item.descriptionEn) ? item.descriptionEn : (item.description || '');
    const isLong = titleRaw.length > 95;
    const heading = isLong ? styleLabel(style) : titleRaw;
    const bodyText = isLong ? (descRaw ? titleRaw + '\n\n' + descRaw : titleRaw) : descRaw;

    const closeSplash = () => {
      const ov = $('#snss-splash-overlay');
      if (ov) ov.remove();
      try { sessionStorage.setItem('splashNoticeClosed', 'true'); } catch (e) {}
    };

    const card = el('div', {
      className: `snss-splash-card ev-${style}`,
      role: 'dialog',
      'aria-modal': 'false',
      'aria-label': heading
    });
    if (typeof item.accentColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(item.accentColor.trim())) {
      card.style.setProperty('--ev-accent', item.accentColor.trim());
    }

    const head = el('div', { className: 'splash-head' }, [
      el('span', { className: 'splash-badge', textContent: styleLabel(style) }),
      el('button', { type: 'button', className: 'splash-close', 'aria-label': t('बन्द गर्नुहोस्', 'Close'), textContent: '×', onClick: closeSplash })
    ]);
    card.append(head);

    if (url && !isPdf) {
      card.append(el('img', { className: 'splash-media', src: optimizeImg(url), alt: heading }));
    }

    const body = el('div', { className: 'splash-body' });
    body.append(el('h3', { textContent: heading }));
    const metaParts = [item.date ? num(item.date) : '', item.time || '', item.location || ''].filter(Boolean);
    if (metaParts.length) {
      body.append(el('div', { className: 'splash-meta', textContent: metaParts.join(' · ') }));
    }
    if ((style === 'countdown' || isEvent) && item.endDate) {
      body.append(makeCountdownBoxes(item.endDate));
    }
    if (bodyText) {
      body.append(el('p', { textContent: bodyText.length > 360 ? bodyText.slice(0, 360) + '…' : bodyText }));
    }
    card.append(body);

    const actions = el('div', { className: 'splash-actions' });
    const ctaHref = safeUrl(item.ctaUrl);
    if (ctaHref) {
      actions.append(el('a', {
        className: 'btn btn-yellow btn-sm',
        href: ctaHref,
        target: /^https?:\/\//i.test(ctaHref) ? '_blank' : '',
        rel: /^https?:\/\//i.test(ctaHref) ? 'noopener noreferrer' : '',
        textContent: (lang === 'en' && item.ctaLabelEn) ? item.ctaLabelEn : (item.ctaLabel || t('थप हेर्नुहोस्', 'Learn more')),
        onClick: closeSplash
      }));
    } else if (!isEvent) {
      actions.append(el('button', {
        type: 'button',
        className: 'btn btn-blue btn-sm',
        textContent: t('पूरा सूचना पढ्नुहोस्', 'Read full notice'),
        onClick: () => { closeSplash(); openNotice(item); }
      }));
    }
    if (url && isPdf) {
      actions.append(el('a', {
        className: 'btn btn-outline-blue btn-sm',
        href: url, target: '_blank', rel: 'noopener noreferrer',
        textContent: t('PDF खोल्नुहोस्', 'Open PDF')
      }));
    }
    actions.append(el('button', {
      type: 'button',
      className: 'btn btn-outline-blue btn-sm',
      textContent: t('बन्द गर्नुहोस्', 'Close'),
      onClick: closeSplash
    }));
    card.append(actions);

    const overlay = el('div', { id: 'snss-splash-overlay', className: 'snss-splash-overlay' }, [card]);
    overlay.addEventListener('click', e => { if (e.target === overlay) closeSplash(); });
    document.addEventListener('keydown', function escSplash(e) {
      if (e.key === 'Escape') { closeSplash(); document.removeEventListener('keydown', escSplash); }
    });
    document.body.append(overlay);
    ensureCountdownTimer();
    splashShown = true;
  }

  // ── Accessible Modal Dialog ───────────────────────────────────────────────
  function openDialog(children, headTitle = '') {
    let dlg = $('#snss-dialog');
    if (!dlg) {
      dlg = el('dialog', { id: 'snss-dialog', className: 'snss-dialog', 'aria-modal': 'true' });
      dlg.addEventListener('click', e => {
        if (e.target === dlg) dlg.close();
      });
      document.body.append(dlg);
    }
    const closeX = el('button', {
      type: 'button',
      className: 'dialog-x',
      'aria-label': t('बन्द गर्नुहोस्', 'Close'),
      textContent: '×'
    });
    closeX.addEventListener('click', () => dlg.close());

    const head = el('div', { className: 'dialog-head' }, [
      el('span', { className: 'dialog-head-title', textContent: headTitle || t('श्री नेपाल माध्यमिक विद्यालय', 'Shree Nepal Secondary School') }),
      closeX
    ]);
    const body = el('div', { className: 'dialog-body' }, children);

    const closeBtn = el('button', {
      type: 'button',
      className: 'btn btn-outline-blue btn-sm',
      textContent: t('बन्द गर्नुहोस्', 'Close')
    });
    closeBtn.addEventListener('click', () => dlg.close());

    dlg.replaceChildren(head, body, el('div', { className: 'dialog-actions' }, [closeBtn]));
    if (!dlg.open) dlg.showModal();
    closeX.focus();
  }

  function cleanNoticeHeading(raw) {
    return String(raw || '').replace(/#\S+/g, '').replace(/\s+/g, ' ').trim();
  }

  function openNotice(n) {
    const url = safeUrl(n.imageUrl);
    const isPdf = /\.pdf(\?|$)/i.test(url);
    const rawTitle = (lang === 'en' && n.titleEn) ? n.titleEn : (n.title || t('सूचना', 'Notice'));
    const rawDesc = (lang === 'en' && n.descriptionEn) ? n.descriptionEn : (n.description || '');
    const meta = [catLabel(n.category || 'General'), n.date ? num(n.date) : ''].filter(Boolean).join(' · ');

    // Admins sometimes paste the entire notice body into the title field
    const isLongTitle = rawTitle.length > 100;
    const headingText = isLongTitle ? t('आधिकारिक सूचना', 'Official notice') : rawTitle;
    const bodyText = isLongTitle ? (rawDesc ? rawTitle + '\n\n' + rawDesc : rawTitle) : rawDesc;

    const nodes = [];
    if (url && !isPdf) {
      nodes.push(el('img', { src: optimizeImg(url), alt: headingText }));
    }
    nodes.push(el('h3', { textContent: headingText }));
    if (meta) nodes.push(el('p', { className: 'muted small tabular', textContent: meta }));
    if (bodyText) nodes.push(el('p', { textContent: bodyText }));
    if (url) {
      nodes.push(el('a', {
        className: 'btn btn-blue btn-sm',
        href: url,
        target: '_blank',
        rel: 'noopener noreferrer',
        textContent: isPdf ? t('PDF फाइल खोल्नुहोस्', 'Open PDF file') : t('मूल पत्र खोल्नुहोस्', 'Open original document')
      }));
    }
    openDialog(nodes, meta || t('सूचना', 'Notice'));
  }

  function makeIcon(pathD) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', pathD);
    svg.appendChild(p);
    return svg;
  }

  function renderFilters(container, categories, active, onPick) {
    if (!container) return;
    const unique = ['All', ...new Set(categories.filter(Boolean))];
    container.replaceChildren(...unique.map(c => {
      const btn = el('button', { type: 'button', textContent: catLabel(c) });
      btn.setAttribute('aria-pressed', String(c === active));
      btn.addEventListener('click', () => onPick(c));
      return btn;
    }));
  }

  // ── Notices ───────────────────────────────────────────────────────────────
  function renderNotices() {
    const list = $('#notices-list');
    if (!list) return;
    const limit = parseInt(list.dataset.limit || '0', 10) || Infinity;
    const source = (state.notices && state.notices.length) ? state.notices : REAL_FALLBACK_NOTICES;

    const filterBox = $('#notice-filters');
    if (filterBox) {
      renderFilters(filterBox, source.map(n => n.category || 'General'), noticeCat, c => {
        noticeCat = c;
        renderNotices();
      });
    }

    const filtered = source.filter(n => noticeCat === 'All' || (n.category || 'General') === noticeCat).slice(0, limit);
    if (!filtered.length) {
      list.replaceChildren(el('p', {
        className: 'muted',
        textContent: t('यस श्रेणीमा हाल कुनै सूचना छैन।', 'No notices in this category right now.')
      }));
      return;
    }

    const rows = filtered.map(n => {
      const catKey = n.category || 'General';
      const rawTitle = (lang === 'en' && n.titleEn) ? n.titleEn : (n.title || '');
      const title = cleanNoticeHeading(rawTitle) || rawTitle;
      const desc = cleanNoticeHeading((lang === 'en' && n.descriptionEn) ? n.descriptionEn : (n.description || ''));
      const url = safeUrl(n.imageUrl);
      const isPdf = /\.pdf(\?|$)/i.test(url);

      const badge = el('span', {
        className: 'tag-pill' + (n.important ? ' urgent' : ' cat-' + catKey.replace(/[^a-zA-Z]/g, '')),
        textContent: n.important ? t('जरुरी सूचना', 'Urgent') : catLabel(catKey)
      });
      const metaCol = el('div', { className: 'notice-meta' }, [
        badge,
        n.date ? el('time', { className: 'notice-date', textContent: num(n.date) }) : document.createTextNode('')
      ]);

      const bodyCol = el('div', { className: 'notice-body' }, [
        el('strong', { textContent: title }),
        desc ? el('p', { textContent: desc.replace(/\n+/g, ' ') }) : document.createTextNode('')
      ]);

      const actKids = [];
      if (url && !isPdf) {
        actKids.push(el('img', {
          className: 'notice-thumb',
          src: optimizeImg(url),
          alt: '',
          loading: 'lazy',
          decoding: 'async'
        }));
      }
      actKids.push(el('span', { className: 'notice-open-lbl' }, [
        makeIcon('M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8'),
        document.createTextNode(url ? t('पत्र हेर्नुहोस्', 'View letter') : t('विवरण', 'Details'))
      ]));
      const actCol = el('div', { className: 'notice-action' }, actKids);

      const rowBtn = el('button', { type: 'button', className: 'notice-row' }, [metaCol, bodyCol, actCol]);
      rowBtn.addEventListener('click', () => openNotice(n));
      return rowBtn;
    });

    list.replaceChildren(...rows);

    const statusNote = $('#notices-status');
    if (statusNote) {
      if (state.notices && state.notices.length) {
        statusNote.hidden = true;
      } else {
        statusNote.hidden = false;
        statusNote.textContent = t(
          'थप सूचनाहरू विद्यालयको व्यवस्थापक प्यानलबाट प्रकाशित भएपछि यहाँ स्वतः देखिन्छन्।',
          'Additional official notices appear here automatically once published from the school admin panel.'
        );
      }
    }
  }

  // ── Staff & Committee ─────────────────────────────────────────────────────
  function makeInitials(name) {
    const clean = String(name || '').trim();
    if (!clean) return 'श';
    const parts = clean.split(/\s+/).slice(0, 2);
    return parts.map(p => p.charAt(0)).join('').toUpperCase();
  }

  function personCard(p, details, isChair = false) {
    const url = safeUrl(p.photoUrl);
    const avatar = url
      ? el('img', {
          className: 'person-photo',
          src: optimizeImg(url),
          alt: p.name || '',
          loading: 'lazy',
          decoding: 'async'
        })
      : el('div', { className: 'person-initials', 'aria-hidden': 'true', textContent: makeInitials(p.name) });

    if (url) {
      avatar.addEventListener('error', () => {
        avatar.replaceWith(el('div', {
          className: 'person-initials',
          'aria-hidden': 'true',
          textContent: makeInitials(p.name)
        }));
      }, { once: true });
    }

    const info = el('div', {}, [
      el('strong', { textContent: p.name || '' }),
      ...details.filter(Boolean).map(([text, cls]) => el('span', { className: cls || '', textContent: text }))
    ]);

    return el('div', { className: isChair ? 'person person-chair' : 'person' }, [avatar, info]);
  }

  function renderPeople() {
    const byOrder = (a, b) => (Number(a.order) || 99) - (Number(b.order) || 99);

    const staffBox = $('#staff-container');
    if (staffBox && state.staff && state.staff.length) {
      const sorted = [...state.staff].sort(byOrder);
      const teaching = sorted.filter(s => s.isTeachingStaff !== false);
      const support = sorted.filter(s => s.isTeachingStaff === false);
      const out = [];

      const addGroup = (title, items) => {
        if (!items.length) return;
        out.push(el('h2', { textContent: title }));
        out.push(el('div', { className: 'people-grid' }, items.map(s =>
          personCard(s, [
            [s.role || '', 'person-role'],
            [s.qualification || s.subject || '', ''],
            [s.position || '', '']
          ])
        )));
      };

      addGroup(t('शिक्षक वर्ग', 'Teaching faculty'), teaching);
      addGroup(t('प्रशासन तथा सहयोगी कर्मचारी', 'Administrative and support staff'), support);
      if (out.length) staffBox.replaceChildren(...out);
    }

    const comBox = $('#committee-grid');
    if (comBox && state.committee && state.committee.length) {
      const sorted = [...state.committee].sort(byOrder);
      comBox.replaceChildren(...sorted.map(c => {
        const isChair = c.isChairperson === true || /chair|अध्यक्ष/i.test(String(c.role || ''));
        const details = [[c.role || (isChair ? t('अध्यक्ष', 'Chairperson') : ''), 'person-role']];
        if (c.contact && !isPlaceholderPhone(c.contact)) {
          details.push([num(c.contact), 'tabular']);
        }
        return personCard(c, details, isChair);
      }));
    }
  }

  // ── Gallery ───────────────────────────────────────────────────────────────
  function renderGallery() {
    const grid = $('#gallery-grid');
    if (!grid) return;
    if (!state.gallery || !state.gallery.length) return;

    const filterBox = $('#photo-filters');
    renderFilters(filterBox, state.gallery.map(p => p.category || 'Other'), photoCat, c => {
      photoCat = c;
      renderGallery();
    });

    const items = state.gallery
      .filter(p => photoCat === 'All' || (p.category || 'Other') === photoCat)
      .filter(p => safeUrl(p.imageUrl || p.url));

    if (!items.length) {
      grid.replaceChildren(el('p', {
        className: 'muted',
        textContent: t('यस श्रेणीमा तस्बिर छैन।', 'No photos in this category.')
      }));
      return;
    }

    grid.replaceChildren(...items.map(p => {
      const src = optimizeImg(p.imageUrl || p.url);
      const caption = p.caption || catLabel(p.category || 'Other');
      const fig = el('figure', {}, [
        el('img', { src, alt: caption, loading: 'lazy', decoding: 'async' }),
        el('figcaption', { textContent: caption })
      ]);
      const btn = el('button', { type: 'button', className: 'gallery-btn', 'aria-label': caption }, [fig]);
      btn.addEventListener('click', () => {
        openDialog([
          el('img', { src, alt: caption }),
          el('p', { className: 'muted small', textContent: caption })
        ]);
      });
      return btn;
    }));
  }

  // Hero slideshow state (hoisted above renderSettings to avoid TDZ)
  let heroIdx = 0;
  let heroPaused = false;
  let heroTimer = null;
  let heroTouchX = null;

  // ── Settings (school & principal) ─────────────────────────────────────────
  function renderSettings() {
    const s = state.school || {};
    const p = state.principal || {};

    if (s.name) {
      $$('.dyn-school-name').forEach(node => {
        if (node.dataset.neOrig === undefined) node.dataset.neOrig = node.dataset.ne || node.textContent;
        node.textContent = lang === 'en' ? s.name : (s.nameNe || node.dataset.neOrig);
      });
    }

    const bg = safeUrl(s.bgUrl);
    const customSlides = Array.isArray(s.heroSlides)
      ? s.heroSlides.filter(x => x && safeUrl(x.url))
      : [];
    if (customSlides.length) {
      rebuildHeroSlides(customSlides.map(x => ({
        url: optimizeImg(x.url),
        capNe: x.caption || t('श्री नेपाल माध्यमिक विद्यालय परिसर', 'Shree Nepal Secondary School campus'),
        capEn: x.caption || 'Shree Nepal Secondary School campus'
      })));
    } else if (bg) {
      if (bg.includes('ia6cf6o9gm4kfjwduzsy')) {
        const bSlide = $('#hero-track .hero-slide:nth-child(2) img');
        if (bSlide && bSlide.src !== optimizeImg(bg)) bSlide.src = optimizeImg(bg);
      } else {
        const heroImg = $('#hero-photo');
        if (heroImg && heroImg.src !== optimizeImg(bg)) heroImg.src = optimizeImg(bg);
      }
    }
    syncHeroCaption();

    const logo = safeUrl(s.logoUrl);
    if (logo && !logo.includes('t4mht2as9wkxo5gswpzo')) {
      $$('img[data-brand-logo]').forEach(img => { img.src = optimizeImg(logo); });
    }

    const email = String(s.email1 || '').trim();
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      $$('.dyn-email').forEach(a => {
        a.href = 'mailto:' + email;
        a.textContent = email;
      });
    }

    // Strict guard: hide placeholder/dummy phone numbers
    const phone = String(s.phone || '').trim();
    if (!isPlaceholderPhone(phone)) {
      const telHref = 'tel:' + phone.replace(/[^+\d]/g, '');
      $$('.dyn-phone').forEach(a => {
        a.href = telHref;
        a.hidden = false;
        const span = a.querySelector('.phone-text');
        if (span) span.textContent = num(phone);
      });
    } else {
      $$('.dyn-phone').forEach(a => { a.hidden = true; });
    }

    if ($('#about-text') && (s.about || s.aboutNe)) {
      const ab = $('#about-text');
      if (ab.dataset.neOrig === undefined) ab.dataset.neOrig = ab.dataset.ne || ab.textContent;
      ab.textContent = lang === 'en' ? (s.about || ab.dataset.neOrig) : (s.aboutNe || s.about || ab.dataset.neOrig);
    }

    // Seamless scrolling marquee displaying BOTH ticker & ticker2 (bilingual if provided)
    const bar = $('#announce-bar');
    const track = $('#announce-track');
    let dismissed = false;
    try { dismissed = sessionStorage.getItem('announceDismissed') === 'true'; } catch (e) {}
    const t1 = lang === 'ne' ? (s.tickerNe || s.ticker) : (s.ticker || s.tickerNe);
    const t2 = lang === 'ne' ? (s.ticker2Ne || s.ticker2) : (s.ticker2 || s.ticker2Ne);
    const lines = [t1, t2].map(v => String(v || '').trim()).filter(Boolean);
    const uniqueLines = lines.length === 2 && lines[0] === lines[1] ? [lines[0]] : lines;
    const tickerEnabled = !(state.theme && state.theme.sections && state.theme.sections.ticker === false);
    if (bar && track && uniqueLines.length && !dismissed && tickerEnabled) {
      const halfItems = [];
      let totalLen = 0;
      while (totalLen < 140 || halfItems.length < uniqueLines.length) {
        for (const txt of uniqueLines) {
          halfItems.push(txt);
          totalLen += txt.length + 6;
        }
        if (halfItems.length >= 12) break;
      }
      const buildGroup = hiddenCopy => el('div', {
        className: 'announce-group',
        ...(hiddenCopy ? { 'aria-hidden': 'true' } : {})
      }, halfItems.map(txt => el('span', { className: 'announce-item' }, [
        el('span', { className: 'announce-dot', 'aria-hidden': 'true' }),
        el('span', { textContent: txt })
      ])));
      const baseSpeed = state.theme && Number(state.theme.tickerSpeed) ? Number(state.theme.tickerSpeed) : 0;
      const speedSec = baseSpeed >= 12 && baseSpeed <= 80 ? baseSpeed : Math.max(22, Math.min(55, Math.round(totalLen * 0.24)));
      track.style.animationDuration = speedSec + 's';
      track.replaceChildren(buildGroup(false), buildGroup(true));
      bar.hidden = false;
    } else if (bar) {
      bar.hidden = true;
    }

    // Optional verified student count from admin panel (swap 4th slot to stay a balanced 4-col row; NEVER render statPassRate!)
    const studentSlot = $('#dyn-students-fact');
    const studentVal = $('#dyn-students-val');
    const campusSlot = $('#verified-campus-fact');
    if (studentSlot && studentVal && s.statStudents) {
      const val = String(s.statStudents).trim();
      const suf = String(s.statStudentsSuffix || '').trim();
      if (val) {
        studentVal.textContent = num(val) + suf;
        studentSlot.hidden = false;
        if (campusSlot) campusSlot.hidden = true;
      }
    }

    // Principal details (bilingual restore supported; message stays hidden if missing)
    if (p.name) {
      $$('.principal-name').forEach(node => {
        if (node.dataset.neOrig === undefined) node.dataset.neOrig = node.dataset.ne || node.textContent;
        node.textContent = lang === 'en' ? p.name : (p.nameNe || node.dataset.neOrig);
      });
    }
    const msg = String((lang === 'ne' ? (p.messageNe || p.message) : (p.message || p.messageNe)) || '').trim();
    $$('.principal-message').forEach(node => {
      if (msg) {
        node.textContent = msg;
        node.hidden = false;
      } else {
        node.hidden = true;
      }
    });
    const pPhoto = safeUrl(p.photoUrl);
    if (pPhoto) {
      $$('.principal-photo-slot').forEach(img => {
        img.src = optimizeImg(pPhoto);
        img.hidden = false;
      });
    }

    // Dynamic Google Maps settings (edited in manage.html → School Info)
    const mapsUrl = safeUrl(s.mapsUrl);
    if (mapsUrl) {
      $$('[data-maps-link]').forEach(a => { a.href = mapsUrl; });
    }
    if (s.mapCoords && String(s.mapCoords).trim()) {
      $$('[data-map-coords]').forEach(el => { el.textContent = String(s.mapCoords).trim(); });
    }
    if (s.mapCoordsDms && String(s.mapCoordsDms).trim()) {
      $$('[data-map-coords-dms]').forEach(el => { el.textContent = String(s.mapCoordsDms).trim(); });
    }
    const embedUrl = safeUrl(s.mapEmbedUrl);
    if (embedUrl && /^https:\/\/(www\.google\.com\/maps\/embed|maps\.google\.com\/maps)/i.test(embedUrl)) {
      $$('iframe[data-map-frame]').forEach(fr => {
        if (fr.src !== embedUrl) fr.src = embedUrl;
      });
    }
  }

  // ── Exam Results Lookup (notices.html#results) ────────────────────────────
  function renderResults() {
    const section = $('#results');
    const listBox = $('#results-list');
    const filterSel = $('#result-class-filter');
    if (!section || !listBox) return;
    const rows = Array.isArray(state.results) ? state.results : [];
    if (!rows.length) { section.hidden = true; return; }
    section.hidden = false;

    if (filterSel) {
      const classes = ['All', ...new Set(rows.map(r => r.classLevel || 'All Classes'))];
      if (!classes.includes(resultClass)) resultClass = 'All';
      filterSel.replaceChildren(...classes.map(c => el('option', {
        value: c,
        selected: c === resultClass,
        textContent: c === 'All' ? t('सबै कक्षा', 'All classes') : c
      })));
    }

    const filtered = rows.filter(r => {
      if (resultClass !== 'All' && (r.classLevel || 'All Classes') !== resultClass) return false;
      if (resultSearch) {
        const hay = `${r.title || ''} ${r.classLevel || ''} ${r.examType || ''} ${r.year || ''} ${r.notes || ''}`.toLowerCase();
        if (!hay.includes(resultSearch)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      listBox.replaceChildren(el('p', { className: 'muted', textContent: t('खोजी अनुसार नतिजा भेटिएन।', 'No matching result sheets found.') }));
      return;
    }

    listBox.replaceChildren(...filtered.map(r => {
      const url = safeUrl(r.fileUrl);
      const isPdf = url && /\.pdf(\?|$)/i.test(url);
      return el('article', { className: 'notice-row' }, [
        el('div', { className: 'notice-row-meta' }, [
          el('span', { className: 'badge badge-blue', textContent: r.classLevel || t('सबै कक्षा', 'All') }),
          r.year ? el('span', { className: 'small muted tabular', textContent: num(r.year) }) : document.createTextNode('')
        ]),
        el('div', { className: 'notice-row-body' }, [
          el('h3', { textContent: r.title || t('नतिजा पत्र', 'Result sheet') }),
          el('p', { className: 'small muted', textContent: [r.examType, r.publishedDate, r.notes].filter(Boolean).join(' · ') })
        ]),
        url ? el('a', {
          className: 'btn btn-blue btn-sm',
          href: url,
          target: '_blank',
          rel: 'noopener noreferrer',
          textContent: isPdf ? t('PDF खोल्नुहोस् ↗', 'Open PDF ↗') : t('हेर्नुहोस् ↗', 'View ↗')
        }) : document.createTextNode('')
      ]);
    }));
  }

  // ── Events & Festival Announcements (Home + Notices) ─────────────────────
  function renderEvents() {
    const homeSec = $('#home-events-section');
    const homeGrid = $('#home-events-grid');
    const allBox = $('#all-events-list');
    const rows = Array.isArray(state.events) ? state.events.filter(isNotExpired) : [];
    const sorted = rows.slice().sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || toMillis(b) - toMillis(a));
    const secAllowed = !(state.theme && state.theme.sections && state.theme.sections.eventsSection === false);

    const buildCard = ev => {
      const st = validStyle(ev.style);
      const title = (lang === 'en' && ev.titleEn) ? ev.titleEn : (ev.title || styleLabel(st));
      const desc = (lang === 'en' && ev.descriptionEn) ? ev.descriptionEn : (ev.description || '');
      const imgUrl = safeUrl(ev.imageUrl);
      const ctaUrl = safeUrl(ev.ctaUrl);
      const meta = [ev.date ? num(ev.date) : '', ev.time || '', ev.location || ''].filter(Boolean).join(' · ');
      const card = el('article', { className: `event-card ev-${st}` });
      if (typeof ev.accentColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(ev.accentColor.trim())) {
        card.style.setProperty('--ev-accent', ev.accentColor.trim());
      }
      card.append(el('div', { className: 'event-card-head' }, [
        el('span', { textContent: styleLabel(st) }),
        ev.pinned ? el('span', { textContent: t('★ प्रमुख', '★ Pinned') }) : document.createTextNode('')
      ]));
      if (imgUrl) card.append(el('img', { className: 'event-card-img', src: optimizeImg(imgUrl), alt: title, loading: 'lazy' }));
      const body = el('div', { className: 'event-card-body' }, [
        el('h3', { textContent: title }),
        meta ? el('p', { className: 'event-card-meta', textContent: meta }) : document.createTextNode(''),
        (st === 'countdown' && ev.endDate) ? makeCountdownBoxes(ev.endDate) : document.createTextNode(''),
        desc ? el('p', { className: 'event-card-desc', textContent: desc.length > 180 ? desc.slice(0, 180) + '…' : desc }) : document.createTextNode('')
      ]);
      card.append(body);
      const foot = el('div', { className: 'event-card-foot' }, [
        el('button', { type: 'button', className: 'btn btn-outline-blue btn-xs', textContent: t('हेर्नुहोस्', 'View'), onClick: () => openSplash(ev, true) })
      ]);
      if (ctaUrl) {
        foot.append(el('a', {
          className: 'btn btn-yellow btn-xs',
          href: ctaUrl,
          target: /^https?:\/\//i.test(ctaUrl) ? '_blank' : '',
          rel: /^https?:\/\//i.test(ctaUrl) ? 'noopener noreferrer' : '',
          textContent: (lang === 'en' && ev.ctaLabelEn) ? ev.ctaLabelEn : (ev.ctaLabel || t('लिंक ↗', 'Open ↗'))
        }));
      }
      card.append(foot);
      return card;
    };

    if (homeSec && homeGrid) {
      const homeList = sorted.filter(e => e.showOnHome !== false).slice(0, 6);
      if (homeList.length && secAllowed) {
        homeGrid.replaceChildren(...homeList.map(buildCard));
        homeSec.hidden = false;
      } else {
        homeGrid.replaceChildren();
        homeSec.hidden = true;
      }
    }
    if (allBox) {
      allBox.replaceChildren(...(sorted.length ? sorted.map(buildCard) : [el('p', { className: 'muted small', textContent: t('अहिले सक्रिय कार्यक्रम छैन।', 'No active events right now.') })]));
    }
    ensureCountdownTimer();
  }

  // ── Custom CMS-Managed Sections ──────────────────────────────────────────
  function renderCustomSections() {
    const host = $('#cms-custom-sections');
    if (!host) return;
    const secAllowed = !(state.theme && state.theme.sections && state.theme.sections.customSections === false);
    const list = (Array.isArray(state.customSections) ? state.customSections : [])
      .filter(s => s && s.visible !== false)
      .sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));
    if (!secAllowed || !list.length) {
      host.replaceChildren();
      return;
    }
    host.replaceChildren(...list.map(s => {
      const bandCls = ['band-white', 'band-paper', 'band-mist', 'cms-band-blue'].includes(s.themeBand) ? s.themeBand : 'band-white';
      const isDark = bandCls === 'cms-band-blue';
      const title = (lang === 'en' && s.titleEn) ? s.titleEn : (s.title || '');
      const eyebrow = (lang === 'en' && s.eyebrowEn) ? s.eyebrowEn : (s.eyebrow || '');
      const body = (lang === 'en' && s.bodyEn) ? s.bodyEn : (s.body || '');
      const imgUrl = safeUrl(s.imageUrl);
      const ctaUrl = safeUrl(s.ctaUrl);
      const textCol = el('div', {}, [
        eyebrow ? el('p', { className: 'eyebrow' + (isDark ? ' eyebrow-light' : ''), textContent: eyebrow }) : document.createTextNode(''),
        title ? el('h2', { textContent: title }) : document.createTextNode(''),
        body ? el('p', { className: 'muted', style: 'margin-top:10px;white-space:pre-line;', textContent: body }) : document.createTextNode(''),
        ctaUrl ? el('div', { className: 'btn-row', style: 'margin-top:16px;' }, [
          el('a', {
            className: isDark ? 'btn btn-yellow' : 'btn btn-blue',
            href: ctaUrl,
            target: /^https?:\/\//i.test(ctaUrl) ? '_blank' : '',
            rel: /^https?:\/\//i.test(ctaUrl) ? 'noopener noreferrer' : '',
            textContent: (lang === 'en' && s.ctaLabelEn) ? s.ctaLabelEn : (s.ctaLabel || t('थप जान्नुहोस्', 'Learn more'))
          })
        ]) : document.createTextNode('')
      ]);
      const inner = el('div', { className: 'cms-custom-card' + (imgUrl ? '' : ' no-img') }, imgUrl
        ? [el('img', { src: optimizeImg(imgUrl), alt: title, loading: 'lazy' }), textCol]
        : [textCol]
      );
      return el('section', { className: 'band ' + bandCls }, [el('div', { className: 'wrap' }, [inner])]);
    }));
  }

  // ── Language Toggle (Nepali default, English switch) ──────────────────────
  function applyLanguage() {
    document.documentElement.lang = lang;

    const titleNe = document.body.dataset.titleNe;
    const titleEn = document.body.dataset.titleEn;
    if (titleNe && titleEn) {
      document.title = t(titleNe, titleEn);
    }

    $$('[data-en]').forEach(node => {
      if (node.dataset.ne === undefined) {
        node.dataset.ne = node.textContent;
      }
      node.textContent = t(node.dataset.ne, node.dataset.en);
    });

    $$('[data-en-alt]').forEach(img => {
      if (img.dataset.neAlt === undefined) img.dataset.neAlt = img.alt;
      img.alt = t(img.dataset.neAlt, img.dataset.enAlt);
    });

    $$('[data-en-label]').forEach(node => {
      if (node.dataset.neLabel === undefined) node.dataset.neLabel = node.getAttribute('aria-label') || '';
      node.setAttribute('aria-label', t(node.dataset.neLabel, node.dataset.enLabel));
    });

    $$('[data-en-title]').forEach(node => {
      if (node.dataset.neTitle === undefined) node.dataset.neTitle = node.getAttribute('title') || '';
      node.setAttribute('title', t(node.dataset.neTitle, node.dataset.enTitle));
    });

    $$('[data-en-placeholder]').forEach(node => {
      if (node.dataset.nePlaceholder === undefined) node.dataset.nePlaceholder = node.getAttribute('placeholder') || '';
      node.setAttribute('placeholder', t(node.dataset.nePlaceholder, node.dataset.enPlaceholder));
    });

    const langBtn = $('#lang-toggle');
    if (langBtn) {
      const lbl = langBtn.querySelector('.lang-label');
      if (lbl) lbl.textContent = t('English', 'नेपाली');
      else langBtn.textContent = t('English', 'नेपाली');
      langBtn.setAttribute('aria-label', t('Switch language to English', 'नेपाली भाषामा हेर्नुहोस्'));
    }

    renderSettings();
    renderNotices();
    renderEvents();
    renderCustomSections();
    renderResults();
    renderPeople();
    renderGallery();
  }

  const langBtn = $('#lang-toggle');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      lang = lang === 'ne' ? 'en' : 'ne';
      try { localStorage.setItem('lang', lang); } catch (e) {}
      applyLanguage();
    });
  }

  // ── Accessible Mobile Drawer Menu ─────────────────────────────────────────
  const menuBtn = $('#menu-toggle');
  const nav = $('#site-nav');
  let backdrop = $('#nav-backdrop');
  if (!backdrop) {
    backdrop = el('div', { id: 'nav-backdrop', className: 'nav-backdrop' });
    document.body.append(backdrop);
  }

  function setMenu(open) {
    if (!nav || !menuBtn) return;
    nav.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    backdrop.addEventListener('click', () => setMenu(false));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  // Dismissible announcement bar
  const announceClose = $('#announce-close');
  if (announceClose) {
    announceClose.addEventListener('click', () => {
      const bar = $('#announce-bar');
      if (bar) bar.hidden = true;
      try { sessionStorage.setItem('announceDismissed', 'true'); } catch (e) {}
    });
  }

  // Static photo lightbox triggers (for campus showcase & gallery fallback)
  document.addEventListener('click', e => {
    const trigger = e.target.closest('[data-lightbox-img]');
    if (!trigger) return;
    const img = trigger.querySelector('img');
    if (!img) return;
    const caption = trigger.dataset.captionNe && trigger.dataset.captionEn
      ? t(trigger.dataset.captionNe, trigger.dataset.captionEn)
      : (img.alt || '');
    openDialog([
      el('img', { src: img.currentSrc || img.src, alt: caption }),
      caption ? el('p', { className: 'muted small', textContent: caption }) : document.createTextNode('')
    ]);
  });

  // ── Hero Slideshow Carousel ───────────────────────────────────────────────
  const carousel = $('#hero-carousel');

  function getHeroSlides() {
    return $$('#hero-track .hero-slide');
  }

  function syncHeroCaption() {
    const slides = getHeroSlides();
    const cap = $('#hero-caption');
    if (!slides.length || !cap) return;
    const active = slides[heroIdx % slides.length];
    cap.textContent = lang === 'en'
      ? (active.dataset.captionEn || active.dataset.captionNe || '')
      : (active.dataset.captionNe || active.dataset.captionEn || '');
  }

  function renderHeroDots() {
    const dotsBox = $('#hero-dots');
    const slides = getHeroSlides();
    if (!dotsBox) return;
    dotsBox.replaceChildren(...slides.map((_, i) => el('button', {
      type: 'button',
      className: 'hero-dot' + (i === heroIdx ? ' is-active' : ''),
      role: 'tab',
      'aria-selected': i === heroIdx ? 'true' : 'false',
      'aria-label': t(`तस्बिर ${i + 1}`, `Slide ${i + 1}`),
      onClick: () => goHeroSlide(i)
    })));
  }

  function goHeroSlide(next) {
    const slides = getHeroSlides();
    if (!slides.length) return;
    heroIdx = ((next % slides.length) + slides.length) % slides.length;
    slides.forEach((sl, i) => {
      sl.classList.toggle('is-active', i === heroIdx);
      if (i === heroIdx) {
        const img = sl.querySelector('img');
        if (img && img.loading === 'lazy') img.loading = 'eager';
      }
    });
    // Preload next slide quietly right after showing current
    const upcoming = slides[(heroIdx + 1) % slides.length];
    if (upcoming) {
      const nextImg = upcoming.querySelector('img');
      if (nextImg && nextImg.loading === 'lazy') nextImg.loading = 'eager';
    }
    syncHeroCaption();
    renderHeroDots();
  }

  function rebuildHeroSlides(list) {
    const track = $('#hero-track');
    if (!track || !list.length) return;
    track.replaceChildren(...list.map((item, i) => el('div', {
      className: 'hero-slide' + (i === 0 ? ' is-active' : ''),
      'data-caption-ne': item.capNe || '',
      'data-caption-en': item.capEn || ''
    }, [
      el('img', {
        src: item.url,
        alt: item.capEn || item.capNe || 'Shree Nepal Secondary School',
        loading: i === 0 ? 'eager' : 'lazy',
        decoding: 'async'
      })
    ])));
    heroIdx = 0;
    renderHeroDots();
    syncHeroCaption();
  }

  function startHeroAuto() {
    clearInterval(heroTimer);
    if (heroPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (getHeroSlides().length < 2) return;
    heroTimer = setInterval(() => goHeroSlide(heroIdx + 1), 5000);
  }

  if (carousel) {
    renderHeroDots();
    syncHeroCaption();
    startHeroAuto();

    const prevBtn = $('#hero-prev');
    const nextBtn = $('#hero-next');
    const pauseBtn = $('#hero-pause');
    if (prevBtn) prevBtn.addEventListener('click', () => { goHeroSlide(heroIdx - 1); startHeroAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { goHeroSlide(heroIdx + 1); startHeroAuto(); });
    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        heroPaused = !heroPaused;
        pauseBtn.textContent = heroPaused ? '▶' : '❚❚';
        pauseBtn.setAttribute('aria-pressed', String(heroPaused));
        pauseBtn.setAttribute('aria-label', heroPaused ? t('स्लाइडशो चलाउनुहोस्', 'Play slideshow') : t('स्लाइडशो रोक्नुहोस्', 'Pause slideshow'));
        if (heroPaused) clearInterval(heroTimer);
        else startHeroAuto();
      });
    }
    carousel.addEventListener('mouseenter', () => clearInterval(heroTimer));
    carousel.addEventListener('mouseleave', () => startHeroAuto());
    carousel.addEventListener('focusin', () => clearInterval(heroTimer));
    carousel.addEventListener('focusout', () => startHeroAuto());
    carousel.addEventListener('touchstart', e => { heroTouchX = e.changedTouches[0].clientX; }, { passive: true });
    carousel.addEventListener('touchend', e => {
      if (heroTouchX === null) return;
      const dx = e.changedTouches[0].clientX - heroTouchX;
      heroTouchX = null;
      if (Math.abs(dx) > 45) {
        goHeroSlide(dx < 0 ? heroIdx + 1 : heroIdx - 1);
        startHeroAuto();
      }
    }, { passive: true });
  }

  // Click-to-load Google Maps embed fallback (kept for any button using data-load-map)
  $$('[data-load-map]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.loadMap);
      if (!target) return;
      const iframe = el('iframe', {
        className: 'map-frame',
        title: t('श्री नेपाल माध्यमिक विद्यालयको स्थान नक्सा', 'Shree Nepal Secondary School location map'),
        loading: 'lazy',
        referrerPolicy: 'strict-origin-when-cross-origin',
        src: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3554.26646428415!2d85.36949740000001!3d27.021744699999996!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39ec9d8377c90265%3A0x7fce6aa93880e6ff!2z4KS24KWN4KSw4KWAIOCkqOClh-CkquCkvuCksiDgpK7gpL7gpKfgpY3gpK_gpK7gpL_gpJUg4KS14KS_4KSm4KWN4KSv4KS-4KSy4KSvIOCkteCkv-CktuCljeCksOCkvuCkruCkquClgeCksCwg4KSw4KWM4KSk4KS54KSf!5e0!3m2!1sne!2snp!4v1798256283665!5m2!1sne!2snp'
      });
      target.replaceChildren(iframe);
    });
  });

  const resSearchEl = $('#result-search');
  if (resSearchEl) resSearchEl.addEventListener('input', e => { resultSearch = e.target.value.toLowerCase(); renderResults(); });
  const resFilterEl = $('#result-class-filter');
  if (resFilterEl) resFilterEl.addEventListener('change', e => { resultClass = e.target.value; renderResults(); });

  // Contact / Admission inquiry form: tries Firestore inbox first, falls back cleanly to mailto:
  const form = $('#message-form');
  if (form) {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim().slice(0, 120);
      const contact = String(fd.get('contact') || '').trim().slice(0, 120);
      const subject = String(fd.get('subject') || 'General').trim().slice(0, 60);
      const message = String(fd.get('message') || '').trim().slice(0, 2000);
      const emailLink = $('.dyn-email');
      const to = (emailLink && emailLink.textContent.trim()) || 'nepalsecondaryschool.bdn@gmail.com';
      const status = $('#form-status');
      const submitBtn = $('#message-submit-btn');

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = t('पठाइँदैछ...', 'Sending...');
      }
      if (typeof db !== 'undefined' && firebase && firebase.firestore) {
        try {
          await db.collection('inquiries').add({
            name,
            contact,
            subject,
            message,
            status: 'new',
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
          });
          form.reset();
          if (status) {
            status.hidden = false;
            status.style.color = '#157347';
            status.textContent = t(
              'धन्यवाद! तपाईंको सन्देश विद्यालय कार्यालयमा सुरक्षित रूपमा दर्ता भयो।',
              'Thank you! Your inquiry has been saved to the school office inbox.'
            );
          }
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = t('सन्देश पठाउनुहोस्', 'Send inquiry');
          }
          return;
        } catch (err) {
          console.warn('Firestore inquiry write blocked, falling back to mailto:', err);
        }
      }

      const body = [message, '', name, contact].join('\n');
      if (status) {
        status.hidden = false;
        status.style.color = '';
        status.textContent = t(
          'इमेल एप खुल्दैछ। नखुलेमा nepalsecondaryschool.bdn@gmail.com मा सिधै इमेल पठाउनुहोस्।',
          'Opening your email app. If it does not open, email nepalsecondaryschool.bdn@gmail.com directly.'
        );
      }
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = t('सन्देश पठाउनुहोस्', 'Send inquiry');
      }
      location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  // Initial render (Nepali first, instant fallback notice)
  applyLanguage();

  // ── Live Firestore Subscriptions (unchanged collection & field names) ─────
  if (typeof db === 'undefined') return;
  const onErr = err => console.error('Firestore read error:', err);

  ['school', 'principal', 'theme'].forEach(docId => {
    db.collection('settings').doc(docId).onSnapshot(doc => {
      if (!doc.exists) return;
      state[docId] = doc.data();
      if (docId === 'theme' && window.SNSSTheme) {
        window.SNSSTheme.apply(state.theme);
        renderEvents();
        renderCustomSections();
      }
      renderSettings();
    }, onErr);
  });

  ['notices', 'events', 'customSections', 'staff', 'committee', 'gallery', 'results'].forEach(colName => {
    db.collection(colName).onSnapshot(snap => {
      const rows = snap.docs.map(d => d.data());
      if (colName === 'notices' || colName === 'gallery' || colName === 'results' || colName === 'events') {
        rows.sort((a, b) => toMillis(b) - toMillis(a));
      }
      if (!rows.length && snap.metadata && snap.metadata.fromCache) return;
      state[colName] = rows;

      const isHome = location.pathname === '/' || location.pathname === '/index.html' || location.pathname === '/home';
      let seen = false;
      try { seen = sessionStorage.getItem('splashNoticeClosed') === 'true'; } catch (e) {}

      if (colName === 'events') {
        renderEvents();
        const evSplash = isHome ? rows.find(ev => ev.showAsSplash === true && isNotExpired(ev)) : null;
        if (evSplash && !seen && !splashShown) {
          openSplash(evSplash, true);
        }
      } else if (colName === 'customSections') {
        renderCustomSections();
      } else if (colName === 'notices') {
        renderNotices();
        const splash = isHome ? rows.find(n => n.isSplash === true && isNotExpired(n)) : null;
        if (splash && !seen && !splashShown) {
          openSplash(splash, false);
        }
      } else if (colName === 'results') {
        renderResults();
      } else if (colName === 'gallery') {
        renderGallery();
      } else {
        renderPeople();
      }
    }, onErr);
  });
})();
