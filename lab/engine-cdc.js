/* ============================================================================
   Shree Nepal Secondary School — Real PBR 3D CDC Practicals Engine (v2)
   All 26 Class 8, 9, and 10 Nepal CDC practicals built with multi-part
   procedural PBR apparatus (window.SNSSLabs), true step-wise rack-to-bench
   assembly, drop-in animations, real interactive physics/chemistry effects,
   and live synced Observation Table data for the printable CDC Notebook.
   ============================================================================ */
(function () {
  'use strict';

  function buildHTMLControls(sliders, formulaFn, onChange) {
    const sw = document.getElementById('dynamic-sliders-wrap');
    const fb = document.getElementById('dynamic-formula-box');
    sw.replaceChildren();
    const vals = {};
    sliders.forEach(s => {
      vals[s.id] = s.value;
      const group = document.createElement('div'); group.className = 'slider-group';
      const head = document.createElement('div'); head.className = 'slider-header';
      const lbl = document.createElement('span'); lbl.textContent = s.label;
      const vSpan = document.createElement('span'); vSpan.className = 'slider-val';
      vSpan.textContent = `${s.value}${s.unit || ''}`;
      head.append(lbl, vSpan);
      const inp = document.createElement('input');
      inp.type = 'range'; inp.className = 'custom-range';
      inp.min = s.min; inp.max = s.max; inp.step = s.step || 1; inp.value = s.value;
      inp.addEventListener('input', () => {
        vals[s.id] = parseFloat(inp.value);
        vSpan.textContent = `${inp.value}${s.unit || ''}`;
        fb.textContent = formulaFn(vals);
        if (onChange) onChange(vals);
      });
      group.append(head, inp);
      sw.appendChild(group);
    });
    fb.textContent = formulaFn(vals);
    fb.style.whiteSpace = 'pre-line';
    return vals;
  }

  function buildButtons(defs) {
    const box = document.getElementById('action-buttons-container');
    box.replaceChildren();
    defs.forEach(d => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'action-btn ' + (d.cls || '');
      b.textContent = d.label;
      if (d.disabled) b.disabled = true;
      b.addEventListener('click', d.onClick);
      box.appendChild(b);
    });
  }

  function setObs(headers, rows) {
    window.SNSS_LAST_OBS = { headers, rows };
  }

  function mountCDCPractical(practical, ctx) {
    const L = window.SNSSLabs;
    const g = ctx.activeGroup;
    const type = practical.sceneType;
    let stage = 0;
    let extraAnim = () => {};
    let t = 0;
    const dropAnims = []; // { obj, targetY, progress }
    let rackRefresh = () => {};
    let rackItemsRef = [];
    let onPickRef = () => {};

    function showObj(obj) {
      if (!obj || obj.visible) return;
      if (obj.userData.baseY === undefined) obj.userData.baseY = obj.position.y;
      obj.visible = true;
      const targetY = obj.userData.baseY;
      obj.position.y = targetY + 0.65;
      dropAnims.push({ obj, targetY, progress: 0 });
    }

    function placeNext() {
      if (stage >= rackItemsRef.length) return;
      const it = rackItemsRef[stage];
      onPickRef(it, stage);
      stage++;
      ctx.playClink();
      rackRefresh(stage);
      if (rackItemsRef[stage]) {
        const nxt = rackItemsRef[stage];
        ctx.setStep(String(stage + 1), nxt.descEn || `Pick ${nxt.en} from the rack.`, nxt.descNe || `र्याकबाट ${nxt.ne} छान्नुहोस्।`);
      } else {
        ctx.playSuccess();
        ctx.setStep('OK', 'Setup complete! Interact with the apparatus and open Notebook for your report.', 'सबै उपकरण तयार! परीक्षण गर्नुहोस् र Notebook खोल्नुहोस्।');
      }
    }

    function placeAll() {
      while (stage < rackItemsRef.length) placeNext();
    }

    function registerRack(items, onPick) {
      rackItemsRef = items;
      onPickRef = onPick;
      items.forEach((it, idx) => { it.stage = idx; });
      rackRefresh = ctx.renderRack(items, stage, (item, stg) => {
        if (stg === stage) {
          placeNext();
        } else if (stg < stage) {
          ctx.setObservation(`${item.en} is already on the bench.`, `${item.ne} पहिले नै बेन्चमा छ।`);
        } else {
          ctx.setObservation(`First pick step ${stage + 1}: ${items[stage].en}.`, `पहिले चरण ${stage + 1} (${items[stage].ne}) छान्नुहोस्।`);
        }
      });
      if (items.length) {
        const first = items[0];
        ctx.setStep('1', first.descEn || `Pick ${first.en} from the rack.`, first.descNe || `र्याकबाट ${first.ne} छान्नुहोस्।`);
      }
      // Subtle placement indicator ring on clean bench
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.65, 0.72, 32),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.55 })
      );
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.01;
      g.add(ring);
    }

    function prepHide(obj) {
      // Do NOT capture baseY here — callers call .position.set(...) AFTER prepHide!
      obj.visible = false;
      g.add(obj);
      return obj;
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 1. C8 MEASUREMENT (Meter Scale, Wooden Block, Digital Balance, Beaker)
    // ═══════════════════════════════════════════════════════════════════════
    if (type === 'measurement') {
      const ruler = prepHide(L.createMeterScale(3.6, 30)); ruler.position.set(-1.35, 0, 0.85);
      const block = prepHide(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.85), L.woodMat('#b57c42', '#70441a')));
      block.position.set(-1.35, 0.325, 0.05); block.castShadow = true;
      const balance = prepHide(L.createDigitalBalance('360.0 g')); balance.position.set(1.25, 0, 0.1);
      const beaker = prepHide(L.createBeaker({ radius: 0.42, height: 0.9, label: 'PYREX 250 mL', fill: 0.52 }));
      beaker.position.set(2.9, 0, -0.35);

      const update = v => {
        block.scale.set(v.l / 10, v.h / 6, v.b / 8);
        block.userData.baseY = (0.65 * v.h / 6) / 2;
        if (block.visible) block.position.y = block.userData.baseY;
        const vol = v.l * v.b * v.h;
        balance.userData.lcd.draw(`${v.m.toFixed(1)} g`, 'WEIGHT');
        setObs(['Quantity', 'Reading', 'SI Value'], [
          ['Length (l)', `${v.l.toFixed(1)} cm`, `${(v.l / 100).toFixed(3)} m`],
          ['Breadth (b)', `${v.b.toFixed(1)} cm`, `${(v.b / 100).toFixed(3)} m`],
          ['Height (h)', `${v.h.toFixed(1)} cm`, `${(v.h / 100).toFixed(3)} m`],
          ['Mass (m)', `${v.m} g`, `${(v.m / 1000).toFixed(3)} kg`],
          ['Volume / Density', `${vol.toFixed(1)} cm³`, `${(v.m / vol).toFixed(2)} g/cm³`]
        ]);
      };
      const vals = buildHTMLControls([
        { id: 'l', label: 'Length (l)', min: 4, max: 18, step: 0.5, value: 10, unit: ' cm' },
        { id: 'b', label: 'Breadth (b)', min: 3, max: 12, step: 0.5, value: 8, unit: ' cm' },
        { id: 'h', label: 'Height (h)', min: 2, max: 10, step: 0.5, value: 6, unit: ' cm' },
        { id: 'm', label: 'Mass (m)', min: 100, max: 1200, step: 10, value: 360, unit: ' g' }
      ], v => `V = l × b × h = ${(v.l * v.b * v.h).toFixed(1)} cm³\nρ = m / V = ${(v.m / (v.l * v.b * v.h)).toFixed(2)} g/cm³`, update);
      update(vals);

      registerRack([
        { id: 'ruler', en: 'Metric Wooden Scale (cm/mm)', ne: 'मिटर स्केल', icon: '1', descEn: 'Pick the Metric Scale.', descNe: 'मिटर स्केल बेन्चमा राख्नुहोस्।' },
        { id: 'block', en: 'Calibrated Wooden Block', ne: 'काठको परीक्षण ब्लक', icon: '2', descEn: 'Pick the Wooden Block.', descNe: 'काठको ब्लक स्केलमा राख्नुहोस्।' },
        { id: 'balance', en: 'Digital Lab Balance (LCD)', ne: 'डिजिटल तराजु', icon: '3', descEn: 'Pick the Digital Balance.', descNe: 'तराजु बेन्चमा राख्नुहोस्।' },
        { id: 'beaker', en: 'Pyrex 250 mL Beaker', ne: 'पाइरेक्स बिकर', icon: '4', descEn: 'Pick the graduated beaker.', descNe: 'बिकर पहिचान गर्नुहोस्।' }
      ], it => {
        if (it.id === 'ruler') showObj(ruler);
        if (it.id === 'block') showObj(block);
        if (it.id === 'balance') showObj(balance);
        if (it.id === 'beaker') showObj(beaker);
        ctx.setObservation(`${it.en} placed on granite bench.`, `${it.ne} बेन्चमा राखियो।`);
      });
      buildButtons([
        { label: 'Quick Assemble All', cls: 'primary', onClick: placeAll },
        { label: 'Weigh Block on Balance', cls: 'gold', onClick: () => { placeAll(); block.position.set(1.25, 0.39 + (0.65 * vals.h / 6) / 2, 0.05); ctx.playClink(); ctx.setObservation(`LCD reads ${vals.m.toFixed(1)} g!`, `तराजुमा ${vals.m.toFixed(1)} ग्राम देखियो!`); } }
      ]);
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 2. C8 BIODIVERSITY & MEDICINAL HERBS
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'biodiversity') {
      const specs = [
        { id: 'moss', name: 'Moss', grp: 'Non-flowering (Bryophyte)', x: -2.6, desc: 'Reproduces by spores; loves moist soil.' },
        { id: 'fern', name: 'Fern', grp: 'Non-flowering (Pteridophyte)', x: -1.3, desc: 'Fronds with sori spores under leaves.' },
        { id: 'marigold', name: 'Marigold', grp: 'Flowering (Angiosperm)', x: 0, desc: 'Seeds develop inside bright flowers.' },
        { id: 'tulsi', name: 'Tulsi', grp: 'Medicinal Herb', x: 1.3, desc: 'Holy basil — used for cough & immunity.' },
        { id: 'neem', name: 'Neem Twig', grp: 'Medicinal Tree', x: 2.6, desc: 'Natural antiseptic common in Rautahat.' }
      ];
      const trays = {};
      specs.forEach(s => {
        const tg = new THREE.Group(); tg.position.set(s.x, 0, 0);
        const tray = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 1.0), L.matteMat(0xf1f5f9, 0.4));
        tray.position.y = 0.04; tray.receiveShadow = true;
        const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.14, 16), L.matteMat(0x4a311e, 0.95));
        soil.position.y = 0.1;
        const plant = L.createBotanicalPlant(s.id); plant.position.y = 0.12;
        const lbl = L.labelSprite(s.name, '#143a7a', '#ebb91c', 0.65); lbl.position.set(0, 1.55, 0);
        tg.add(tray, soil, plant, lbl);
        trays[s.id] = prepHide(tg);
      });
      buildHTMLControls([], () => 'Non-flowering (Spores): Moss, Fern\nFlowering (Seeds): Marigold\nLocal Medicinal: Tulsi, Neem');
      setObs(['Specimen', 'Group', 'Note'], specs.map(s => [s.name, s.grp, s.desc]));
      registerRack(specs.map((s, i) => ({ id: s.id, en: `${s.name} Specimen`, ne: `${s.name} नमुना`, icon: String(i + 1), descEn: `Place ${s.name} tray.`, descNe: `${s.name} राख्नुहोस्।` })), it => {
        showObj(trays[it.id]);
        const s = specs.find(x => x.id === it.id);
        ctx.setObservation(`${s.name} (${s.grp}): ${s.desc}`, `${s.name}: ${s.grp}`);
      });
      buildButtons([{ label: 'Display All 5 Specimens', cls: 'primary', onClick: placeAll }, ...specs.map(s => ({ label: s.name, onClick: () => { showObj(trays[s.id]); ctx.setObservation(`${s.name}: ${s.grp} — ${s.desc}`, `${s.name}: ${s.grp}`); } }))]);
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 3. C8 FORCE & MOTION (Real Inclined Track + Steel Ball + Stopwatch)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'motion') {
      const rampBase = prepHide(new THREE.Group());
      const wedge = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.7, 0.9), L.woodMat()); wedge.position.set(2.1, 0.35, 0);
      const trackGrp = new THREE.Group(); trackGrp.position.set(-2.5, 0.14, 0);
      const board = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.1, 0.85), L.woodMat('#b57c42', '#6b4226'));
      board.position.set(2.6, 0, 0); board.castShadow = true; board.receiveShadow = true;
      const scale = L.createMeterScale(4.9, 100); scale.position.set(2.6, 0.055, 0.25);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.22, 28, 22), L.metalMat(0xe2e8f0, 0.1, 0.98));
      ball.position.set(4.8, 0.27, -0.08); ball.castShadow = true;
      trackGrp.add(board, scale, ball);
      rampBase.add(wedge, trackGrp);

      const lcd = L.makeLCDCanvas('0.00 s');
      const swBox = prepHide(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 0.35), L.castIronMat()));
      swBox.position.set(2.5, 0.225, 1.3);
      const swFace = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.3), new THREE.MeshBasicMaterial({ map: lcd.texture }));
      swFace.position.set(0, 0.02, 0.18); swBox.add(swFace);

      let rolling = false, rollTime = 0, rollDist = 4.8, theta = 20;
      const update = v => {
        theta = v.deg;
        trackGrp.rotation.z = (theta * Math.PI) / 180;
        wedge.scale.y = Math.max(0.25, Math.sin((theta * Math.PI) / 180) * 6.5);
        wedge.position.y = wedge.scale.y * 0.35;
        const a = 9.8 * Math.sin((theta * Math.PI) / 180) * (5 / 7);
        const tEst = Math.sqrt((2 * v.dist) / a);
        setObs(['Angle θ', 'Distance s', 'Time t', 'Acceleration a'], [[`${theta}°`, `${v.dist.toFixed(2)} m`, `${tEst.toFixed(2)} s`, `${a.toFixed(2)} m/s²`]]);
      };
      const vals = buildHTMLControls([
        { id: 'deg', label: 'Slope Angle (θ)', min: 6, max: 40, step: 1, value: 20, unit: '°' },
        { id: 'dist', label: 'Track Length (s)', min: 0.5, max: 2.0, step: 0.1, value: 1.0, unit: ' m' }
      ], v => {
        const a = 9.8 * Math.sin((v.deg * Math.PI) / 180) * (5 / 7);
        const tm = Math.sqrt((2 * v.dist) / a);
        return `a = (5/7) g sinθ = ${a.toFixed(2)} m/s²\nt = √(2s/a) = ${tm.toFixed(2)} s\nv_avg = ${(v.dist / tm).toFixed(2)} m/s`;
      }, update);
      update(vals);

      registerRack([
        { id: 'ramp', en: 'Wooden Inclined Ramp + Scale', ne: 'ढल्केको फल्याक र स्केल', icon: '1' },
        { id: 'sw', en: 'Digital Stopwatch', ne: 'डिजिटल स्टपवाच', icon: '2' }
      ], it => { if (it.id === 'ramp') showObj(rampBase); if (it.id === 'sw') showObj(swBox); });

      buildButtons([
        { label: 'Release Steel Sphere', cls: 'primary', onClick: () => { placeAll(); rolling = true; rollTime = 0; rollDist = 4.8; ctx.playClink(); } },
        { label: 'Reset Top', onClick: () => { rolling = false; rollTime = 0; ball.position.set(4.8, 0.27, -0.08); lcd.draw('0.00 s', 'STOPWATCH'); } }
      ]);

      extraAnim = dt => {
        if (!rolling) return;
        rollTime += dt;
        const a = 9.8 * Math.sin((theta * Math.PI) / 180) * (5 / 7);
        rollDist = 4.8 - 0.5 * a * rollTime * rollTime * 2.2;
        lcd.draw(`${rollTime.toFixed(2)} s`, 'STOPWATCH');
        if (rollDist <= 0.25) { rollDist = 0.25; rolling = false; ctx.playSuccess(); ctx.setObservation(`Reached bottom in ${rollTime.toFixed(2)} s (a = ${a.toFixed(2)} m/s²)!`, `तल पुग्ने समय: ${rollTime.toFixed(2)} s`); }
        ball.position.set(rollDist, 0.27, -0.08);
        ball.rotation.z += dt * 7;
      };
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 4. C8 LIQUID & ATMOSPHERIC PRESSURE
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'pressure') {
      const bottle = prepHide(L.createBeaker({ radius: 0.62, height: 2.35, color: 0x0284c7, fill: 0.88, label: 'DEPTH h', ml: 1000 }));
      bottle.position.set(-1.9, 0, 0);
      const tray = prepHide(new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 1.8), L.metalMat(0x64748b, 0.35, 0.7)));
      tray.position.set(0.1, 0.07, 0); tray.receiveShadow = true;
      const ruler = prepHide(L.createMeterScale(3.6, 50)); ruler.position.set(0.3, 0.14, 0.7);

      const nozzles = [0.6, 1.25, 1.9].map(y => {
        const n = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 12), L.rubberMat(0xef4444));
        n.rotation.z = Math.PI / 2; n.position.set(-1.26, y, 0); g.add(n); n.visible = false; return n;
      });
      const jets = [0.6, 1.25, 1.9].map(h => {
        const pts = [];
        const range = 3.1 * Math.sqrt((2.2 - h + 0.15) / 1.75);
        for (let k = 0; k <= 18; k++) { const f = k / 18; pts.push(new THREE.Vector3(-1.2 + f * range, h * (1 - f * f), 0)); }
        const j = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.042, 8, false), L.liquidMat(0x38bdf8, 0.84));
        j.visible = false; g.add(j); return j;
      });
      // Inverted air-pressure glass
      const airGlass = prepHide(new THREE.Group()); airGlass.position.set(2.9, 0.85, -0.3);
      const ag = L.createBeaker({ radius: 0.34, height: 0.78, color: 0x0ea5e9, fill: 0.82, label: 'AIR', ml: 150 });
      ag.rotation.x = Math.PI; ag.position.y = 0.78;
      const card = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.03, 0.84), L.matteMat(0xfef08a, 0.8));
      airGlass.add(ag, card);

      const update = v => {
        setObs(['Hole Depth h', 'P = hρg (Pa)', 'Jet Range'], [
          ['0.10 m (Top)', `${(0.1 * v.rho * 9.8).toFixed(0)} Pa`, 'Shortest'],
          ['0.20 m (Mid)', `${(0.2 * v.rho * 9.8).toFixed(0)} Pa`, 'Medium'],
          ['0.30 m (Bot)', `${(0.3 * v.rho * 9.8).toFixed(0)} Pa`, 'Farthest']
        ]);
      };
      const vals = buildHTMLControls([{ id: 'rho', label: 'Liquid Density (ρ)', min: 700, max: 1400, step: 50, value: 1000, unit: ' kg/m³' }],
        v => `Top P = ${(0.1 * v.rho * 9.8).toFixed(0)} Pa\nMid P = ${(0.2 * v.rho * 9.8).toFixed(0)} Pa\nBot P = ${(0.3 * v.rho * 9.8).toFixed(0)} Pa\nAir Pressure ≈ 101,325 Pa`, update);
      update(vals);

      registerRack([
        { id: 'tray', en: 'Catch Tray', ne: 'पानी थाप्ने ट्रे', icon: '1' },
        { id: 'bottle', en: 'Tall Perforated Bottle', ne: '३ प्वाल भएको बोतल', icon: '2' },
        { id: 'ruler', en: 'Range Scale', ne: 'दूरी स्केल', icon: '3' },
        { id: 'air', en: 'Inverted Air-Pressure Glass', ne: 'वायुमण्डलीय चाप गिलास', icon: '4' }
      ], it => {
        if (it.id === 'tray') showObj(tray);
        if (it.id === 'bottle') { showObj(bottle); nozzles.forEach(n => n.visible = true); }
        if (it.id === 'ruler') showObj(ruler);
        if (it.id === 'air') showObj(airGlass);
      });
      buildButtons([
        { label: 'Unseal All 3 Holes', cls: 'primary', onClick: () => { placeAll(); jets.forEach(j => j.visible = true); nozzles.forEach(n => n.visible = false); ctx.playPourSound(); ctx.setObservation('Bottom hole shoots farthest — P = hρg!', 'तल्लो प्वालबाट पानी टाढा गयो!'); } },
        { label: 'Seal Holes', onClick: () => { jets.forEach(j => j.visible = false); nozzles.forEach(n => n.visible = true); } }
      ]);
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 5. C8 HEAT (Real Bunsen Burner + Tripod + Thermometer + Ball & Ring)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'heat') {
      const tripod = prepHide(L.createTripodStand()); tripod.position.set(-1.35, 0, 0);
      const burner = prepHide(L.createBunsenBurner()); burner.position.set(-1.35, 0, 0);
      const beaker = prepHide(L.createBeaker({ radius: 0.44, height: 0.92, color: 0x38bdf8, fill: 0.65, label: 'H₂O 250 mL' }));
      beaker.position.set(-1.35, 1.08, 0);
      const thermo = prepHide(L.createThermometer()); thermo.position.set(-1.35, 1.15, 0);

      const brStand = prepHide(L.createRetortStand(2.1)); brStand.position.set(1.5, 0, 0);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 12, 28), L.brassMat());
      ring.rotation.x = Math.PI / 2; ring.position.set(1.9, 1.43, -0.2); prepHide(ring);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.275, 28, 22), L.brassMat());
      ball.position.set(1.9, 0.72, -0.2); ball.castShadow = true; prepHide(ball);

      let lit = false;
      const update = v => {
        thermo.userData.setTemp(v.temp);
        burner.userData.flame.visible = lit || v.temp > 30;
        const sc = 1 + (v.temp - 25) * 0.0028;
        ball.scale.setScalar(sc);
        ball.userData.baseY = v.temp > 52 ? 1.74 : 0.72;
        if (ball.visible) ball.position.y = ball.userData.baseY;
        ball.material.color.setHex(v.temp > 60 ? 0xe05d22 : 0xd4a028);
        setObs(['Temp', 'Thermal Expansion', 'Ball vs Ring'], [[`${v.temp}°C`, `+${((v.temp - 25) * 0.019).toFixed(2)} mm`, v.temp > 52 ? 'Expanded — Stuck!' : 'Passes through']]);
      };
      const vals = buildHTMLControls([{ id: 'temp', label: 'Temperature', min: 20, max: 100, step: 2, value: 25, unit: '°C' }],
        v => `T = ${v.temp}°C\nBall: ${v.temp > 52 ? 'EXPANDED (blocked)' : 'FITS through ring'}\nΔL = α · L₀ · ΔT`, update);
      update(vals);

      registerRack([
        { id: 'tripod', en: 'Tripod Stand + Wire Gauze', ne: 'ट्राइपड स्ट्यान्ड', icon: '1' },
        { id: 'burner', en: 'Bunsen Burner', ne: 'बुन्सेन बर्नर', icon: '2' },
        { id: 'beaker', en: 'Pyrex Water Beaker', ne: 'पानी भएको बिकर', icon: '3' },
        { id: 'thermo', en: 'Lab Thermometer', ne: 'प्रयोगशाला थर्मोमिटर', icon: '4' },
        { id: 'ballring', en: 'Brass Ball & Ring', ne: 'पित्तलको बल र रिङ', icon: '5' }
      ], it => {
        if (it.id === 'tripod') showObj(tripod);
        if (it.id === 'burner') showObj(burner);
        if (it.id === 'beaker') showObj(beaker);
        if (it.id === 'thermo') showObj(thermo);
        if (it.id === 'ballring') { showObj(brStand); showObj(ring); showObj(ball); }
      });

      buildButtons([
        { label: 'Quick Assemble All', cls: 'primary', onClick: placeAll },
        { label: 'Ignite & Heat (95°C)', cls: 'danger', onClick: () => { placeAll(); lit = true; ctx.playFlameSound(); const inp = document.querySelector('#dynamic-sliders-wrap input'); inp.value = 95; inp.dispatchEvent(new Event('input')); } },
        { label: 'Cool Down (25°C)', onClick: () => { lit = false; const inp = document.querySelector('#dynamic-sliders-wrap input'); inp.value = 25; inp.dispatchEvent(new Event('input')); } }
      ]);
      extraAnim = () => {
        if (burner.userData.flame.visible) {
          burner.userData.flame.scale.set(1 + Math.sin(t * 28) * 0.08, 1 + Math.cos(t * 34) * 0.12, 1);
          t += 0.016;
        }
      };
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 6. C8 LIGHT (Real Plane / Concave / Convex Mirror + True XZ Rays)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'mirrors') {
      const mPlane = prepHide(L.createCurvedMirror('plane')); mPlane.position.set(0.9, 0, 0);
      const mConcave = prepHide(L.createCurvedMirror('concave')); mConcave.position.set(0.9, 0, 0);
      const mConvex = prepHide(L.createCurvedMirror('convex')); mConvex.position.set(0.9, 0, 0);
      const raysGrp = prepHide(new THREE.Group());
      const rayInMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      const rayOutMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const normMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8 });
      const fMarker = prepHide(new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), new THREE.MeshBasicMaterial({ color: 0xf97316 })));
      fMarker.position.set(-0.4, 1.05, 0);
      const fLbl = L.labelSprite('Focus F', '#9a3412', '#fef08a', 0.55); fLbl.position.set(-0.4, 1.38, 0); prepHide(fLbl);

      function beam(p1, p2, mat) {
        const a = new THREE.Vector3(...p1), b = new THREE.Vector3(...p2);
        const d = new THREE.Vector3().subVectors(b, a);
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, d.length(), 8), mat);
        m.position.copy(a).addScaledVector(d, 0.5);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
        raysGrp.add(m);
      }
      let mode = 'Plane';
      let activeAng = 40;
      let mirrorPlaced = false;
      let rayPlaced = false;
      function rebuildRays() {
        while (raysGrp.children.length) raysGrp.remove(raysGrp.children[0]);
        mPlane.visible = mConcave.visible = mConvex.visible = false;
        if (mirrorPlaced) {
          if (mode === 'Plane') mPlane.visible = true;
          else if (mode === 'Concave') mConcave.visible = true;
          else mConvex.visible = true;
        }
        if (mode === 'Plane') {
          fMarker.visible = fLbl.visible = false;
          const rad = (activeAng * Math.PI) / 180;
          beam([-2.4, 1.05, 0], [0.9, 1.05, 0], normMat);
          beam([0.9 - Math.cos(rad) * 2.8, 1.05, -Math.sin(rad) * 2.8], [0.9, 1.05, 0], rayInMat);
          beam([0.9, 1.05, 0], [0.9 - Math.cos(rad) * 2.8, 1.05, Math.sin(rad) * 2.8], rayOutMat);
        } else if (mode === 'Concave') {
          fMarker.visible = fLbl.visible = rayPlaced;
          fMarker.position.set(-0.55, 1.05, 0); fLbl.position.set(-0.55, 1.38, 0);
          beam([-2.4, 1.05, 0], [0.85, 1.05, 0], normMat);
          // Render parallel rays in the XY plane so student camera sees converging rays vividly!
          [-0.48, 0.48].forEach(dy => {
            beam([-2.4, 1.05 + dy, 0], [0.82, 1.05 + dy, 0], rayInMat);
            beam([0.82, 1.05 + dy, 0], [-1.7, 1.05 - dy * 0.85, 0], rayOutMat);
          });
        } else {
          fMarker.visible = fLbl.visible = rayPlaced;
          fMarker.position.set(2.2, 1.05, 0); fLbl.position.set(2.2, 1.38, 0);
          beam([-2.4, 1.05, 0], [0.95, 1.05, 0], normMat);
          [-0.46, 0.46].forEach(dy => {
            beam([-2.4, 1.05 + dy, 0], [0.92, 1.05 + dy, 0], rayInMat);
            beam([0.92, 1.05 + dy, 0], [-1.6, 1.05 + dy * 2.45, 0], rayOutMat);
            beam([0.92, 1.05 + dy, 0], [2.2, 1.05, 0], normMat);
          });
        }
      }
      const update = v => {
        activeAng = v.ang;
        rebuildRays();
        setObs(['Mirror', '∠i', '∠r'], [[mode, `${v.ang}°`, `${v.ang}°`]]);
      };
      const vals = buildHTMLControls([{ id: 'ang', label: 'Incident Angle ∠i (Plane)', min: 10, max: 75, step: 5, value: 40, unit: '°' }],
        v => `Mirror: ${mode}\n∠i = ${v.ang}°  |  ∠r = ${v.ang}°\nLaw of Reflection Verified!`, update);
      update(vals);

      registerRack([
        { id: 'mirror', en: 'Optical Mirror on Stand', ne: 'ऐना स्ट्यान्डसहित', icon: '1' },
        { id: 'ray', en: 'Laser Ray Box & Normal', ne: 'किरण बाकस र अभिलम्ब', icon: '2' }
      ], it => {
        if (it.id === 'mirror') { mirrorPlaced = true; showObj(mode === 'Plane' ? mPlane : mode === 'Concave' ? mConcave : mConvex); }
        if (it.id === 'ray') { rayPlaced = true; showObj(raysGrp); rebuildRays(); }
      });
      buildButtons([
        { label: 'Plane Mirror', cls: 'primary', onClick: () => { placeAll(); mode = 'Plane'; rebuildRays(); ctx.setObservation('Plane mirror: ∠i = ∠r verified!', 'समतल ऐना: ∠i = ∠r!'); } },
        { label: 'Concave Mirror', onClick: () => { placeAll(); mode = 'Concave'; rebuildRays(); ctx.setObservation('Concave mirror converges parallel rays at Focus F.', 'अवतल ऐनाले किरण एकत्रित गर्छ।'); } },
        { label: 'Convex Mirror', onClick: () => { placeAll(); mode = 'Convex'; rebuildRays(); ctx.setObservation('Convex mirror diverges rays from virtual Focus F.', 'उत्तल ऐनाले किरण छर्छ।'); } }
      ]);
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 7. C8 ELECTRICITY (Battery + Bulbs + Wires + Electromagnet)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'circuits') {
      const batt = prepHide(new THREE.Group()); batt.position.set(-2.3, 0, 0);
      const bBody = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.72, 0.65), L.matteMat(0x143a7a, 0.4)); bBody.position.y = 0.36; bBody.castShadow = true;
      const termR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 12), L.matteMat(0xdc2626)); termR.position.set(0.28, 0.76, 0);
      const termB = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 12), L.matteMat(0x0f172a)); termB.position.set(-0.28, 0.76, 0);
      const lblB = L.labelSprite('6V DC', '#0e2857', '#ebb91c', 0.55); lblB.position.set(0, 0.38, 0.36);
      batt.add(bBody, termR, termB, lblB);

      const makeBulb = (x, z) => {
        const bg = new THREE.Group(); bg.position.set(x, 0, z);
        const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.24, 20), L.brassMat()); sock.position.y = 0.12;
        const basePad = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.68), L.woodMat()); basePad.position.y = 0.03;
        const fil = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 14), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.4 }));
        fil.position.y = 0.4;
        const glass = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 18), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.9, roughness: 0.12, transparent: true, opacity: 0.85 }));
        glass.position.y = 0.44;
        bg.add(basePad, sock, fil, glass); bg.userData.glass = glass; bg.userData.fil = fil;
        return prepHide(bg);
      };
      const b1 = makeBulb(-0.25, -0.58); const b2 = makeBulb(-0.25, 0.58);
      const wiresGrp = prepHide(new THREE.Group());
      wiresGrp.add(
        L.createWire([[-2.02, 0.78, 0], [-1.3, 0.25, -0.58], [-0.5, 0.12, -0.58]], 0xdc2626),
        L.createWire([[-0.0, 0.12, -0.58], [0.28, 0.12, 0], [0.0, 0.12, 0.58]], 0x16a34a),
        L.createWire([[-0.5, 0.12, 0.58], [-1.45, 0.25, 0.58], [-2.58, 0.78, 0]], 0x0f172a),
        L.createWire([[-2.02, 0.78, -0.04], [0.55, 0.18, -0.88], [1.3, 0.35, -0.5]], 0xdc2626, 0.02),
        L.createWire([[2.55, 0.35, -0.5], [1.4, 0.1, 1.0], [-2.58, 0.78, 0.04]], 0x0f172a, 0.02)
      );
      const coil = prepHide(L.createSolenoidCoil(16)); coil.position.set(1.9, 0.85, 0);
      const nail = prepHide(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.0, 18), L.metalMat(0x94a3b8, 0.25, 0.94)));
      nail.rotation.z = Math.PI / 2; nail.position.set(1.9, 0.85, 0);
      const clips = [0, 1, 2].map(i => {
        const c = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.015, 6, 12), L.metalMat(0xe2e8f0));
        c.position.set(1.6 + i * 0.3, 0.04, 0.75); prepHide(c); return c;
      });

      registerRack([
        { id: 'batt', en: '6V DC Battery Pack', ne: '६V ब्याट्री', icon: '1' },
        { id: 'bulbs', en: '2 Filament Bulbs & Holders', ne: '२ बल्व होल्डरसहित', icon: '2' },
        { id: 'coil', en: 'Iron Nail + Copper Solenoid', ne: 'फलामे किला र क्वाइल', icon: '3' }
      ], it => {
        if (it.id === 'batt') showObj(batt);
        if (it.id === 'bulbs') { showObj(b1); showObj(b2); showObj(wiresGrp); }
        if (it.id === 'coil') { showObj(coil); showObj(nail); clips.forEach(showObj); }
      });

      buildHTMLControls([], () => 'Series: R = R₁+R₂ (dimmer)\nParallel: full 6V each (brighter)\nCopper/Iron = Conductor | Plastic = Insulator');
      setObs(['Mode', 'Result'], [['Series', 'Dimmer'], ['Parallel', 'Full Brightness'], ['Plastic', 'No glow'], ['Electromagnet', 'Lifts clips']]);
      buildButtons([
        { label: 'Series', onClick: () => { placeAll(); b1.userData.glass.material.emissiveIntensity = 0.38; b2.userData.glass.material.emissiveIntensity = 0.38; b1.userData.fil.material.emissiveIntensity = 0.7; b2.userData.fil.material.emissiveIntensity = 0.7; clips.forEach(c => c.position.y = 0.04); ctx.setObservation('Series: bulbs share voltage (dimmer).', 'श्रेणीक्रममा बल्व मधुरो बल्छन्।'); } },
        { label: 'Parallel', cls: 'primary', onClick: () => { placeAll(); b1.userData.glass.material.emissiveIntensity = 1.6; b2.userData.glass.material.emissiveIntensity = 1.6; b1.userData.fil.material.emissiveIntensity = 2.4; b2.userData.fil.material.emissiveIntensity = 2.4; ctx.setObservation('Parallel: both bulbs get full 6V!', 'समानान्तरमा दुवै चहकिलो बल्छन्!'); } },
        { label: 'Insulator', onClick: () => { placeAll(); b1.userData.glass.material.emissiveIntensity = 0; b2.userData.glass.material.emissiveIntensity = 0; b1.userData.fil.material.emissiveIntensity = 0; b2.userData.fil.material.emissiveIntensity = 0; ctx.setObservation('Insulator blocks current.', 'कुचालकले करेन्ट रोक्छ।'); } },
        { label: 'Energize Magnet', cls: 'gold', onClick: () => { placeAll(); clips.forEach((c, i) => { c.position.y = 0.7; c.position.z = 0.06; c.position.x = 1.65 + i * 0.25; }); ctx.playSuccess(); ctx.setObservation('Electromagnet ON — paperclips pulled up!', 'विद्युत चुम्बकले पेपरक्लिप तान्यो!'); } }
      ]);
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 8. C8 SEPARATION (Clamped Funnel, Real Tripod+Distillation+Condenser)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'separation') {
      const filtStand = prepHide(L.createRetortStand(2.05)); filtStand.position.set(-2.95, 0, 0.15);
      const filtBeaker = prepHide(L.createBeaker({ radius: 0.44, height: 0.88, color: 0x92400e, fill: 0.48, label: 'FILTRATE' }));
      filtBeaker.position.set(-2.55, 0, -0.05);
      const funnelGrp = prepHide(new THREE.Group()); funnelGrp.position.set(-2.55, 1.38, -0.05);
      const funnel = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.56, 28, 1, true), L.glassMat(0xe0f2fe, 0.55));
      funnel.rotation.x = Math.PI;
      const fPaper = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.48, 24, 1, true), L.matteMat(0xf8fafc, 0.95));
      fPaper.rotation.x = Math.PI; fPaper.position.y = 0.03;
      const fStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.36, 12), L.glassMat(0xe0f2fe, 0.65));
      fStem.position.y = -0.44;
      funnelGrp.add(funnel, fPaper, fStem);

      const distTripod = prepHide(L.createTripodStand()); distTripod.position.set(-0.55, 0, 0);
      const distBurner = prepHide(L.createBunsenBurner()); distBurner.position.set(-0.55, 0, 0);
      const distFlask = prepHide(L.createConicalFlask({ radius: 0.5, height: 1.15, color: 0x0ea5e9, fill: 0.65, label: 'SALT H₂O' }));
      distFlask.position.set(-0.55, 1.08, 0);
      const dStop = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.16, 18), L.rubberMat());
      dStop.position.set(0, 1.18, 0); distFlask.add(dStop);
      const bendPipe = prepHide(L.createWire([[-0.55, 2.24, 0], [-0.55, 2.48, 0], [-0.1, 2.42, 0], [0.1, 2.0, 0]], 0xe2e8f0, 0.035));
      const cStand = prepHide(L.createRetortStand(2.2)); cStand.position.set(0.65, 0, -0.15);
      const condenser = prepHide(L.createLiebigCondenser()); condenser.position.set(0.95, 1.56, 0);
      const collect = prepHide(L.createBeaker({ radius: 0.36, height: 0.78, color: 0x7dd3fc, fill: 0.28, label: 'PURE H₂O' }));
      collect.position.set(2.05, 0, 0);

      const chromBeaker = prepHide(L.createBeaker({ radius: 0.38, height: 1.1, color: 0x7dd3fc, fill: 0.2, label: 'SOLVENT' }));
      chromBeaker.position.set(3.2, 0, 0);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.96, 10), L.woodMat());
      rod.rotation.z = Math.PI / 2; rod.position.y = 1.16;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.1, 0.025), L.matteMat(0xffffff, 0.92)); strip.position.y = 0.62;
      const bBlue = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.1, 0.032), L.matteMat(0x2563eb)); bBlue.position.y = 0.42;
      const bYel = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.1, 0.032), L.matteMat(0xeab308)); bYel.position.y = 0.32;
      const bRed = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.1, 0.032), L.matteMat(0xef4444)); bRed.position.y = 0.22;
      chromBeaker.add(rod, strip, bBlue, bYel, bRed);

      registerRack([
        { id: 'filt', en: 'Filter Funnel + Muddy Beaker', ne: 'फिल्टर फनेल र बिकर', icon: '1' },
        { id: 'dist', en: 'Distillation Flask + Liebig Condenser', ne: 'आसवन फ्लास्क र कन्डेन्सर', icon: '2' },
        { id: 'chrom', en: 'Chromatography Strip + Jar', ne: 'क्रोमाटोग्राफी पेपर', icon: '3' }
      ], it => {
        if (it.id === 'filt') { showObj(filtStand); showObj(filtBeaker); showObj(funnelGrp); }
        if (it.id === 'dist') { showObj(distTripod); showObj(distBurner); showObj(distFlask); showObj(bendPipe); showObj(cStand); showObj(condenser); showObj(collect); }
        if (it.id === 'chrom') showObj(chromBeaker);
      });
      buildHTMLControls([], () => 'Filtration → Insoluble mud\nLiebig Distillation → Pure water\nChromatography → Rf = d_pigment / d_solvent');
      buildButtons([
        { label: 'Run Filtration', cls: 'primary', onClick: () => { placeAll(); filtBeaker.userData.liq.material.color.setHex(0xbae6fd); ctx.playPourSound(); ctx.setObservation('Clear filtrate collected through filter paper!', 'सफा पानी छानिएर जम्मा भयो!'); } },
        { label: 'Run Distillation', onClick: () => { placeAll(); distBurner.userData.flame.visible = true; collect.userData.liq.material.color.setHex(0xe0f2fe); ctx.playBubbleSound(); ctx.setObservation('Steam condensed in Liebig condenser → Pure water!', 'कन्डेन्सरबाट शुद्ध पानी बन्यो!'); } },
        { label: 'Run Chromatography', cls: 'gold', onClick: () => { placeAll(); bBlue.position.y = 0.96; bYel.position.y = 0.68; bRed.position.y = 0.4; ctx.setObservation('Black ink separated into Blue, Yellow, Red bands!', 'मसी नीलो, पहेंलो र रातो रङमा छुटियो!'); } }
      ]);
      extraAnim = dt => {
        if (distBurner.userData.flame.visible) {
          t += dt;
          distBurner.userData.flame.scale.set(1 + Math.sin(t * 26) * 0.08, 1 + Math.cos(t * 32) * 0.12, 1);
        }
      };
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 9. C8 ACIDS, BASES & SALTS (Wooden Rack + 3 Borosilicate Test Tubes)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'acids_bases') {
      const rack = prepHide(L.createTestTubeRack(3, 0.85)); rack.position.set(0, 0, 0);
      const tLemon = prepHide(L.createTestTube({ color: 0xfde047, fill: 0.62 })); tLemon.position.set(-0.85, 0.1, 0);
      const tSoap = prepHide(L.createTestTube({ color: 0xe0f2fe, fill: 0.62 })); tSoap.position.set(0, 0.1, 0);
      const tSalt = prepHide(L.createTestTube({ color: 0xf8fafc, fill: 0.62 })); tSalt.position.set(0.85, 0.1, 0);
      const ls = [
        L.labelSprite('Lemon (Acid)', '#b42318', '#fde68a', 0.62),
        L.labelSprite('Soap (Base)', '#143a7a', '#7dd3fc', 0.62),
        L.labelSprite('Salt (Neutral)', '#334155', '#e2e8f0', 0.62)
      ];
      ls.forEach((sp, i) => { sp.position.set([-0.85, 0, 0.85][i], 1.56, 0.1); prepHide(sp); });

      registerRack([
        { id: 'rack', en: 'Wooden Test-Tube Rack', ne: 'काठको टेस्ट ट्युब र्याक', icon: '1' },
        { id: 'tubes', en: 'Lemon, Soap & Salt Tubes', ne: '३ नमुना टेस्ट ट्युब', icon: '2' }
      ], it => {
        if (it.id === 'rack') showObj(rack);
        if (it.id === 'tubes') { showObj(tLemon); showObj(tSoap); showObj(tSalt); ls.forEach(showObj); }
      });
      buildHTMLControls([], () => 'Citric Acid (Lemon): pH ≈ 2.3\nSoap Water (Base): pH ≈ 9.5\nNaCl Solution: pH = 7.0\nOpen Theory & Viva for real RDKit indicator structures!');
      setObs(['Sample', 'Litmus', 'Methyl Orange', 'Phenolphthalein'], [
        ['Lemon Juice', 'Blue → Red', 'Red/Pink', 'Colorless'],
        ['Soap Water', 'Red → Blue', 'Yellow', 'Bright Pink'],
        ['Salt Solution', 'No change', 'Orange', 'Colorless']
      ]);
      buildButtons([
        { label: 'Dip Litmus', onClick: () => { placeAll(); tLemon.userData.setColor(0xef4444); tSoap.userData.setColor(0x2563eb); tSalt.userData.setColor(0xe2e8f0); ctx.setObservation('Litmus: Acid → Red, Base → Blue!', 'अम्ल रातो, क्षार नीलो!'); } },
        { label: 'Methyl Orange', cls: 'gold', onClick: () => { placeAll(); tLemon.userData.setColor(0xf43f5e); tSoap.userData.setColor(0xeab308); tSalt.userData.setColor(0xf97316); ctx.setObservation('Methyl Orange: Acid → Pink/Red, Base → Yellow!', 'मिथाइल अरेन्ज: अम्ल रातो, क्षार पहेंलो!'); } },
        { label: 'Phenolphthalein', cls: 'primary', onClick: () => { placeAll(); tLemon.userData.setColor(0xfef9c3); tSoap.userData.setColor(0xec4899); tSalt.userData.setColor(0xf8fafc); ctx.playSuccess(); ctx.setObservation('Phenolphthalein turns Soap Water BRIGHT PINK!', 'साबुन पानी गुलाबी भयो!'); } }
      ]);
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 10. C9 VERNIER CALIPERS & MICROMETER SCREW GAUGE (Exact Jaw Math!)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'vernier') {
      const vc = prepHide(L.createVernierCaliper()); vc.position.set(-0.55, 0.42, -0.15);
      // Unit-radius cylinder scaled dynamically to fit flush between fixed (-1.98) & moving jaw
      const cyl = prepHide(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.55, 32), L.brassMat()));
      cyl.rotation.x = Math.PI / 2; cyl.castShadow = true;
      const sgStand = prepHide(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 0.72), L.woodMat()));
      sgStand.position.set(2.05, 0.07, 0.85);
      const sg = prepHide(L.createScrewGauge()); sg.position.set(1.8, 0.52, 0.85); sg.scale.setScalar(0.8);

      const update = v => {
        const gap = v.dia * 0.48;
        vc.userData.slider.position.x = -1.68 + gap;
        cyl.scale.set(gap / 2, 1, gap / 2);
        cyl.userData.baseY = vc.position.y + 0.46;
        cyl.position.set(vc.position.x - 1.98 + gap / 2, cyl.userData.baseY, vc.position.z);
        sg.userData.thimble.rotation.x = v.dia * 4;
        const msr = Math.floor(v.dia * 10) / 10;
        const vsr = Math.round((v.dia - msr) * 100);
        setObs(['Instrument', 'MSR', 'VSR', 'Total'], [['Vernier (LC 0.01 cm)', `${msr.toFixed(1)} cm`, `${vsr}`, `${v.dia.toFixed(2)} cm`]]);
      };
      const vals = buildHTMLControls([{ id: 'dia', label: 'Cylinder Diameter', min: 1.0, max: 4.5, step: 0.01, value: 2.34, unit: ' cm' }],
        v => { const msr = Math.floor(v.dia * 10) / 10; const vsr = Math.round((v.dia - msr) * 100); return `LC = 0.01 cm (Vernier) | 0.01 mm (Screw)\nMSR = ${msr.toFixed(1)} cm | VSR = ${vsr}\nReading = ${v.dia.toFixed(2)} cm`; }, update);
      update(vals);

      registerRack([
        { id: 'vc', en: 'Steel Vernier Calipers', ne: 'स्टिल भर्नियर क्यालिपर्स', icon: '1' },
        { id: 'cyl', en: 'Brass Test Cylinder', ne: 'पित्तलको बेलना', icon: '2' },
        { id: 'sg', en: 'Micrometer Screw Gauge', ne: 'माइक्रोमिटर स्क्रु गेज', icon: '3' }
      ], it => { if (it.id === 'vc') showObj(vc); if (it.id === 'cyl') showObj(cyl); if (it.id === 'sg') { showObj(sgStand); showObj(sg); } });
      buildButtons([{ label: 'Quick Assemble All', cls: 'primary', onClick: placeAll }]);
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 11. C9 CLASSIFICATION SPECIMENS (Detailed Amoeba, Hydra, Earthworm, Fish)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'specimens') {
      const specs = [
        { id: 'amoeba', name: 'Amoeba', x: -2.4, phylum: 'Protozoa · Pseudopodia' },
        { id: 'hydra', name: 'Hydra', x: -0.8, phylum: 'Coelenterata · Tentacles & Bud' },
        { id: 'worm', name: 'Earthworm', x: 0.8, phylum: 'Annelida · 20 Segments & Clitellum' },
        { id: 'fish', name: 'Fish (Rohu)', x: 2.4, phylum: 'Chordata · Scales, Fins, Gills' }
      ];
      const jars = {};
      specs.forEach(s => {
        const j = L.createBeaker({ radius: 0.44, height: 1.5, color: 0xe0f2fe, fill: 0.86, label: 'FORMALIN', ml: 500 });
        j.position.set(s.x, 0, 0);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.12, 24), L.castIronMat()); cap.position.y = 1.54;
        const org = L.createOrganism(s.id); org.position.y = 0.72;
        const lbl = L.labelSprite(s.name, '#143a7a', '#ebb91c', 0.65); lbl.position.set(0, 1.9, 0);
        j.add(cap, org, lbl);
        j.userData.org = org;
        jars[s.id] = prepHide(j);
      });
      registerRack(specs.map((s, i) => ({ id: s.id, en: `${s.name} Jar`, ne: `${s.name} जार`, icon: String(i + 1) })), it => {
        showObj(jars[it.id]);
        const s = specs.find(x => x.id === it.id);
        ctx.setObservation(`${s.name}: ${s.phylum}`, `${s.name}: ${s.phylum}`);
      });
      buildHTMLControls([], () => 'Inspect detailed invertebrate & vertebrate anatomy inside formalin jars.');
      buildButtons([{ label: 'Display All 4 Jars', cls: 'primary', onClick: placeAll }, ...specs.map(s => ({ label: s.name, onClick: () => { showObj(jars[s.id]); ctx.setObservation(`${s.name} — ${s.phylum}`, `${s.name} — ${s.phylum}`); } }))]);
      extraAnim = dt => {
        t += dt;
        Object.values(jars).forEach((j, i) => {
          if (j.visible && j.userData.org) j.userData.org.rotation.y += dt * (0.45 + i * 0.08);
        });
      };
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 12–26. Clean PBR Upgrades for Remaining Practicals
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'tissues') {
      const mkBase = (x, label) => {
        const bg = new THREE.Group(); bg.position.set(x, 0, 0);
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.12, 0.9), L.castIronMat()); plinth.position.y = 0.06;
        const lbl = L.labelSprite(label, '#0e2857', '#ebb91c', 0.55); lbl.position.set(0, 2.02, 0);
        bg.add(plinth, lbl);
        return bg;
      };
      const xylem = prepHide(mkBase(-2.4, 'Xylem'));
      [-0.18, 0.0, 0.18].forEach((dx, k) => {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.55, 18, 1, true), L.liquidMat(0x0284c7, 0.88));
        p.position.set(dx, 0.9, k === 1 ? 0.12 : -0.05);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 8, 18), L.matteMat(0xe0f2fe));
        ring.rotation.x = Math.PI / 2; ring.position.set(dx, 1.67, k === 1 ? 0.12 : -0.05);
        const r2 = ring.clone(); r2.position.y = 0.9;
        xylem.add(p, ring, r2);
      });
      const phloem = prepHide(mkBase(-1.2, 'Phloem'));
      const sieve = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.55, 20), L.matteMat(0x16a34a, 0.48)); sieve.position.y = 0.9;
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.06, 20), L.matteMat(0xfef08a, 0.55)); plate.position.y = 1.25;
      const comp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.45, 14), L.matteMat(0x4ade80, 0.5)); comp.position.set(0.28, 0.88, 0.08);
      phloem.add(sieve, plate, comp);
      const epith = prepHide(mkBase(0, 'Epithelial'));
      for (let i = 0; i < 9; i++) {
        const cell = new THREE.Group();
        cell.position.set(((i % 3) - 1) * 0.28, 0.72, (Math.floor(i / 3) - 1) * 0.25);
        cell.add(new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.48, 0.22), L.matteMat(0xf59e0b, 0.52)));
        const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), L.matteMat(0x7c3aed)); nuc.position.set(0, 0.06, 0.11);
        cell.add(nuc); epith.add(cell);
      }
      const muscle = prepHide(mkBase(1.2, 'Muscle'));
      for (let i = 0; i < 4; i++) {
        const fy = 0.48 + i * 0.34;
        const f = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.9, 16), L.matteMat(0xdc2626, 0.45));
        f.rotation.z = Math.PI / 2; f.position.y = fy;
        muscle.add(f);
        [-0.3, -0.1, 0.1, 0.3].forEach(sx => {
          const band = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.106, 0.05, 16), L.matteMat(0x7f1d1d, 0.6));
          band.rotation.z = Math.PI / 2; band.position.set(sx, fy, 0);
          muscle.add(band);
        });
      }
      const neuron = prepHide(mkBase(2.4, 'Neuron'));
      const soma = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), L.matteMat(0x7c3aed, 0.4)); soma.position.y = 0.62;
      const nNuc = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), L.matteMat(0xfef08a)); nNuc.position.set(0, 0.62, 0.18);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        neuron.add(L.createWire([[0, 0.62, 0], [Math.cos(a) * 0.32, 0.56 + Math.sin(a) * 0.25, Math.sin(a) * 0.22]], 0xa78bfa, 0.022));
      }
      const axon = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.05, 10), L.matteMat(0xc4b5fd)); axon.position.y = 1.25;
      [0.95, 1.25, 1.55].forEach(my => {
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.2, 14), L.matteMat(0x38bdf8, 0.35)); sh.position.y = my;
        neuron.add(sh);
      });
      neuron.add(soma, nNuc, axon);
      registerRack([
        { id: 'xylem', en: 'Xylem Vessels', ne: 'जाइलम', icon: '1' },
        { id: 'phloem', en: 'Phloem Sieve Tubes', ne: 'फ्लोएम', icon: '2' },
        { id: 'epith', en: 'Epithelial Sheet', ne: 'एपिथेलियल', icon: '3' },
        { id: 'muscle', en: 'Striated Muscle Fibers', ne: 'मांसपेशी तन्तु', icon: '4' },
        { id: 'neuron', en: 'Neuron (Nerve Cell)', ne: 'स्नायु कोष', icon: '5' }
      ], it => { showObj({ xylem, phloem, epith, muscle, neuron }[it.id]); });
      buildHTMLControls([], () => 'Plant: Xylem (water ↑) & Phloem (food ⇅)\nAnimal: Epithelial, Muscular, Nervous');
      buildButtons([{ label: 'Quick Assemble All', cls: 'primary', onClick: placeAll }]);
    } else if (type === 'adaptation') {
      const tank = prepHide(L.createBeaker({ radius: 0.72, height: 1.55, color: 0x0ea5e9, fill: 0.85, label: 'AQUATIC' })); tank.position.set(-1.5, 0, 0);
      const hyd = L.createBotanicalPlant('fern'); hyd.position.set(-1.5, 0.1, 0); prepHide(hyd);
      const pot = prepHide(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.38, 0.68, 20), L.woodMat('#b45309', '#78350f'))); pot.position.set(1.5, 0.34, 0);
      const cac = L.createBotanicalPlant('cactus'); cac.position.set(1.5, 0.65, 0); prepHide(cac);
      registerRack([
        { id: 'hyd', en: 'Hydrilla in Water Tank', ne: 'हाइड्रिला (जलोद्भिद)', icon: '1' },
        { id: 'cac', en: 'Potted Cactus', ne: 'सिउँडी (मरुद्भिद)', icon: '2' }
      ], it => { if (it.id === 'hyd') { showObj(tank); showObj(hyd); } if (it.id === 'cac') { showObj(pot); showObj(cac); } });
      buildHTMLControls([], () => 'Hydrilla: Aerenchyma air spaces, thin leaves\nCactus: Spines, fleshy stem, waxy cuticle');
      buildButtons([{ label: 'Compare Both', cls: 'primary', onClick: placeAll }]);
    } else if (type === 'newton') {
      const track = prepHide(new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.12, 1.0), L.metalMat(0x64748b, 0.4, 0.65))); track.position.set(0, 0.06, 0);
      const trolley = prepHide(new THREE.Group()); trolley.position.set(-2.2, 0.32, 0);
      trolley.add(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.36, 0.66), L.matteMat(0x143a7a, 0.35)));
      [[-0.32, -0.2, 0.34], [0.32, -0.2, 0.34], [-0.32, -0.2, -0.34], [0.32, -0.2, -0.34]].forEach(([x, y, z]) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16), L.rubberMat()); w.rotation.x = Math.PI / 2; w.position.set(x, y, z); trolley.add(w);
      });
      const sb = prepHide(L.createSpringBalance()); sb.rotation.z = -Math.PI / 2; sb.position.set(2.4, 0.4, 0);
      let running = false, vx = 0, acc = 2;
      const update = v => { acc = v.f / v.m; sb.userData.lcd.draw(`${v.f.toFixed(1)} N`, 'FORCE'); setObs(['F', 'm', 'a = F/m'], [[`${v.f} N`, `${v.m} kg`, `${acc.toFixed(2)} m/s²`]]); };
      const vals = buildHTMLControls([{ id: 'f', label: 'Applied Force (F)', min: 1, max: 10, step: 0.5, value: 4, unit: ' N' }, { id: 'm', label: 'Mass (m)', min: 0.5, max: 5, step: 0.5, value: 2, unit: ' kg' }], v => `F = m × a\na = ${(v.f / v.m).toFixed(2)} m/s²`, update);
      update(vals);
      registerRack([{ id: 'tr', en: 'Dynamics Track & Trolley', ne: 'ट्र्याक र ट्रली', icon: '1' }, { id: 'sb', en: 'Spring Balance (0–10 N)', ne: 'स्प्रिङ ब्यालेन्स', icon: '2' }], it => { if (it.id === 'tr') { showObj(track); showObj(trolley); } if (it.id === 'sb') showObj(sb); });
      buildButtons([{ label: 'Apply Force & Launch', cls: 'primary', onClick: () => { placeAll(); trolley.position.x = -2.2; vx = 0; running = true; } }, { label: 'Reset', onClick: () => { running = false; trolley.position.x = -2.2; vx = 0; } }]);
      extraAnim = dt => { if (!running) return; vx += acc * dt * 0.9; trolley.position.x += vx * dt; if (trolley.position.x >= 1.5) { trolley.position.x = 1.5; running = false; ctx.playSuccess(); } };
    } else if (type === 'machines') {
      const stand = prepHide(L.createRetortStand(2.9)); stand.position.set(0, 0, 0);
      const wheel = prepHide(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 28), L.brassMat())); wheel.rotation.x = Math.PI / 2; wheel.position.set(0.4, 2.5, 0);
      const load = prepHide(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), L.matteMat(0x9e2f59, 0.4))); load.position.set(0.1, 0.9, 0);
      const sb = prepHide(L.createSpringBalance()); sb.position.set(0.75, 1.45, 0);
      const update = v => { const ma = v.load / v.eff; const eta = (ma / v.vr) * 100; load.userData.baseY = 0.55 + Math.min(1, eta / 100) * 0.9; if (load.visible) load.position.y = load.userData.baseY; sb.userData.lcd.draw(`${v.eff} N`, 'EFFORT'); setObs(['Load', 'Effort', 'MA', 'VR', 'η'], [[`${v.load} N`, `${v.eff} N`, ma.toFixed(2), `${v.vr}`, `${Math.min(100, eta).toFixed(1)}%`]]); };
      const vals = buildHTMLControls([{ id: 'load', label: 'Load (L)', min: 10, max: 100, step: 5, value: 40, unit: ' N' }, { id: 'eff', label: 'Effort (E)', min: 10, max: 60, step: 2, value: 25, unit: ' N' }, { id: 'vr', label: 'VR', min: 1, max: 4, step: 1, value: 2, unit: '' }], v => `MA = L/E = ${(v.load / v.eff).toFixed(2)}\nη = (MA/VR)×100% = ${Math.min(100, ((v.load / v.eff) / v.vr) * 100).toFixed(1)}%`, update);
      update(vals);
      registerRack([{ id: 'st', en: 'Pulley Stand & Brass Sheave', ne: 'पुली स्ट्यान्ड', icon: '1' }, { id: 'ld', en: 'Load Weight & Spring Balance', ne: 'भार र स्प्रिङ ब्यालेन्स', icon: '2' }], it => { if (it.id === 'st') { showObj(stand); showObj(wheel); } if (it.id === 'ld') { showObj(load); showObj(sb); } });
      buildButtons([{ label: 'Assemble Pulley', cls: 'primary', onClick: placeAll }]);
    } else if (type === 'waves') {
      const nodes = []; const grp = prepHide(new THREE.Group());
      for (let i = 0; i < 30; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 8, 22), L.metalMat(i % 2 ? 0xd4a028 : 0x143a7a, 0.25, 0.9));
        ring.rotation.y = Math.PI / 2; ring.position.set(-2.9 + i * 0.2, 1.0, 0); grp.add(ring); nodes.push(ring);
      }
      let freq = 2, waveV = 2;
      const update = v => { freq = v.f; waveV = v.v; setObs(['f (Hz)', 'v (m/s)', 'λ'], [[`${v.f}`, `${v.v}`, `${(v.v / v.f).toFixed(2)} m`]]); };
      const vals = buildHTMLControls([{ id: 'f', label: 'Frequency (f)', min: 0.5, max: 5, step: 0.5, value: 2, unit: ' Hz' }, { id: 'v', label: 'Speed (v)', min: 1, max: 6, step: 0.5, value: 2, unit: ' m/s' }], v => `v = f × λ\nλ = v / f = ${(v.v / v.f).toFixed(2)} m`, update);
      update(vals);
      registerRack([{ id: 'sl', en: 'Coiled Metal Slinky Spring', ne: 'स्लिंकी स्प्रिङ', icon: '1' }], () => showObj(grp));
      buildButtons([{ label: 'Stretch Slinky', cls: 'primary', onClick: placeAll }]);
      extraAnim = dt => { if (!grp.visible) return; t += dt; const lam = Math.max(0.5, waveV / freq); nodes.forEach((n, i) => { n.position.y = 1.0 + Math.sin((i * 0.2 / lam) * Math.PI * 2 - t * freq * Math.PI * 2) * 0.45; }); };
    } else if (type === 'reactions') {
      const rack = prepHide(L.createTestTubeRack(4, 0.78));
      const t1 = prepHide(L.createTestTube({ color: 0xe2e8f0, fill: 0.4 })); t1.position.set(-1.17, 0.1, 0);
      const t2 = prepHide(L.createTestTube({ color: 0xbae6fd, fill: 0.6 })); t2.position.set(-0.39, 0.1, 0);
      const t3 = prepHide(L.createTestTube({ color: 0x0284c7, fill: 0.65 })); t3.position.set(0.39, 0.1, 0);
      const t4 = prepHide(L.createTestTube({ color: 0xec4899, fill: 0.65 })); t4.position.set(1.17, 0.1, 0);
      registerRack([{ id: 'r', en: '4-Tube Wooden Rack', ne: '४ टेस्ट ट्युब र्याक', icon: '1' }, { id: 't', en: 'Reagent Tubes (Mg, H₂O₂, CuSO₄, NaOH)', ne: '४ रासायनिक नमुना', icon: '2' }], it => { if (it.id === 'r') showObj(rack); if (it.id === 't') [t1, t2, t3, t4].forEach(showObj); });
      buildHTMLControls([], () => '2Mg+O₂ → 2MgO\n2H₂O₂ → 2H₂O+O₂↑\nFe+CuSO₄ → FeSO₄+Cu↓\nHCl+NaOH → NaCl+H₂O');
      buildButtons([
        { label: 'Combination', onClick: () => { placeAll(); t1.userData.setColor(0xffffff); ctx.playFlameSound(); } },
        { label: 'Decomposition', onClick: () => { placeAll(); t2.userData.setColor(0x38bdf8); ctx.playBubbleSound(); } },
        { label: 'Displacement', cls: 'primary', onClick: () => { placeAll(); t3.userData.setColor(0x4ade80); ctx.playClink(); } },
        { label: 'Neutralization', cls: 'gold', onClick: () => { placeAll(); t4.userData.setColor(0xf8fafc); ctx.playSuccess(); } }
      ]);
    } else if (type === 'h2_o2_metals') {
      const fH2 = prepHide(L.createConicalFlask({ color: 0xe0f2fe, fill: 0.55, label: 'H₂ (Zn+HCl)' })); fH2.position.set(-1.6, 0, 0);
      const fO2 = prepHide(L.createConicalFlask({ color: 0xbae6fd, fill: 0.55, label: 'O₂ (H₂O₂)' })); fO2.position.set(0, 0, 0);
      const cu = prepHide(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 0.45), L.copperMat())); cu.position.set(1.6, 0.125, -0.35);
      const su = prepHide(new THREE.Mesh(new THREE.DodecahedronGeometry(0.24), L.matteMat(0xfacc15, 0.85))); su.position.set(1.6, 0.24, 0.4);
      registerRack([{ id: 'h2', en: 'H₂ Conical Flask', ne: 'H₂ फ्लास्क', icon: '1' }, { id: 'o2', en: 'O₂ Conical Flask', ne: 'O₂ फ्लास्क', icon: '2' }, { id: 'ms', en: 'Copper & Sulphur Samples', ne: 'तामा र गन्धक', icon: '3' }], it => { if (it.id === 'h2') showObj(fH2); if (it.id === 'o2') showObj(fO2); if (it.id === 'ms') { showObj(cu); showObj(su); } });
      buildHTMLControls([], () => 'H₂: "Pop" sound | O₂: rekindles splint\nCu = Lustrous Metal | S = Brittle Non-metal');
      buildButtons([{ label: 'Test H₂ ("Pop")', cls: 'primary', onClick: () => { placeAll(); ctx.playHissSound(); } }, { label: 'Test O₂ (Splint)', cls: 'gold', onClick: () => { placeAll(); ctx.playFlameSound(); } }]);
    } else if (type === 'dna') {
      const helix = prepHide(new THREE.Group());
      const pairs = [[0xdc2626, 0xfacc15], [0x1d4ed8, 0x16a34a]];
      const sPts1 = [], sPts2 = [];
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.25, 12), L.brassMat()); rod.position.y = 1.68;
      helix.add(rod);
      const pMat = L.matteMat(0xe2e8f0, 0.25);
      for (let i = 0; i < 18; i++) {
        const y = 0.2 + i * 0.17, a = i * 0.42, r = 0.72;
        const p1 = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
        const p2 = new THREE.Vector3(-Math.cos(a) * r, y, -Math.sin(a) * r);
        sPts1.push(p1); sPts2.push(p2);
        const ph1 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), pMat); ph1.position.copy(p1);
        const ph2 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), pMat); ph2.position.copy(p2);
        const pr = pairs[i % 2];
        const r1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, r, 10), L.matteMat(pr[0], 0.35));
        const r2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, r, 10), L.matteMat(pr[1], 0.35));
        r1.position.copy(p1).multiplyScalar(0.5); r1.position.y = y; r1.rotation.set(0, -a, Math.PI / 2);
        r2.position.copy(p2).multiplyScalar(0.5); r2.position.y = y; r2.rotation.set(0, -a, Math.PI / 2);
        helix.add(ph1, ph2, r1, r2);
      }
      helix.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sPts1), 64, 0.055, 10, false), L.matteMat(0x0284c7, 0.25)));
      helix.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sPts2), 64, 0.055, 10, false), L.matteMat(0xebb91c, 0.25)));
      const stand = prepHide(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.12, 32), L.castIronMat())); stand.position.y = 0.06;
      registerRack([{ id: 'st', en: 'Display Base', ne: 'बेस', icon: '1' }, { id: 'hlx', en: '3D DNA Double Helix', ne: 'DNA डबल हेलिक्स', icon: '2' }], it => { if (it.id === 'st') showObj(stand); if (it.id === 'hlx') showObj(helix); });
      const vals = buildHTMLControls([{ id: 'tot', label: 'Class Students', min: 10, max: 60, step: 2, value: 40 }, { id: 'rec', label: 'Recessive Count', min: 0, max: 30, value: 10 }], v => `A=T (Red-Yellow) | G≡C (Blue-Green)\nDominant: ${Math.max(0, v.tot - v.rec)} (${Math.max(0, ((v.tot - v.rec) / v.tot) * 100).toFixed(1)}%)\nRecessive: ${v.rec} (${((v.rec / v.tot) * 100).toFixed(1)}%)`);
      buildButtons([{ label: 'Quick Assemble All', cls: 'primary', onClick: placeAll }]);
      extraAnim = dt => { if (helix.visible) helix.rotation.y += dt * 0.55; };
    } else if (type === 'transpiration_flower') {
      const pot = prepHide(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.62, 20), L.woodMat('#b45309', '#78350f'))); pot.position.set(-1.55, 0.31, 0);
      const plant = prepHide(L.createBotanicalPlant('tulsi')); plant.position.set(-1.55, 0.62, 0);
      const bell = prepHide(L.createBeaker({ radius: 0.78, height: 1.95, color: 0xe0f2fe, fill: 0, label: 'BELL JAR' }));
      bell.position.set(-1.55, 0, 0);
      const droplets = new THREE.Group(); droplets.visible = false;
      for (let i = 0; i < 42; i++) {
        const a = Math.random() * Math.PI * 2, yy = 0.55 + Math.random() * 1.15;
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), L.liquidMat(0xbae6fd, 0.92));
        d.position.set(Math.cos(a) * 0.72, yy, Math.sin(a) * 0.72); droplets.add(d);
      }
      bell.add(droplets);
      // Detailed Hibiscus flower model (pedicel + green calyx + 5 cupped petals + staminal tube + anthers + 5-lobed stigma)
      const flower = prepHide(new THREE.Group()); flower.position.set(1.55, 0.05, 0);
      const fBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.1, 24), L.castIronMat()); fBase.position.y = 0.0; flower.add(fBase);
      const pedicel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.85, 14), L.matteMat(0x16a34a, 0.6)); pedicel.position.y = 0.425;
      const calyx = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.32, 16), L.matteMat(0x15803d, 0.6)); calyx.position.y = 0.82; calyx.rotation.x = Math.PI;
      flower.add(pedicel, calyx);
      const petals = [];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 12), L.matteMat(0xe11d48, 0.38));
        p.scale.set(1.25, 0.16, 0.82);
        p.position.set(Math.cos(a) * 0.45, 1.05, Math.sin(a) * 0.45);
        p.rotation.set(0.25 * Math.sin(a), -a, 0.35);
        petals.push(p); flower.add(p);
      }
      const ovary = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), L.matteMat(0x84cc16, 0.45)); ovary.position.y = 0.98;
      const styleTube = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.86, 14), L.matteMat(0xf43f5e, 0.4)); styleTube.position.y = 1.4;
      flower.add(ovary, styleTube);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2, yy = 1.35 + (i % 3) * 0.14;
        const fil = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), L.matteMat(0xfde047));
        fil.position.set(Math.cos(a) * 0.12, yy, Math.sin(a) * 0.12); fil.rotation.z = -Math.cos(a) * 1.1; fil.rotation.x = Math.sin(a) * 1.1;
        const ant = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), L.matteMat(0xeab308));
        ant.position.set(Math.cos(a) * 0.2, yy + 0.02, Math.sin(a) * 0.2);
        flower.add(fil, ant);
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const stg = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), L.matteMat(0xbe123c));
        stg.position.set(Math.cos(a) * 0.08, 1.88, Math.sin(a) * 0.08); flower.add(stg);
      }
      registerRack([{ id: 'pl', en: 'Potted Plant + Bell Jar', ne: 'बिरुवा र बेल जार', icon: '1' }, { id: 'fl', en: 'Hibiscus Flower Model', ne: 'फूलको मोडेल', icon: '2' }], it => { if (it.id === 'pl') { showObj(pot); showObj(plant); showObj(bell); } if (it.id === 'fl') showObj(flower); });
      buildHTMLControls([], () => 'Bell Jar: condensed H₂O droplets confirm stomatal transpiration.\nFlower: Calyx, Corolla, Androecium, Gynoecium.');
      buildButtons([
        { label: 'Quick Assemble All', cls: 'primary', onClick: placeAll },
        { label: 'Sunlight → Condense Drops', onClick: () => { placeAll(); droplets.visible = true; ctx.setObservation('42 water droplets condensed on inner glass wall!', 'बेल जारको भित्तामा पानीका थोपा जमे!'); } },
        { label: 'Dissect Petals', cls: 'gold', onClick: () => { placeAll(); petals.forEach((p, i) => { const a = (i / 5) * Math.PI * 2; p.position.set(Math.cos(a) * 0.65, 0.72, Math.sin(a) * 0.65); }); ctx.setObservation('Petals opened exposing ovary, stamens & 5-lobed stigma!', 'पुंकेसर, अण्डाशय र स्त्रीकेसर देखियो!'); } }
      ]);
    } else if (type === 'specific_heat') {
      const cal = prepHide(L.createBeaker({ radius: 0.65, height: 1.28, color: 0x38bdf8, fill: 0.7, label: 'CALORIMETER' }));
      const metalBlk = prepHide(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), L.copperMat())); metalBlk.position.set(0, 0.3, 0);
      const th = prepHide(L.createThermometer()); th.position.set(0.32, 0.15, 0);
      const update = v => { const tMix = (v.m1 * v.s1 * v.t1 + v.m2 * 4200 * v.t2) / (v.m1 * v.s1 + v.m2 * 4200); th.userData.setTemp(tMix); setObs(['T₁', 'T₂', 'T_mix'], [[`${v.t1}°C`, `${v.t2}°C`, `${tMix.toFixed(2)}°C`]]); };
      const vals = buildHTMLControls([{ id: 'm1', label: 'Solid m₁', min: 0.1, max: 1, step: 0.05, value: 0.2, unit: ' kg' }, { id: 's1', label: 's₁', min: 300, max: 1000, step: 50, value: 400, unit: ' J/kg°C' }, { id: 't1', label: 'T₁', min: 60, max: 100, step: 2, value: 90, unit: '°C' }, { id: 'm2', label: 'Water m₂', min: 0.1, max: 0.6, step: 0.05, value: 0.25, unit: ' kg' }, { id: 't2', label: 'T₂', min: 15, max: 35, step: 1, value: 25, unit: '°C' }], v => { const tm = (v.m1 * v.s1 * v.t1 + v.m2 * 4200 * v.t2) / (v.m1 * v.s1 + v.m2 * 4200); return `T_mix = ${tm.toFixed(2)} °C\nQ = ${(v.m2 * 4200 * (tm - v.t2)).toFixed(0)} J`; }, update);
      update(vals);
      registerRack([{ id: 'c', en: 'Calorimeter & Water', ne: 'क्यालोरीमिटर', icon: '1' }, { id: 'b', en: 'Hot Copper Block', ne: 'तातो तामाको ब्लक', icon: '2' }, { id: 't', en: 'Lab Thermometer', ne: 'थर्मोमिटर', icon: '3' }], it => { if (it.id === 'c') showObj(cal); if (it.id === 'b') showObj(metalBlk); if (it.id === 't') showObj(th); });
      buildButtons([{ label: 'Quick Assemble All', cls: 'primary', onClick: placeAll }]);
    } else if (type === 'lenses') {
      const bench = prepHide(new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 0.9), L.metalMat(0x475569, 0.35, 0.7))); bench.position.y = 0.07;
      const axis = prepHide(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 6.2, 8), L.matteMat(0x94a3b8)));
      axis.rotation.z = Math.PI / 2; axis.position.y = 1.15;
      const lens = prepHide(L.createBiconvexLens(0.68)); lens.position.set(0, 0.14, 0);
      const fPts = [-15 / 16, 15 / 16].map(fx => {
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
        d.position.set(fx, 1.15, 0); return prepHide(d);
      });
      const obj = prepHide(new THREE.Group());
      const objStem = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.45, 10), L.matteMat(0xdc2626)); objStem.position.y = 0.225;
      const objTip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 14), L.matteMat(0xdc2626)); objTip.position.y = 0.56;
      obj.add(objStem, objTip);
      const scr = prepHide(new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.35, 0.95), L.matteMat(0xf1f5f9, 0.85)));
      const img = prepHide(new THREE.Group());
      const imgStem = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.45, 10), L.matteMat(0x38bdf8)); imgStem.position.y = 0.225;
      const imgTip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 14), L.matteMat(0x38bdf8)); imgTip.position.y = 0.56;
      img.add(imgStem, imgTip);
      const raysGrp = prepHide(new THREE.Group());
      const beam = (p1, p2, col) => {
        const a = new THREE.Vector3(...p1), b = new THREE.Vector3(...p2), d = new THREE.Vector3().subVectors(b, a);
        if (d.length() < 0.05) return;
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, d.length(), 8), new THREE.MeshBasicMaterial({ color: col }));
        m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
        raysGrp.add(m);
      };
      let lensPlaced = false;
      const update = v => {
        const f = 15, u = v.u, ox = -Math.min(2.9, u / 16);
        obj.userData.baseY = 1.15; obj.position.set(ox, 1.15, 0);
        while (raysGrp.children.length) raysGrp.remove(raysGrp.children[0]);
        if (Math.abs(u - f) < 0.8) { img.visible = false; scr.visible = false; return; }
        const vi = (f * u) / (u - f);
        const ix = Math.max(-2.9, Math.min(2.9, vi / 16));
        const mag = Math.min(1.6, Math.abs(vi / u));
        img.userData.baseY = 1.15; img.position.set(ix, 1.15, 0);
        img.rotation.z = vi > 0 ? Math.PI : 0; img.scale.set(1, mag, 1);
        scr.userData.baseY = 1.05; scr.position.set(ix + (vi > 0 ? 0.06 : -0.06), 1.05, 0);
        scr.visible = (lensPlaced && vi > 0);
        img.visible = lensPlaced;
        const oy = 1.15 + 0.65, iy = 1.15 + (vi > 0 ? -0.65 * mag : 0.65 * mag);
        beam([ox, oy, 0], [0, oy, 0], 0xfacc15);
        beam([0, oy, 0], [ix, iy, 0], 0x38bdf8);
        beam([ox, oy, 0], [ix, iy, 0], 0xf59e0b);
        setObs(['u', 'v', 'Type'], [[`${u} cm`, `${vi.toFixed(1)} cm`, vi > 0 ? 'Real, Inverted' : 'Virtual, Erect']]);
      };
      const vals = buildHTMLControls([{ id: 'u', label: 'Object u', min: 8, max: 50, step: 1, value: 30, unit: ' cm' }], v => { if (Math.abs(v.u - 15) < 0.8) return 'f = 15 cm | Image at ∞'; const vi = (15 * v.u) / (v.u - 15); return `f = 15 cm (P = +6.67 D)\nv = ${vi.toFixed(1)} cm | ${vi > 0 ? 'Real Inverted' : 'Virtual Erect'}`; }, update);
      update(vals);
      registerRack([{ id: 'b', en: 'Optical Bench & Object', ne: 'अप्टिकल बेन्च', icon: '1' }, { id: 'l', en: 'Biconvex Lens (f=15cm) & Rays', ne: 'उत्तल लेन्स र किरण', icon: '2' }], it => { if (it.id === 'b') { showObj(bench); showObj(axis); showObj(obj); } if (it.id === 'l') { lensPlaced = true; showObj(lens); fPts.forEach(showObj); showObj(raysGrp); showObj(img); update(vals); } });
      buildButtons([{ label: 'Quick Assemble All', cls: 'primary', onClick: placeAll }]);
    } else if (type === 'emi') {
      const coil = prepHide(L.createSolenoidCoil(18)); coil.position.set(-0.2, 0.9, 0);
      const magnet = prepHide(L.createBarMagnet()); magnet.position.set(-2.0, 0.9, 0);
      const galv = prepHide(L.createAnalogMeter('GALVANOMETER', 'mA')); galv.position.set(2.2, 0, 0.25);
      const leads = prepHide(new THREE.Group());
      leads.add(
        L.createWire([[0.55, 0.5, 0.2], [1.2, 0.2, 0.5], [1.86, 0.14, 0.62]], 0xdc2626, 0.025),
        L.createWire([[0.55, 0.5, -0.2], [1.5, 0.12, -0.45], [2.54, 0.14, 0.62]], 0x0f172a, 0.025)
      );
      let active = false;
      registerRack([{ id: 'c', en: '18-Turn Copper Solenoid', ne: 'तामाको क्वाइल', icon: '1' }, { id: 'm', en: 'N/S Bar Magnet', ne: 'बार चुम्बक', icon: '2' }, { id: 'g', en: 'Center-Zero Galvanometer', ne: 'ग्याल्भानोमिटर', icon: '3' }], it => { if (it.id === 'c') showObj(coil); if (it.id === 'm') showObj(magnet); if (it.id === 'g') { showObj(galv); showObj(leads); } });
      buildHTMLControls([], () => "Faraday's Law: ε = −N·(ΔΦ/Δt)\nHouse Wiring: Fuse on Live wire + Parallel load");
      buildButtons([{ label: 'Quick Assemble All', cls: 'primary', onClick: placeAll }, { label: 'Plunge Magnet IN/OUT', cls: 'gold', onClick: () => { placeAll(); active = !active; ctx.setObservation(active ? 'Alternating EMF deflects galvanometer needle!' : 'Magnet stopped — current zero!', active ? 'चुम्बक चलाउँदा सुई घुम्यो!' : 'चुम्बक रोकियो!'); } }]);
      extraAnim = dt => { if (!active) { galv.userData.needle.rotation.z *= 0.9; return; } t += dt; magnet.position.x = Math.sin(t * 2.5) * 1.25 - 0.3; galv.userData.needle.rotation.z = -Math.cos(t * 2.5) * 0.9; };
    } else if (type === 'periodic') {
      const elems = [[1,'H',0,0,'non'],[2,'He',17,0,'nob'],[3,'Li',0,1,'met'],[4,'Be',1,1,'met'],[5,'B',12,1,'mld'],[6,'C',13,1,'non'],[7,'N',14,1,'non'],[8,'O',15,1,'non'],[9,'F',16,1,'non'],[10,'Ne',17,1,'nob'],[11,'Na',0,2,'met'],[12,'Mg',1,2,'met'],[13,'Al',12,2,'met'],[14,'Si',13,2,'mld'],[15,'P',14,2,'non'],[16,'S',15,2,'non'],[17,'Cl',16,2,'non'],[18,'Ar',17,2,'nob'],[19,'K',0,3,'met'],[20,'Ca',1,3,'met'],[26,'Fe',7,3,'met'],[29,'Cu',10,3,'met'],[30,'Zn',11,3,'met'],[32,'Ge',13,3,'mld'],[33,'As',14,3,'mld'],[35,'Br',16,3,'non'],[36,'Kr',17,3,'nob']];
      const base = prepHide(new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.08, 2.2), L.castIronMat())); base.position.set(0, 0.04, 0.1);
      const colMap = { met: 0x1d4ed8, mld: 0xf59e0b, non: 0x16a34a, nob: 0x9e2f59 };
      const tiles = elems.map(([z, sym, col, row, cls]) => {
        const h = 0.25 + (z / 36) * 1.15;
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, h, 0.28), new THREE.MeshStandardMaterial({ color: colMap[cls], roughness: 0.25, metalness: 0.25, transparent: true }));
        m.position.set(-2.72 + col * 0.32, 0.08 + h / 2, -0.58 + row * 0.45); m.userData.cls = cls; prepHide(m); return m;
      });
      const filt = c => { placeAll(); tiles.forEach(m => { m.material.opacity = (c === 'all' || m.userData.cls === c) ? 1 : 0.15; }); };
      registerRack([{ id: 'b', en: 'Table Base Platform', ne: 'तालिका आधार', icon: '1' }, { id: 't', en: '3D Element Columns', ne: '३D तत्व स्तम्भ', icon: '2' }], it => { if (it.id === 'b') showObj(base); if (it.id === 't') tiles.forEach(showObj); });
      buildHTMLControls([], () => 'Blue=Metals | Yellow=Metalloids\nGreen=Non-Metals | Rose=Noble Gases');
      buildButtons([{ label: 'All', cls: 'primary', onClick: () => filt('all') }, { label: 'Metals', onClick: () => filt('met') }, { label: 'Metalloids', cls: 'gold', onClick: () => filt('mld') }, { label: 'Non-Metals', onClick: () => filt('non') }, { label: 'Noble', onClick: () => filt('nob') }]);
    } else if (type === 'rate') {
      const flask = prepHide(L.createConicalFlask({ color: 0x0ea5e9, fill: 0.65, label: 'HCl + CaCO₃' }));
      for (let i = 0; i < 8; i++) {
        const chip = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065), L.matteMat(0xf1f5f9, 0.85));
        const a = (i / 8) * Math.PI * 2; chip.position.set(Math.cos(a) * 0.22, 0.06, Math.sin(a) * 0.22); flask.add(chip);
      }
      const bubbles = [];
      for (let i = 0; i < 24; i++) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        const a = Math.random() * Math.PI * 2, r = Math.random() * 0.34;
        b.position.set(Math.cos(a) * r, 0.1 + Math.random() * 0.55, Math.sin(a) * r);
        b.userData.ang = a; b.userData.rf = Math.random() * 0.72;
        flask.add(b); bubbles.push(b);
      }
      let speed = 1;
      const update = v => { speed = (v.temp / 25) * v.conc * v.area * (v.cat ? 1.8 : 1); setObs(['Temp', 'Conc', 'Area', 'Rate'], [[`${v.temp}°C`, `${v.conc} M`, `${v.area}×`, `${speed.toFixed(2)}×`]]); };
      const vals = buildHTMLControls([{ id: 'temp', label: 'Temp', min: 10, max: 80, step: 5, value: 25, unit: '°C' }, { id: 'conc', label: 'Molarity', min: 0.5, max: 3, step: 0.5, value: 1, unit: ' M' }, { id: 'area', label: 'Surface (1=Chips, 3=Powder)', min: 1, max: 3, value: 1, unit: '×' }, { id: 'cat', label: 'Catalyst', min: 0, max: 1, value: 0 }], v => `Rate Index = ${((v.temp / 25) * v.conc * v.area * (v.cat ? 1.8 : 1)).toFixed(2)}×`, update);
      update(vals);
      registerRack([{ id: 'f', en: 'Reaction Flask', ne: 'प्रतिक्रिया फ्लास्क', icon: '1' }], () => showObj(flask));
      buildButtons([{ label: 'Quick Assemble All', cls: 'primary', onClick: placeAll }]);
      extraAnim = dt => {
        if (!flask.visible) return;
        bubbles.forEach(b => {
          b.position.y += dt * (0.2 + speed * 0.35);
          if (b.position.y > 0.62) b.position.y = 0.08;
          const rMax = THREE.MathUtils.lerp(0.46, 0.22, b.position.y / 0.85) * b.userData.rf;
          b.position.x = Math.cos(b.userData.ang) * rMax;
          b.position.z = Math.sin(b.userData.ang) * rMax;
        });
      };
    } else if (type === 'hydrocarbons') {
      const molGroup = prepHide(new THREE.Group()); molGroup.position.set(-1.35, 1.35, 0.2);
      const rack = prepHide(L.createTestTubeRack(2, 0.85)); rack.position.set(1.55, 0, 0);
      const tSoft = prepHide(L.createTestTube({ color: 0x7dd3fc, fill: 0.6 })); tSoft.position.set(1.13, 0.1, 0);
      const tHard = prepHide(L.createTestTube({ color: 0xcbd5e1, fill: 0.6 })); tHard.position.set(1.98, 0.1, 0);
      const foam = new THREE.Group(); foam.visible = false;
      for (let i = 0; i < 16; i++) {
        const fb = new THREE.Mesh(new THREE.SphereGeometry(0.055 + Math.random() * 0.03, 10, 10), L.matteMat(0xffffff, 0.3));
        fb.position.set((Math.random() - 0.5) * 0.16, 0.86 + Math.random() * 0.35, (Math.random() - 0.5) * 0.16);
        foam.add(fb);
      }
      tSoft.add(foam);
      const lSoft = L.labelSprite('Soft Water', '#0369a1', '#fef08a', 0.6); lSoft.position.set(1.13, 1.62, 0.15); prepHide(lSoft);
      const lHard = L.labelSprite('Hard Water', '#475569', '#fef08a', 0.6); lHard.position.set(1.98, 1.62, 0.15); prepHide(lHard);
      function buildMol(kind) {
        while (molGroup.children.length) molGroup.remove(molGroup.children[0]);
        const cMat = L.matteMat(0x18181b, 0.3), hMat = L.matteMat(0xf8fafc, 0.35), bMat = L.metalMat(0xcbd5e1);
        const atom = (x, y, z, col, r) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), col); m.position.set(x, y, z); m.castShadow = true; molGroup.add(m); };
        const bond = (p1, p2, dbl = false) => {
          const a = new THREE.Vector3(...p1), b = new THREE.Vector3(...p2), d = new THREE.Vector3().subVectors(b, a), mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
          const mk = off => { const cy = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, d.length(), 10), bMat); cy.position.copy(mid).add(off); cy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); molGroup.add(cy); };
          if (dbl) { mk(new THREE.Vector3(0, 0.07, 0)); mk(new THREE.Vector3(0, -0.07, 0)); } else mk(new THREE.Vector3(0, 0, 0));
        };
        if (kind === 'ch4') { atom(0,0,0,cMat,0.24); [[0.56,0.56,0.56],[0.56,-0.56,-0.56],[-0.56,0.56,-0.56],[-0.56,-0.56,0.56]].forEach(p=>{atom(...p,hMat,0.14); bond([0,0,0],p);}); }
        else if (kind === 'c2h6') { atom(-0.46,0,0,cMat,0.23); atom(0.46,0,0,cMat,0.23); bond([-0.46,0,0],[0.46,0,0]); [[-0.82,0.46,0.36],[-0.82,-0.46,0.36],[-0.82,0,-0.56]].forEach(p=>{atom(...p,hMat,0.13); bond([-0.46,0,0],p);}); [[0.82,0.46,-0.36],[0.82,-0.46,-0.36],[0.82,0,0.56]].forEach(p=>{atom(...p,hMat,0.13); bond([0.46,0,0],p);}); }
        else { atom(-0.42,0,0,cMat,0.23); atom(0.42,0,0,cMat,0.23); bond([-0.42,0,0],[0.42,0,0], true); [[-0.86,0.5,0],[-0.86,-0.5,0]].forEach(p=>{atom(...p,hMat,0.13); bond([-0.42,0,0],p);}); [[0.86,0.5,0],[0.86,-0.5,0]].forEach(p=>{atom(...p,hMat,0.13); bond([0.42,0,0],p);}); }
      }
      buildMol('ch4');
      registerRack([
        { id: 'mol', en: '3D Hydrocarbon Ball-Stick Kit', ne: 'हाइड्रोकार्बन किट', icon: '1' },
        { id: 'soap', en: 'Soft & Hard Water Test Tubes', ne: 'नरम/कडा पानी टेस्ट ट्युब', icon: '2' }
      ], it => { if (it.id === 'mol') showObj(molGroup); if (it.id === 'soap') { showObj(rack); showObj(tSoft); showObj(tHard); showObj(lSoft); showObj(lHard); } });
      buildHTMLControls([], () => 'CH₄ (Alkane) | C₂H₆ (Alkane) | C₂H₄ (Alkene)\nOpen Theory & Viva for real RDKit 2D structures!');
      buildButtons([
        { label: 'Quick Assemble All', cls: 'primary', onClick: placeAll },
        { label: 'Methane (CH₄)', onClick: () => { placeAll(); buildMol('ch4'); } },
        { label: 'Ethane (C₂H₆)', onClick: () => { placeAll(); buildMol('c2h6'); } },
        { label: 'Ethene (C₂H₄)', cls: 'gold', onClick: () => { placeAll(); buildMol('c2h4'); } },
        { label: 'Shake Soap Test', onClick: () => { placeAll(); tSoft.userData.setColor(0xe0f2fe); foam.visible = true; tHard.userData.setColor(0x9ca3af); ctx.playBubbleSound(); ctx.setObservation('Soft water lathers richly with foam; Hard water turns cloudy!', 'नरम पानीमा बाक्लो फिँज, कडा पानीमा धमिलो स्कम!'); } }
      ]);
      extraAnim = dt => { if (molGroup.visible) molGroup.rotation.y += dt * 0.6; };
    }

    // Master animation loop combining drop-in physics bounce + per-practical motion
    return dt => {
      for (let i = dropAnims.length - 1; i >= 0; i--) {
        const d = dropAnims[i];
        d.progress = Math.min(1, d.progress + dt * 4.2);
        const ease = 1 - Math.pow(1 - d.progress, 3);
        const liveTarget = d.obj.userData.baseY !== undefined ? d.obj.userData.baseY : d.targetY;
        d.obj.position.y = liveTarget + (1 - ease) * 0.65;
        if (d.progress >= 1) dropAnims.splice(i, 1);
      }
      extraAnim(dt);
    };
  }

  window.SNSSCDCEngine = { mount: mountCDCPractical };
})();
