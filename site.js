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
    notices: null,
    staff: null,
    committee: null,
    gallery: null,
    results: null
  };
  let noticeCat = 'All';
  let photoCat = 'All';
  let resultClass = 'All';
  let resultSearch = '';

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

    if (s.name && lang === 'en') {
      $$('.dyn-school-name').forEach(node => { node.textContent = s.name; });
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

    if (s.about && $('#about-text') && lang === 'en') {
      $('#about-text').textContent = s.about;
    }

    // Seamless scrolling marquee displaying BOTH ticker & ticker2 from Firestore
    const bar = $('#announce-bar');
    const track = $('#announce-track');
    let dismissed = false;
    try { dismissed = sessionStorage.getItem('announceDismissed') === 'true'; } catch (e) {}
    const lines = [s.ticker, s.ticker2].map(v => String(v || '').trim()).filter(Boolean);
    const uniqueLines = lines.length === 2 && lines[0] === lines[1] ? [lines[0]] : lines;
    if (bar && track && uniqueLines.length && !dismissed) {
      // Repeat items inside each half so even short messages fill wide screens seamlessly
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
      const speedSec = Math.max(22, Math.min(55, Math.round(totalLen * 0.24)));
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

    // Principal details (message stays hidden if missing — never invent quote)
    if (p.name && lang === 'en') {
      $$('.principal-name').forEach(node => { node.textContent = p.name; });
    }
    const msg = String(p.message || '').trim();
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

  ['school', 'principal'].forEach(docId => {
    db.collection('settings').doc(docId).onSnapshot(doc => {
      if (!doc.exists) return;
      state[docId] = doc.data();
      renderSettings();
    }, onErr);
  });

  ['notices', 'staff', 'committee', 'gallery', 'results'].forEach(colName => {
    db.collection(colName).onSnapshot(snap => {
      const rows = snap.docs.map(d => d.data());
      if (colName === 'notices' || colName === 'gallery' || colName === 'results') {
        rows.sort((a, b) => toMillis(b) - toMillis(a));
      }
      if (!rows.length && snap.metadata && snap.metadata.fromCache) return;
      state[colName] = rows;

      if (colName === 'notices') {
        renderNotices();
        const isHome = location.pathname === '/' || location.pathname === '/index.html' || location.pathname === '/home';
        const splash = isHome ? rows.find(n => n.isSplash === true) : null;
        let seen = false;
        try { seen = sessionStorage.getItem('splashNoticeClosed') === 'true'; } catch (e) {}
        if (splash && !seen) {
          openNotice(splash);
          try { sessionStorage.setItem('splashNoticeClosed', 'true'); } catch (e) {}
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
