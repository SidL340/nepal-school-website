/* ============================================================================
   Shree Nepal Secondary School — Printable CDC Practical Notebook Generator
   Produces an A4-ready official Practical File sheet matching CDC Guidelines:
     1. Title & Date (B.S. & A.D.)   2. Objective
     3. Materials / Apparatus        4. Theory / Principle + RDKit 2D Molecules
     5. Procedure (EN + NE)          6. Observation & Calculation (live readings)
     7. Result / Conclusion          8. Precautions + Teacher Signature Block
   Zero innerHTML for dynamic data — pure safe DOM construction!
   ============================================================================ */
(function () {
  'use strict';

  const el = (tag, props = {}, kids = []) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'className') n.className = v;
      else if (k === 'textContent') n.textContent = v;
      else if (k === 'onClick') n.addEventListener('click', v);
      else if (k in n) n[k] = v;
      else n.setAttribute(k, v);
    }
    if (kids.length) n.append(...kids);
    return n;
  };

  function getTodayLabel() {
    const d = new Date();
    const ad = d.toISOString().slice(0, 10);
    // Exact anchor: 2080-01-01 BS = 2023-04-14 AD
    const bsDays = {
      2080: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
      2081: [31, 31, 32, 32, 31, 30, 30, 30, 29, 30, 30, 30],
      2082: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
      2083: [31, 31, 32, 31, 31, 30, 30, 30, 30, 29, 30, 30],
      2084: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30],
      2085: [31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30],
      2086: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30]
    };
    const anchor = Date.UTC(2023, 3, 14);
    let delta = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - anchor) / 86400000);
    let bsStr = '';
    for (const yr of Object.keys(bsDays).map(Number)) {
      for (let m = 0; m < 12; m++) {
        if (delta >= 0 && delta < bsDays[yr][m]) {
          bsStr = `${yr}/${String(m + 1).padStart(2, '0')}/${String(delta + 1).padStart(2, '0')} B.S.`;
          break;
        }
        delta -= bsDays[yr][m];
      }
      if (bsStr) break;
    }
    return bsStr ? `${bsStr} (${ad})` : ad;
  }

  function buildChemGrid(molIds) {
    const db = window.SNSS_CHEM_DATA || {};
    const valid = (molIds || []).map(id => db[id]).filter(Boolean);
    if (!valid.length) return null;
    return el('div', { className: 'chem-grid' }, valid.map(m => el('div', { className: 'chem-card' }, [
      el('div', { className: 'chem-svg-well' }, [
        el('img', { src: m.svg, alt: `${m.name} 2D chemical structure` })
      ]),
      el('strong', { textContent: m.name }),
      el('span', { textContent: `${m.displayFormula} · MW ${m.mw}` })
    ])));
  }

  function renderTheoryDrawer(practical) {
    const titleEl = document.getElementById('drawer-exp-title');
    const contentEl = document.getElementById('drawer-content');
    if (!titleEl || !contentEl || !practical) return;

    titleEl.textContent = `${practical.num} · ${practical.titleEn}`;
    const children = [
      el('div', { className: 'theory-section' }, [
        el('h4', { textContent: 'Objective / उद्देश्य' }),
        el('p', { textContent: practical.objectiveEn }),
        el('p', { style: 'color:var(--muted);margin-top:3px;font-size:12.5px;', textContent: practical.objectiveNe })
      ]),
      el('div', { className: 'theory-section' }, [
        el('h4', { textContent: 'Theory & Principle / सिद्धान्त' }),
        el('p', { textContent: practical.theoryEn }),
        el('p', { style: 'color:var(--muted);margin-top:3px;font-size:12.5px;', textContent: practical.theoryNe }),
        practical.equation ? el('div', { className: 'eq-box', style: 'margin-top:7px;', textContent: practical.equation }) : document.createTextNode('')
      ])
    ];

    const chemGrid = buildChemGrid(practical.molecules);
    if (chemGrid) {
      children.push(el('div', { className: 'theory-section' }, [
        el('h4', { textContent: 'Real 2D Chemical Structures (RDKit)' }),
        chemGrid,
        el('p', { style: 'font-size:10.5px;color:var(--muted);', textContent: 'Structures rendered with RDKit (BSD 3-Clause, ACS 1996 style).' })
      ]));
    }

    if (practical.viva && practical.viva.length) {
      children.push(el('div', { className: 'theory-section' }, [
        el('h4', { textContent: 'Viva Voce Q&A / मौखिक प्रश्नोत्तर' }),
        ...practical.viva.map(v => el('div', { className: 'viva-qna' }, [
          el('strong', { textContent: v.q }),
          el('p', { textContent: v.a })
        ]))
      ]));
    }

    children.push(el('button', {
      type: 'button',
      className: 'action-btn gold',
      style: 'justify-content:center;width:100%;margin-top:4px;',
      textContent: 'Open Printable CDC Practical Notebook →',
      onClick: () => window.SNSSNotebook.open(practical, window.SNSS_LAST_OBS || null)
    }));

    contentEl.replaceChildren(...children);
  }

  function openNotebook(practical, liveObs) {
    if (!practical) return;
    let dlg = document.getElementById('cdc-notebook-dialog');
    if (!dlg) {
      dlg = el('dialog', { id: 'cdc-notebook-dialog', className: 'notebook-dialog' });
      document.body.appendChild(dlg);
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    }

    const gradeLabel = practical.grade === 'class8'
      ? 'Class 8 (50 Internal Marks)'
      : practical.grade === 'class9'
        ? 'Class 9 (25 Internal Marks)'
        : practical.grade === 'class10'
          ? 'Class 10 / SEE (25 Internal Marks)'
          : 'Bonus Enrichment Exploration';

    const obsRows = (liveObs && liveObs.rows && liveObs.rows.length) ? liveObs.rows : (practical.obsRows || []);
    const obsHeaders = (liveObs && liveObs.headers && liveObs.headers.length) ? liveObs.headers : (practical.obsHeaders || []);

    const sheetKids = [
      el('div', { className: 'nb-head' }, [
        el('img', { src: 'images/logo.png', alt: 'School seal' }),
        el('div', {}, [
          el('h2', { textContent: 'Shree Nepal Secondary School' }),
          el('p', { textContent: 'Bishrampur, Brindaban-02, Rautahat · Science & Technology Practical File (CDC Format)' }),
          el('p', { style: 'font-weight:700;color:var(--rose);margin-top:2px;', textContent: gradeLabel })
        ])
      ]),
      el('div', { className: 'nb-meta-grid' }, [
        el('div', {}, [el('label', { textContent: 'Student Name' }), el('input', { type: 'text', placeholder: 'Enter name' })]),
        el('div', {}, [el('label', { textContent: 'Roll No. / Section' }), el('input', { type: 'text', placeholder: 'e.g. 12 / A' })]),
        el('div', {}, [el('label', { textContent: 'Practical No.' }), el('input', { type: 'text', value: practical.num })]),
        el('div', {}, [el('label', { textContent: 'Date (B.S. / A.D.)' }), el('input', { type: 'text', value: getTodayLabel() })])
      ]),
      el('div', { className: 'nb-section' }, [
        el('h4', { textContent: '1. Title / शीर्षक' }),
        el('p', {}, [
          el('strong', { textContent: practical.titleEn }),
          el('br'),
          el('span', { style: 'color:#444;', textContent: practical.titleNe })
        ])
      ]),
      el('div', { className: 'nb-section' }, [
        el('h4', { textContent: '2. Objective / उद्देश्य' }),
        el('p', { textContent: practical.objectiveEn }),
        el('p', { style: 'color:#444;font-size:12.5px;', textContent: practical.objectiveNe })
      ]),
      el('div', { className: 'nb-section' }, [
        el('h4', { textContent: '3. Materials / Apparatus Required / आवश्यक सामग्री' }),
        el('ul', { style: 'padding-left:20px;' }, (practical.apparatus || []).map(a => el('li', { textContent: a })))
      ]),
      el('div', { className: 'nb-section' }, [
        el('h4', { textContent: '4. Theory / Principle / सिद्धान्त' }),
        el('p', { textContent: practical.theoryEn }),
        practical.equation ? el('div', { className: 'eq-box', style: 'margin-top:6px;', textContent: practical.equation }) : document.createTextNode('')
      ])
    ];

    const chemGrid = buildChemGrid(practical.molecules);
    if (chemGrid) sheetKids.push(el('div', { className: 'nb-section' }, [chemGrid]));

    sheetKids.push(el('div', { className: 'nb-section' }, [
      el('h4', { textContent: '5. Procedure / विधि' }),
      el('ol', { style: 'padding-left:20px;' }, (practical.procedure || []).map(s => el('li', { style: 'margin-bottom:3px;' }, [
        el('span', { textContent: s.en }),
        el('br'),
        el('span', { style: 'color:#555;font-size:12px;', textContent: s.ne })
      ])))
    ]));

    if (obsHeaders.length) {
      sheetKids.push(el('div', { className: 'nb-section' }, [
        el('h4', { textContent: '6. Observation & Calculation / अवलोकन र गणना' }),
        el('table', { className: 'nb-table' }, [
          el('thead', {}, [el('tr', {}, obsHeaders.map(h => el('th', { textContent: h })))]),
          el('tbody', {}, obsRows.map(r => el('tr', {}, r.map(c => el('td', { textContent: c })))))
        ])
      ]));
    }

    sheetKids.push(
      el('div', { className: 'nb-section' }, [
        el('h4', { textContent: '7. Result / Conclusion / निष्कर्ष' }),
        el('p', { textContent: practical.resultEn }),
        el('p', { style: 'color:#444;font-size:12.5px;', textContent: practical.resultNe })
      ]),
      el('div', { className: 'nb-section' }, [
        el('h4', { textContent: '8. Precautions / सावधानीहरू' }),
        el('ul', { style: 'padding-left:20px;' }, (practical.precautions || []).map(p => el('li', { textContent: p })))
      ]),
      el('div', { className: 'nb-sign-row' }, [
        el('span', { textContent: 'Student Signature' }),
        el('span', { textContent: 'Lab In-Charge / Date' }),
        el('span', { textContent: 'Subject Teacher (Marks: ____)' })
      ])
    );

    dlg.replaceChildren(
      el('div', { className: 'nb-toolbar' }, [
        el('h3', { textContent: `CDC Practical File — ${practical.num}` }),
        el('div', { style: 'display:flex;gap:8px;' }, [
          el('button', { type: 'button', className: 'hud-btn btn-yellow', textContent: 'Print / Save PDF', onClick: () => window.print() }),
          el('button', { type: 'button', className: 'hud-btn', textContent: 'Close ×', onClick: () => dlg.close() })
        ])
      ]),
      el('div', { className: 'nb-scroll' }, [el('div', { className: 'nb-sheet' }, sheetKids)])
    );
    dlg.showModal();
  }

  window.SNSSNotebook = { renderTheoryDrawer, open: openNotebook, buildChemGrid };
})();
