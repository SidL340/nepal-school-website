/* Page behaviour + live data from the admin panel (Firestore). */
(() => {
  if (location.hostname === 'admin.nepalssb.edu.np') { location.replace('/manage.html'); return; }
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  let lang = 'ne';
  try { lang = localStorage.getItem('lang') === 'en' ? 'en' : 'ne'; } catch (e) {}
  const t = (ne, en) => lang === 'ne' ? ne : en;
  const num = v => lang === 'ne' ? String(v).replace(/\d/g, d => '०१२३४५६७८९'[d]) : String(v);
  const el = (tag, props = {}, kids = []) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const safeUrl = u => /^(https?:\/\/|\/?images\/|\/?notices\/)/i.test(u || '') ? u : '';
  const thumb = u => safeUrl(u).replace('/image/upload/', '/image/upload/c_limit,w_1200,q_auto,f_auto/');
  const time = d => d.createdAt && d.createdAt.toMillis ? d.createdAt.toMillis() : 0;
  const CATS = { Admissions:'भर्ना', Admission:'भर्ना', Exam:'परीक्षा', Result:'नतिजा', Holiday:'बिदा', Meeting:'बैठक', General:'सामान्य',
    Building:'भवन', Lab:'कम्प्युटर ल्याब', Classroom:'कक्षाकोठा', Events:'कार्यक्रम', Ground:'खेल मैदान', Other:'अन्य', All:'सबै' };
  const cat = c => lang === 'ne' ? (CATS[c] || c) : c;
  const data = { school: null, principal: null, notices: null, staff: null, committee: null, gallery: null };
  let noticeCat = 'All', photoCat = 'All';

  function popup(kids) {
    let d = $('#popup');
    if (!d) { d = el('dialog', { id: 'popup' }); d.addEventListener('click', e => { if (e.target === d) d.close(); }); document.body.append(d); }
    const close = el('button', { className: 'btn light', textContent: t('बन्द गर्नुहोस्', 'Close') });
    close.onclick = () => d.close();
    d.replaceChildren(...kids, close);
    if (!d.open) d.showModal();
  }
  function openNotice(n) {
    const url = safeUrl(n.imageUrl), pdf = /\.pdf/i.test(url);
    popup([
      ...(url && !pdf ? [el('img', { src: thumb(url), alt: n.title || '' })] : []),
      el('h3', { textContent: n.title || '' }),
      el('p', { className: 'muted', textContent: [cat(n.category || 'General'), n.date].filter(Boolean).join(', ') }),
      el('p', { textContent: n.description || '' }),
      ...(url ? [el('a', { className: 'btn', href: url, target: '_blank', rel: 'noopener', textContent: t('फाइल खोल्नुहोस्', 'Open file') })] : [])
    ]);
  }
  function filters(box, cats, active, pick) {
    box.replaceChildren(...['All', ...cats].map(c => {
      const b = el('button', { type: 'button', textContent: cat(c) });
      b.setAttribute('aria-pressed', c === active);
      b.onclick = () => pick(c);
      return b;
    }));
  }
  function renderNotices() {
    const list = $('#notices'); if (!list || !data.notices) return;
    const limit = +list.dataset.limit || Infinity;
    const box = $('#notice-filters');
    if (box) filters(box, [...new Set(data.notices.map(n => n.category || 'General'))], noticeCat, c => { noticeCat = c; renderNotices(); });
    const rows = data.notices.filter(n => noticeCat === 'All' || (n.category || 'General') === noticeCat).slice(0, limit);
    list.replaceChildren(...rows.map(n => {
      const b = el('button', { type: 'button', className: 'notice' }, [
        el('em', { textContent: cat(n.category || 'General') }), el('strong', { textContent: n.title || '' }), el('time', { textContent: n.date || '' })]);
      b.onclick = () => openNotice(n);
      return b;
    }));
    if (!rows.length) list.append(el('p', { className: 'muted', textContent: t('हाल कुनै सूचना छैन।', 'There are no notices right now.') }));
  }
  function person(p, detail) {
    const url = safeUrl(p.photoUrl);
    return el('div', { className: 'person' }, [
      url ? el('img', { src: thumb(url), alt: p.name || '', loading: 'lazy' }) : el('div', { className: 'none' }),
      el('b', { textContent: p.name || '' }),
      ...detail.filter(Boolean).map(x => el('span', { textContent: x }))]);
  }
  function renderPeople() {
    const byOrder = (a, b) => (a.order || 99) - (b.order || 99);
    const staff = $('#staff');
    if (staff && data.staff && data.staff.length) {
      const all = [...data.staff].sort(byOrder), out = [];
      [[t('शिक्षक', 'Teaching staff'), all.filter(s => s.isTeachingStaff !== false)],
       [t('प्रशासन तथा सहयोगी कर्मचारी', 'Administrative and support staff'), all.filter(s => s.isTeachingStaff === false)]]
      .forEach(([title, list]) => { if (list.length) out.push(el('h2', { textContent: title }),
        el('div', { className: 'people' }, list.map(s => person(s, [s.role, s.qualification || s.subject, s.position])))); });
      staff.replaceChildren(...out);
    }
    const com = $('#committee');
    if (com && data.committee && data.committee.length)
      com.replaceChildren(...[...data.committee].sort(byOrder).map(c => person(c, [c.role, c.contact])));
  }
  function renderGallery() {
    const grid = $('#gallery'); if (!grid) return;
    if (data.gallery && data.gallery.length) {
      filters($('#photo-filters'), [...new Set(data.gallery.map(p => p.category || 'Other'))], photoCat, c => { photoCat = c; renderGallery(); });
      grid.replaceChildren(...data.gallery.filter(p => photoCat === 'All' || (p.category || 'Other') === photoCat)
        .filter(p => safeUrl(p.imageUrl || p.url))
        .map(p => el('button', { type: 'button' }, [el('img', { src: thumb(p.imageUrl || p.url), alt: p.caption || cat(p.category || 'Other'), loading: 'lazy' })])));
    }
  }
  function renderSettings() {
    const s = data.school || {}, p = data.principal || {};
    // Admin names are typed in English, so they replace only the English text.
    if (s.name && lang === 'en') $$('.school-name').forEach(e => e.textContent = s.name);
    const phone = String(s.phone || '').trim();
    if (phone && phone !== '9845000000') $$('.phone').forEach(a => { a.href = 'tel:' + phone; a.hidden = false; a.querySelector('span').textContent = num(phone); });
    if (s.email1) $$('.email').forEach(a => { a.href = 'mailto:' + s.email1; a.textContent = s.email1; });
    if (s.about && $('#about-text')) { $('#about-text').textContent = s.about; }
    const bar = $('#announce');
    if (bar) { bar.textContent = s.ticker || ''; bar.hidden = !s.ticker; }
    if (s.statStudents && $('#students')) $('#students').textContent = num(s.statStudents) + (s.statStudentsSuffix || '');
    if (p.name && lang === 'en') $$('.principal-name').forEach(e => e.textContent = p.name);
    if (p.message) $$('.principal-message').forEach(e => { e.textContent = p.message; e.hidden = false; });
  }
  const renderAll = () => { renderSettings(); renderNotices(); renderPeople(); renderGallery(); };

  function applyLanguage() {
    document.documentElement.lang = lang;
    $$('[data-en]').forEach(e => { if (e.dataset.ne === undefined) e.dataset.ne = e.textContent; e.textContent = t(e.dataset.ne, e.dataset.en); });
    $('#lang').textContent = t('English', 'नेपाली');
    renderAll();
  }

  $('#lang').onclick = () => { lang = t('en', 'ne'); try { localStorage.setItem('lang', lang); } catch (e) {} applyLanguage(); };
  $('#menu').onclick = () => $('#menu').setAttribute('aria-expanded', $('nav').classList.toggle('open'));
  document.addEventListener('click', e => { const b = e.target.closest('.photos button'); if (b) popup([el('img', { src: b.querySelector('img').src, alt: '' })]); });
  const form = $('#message-form');
  if (form) form.onsubmit = e => {
    e.preventDefault();
    const f = new FormData(form), to = $('.email').textContent;
    location.href = `mailto:${to}?subject=${encodeURIComponent(f.get('subject'))}&body=${encodeURIComponent(f.get('message') + '\n\n' + f.get('name') + '\n' + f.get('contact'))}`;
  };
  applyLanguage();

  const offline = () => { if (data.notices === null) { data.notices = []; renderNotices(); } };
  if (typeof db === 'undefined') { offline(); return; }
  setTimeout(offline, 8000);
  const fail = e => console.error(e);
  ['school', 'principal'].forEach(k => db.collection('settings').doc(k).onSnapshot(d => { if (d.exists) { data[k] = d.data(); renderSettings(); } }, fail));
  ['notices', 'staff', 'committee', 'gallery'].forEach(k => db.collection(k).onSnapshot(snap => {
    const rows = snap.docs.map(d => d.data());
    if (k === 'notices' || k === 'gallery') rows.sort((a, b) => time(b) - time(a));
    data[k] = rows;
    // An empty answer from the offline cache is not proof there is nothing.
    if (!rows.length && snap.metadata.fromCache) return;
    if (k === 'notices') {
      renderNotices();
      const s = rows.find(n => n.isSplash);
      let seen = false; try { seen = sessionStorage.getItem('splashNoticeClosed') === 'true'; } catch (e) {}
      if (s && !seen) { openNotice(s); try { sessionStorage.setItem('splashNoticeClosed', 'true'); } catch (e) {} }
    } else if (k === 'gallery') renderGallery(); else renderPeople();
  }, fail));
})();
