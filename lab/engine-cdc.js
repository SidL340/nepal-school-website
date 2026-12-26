/* ============================================================================
   Shree Nepal Secondary School — Interactive 3D CDC Scene Engine
   Dedicated real-time Three.js workbench scenes for all 26 Class 8, 9, & 10
   Nepal CDC practicals (while the 10 existing legacy 3D simulations remain
   untouched and fully functional in sciencelab.js!).
   ============================================================================ */
(function () {
  'use strict';

  function solidGlass(color = 0xdbeafe, opacity = 0.42) {
    return new THREE.MeshPhysicalMaterial({
      color, transparent: true, opacity, roughness: 0.08, metalness: 0.05,
      clearcoat: 1.0, clearcoatRoughness: 0.05, side: THREE.DoubleSide
    });
  }
  function metal(color = 0x94a3b8, rough = 0.25, met = 0.85) {
    return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: met });
  }
  function wood(color = 0x9a6b3d) {
    return new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.05 });
  }
  function plastic(color = 0x1d4ed8) {
    return new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.08 });
  }
  function liquid(color = 0x38bdf8, opacity = 0.82) {
    return new THREE.MeshStandardMaterial({ color, transparent: true, opacity, roughness: 0.12, metalness: 0.05 });
  }
  function labelSprite(text, bg = '#0e2857', fg = '#ebb91c', scale = 1.0) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const x = c.getContext('2d');
    x.fillStyle = bg;
    x.fillRect(0, 0, 256, 64);
    x.strokeStyle = fg; x.lineWidth = 4;
    x.strokeRect(2, 2, 252, 60);
    x.fillStyle = '#ffffff';
    x.font = 'bold 26px sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, 128, 33);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) }));
    sp.scale.set(1.25 * scale, 0.32 * scale, 1);
    return sp;
  }

  function buildHTMLControls(sliders, formulaFn, onChange) {
    const sw = document.getElementById('dynamic-sliders-wrap');
    const fb = document.getElementById('dynamic-formula-box');
    sw.replaceChildren();
    const vals = {};
    sliders.forEach(s => {
      vals[s.id] = s.value;
      const group = document.createElement('div');
      group.className = 'slider-group';
      const head = document.createElement('div');
      head.className = 'slider-header';
      const lbl = document.createElement('span');
      lbl.textContent = s.label;
      const vSpan = document.createElement('span');
      vSpan.className = 'slider-val';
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

  function mountCDCPractical(practical, ctx) {
    const g = ctx.activeGroup;
    const type = practical.sceneType;
    let stage = 0;
    let animFn = () => {};
    let t = 0;

    function registerRack(items, onPick) {
      const refresh = ctx.renderRack(items, stage, (item, stg) => {
        if (stg === stage) {
          onPick(item, stg);
          stage++;
          ctx.playClink();
          refresh(stage);
          if (items[stage]) {
            ctx.setStep(String(stage + 1), items[stage].descEn || `Pick ${items[stage].en}.`, items[stage].descNe);
          } else {
            ctx.playSuccess();
            ctx.setStep('OK', 'All apparatus placed! Adjust sliders or open Notebook for your CDC report.', 'सबै उपकरण तयार! स्लाइडर चलाउनुहोस् वा Notebook खोल्नुहोस्।');
          }
        } else if (stg < stage) {
          ctx.setObservation(`${item.en} is already on the bench.`, `${item.ne} पहिले नै बेन्चमा छ।`);
        }
      });
      if (items.length) {
        ctx.setStep('1', items[0].descEn || `Pick ${items[0].en} from the rack.`, items[0].descNe);
      }
      return refresh;
    }

    // Helper: quick beaker
    function makeBeaker(r = 0.45, h = 0.85, liqColor = 0x38bdf8, liqFill = 0.6) {
      const bg = new THREE.Group();
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24, 1, true), solidGlass());
      glass.position.y = h / 2;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.05, 24), solidGlass(0xcbd5e1, 0.65));
      base.position.y = 0.025;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 10, 28), solidGlass(0xe2e8f0, 0.8));
      rim.rotation.x = Math.PI / 2; rim.position.y = h;
      bg.add(glass, base, rim);
      if (liqFill > 0) {
        const lh = h * liqFill;
        const liq = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.93, r * 0.93, lh, 24), liquid(liqColor));
        liq.position.y = lh / 2 + 0.04;
        bg.add(liq);
        bg.userData.liq = liq;
      }
      return bg;
    }

    // Helper: quick test tube
    function makeTestTube(x, y, z, color = 0x38bdf8, fill = 0.55) {
      const tg = new THREE.Group();
      tg.position.set(x, y, z);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.3, 18, 1, true), solidGlass());
      body.position.y = 0.72;
      const bottom = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), solidGlass());
      bottom.position.y = 0.07;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 20), solidGlass(0xf1f5f9, 0.85));
      rim.rotation.x = Math.PI / 2; rim.position.y = 1.37;
      const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, fill * 1.1, 16), liquid(color, 0.86));
      liq.position.y = 0.1 + (fill * 1.1) / 2;
      tg.add(body, bottom, rim, liq);
      tg.userData.liq = liq;
      return tg;
    }

    function setObs(headers, rows) {
      window.SNSS_LAST_OBS = { headers, rows };
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 1. C8 MEASUREMENT
    // ═══════════════════════════════════════════════════════════════════════
    if (type === 'measurement') {
      const block = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.7, 0.9), wood(0xb45309));
      block.position.set(-1.3, 0.35, 0); block.visible = false;
      const ruler = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 0.36), plastic(0xf59e0b));
      ruler.position.set(-1.3, 0.03, 0.75); ruler.visible = false;
      const scale = new THREE.Group();
      const sBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 1.2), metal(0xe2e8f0, 0.3, 0.2));
      sBase.position.y = 0.09;
      const sPan = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 24), metal(0x94a3b8));
      sPan.position.y = 0.21;
      scale.add(sBase, sPan); scale.position.set(1.2, 0, 0); scale.visible = false;
      const beaker = makeBeaker(0.4, 0.9, 0x0ea5e9, 0.5);
      beaker.position.set(2.8, 0, -0.4); beaker.visible = false;
      g.add(block, ruler, scale, beaker);

      const update = v => {
        block.scale.set(v.l / 10, v.h / 6, v.b / 8);
        block.position.y = (0.7 * v.h / 6) / 2;
        const vol = (v.l * v.b * v.h).toFixed(1);
        const dens = (v.m / (v.l * v.b * v.h)).toFixed(2);
        setObs(['Quantity', 'Reading', 'SI Equivalent'], [
          ['Length (l)', `${v.l} cm`, `${(v.l / 100).toFixed(3)} m`],
          ['Breadth (b)', `${v.b} cm`, `${(v.b / 100).toFixed(3)} m`],
          ['Height (h)', `${v.h} cm`, `${(v.h / 100).toFixed(3)} m`],
          ['Mass (m)', `${v.m} g`, `${(v.m / 1000).toFixed(3)} kg`],
          ['Volume (l×b×h)', `${vol} cm³`, `${dens} g/cm³`]
        ]);
      };
      const vals = buildHTMLControls([
        { id: 'l', label: 'Length (l)', min: 4, max: 18, step: 0.5, value: 10, unit: ' cm' },
        { id: 'b', label: 'Breadth (b)', min: 3, max: 12, step: 0.5, value: 8, unit: ' cm' },
        { id: 'h', label: 'Height (h)', min: 2, max: 10, step: 0.5, value: 6, unit: ' cm' },
        { id: 'm', label: 'Mass (m)', min: 100, max: 1200, step: 10, value: 360, unit: ' g' }
      ], v => `Volume V = l × b × h = ${(v.l * v.b * v.h).toFixed(1)} cm³\nDensity ρ = m / V = ${(v.m / (v.l * v.b * v.h)).toFixed(2)} g/cm³\nMean of 3 trials = ${v.l.toFixed(1)} cm`, update);
      update(vals);

      registerRack([
        { id: 'ruler', en: 'Meter Scale (cm)', ne: 'मिटर स्केल', icon: 'R', descEn: 'Pick Meter Scale.', descNe: 'मिटर स्केल छान्नुहोस्।' },
        { id: 'block', en: 'Wooden Test Block', ne: 'काठको ब्लक', icon: 'B', descEn: 'Pick Wooden Block.', descNe: 'काठको ब्लक राख्नुहोस्।' },
        { id: 'scale', en: 'Digital Balance (g)', ne: 'तराजु (ग्राम)', icon: 'W', descEn: 'Pick Digital Balance.', descNe: 'तराजु बेन्चमा राख्नुहोस्।' },
        { id: 'beaker', en: 'Measuring Beaker', ne: 'नाप्ने बिकर', icon: 'V', descEn: 'Pick Beaker to identify glassware.', descNe: 'बिकर पहिचान गर्नुहोस्।' }
      ], item => {
        if (item.id === 'ruler') ruler.visible = true;
        if (item.id === 'block') block.visible = true;
        if (item.id === 'scale') scale.visible = true;
        if (item.id === 'beaker') beaker.visible = true;
        ctx.setObservation(`${item.en} placed on bench.`, `${item.ne} बेन्चमा राखियो।`);
      });
      buildButtons([{ label: 'Place All', cls: 'primary', onClick: () => { ruler.visible = block.visible = scale.visible = beaker.visible = true; } }]);
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 2. C8 BIODIVERSITY & MEDICINAL HERBS
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'biodiversity') {
      const specs = [
        { name: 'Moss (Non-flowering)', x: -2.4, col: 0x16a34a, h: 0.3, desc: 'Bryophyte · Reproduces by spores' },
        { name: 'Fern (Non-flowering)', x: -1.2, col: 0x15803d, h: 1.0, desc: 'Pteridophyte · Sori spores' },
        { name: 'Marigold (Flowering)', x: 0, col: 0xf59e0b, h: 1.15, desc: 'Angiosperm · Seeds in flower' },
        { name: 'Tulsi (Medicinal)', x: 1.2, col: 0x4d7c0f, h: 0.95, desc: 'Holy Basil · Cough/immunity' },
        { name: 'Neem / Aloe (Medicinal)', x: 2.4, col: 0x0f766e, h: 1.25, desc: 'Antiseptic & skin relief' }
      ];
      specs.forEach(s => {
        const tray = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.95), metal(0xe2e8f0, 0.4, 0.1));
        tray.position.set(s.x, 0.04, 0);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, s.h, 10), plastic(0x166534));
        stem.position.set(s.x, 0.08 + s.h / 2, 0);
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 + (s.h * 0.1)), plastic(s.col));
        crown.position.set(s.x, 0.08 + s.h, 0);
        const lbl = labelSprite(s.name.split(' ')[0], '#143a7a', '#ebb91c', 0.72);
        lbl.position.set(s.x, 0.35 + s.h + 0.3, 0);
        g.add(tray, stem, crown, lbl);
      });
      buildHTMLControls([], () => 'Flowering (Seeds): Marigold, Mustard\nNon-flowering (Spores): Moss, Fern\nMedicinal (Rautahat): Tulsi, Neem, Aloe Vera');
      setObs(['Specimen', 'Group', 'Use'], specs.map(s => [s.name.split(' ')[0], s.name.includes('Non') ? 'Non-flowering' : s.name.includes('Med') ? 'Medicinal' : 'Flowering', s.desc]));
      buildButtons(specs.map(s => ({ label: s.name.split(' ')[0], onClick: () => ctx.setObservation(`${s.name}: ${s.desc}`, `${s.name}: ${s.desc}`) })));
      registerRack([{ id: 'lens', en: 'Hand Lens', ne: 'म्याग्निफाइङ लेन्स', icon: 'L', descEn: 'Pick Hand Lens to inspect plants.', descNe: 'लेन्स छान्नुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 3. C8 FORCE & MOTION (Rolling Sphere on Inclined Ramp)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'motion') {
      const rampGroup = new THREE.Group();
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.12, 0.9), wood(0xb45309));
      ramp.position.set(2.5, 0, 0);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), metal(0xe2e8f0, 0.15, 0.9));
      ball.position.set(0.3, 0.3, 0);
      rampGroup.add(ramp, ball);
      rampGroup.position.set(-2.5, 0.12, 0);
      g.add(rampGroup);

      let rolling = false, rollDist = 0, rollTime = 0, angleDeg = 20;
      const update = v => {
        angleDeg = v.deg;
        rampGroup.rotation.z = (angleDeg * Math.PI) / 180;
        const a = 9.8 * Math.sin((angleDeg * Math.PI) / 180) * (5 / 7); // solid sphere rolling!
        const s = v.dist;
        const tEst = Math.sqrt((2 * s) / a);
        setObs(['Angle', 'Distance (s)', 'Time (t)', 'a = (5/7)g sinθ'], [
          [`${angleDeg}°`, `${s.toFixed(2)} m`, `${tEst.toFixed(2)} s`, `${a.toFixed(2)} m/s²`]
        ]);
      };
      const vals = buildHTMLControls([
        { id: 'deg', label: 'Ramp Angle (θ)', min: 5, max: 45, step: 1, value: 20, unit: '°' },
        { id: 'dist', label: 'Distance (s)', min: 0.5, max: 2.0, step: 0.1, value: 1.0, unit: ' m' }
      ], v => {
        const a = 9.8 * Math.sin((v.deg * Math.PI) / 180) * (5 / 7);
        const tm = Math.sqrt((2 * v.dist) / a);
        return `a = (5/7) g sinθ = ${a.toFixed(2)} m/s²\nt = √(2s/a) = ${tm.toFixed(2)} s\nv_avg = ${(v.dist / tm).toFixed(2)} m/s`;
      }, update);
      update(vals);

      buildButtons([
        { label: 'Release Sphere', cls: 'primary', onClick: () => { rolling = true; rollDist = 4.6; rollTime = 0; ctx.setObservation('Sphere rolling down smooth ramp!', 'बल ढलानबाट गुड्दैछ!'); } },
        { label: 'Reset Top', onClick: () => { rolling = false; rollDist = 4.6; ball.position.set(4.6, 0.3, 0); } }
      ]);
      ball.position.set(4.6, 0.3, 0);
      animFn = dt => {
        if (!rolling) return;
        rollTime += dt;
        const a = 9.8 * Math.sin((angleDeg * Math.PI) / 180) * (5 / 7);
        rollDist = 4.6 - 0.5 * a * rollTime * rollTime * 2.2;
        if (rollDist <= 0.3) { rollDist = 0.3; rolling = false; ctx.playSuccess(); }
        ball.position.set(rollDist, 0.3, 0);
        ball.rotation.z += dt * 4;
      };
      registerRack([{ id: 'ramp', en: 'Inclined Ramp + Sphere', ne: 'ढल्केको फल्याक र बल', icon: 'R', descEn: 'Ramp assembled — press Release Sphere!', descNe: 'बल छोड्न Release थिच्नुहोस्!' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 4. C8 LIQUID PRESSURE (Perforated Bottle Jets) & ATMOSPHERIC PRESSURE
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'pressure') {
      const bottle = makeBeaker(0.65, 2.5, 0x0284c7, 0.88);
      bottle.position.set(-1.6, 0, 0);
      const tray = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 1.8), metal(0x64748b, 0.4, 0.3));
      tray.position.set(0.3, 0.07, 0);
      g.add(bottle, tray);

      const jets = [0.6, 1.25, 1.9].map((h, i) => {
        const pts = [];
        const range = 3.2 * Math.sqrt((2.4 - h) / 1.9);
        for (let k = 0; k <= 16; k++) {
          const f = k / 16;
          pts.push(new THREE.Vector3(-0.95 + f * range, h * (1 - f * f), 0));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const jet = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.045, 8, false), liquid(0x38bdf8, 0.85));
        jet.visible = false;
        g.add(jet);
        return jet;
      });
      let open = false;
      const update = v => {
        setObs(['Hole Depth (h)', 'Pressure P = hρg', 'Relative Range'], [
          ['0.10 m (Top)', `${(0.1 * v.rho * 9.8).toFixed(0)} Pa`, 'Short'],
          ['0.20 m (Mid)', `${(0.2 * v.rho * 9.8).toFixed(0)} Pa`, 'Medium'],
          ['0.30 m (Bot)', `${(0.3 * v.rho * 9.8).toFixed(0)} Pa`, 'Farthest']
        ]);
      };
      const vals = buildHTMLControls([
        { id: 'rho', label: 'Liquid Density (ρ)', min: 700, max: 1400, step: 50, value: 1000, unit: ' kg/m³' }
      ], v => `Top P (0.1m) = ${(0.1 * v.rho * 9.8).toFixed(0)} Pa\nMid P (0.2m) = ${(0.2 * v.rho * 9.8).toFixed(0)} Pa\nBot P (0.3m) = ${(0.3 * v.rho * 9.8).toFixed(0)} Pa`, update);
      update(vals);

      buildButtons([
        { label: 'Unseal All 3 Holes', cls: 'primary', onClick: () => { open = true; jets.forEach(j => j.visible = true); ctx.playPourSound(); ctx.setObservation('Lowest hole shoots farthest — pressure increases with depth!', 'तल्लो प्वालबाट पानी टाढा गयो — गहिराइ बढ्दा चाप बढ्छ!'); } },
        { label: 'Seal Holes', onClick: () => { open = false; jets.forEach(j => j.visible = false); } }
      ]);
      registerRack([{ id: 'bottle', en: 'Perforated Bottle', ne: 'प्वाल भएको बोतल', icon: 'P', descEn: 'Tap Unseal All 3 Holes.', descNe: '३ प्वाल खोल्नुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 5. C8 HEAT (Thermometer & Ball-and-Ring Thermal Expansion)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'heat') {
      const beaker = makeBeaker(0.55, 1.1, 0x38bdf8, 0.72);
      beaker.position.set(-1.3, 0, 0);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), plastic(0xdc2626));
      bulb.position.set(-1.3, 0.4, 0);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.9, 12), solidGlass(0xf1f5f9, 0.65));
      stem.position.set(-1.3, 1.4, 0);
      const mercury = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 10), plastic(0xdc2626));
      mercury.position.set(-1.3, 0.7, 0);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 12, 28), metal(0xf59e0b, 0.25, 0.9));
      ring.position.set(1.4, 1.15, 0); ring.rotation.x = Math.PI / 2;
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.285, 24, 20), metal(0xd97706, 0.2, 0.9));
      ball.position.set(1.4, 1.45, 0);
      g.add(beaker, bulb, stem, mercury, ring, ball);

      const update = v => {
        const frac = (v.temp - 20) / 80;
        mercury.scale.y = 0.6 + frac * 2.2;
        mercury.position.y = 0.5 + mercury.scale.y * 0.25;
        const scale = 1 + (v.temp - 25) * 0.0028;
        ball.scale.setScalar(scale);
        ball.position.y = v.temp > 55 ? 1.42 : 0.75; // Expanded stops above ring; cold drops through!
        ball.material.color.setHex(v.temp > 60 ? 0xea580c : 0xd97706);
        setObs(['Temp', 'Ball Status', 'Thermal ΔL (est.)'], [[`${v.temp}°C`, v.temp > 55 ? 'Stuck on ring (Expanded)' : 'Passes through ring', `+${((v.temp - 25) * 0.019).toFixed(2)} mm`]]);
      };
      const vals = buildHTMLControls([
        { id: 'temp', label: 'Temperature (°C)', min: 20, max: 100, step: 2, value: 25, unit: '°C' }
      ], v => `T = ${v.temp}°C\nBall State: ${v.temp > 55 ? 'EXPANDED (blocked by ring)' : 'PASSES through ring'}\nHeat Q = m·c·ΔT`, update);
      update(vals);
      buildButtons([
        { label: 'Heat to 95°C', cls: 'danger', onClick: () => { const el = document.querySelector('#dynamic-sliders-wrap input'); el.value = 95; el.dispatchEvent(new Event('input')); } },
        { label: 'Cool to 25°C', onClick: () => { const el = document.querySelector('#dynamic-sliders-wrap input'); el.value = 25; el.dispatchEvent(new Event('input')); } }
      ]);
      registerRack([{ id: 'ballring', en: 'Ball & Ring Apparatus', ne: 'बल र रिङ', icon: 'H', descEn: 'Slide temperature to watch expansion.', descNe: 'तापक्रम स्लाइडर चलाउनुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 6. C8 LIGHT (Plane, Concave & Convex Mirrors)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'mirrors') {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.8, 2.2), metal(0xcbd5e1, 0.05, 0.98));
      mirror.position.set(0, 0.95, 0);
      const normalLine = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 3.0, 6), plastic(0x64748b));
      normalLine.rotation.z = Math.PI / 2; normalLine.position.set(-1.5, 0.95, 0);
      const rayIn = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.8, 8), new THREE.MeshBasicMaterial({ color: 0xeab308 }));
      const rayOut = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.8, 8), new THREE.MeshBasicMaterial({ color: 0x0ea5e9 }));
      g.add(mirror, normalLine, rayIn, rayOut);

      let mode = 'plane';
      const update = v => {
        const rad = (v.ang * Math.PI) / 180;
        const dx = Math.cos(rad) * 1.4, dz = Math.sin(rad) * 1.4;
        rayIn.position.set(-dx, 0.95, -dz); rayIn.rotation.set(0, -rad, Math.PI / 2);
        rayOut.position.set(-dx, 0.95, dz); rayOut.rotation.set(0, rad, Math.PI / 2);
        setObs(['Mirror Type', '∠i', '∠r'], [[mode, `${v.ang}°`, `${v.ang}°`]]);
      };
      const vals = buildHTMLControls([
        { id: 'ang', label: 'Incident Angle (∠i)', min: 10, max: 75, step: 5, value: 40, unit: '°' }
      ], v => `Mirror: ${mode.toUpperCase()}\n∠i = ${v.ang}°  |  ∠r = ${v.ang}°\nLaw Verified: ∠i = ∠r`, update);
      update(vals);
      buildButtons([
        { label: 'Plane Mirror', cls: 'primary', onClick: () => { mode = 'plane'; mirror.scale.z = 1; ctx.setObservation('Plane Mirror: ∠i = ∠r verified!', 'समतल ऐना: ∠i = ∠r प्रमाणित!'); } },
        { label: 'Concave (Converging)', onClick: () => { mode = 'concave'; ctx.setObservation('Concave mirror converges parallel rays to Focus F.', 'अवतल ऐनाले किरण एकत्रित गर्छ।'); } },
        { label: 'Convex (Diverging)', onClick: () => { mode = 'convex'; ctx.setObservation('Convex mirror diverges rays — erect, diminished image.', 'उत्तल ऐनाले किरण छर्छ।'); } }
      ]);
      registerRack([{ id: 'mirror', en: 'Plane / Curved Mirrors', ne: 'ऐनाहरू', icon: 'M', descEn: 'Adjust ∠i slider to verify ∠i = ∠r.', descNe: '∠i स्लाइडर चलाउनुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 7. C8 ELECTRICITY (Series/Parallel, Conductors & Electromagnet)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'circuits') {
      const batt = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 0.55), plastic(0x1e3a8a));
      batt.position.set(-2.0, 0.325, 0);
      const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 16), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.9 }));
      b1.position.set(0, 0.75, -0.5);
      const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 16), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.9 }));
      b2.position.set(0, 0.75, 0.55);
      const nail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.5, 16), metal(0x64748b, 0.3, 0.85));
      nail.rotation.z = Math.PI / 2; nail.position.set(2.0, 0.6, 0);
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 8, 24), metal(0xd97706, 0.25, 0.9));
      coil.rotation.y = Math.PI / 2; coil.position.set(2.0, 0.6, 0);
      const wire = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, 0.04), plastic(0xef4444));
      wire.position.set(-0.9, 0.15, 0);
      g.add(batt, b1, b2, nail, coil, wire);

      const setMode = (m) => {
        if (m === 'series') { b1.material.emissiveIntensity = 0.45; b2.material.emissiveIntensity = 0.45; ctx.setObservation('Series: bulbs share voltage (dimmer).', 'श्रेणीक्रममा बल्व मधुरो बल्छन्।'); }
        if (m === 'parallel') { b1.material.emissiveIntensity = 1.6; b2.material.emissiveIntensity = 1.6; ctx.setObservation('Parallel: both bulbs get full 6V (bright)!', 'समानान्तरमा दुवै बल्व चहकिलो बल्छन्!'); }
        if (m === 'insulator') { b1.material.emissiveIntensity = 0; b2.material.emissiveIntensity = 0; ctx.setObservation('Plastic / Wood inserted — Insulator blocks current.', 'कुचालक राख्दा बल्व निभ्छ।'); }
        if (m === 'magnet') { coil.material.color.setHex(0xf97316); ctx.playSuccess(); ctx.setObservation('Electromagnet ON — iron nail attracts paperclips!', 'विद्युत चुम्बक सक्रिय — पेपरक्लिप तानिन्छ!'); }
      };
      buildHTMLControls([], () => 'Series: R = R₁ + R₂ (dimmer)\nParallel: 1/R = 1/R₁ + 1/R₂ (full V)\nCopper/Iron = Conductor | Plastic/Wood = Insulator');
      setObs(['Mode', 'Bulb Brightness'], [['Series', 'Dimmer'], ['Parallel', 'Full Bright'], ['Conductor (Cu)', 'Glows'], ['Insulator (Plastic)', 'Off']]);
      buildButtons([
        { label: 'Series', onClick: () => setMode('series') },
        { label: 'Parallel', cls: 'primary', onClick: () => setMode('parallel') },
        { label: 'Test Insulator', onClick: () => setMode('insulator') },
        { label: 'Energize Electromagnet', cls: 'gold', onClick: () => setMode('magnet') }
      ]);
      registerRack([{ id: 'kit', en: 'Battery, Bulbs & Nail', ne: 'ब्याट्री, बल्व र किला', icon: 'E', descEn: 'Test modes below.', descNe: 'तलका बटन थिच्नुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 8. C8 SEPARATION (Filtration, Distillation & Chromatography)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'separation') {
      const filt = makeBeaker(0.45, 0.9, 0x78350f, 0.65); filt.position.set(-2.2, 0, 0);
      const dist = makeBeaker(0.5, 1.0, 0x0ea5e9, 0.55); dist.position.set(0, 0, 0);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.6, 0.04), plastic(0xf8fafc));
      strip.position.set(2.1, 0.85, 0);
      const band1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.05), plastic(0x2563eb)); band1.position.set(2.1, 1.25, 0);
      const band2 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.05), plastic(0xeab308)); band2.position.set(2.1, 0.9, 0);
      const band3 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.05), plastic(0xef4444)); band3.position.set(2.1, 0.55, 0);
      g.add(filt, dist, strip, band1, band2, band3);

      buildHTMLControls([], () => 'Filtration: Insoluble mud from water\nDistillation: Pure H₂O from salt water\nChromatography: Rf = d_pigment / d_solvent');
      setObs(['Method', 'Components'], [['Filtration', 'Mud + Clear water'], ['Distillation', 'Salt + Distilled water'], ['Chromatography', 'Blue, Yellow, Red dyes']]);
      buildButtons([
        { label: 'Run Filtration', cls: 'primary', onClick: () => { filt.userData.liq.material.color.setHex(0xbae6fd); ctx.playPourSound(); ctx.setObservation('Clear filtrate collected below muddy residue!', 'छानिएको सफा पानी तल जम्मा भयो!'); } },
        { label: 'Run Distillation', onClick: () => { dist.userData.liq.material.color.setHex(0xe0f2fe); ctx.playBubbleSound(); ctx.setObservation('Pure distilled water condensed separately from salt!', 'शुद्ध पानी बाफ बनेर छुट्टियो!'); } },
        { label: 'Run Chromatography', cls: 'gold', onClick: () => { band1.position.y = 1.4; band2.position.y = 1.05; band3.position.y = 0.72; ctx.setObservation('Ink separated into Blue, Yellow, and Red pigment bands!', 'मसी नीलो, पहेंलो र रातो रङमा छुटियो!'); } }
      ]);
      registerRack([{ id: 'sep', en: 'Filter + Distillation + Strip', ne: 'फिल्टर र क्रोमाटोग्राफी', icon: 'S', descEn: 'Run each separation method.', descNe: 'प्रत्येक विधि चलाउनुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 9. C8 ACIDS, BASES & SALTS (Indicators)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'acids_bases') {
      const rackBar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.9), wood(0x78350f));
      rackBar.position.set(0, 0.07, 0);
      const tLemon = makeTestTube(-1.1, 0.1, 0, 0xfef08a, 0.65);
      const tSoap = makeTestTube(0, 0.1, 0, 0xe0f2fe, 0.65);
      const tSalt = makeTestTube(1.1, 0.1, 0, 0xf8fafc, 0.65);
      g.add(rackBar, tLemon, tSoap, tSalt,
        labelSprite('Lemon (Acid)', '#b42318', '#fde68a', 0.7),
        labelSprite('Soap (Base)', '#143a7a', '#7dd3fc', 0.7),
        labelSprite('Salt (Neutral)', '#334155', '#e2e8f0', 0.7)
      );
      g.children[4].position.set(-1.1, 1.85, 0);
      g.children[5].position.set(0, 1.85, 0);
      g.children[6].position.set(1.1, 1.85, 0);

      buildHTMLControls([], () => 'Citric Acid (Lemon): pH ≈ 2.3\nSoap Water (Base): pH ≈ 9.5\nNaCl Solution (Salt): pH = 7.0');
      setObs(['Sample', 'Litmus', 'Methyl Orange', 'Phenolphthalein'], [
        ['Lemon Juice', 'Blue → Red', 'Pink/Red', 'Colorless'],
        ['Soap Water', 'Red → Blue', 'Yellow', 'Bright Pink'],
        ['Salt Solution', 'No change', 'Orange', 'Colorless']
      ]);
      buildButtons([
        { label: 'Test Litmus', onClick: () => { tLemon.userData.liq.material.color.setHex(0xef4444); tSoap.userData.liq.material.color.setHex(0x2563eb); tSalt.userData.liq.material.color.setHex(0xe2e8f0); ctx.setObservation('Litmus: Acid → Red, Base → Blue, Salt → unchanged!', 'अम्ल रातो, क्षार नीलो, नुन अपरिवर्तित!'); } },
        { label: 'Add Methyl Orange', cls: 'gold', onClick: () => { tLemon.userData.liq.material.color.setHex(0xf43f5e); tSoap.userData.liq.material.color.setHex(0xeab308); tSalt.userData.liq.material.color.setHex(0xf97316); ctx.setObservation('Methyl Orange: Acid → Red, Base → Yellow, Salt → Orange!', 'मिथाइल अरेन्ज: अम्ल रातो, क्षार पहेंलो!'); } },
        { label: 'Add Phenolphthalein', cls: 'primary', onClick: () => { tLemon.userData.liq.material.color.setHex(0xfef9c3); tSoap.userData.liq.material.color.setHex(0xec4899); tSalt.userData.liq.material.color.setHex(0xf8fafc); ctx.playSuccess(); ctx.setObservation('Phenolphthalein turns Soap Water BRIGHT PINK!', 'फेनोल्फथेलिनले साबुन पानी गुलाबी बनायो!'); } }
      ]);
      registerRack([{ id: 'ind', en: 'Indicators & 3 Tubes', ne: 'सूचक र ३ टेस्ट ट्युब', icon: 'I', descEn: 'Test indicators using buttons below.', descNe: 'सूचक बटनहरू थिच्नुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 10. C9 VERNIER CALIPERS & MICROMETER SCREW GAUGE
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'vernier') {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.28, 0.12), metal(0xcbd5e1, 0.2, 0.9));
      beam.position.set(0, 1.0, 0);
      const jawFixed = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.1, 0.14), metal(0x94a3b8));
      jawFixed.position.set(-2.1, 0.55, 0);
      const jawMove = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.1, 0.18), metal(0x475569));
      jawMove.position.set(-0.6, 0.55, 0);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.9, 24), metal(0xd97706, 0.25, 0.85));
      cyl.rotation.x = Math.PI / 2; cyl.position.set(-1.35, 0.45, 0);
      g.add(beam, jawFixed, jawMove, cyl);

      const update = v => {
        jawMove.position.x = -1.9 + v.dia * 0.45;
        cyl.scale.set(v.dia / 2.2, 1, v.dia / 2.2);
        const msr = Math.floor(v.dia * 10) / 10;
        const vsr = Math.round((v.dia - msr) * 100);
        setObs(['Instrument', 'MSR', 'VSR', 'Total Reading'], [['Vernier (LC 0.01 cm)', `${msr.toFixed(1)} cm`, `${vsr}`, `${v.dia.toFixed(2)} cm`]]);
      };
      const vals = buildHTMLControls([
        { id: 'dia', label: 'Cylinder Diameter', min: 1.0, max: 4.5, step: 0.01, value: 2.34, unit: ' cm' }
      ], v => {
        const msr = Math.floor(v.dia * 10) / 10;
        const vsr = Math.round((v.dia - msr) * 100);
        return `LC (Vernier) = 0.01 cm | Screw Gauge = 0.01 mm\nMSR = ${msr.toFixed(1)} cm  |  VSR = ${vsr}\nReading = ${msr.toFixed(1)} + (${vsr}×0.01) = ${v.dia.toFixed(2)} cm`;
      }, update);
      update(vals);
      registerRack([{ id: 'vc', en: 'Vernier + Brass Cylinder', ne: 'भर्नियर र बेलना', icon: 'V', descEn: 'Slide diameter to read MSR & VSR.', descNe: 'व्यास स्लाइडर चलाउनुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 11. C9 CLASSIFICATION SPECIMENS (Amoeba, Hydra, Earthworm, Fish)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'specimens') {
      const data = [
        { name: 'Amoeba', x: -2.4, col: 0x38bdf8, phylum: 'Protozoa · Pseudopodia' },
        { name: 'Hydra', x: -0.8, col: 0x10b981, phylum: 'Coelenterata · Tentacles' },
        { name: 'Earthworm', x: 0.8, col: 0xb45309, phylum: 'Annelida · Segmented' },
        { name: 'Fish (Rohu)', x: 2.4, col: 0x64748b, phylum: 'Chordata · Vertebrae/Gills' }
      ];
      data.forEach(s => {
        const jar = makeBeaker(0.42, 1.45, 0xe0f2fe, 0.85);
        jar.position.set(s.x, 0, 0);
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), plastic(s.col));
        body.position.set(s.x, 0.72, 0);
        if (s.name === 'Earthworm') body.scale.set(0.45, 1.8, 0.45);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.12, 20), plastic(0x0e2857));
        cap.position.set(s.x, 1.48, 0);
        const lbl = labelSprite(s.name, '#143a7a', '#ebb91c', 0.7);
        lbl.position.set(s.x, 1.88, 0);
        g.add(jar, body, cap, lbl);
      });
      buildHTMLControls([], () => 'Click specimen buttons to inspect phylum & features.');
      setObs(['Specimen', 'Classification'], data.map(d => [d.name, d.phylum]));
      buildButtons(data.map(d => ({ label: d.name, onClick: () => ctx.setObservation(`${d.name} — ${d.phylum}`, `${d.name} — ${d.phylum}`) })));
      registerRack([{ id: 'jars', en: 'Museum Specimen Jars', ne: 'नमुना जारहरू', icon: 'J', descEn: 'Tap specimens below to classify.', descNe: 'तलका नमुना हेर्नुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 12. C9 PLANT & ANIMAL TISSUES
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'tissues') {
      const xylem = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 2.0, 14), plastic(0x0284c7));
      xylem.position.set(-1.8, 1.0, 0);
      const phloem = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 2.0, 14), plastic(0x16a34a));
      phloem.position.set(-0.9, 1.0, 0);
      const epith = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.85), plastic(0xf59e0b));
      epith.position.set(0.3, 0.45, 0);
      const muscle = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.35, 0.4), plastic(0xdc2626));
      muscle.position.set(1.4, 0.6, 0);
      const neuron = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), plastic(0x7c3aed));
      neuron.position.set(2.5, 0.9, 0);
      g.add(xylem, phloem, epith, muscle, neuron);
      ['Xylem', 'Phloem', 'Epithelial', 'Muscular', 'Neuron'].forEach((n, i) => {
        const l = labelSprite(n, '#0e2857', '#ebb91c', 0.62);
        l.position.set([-1.8, -0.9, 0.3, 1.4, 2.5][i], 2.25, 0);
        g.add(l);
      });
      buildHTMLControls([], () => 'Plant: Xylem (water ↑), Phloem (food ⇅)\nAnimal: Epithelial (lining), Muscular (motion), Nervous (impulses)');
      buildButtons([
        { label: 'Xylem', onClick: () => ctx.setObservation('Xylem: lignified dead tubes carry water & minerals upward.', 'जाइलम: पानी र खनिज माथि ओसार्छ।') },
        { label: 'Phloem', onClick: () => ctx.setObservation('Phloem: living sieve tubes transport glucose.', 'फ्लोएम: खाना ओसार्छ।') },
        { label: 'Epithelial', onClick: () => ctx.setObservation('Epithelial: protective outer/inner lining tissue.', 'एपिथेलियल: सुरक्षात्मक तह।') },
        { label: 'Muscular', onClick: () => ctx.setObservation('Muscular: contractile fibers cause movement.', 'मांसपेशी: चाल र संकुचन।') },
        { label: 'Nervous', onClick: () => ctx.setObservation('Nervous: neurons transmit electrical signals.', 'स्नायु: सन्देश प्रवाह।') }
      ]);
      registerRack([{ id: 'tiss', en: 'Permanent Tissue Slides', ne: 'तन्तु स्लाइडहरू', icon: 'T', descEn: 'Inspect all 5 tissues.', descNe: '५ वटै तन्तु हेर्नुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 13. C9 ADAPTATION (Hydrilla vs Cactus)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'adaptation') {
      const tank = makeBeaker(0.85, 1.6, 0x0ea5e9, 0.8); tank.position.set(-1.5, 0, 0);
      const hydrilla = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.25, 1.25, 10), plastic(0x16a34a));
      hydrilla.position.set(-1.5, 0.65, 0);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.4, 0.7, 16), wood(0xb45309));
      pot.position.set(1.5, 0.35, 0);
      const cactus = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.5, 16), plastic(0x15803d));
      cactus.position.set(1.5, 1.3, 0);
      const l1 = labelSprite('Hydrilla (Hydrophyte)', '#0369a1', '#fef08a', 0.9); l1.position.set(-1.5, 2.0, 0);
      const l2 = labelSprite('Cactus (Xerophyte)', '#15803d', '#fef08a', 0.9); l2.position.set(1.5, 2.35, 0);
      g.add(tank, hydrilla, pot, cactus, l1, l2);
      buildHTMLControls([], () => 'Hydrilla: Aerenchyma air spaces, thin leaves, no waxy cuticle\nCactus: Spines (modified leaves), fleshy stem, thick waxy cuticle');
      buildButtons([
        { label: 'Inspect Hydrilla', cls: 'primary', onClick: () => ctx.setObservation('Hydrilla absorbs water across thin submerged leaves and floats via air spaces.', 'हाइड्रिलामा हावा भरिएका कोष र पातला पात हुन्छन्।') },
        { label: 'Inspect Cactus', cls: 'gold', onClick: () => ctx.setObservation('Cactus stores water in fleshy green stem; spines cut transpiration.', 'सिउँडीमा पानी सञ्चय गर्ने डाँठ र काँडादार पात हुन्छन्।') }
      ]);
      registerRack([{ id: 'ad', en: 'Hydrilla & Cactus', ne: 'हाइड्रिला र सिउँडी', icon: 'A', descEn: 'Compare both adaptations.', descNe: 'अनुकूलन तुलना गर्नुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 14. C9 NEWTON'S LAWS (Trolley + Spring Balance)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'newton') {
      const track = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.12, 1.0), metal(0x64748b));
      track.position.set(0, 0.06, 0);
      const trolley = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.68), plastic(0x143a7a));
      trolley.position.set(-2.2, 0.36, 0);
      g.add(track, trolley);
      let running = false, vx = 0, acc = 2;
      const update = v => {
        acc = v.f / v.m;
        setObs(['Force F', 'Mass m', 'a = F/m'], [[`${v.f} N`, `${v.m} kg`, `${acc.toFixed(2)} m/s²`]]);
      };
      const vals = buildHTMLControls([
        { id: 'f', label: 'Applied Force (F)', min: 1, max: 10, step: 0.5, value: 4, unit: ' N' },
        { id: 'm', label: 'Trolley Mass (m)', min: 0.5, max: 5, step: 0.5, value: 2, unit: ' kg' }
      ], v => `Newton's 2nd Law: F = m × a\na = ${v.f} / ${v.m} = ${(v.f / v.m).toFixed(2)} m/s²`, update);
      update(vals);
      buildButtons([
        { label: 'Apply Force & Launch', cls: 'primary', onClick: () => { trolley.position.x = -2.2; vx = 0; running = true; } },
        { label: 'Reset Trolley', onClick: () => { running = false; trolley.position.x = -2.2; vx = 0; } }
      ]);
      animFn = dt => {
        if (!running) return;
        vx += acc * dt * 0.9;
        trolley.position.x += vx * dt;
        if (trolley.position.x >= 2.2) { trolley.position.x = 2.2; running = false; ctx.playSuccess(); }
      };
      registerRack([{ id: 'trolley', en: 'Dynamics Trolley', ne: 'ट्रली र स्प्रिङ ब्यालेन्स', icon: 'N', descEn: 'Set F and m, then Launch!', descNe: 'F र m मिलाई ट्रली चलाउनुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 15. C9 SIMPLE MACHINES (Pulley & Inclined Plane)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'machines') {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.0, 0.16), metal(0x475569));
      stand.position.set(0, 1.5, -0.4);
      const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 24), metal(0xf59e0b));
      pulley.rotation.x = Math.PI / 2; pulley.position.set(0, 2.75, 0);
      const load = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), plastic(0x9e2f59));
      load.position.set(-0.32, 0.9, 0);
      g.add(stand, pulley, load);
      const update = v => {
        const ma = v.load / v.eff;
        const eta = (ma / v.vr) * 100;
        load.position.y = 0.6 + (eta / 100) * 1.1;
        setObs(['Load', 'Effort', 'MA = L/E', 'VR', 'η (%)'], [[`${v.load} N`, `${v.eff} N`, ma.toFixed(2), `${v.vr}`, `${Math.min(100, eta).toFixed(1)}%`]]);
      };
      const vals = buildHTMLControls([
        { id: 'load', label: 'Load (L)', min: 10, max: 100, step: 5, value: 40, unit: ' N' },
        { id: 'eff', label: 'Effort (E)', min: 10, max: 60, step: 2, value: 25, unit: ' N' },
        { id: 'vr', label: 'Velocity Ratio (VR)', min: 1, max: 4, step: 1, value: 2, unit: '' }
      ], v => {
        const ma = v.load / v.eff;
        return `MA = L / E = ${ma.toFixed(2)}\nVR = ${v.vr}\nEfficiency η = (MA/VR)×100% = ${Math.min(100, (ma / v.vr) * 100).toFixed(1)}%`;
      }, update);
      update(vals);
      registerRack([{ id: 'pulley', en: 'Pulley Rig + Load', ne: 'पुली र भार', icon: 'M', descEn: 'Adjust Load, Effort & VR.', descNe: 'भार, प्रयास र VR मिलाउनुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 16. C9 WAVES & SOUND (Slinky Wave Speed)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'waves') {
      const nodes = [];
      for (let i = 0; i < 28; i++) {
        const sp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), plastic(i % 2 ? 0x143a7a : 0xebb91c));
        sp.position.set(-2.7 + i * 0.2, 1.0, 0);
        g.add(sp); nodes.push(sp);
      }
      let freq = 2, waveV = 2;
      const update = v => { freq = v.f; waveV = v.v; setObs(['f (Hz)', 'v (m/s)', 'λ = v/f'], [[`${v.f}`, `${v.v}`, `${(v.v / v.f).toFixed(2)} m`]]); };
      const vals = buildHTMLControls([
        { id: 'f', label: 'Frequency (f)', min: 0.5, max: 5, step: 0.5, value: 2, unit: ' Hz' },
        { id: 'v', label: 'Wave Speed (v)', min: 1, max: 6, step: 0.5, value: 2, unit: ' m/s' }
      ], v => `v = f × λ\nWavelength λ = v / f = ${(v.v / v.f).toFixed(2)} m`, update);
      update(vals);
      animFn = dt => {
        t += dt;
        const lam = Math.max(0.5, waveV / freq);
        nodes.forEach((n, i) => {
          n.position.y = 1.0 + Math.sin((i * 0.2 / lam) * Math.PI * 2 - t * freq * Math.PI * 2) * 0.5;
        });
      };
      registerRack([{ id: 'slinky', en: 'Slinky Wave Spring', ne: 'स्लिंकी स्प्रिङ', icon: 'W', descEn: 'Watch live wave motion.', descNe: 'तरङ्ग गति अवलोकन गर्नुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 17. C9 CHEMICAL REACTIONS (4 Types)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'reactions') {
      const tubes = [
        makeTestTube(-1.8, 0.05, 0, 0xe2e8f0, 0.4), // Combination
        makeTestTube(-0.6, 0.05, 0, 0xbae6fd, 0.6), // Decomposition
        makeTestTube(0.6, 0.05, 0, 0x0284c7, 0.65), // Displacement CuSO4
        makeTestTube(1.8, 0.05, 0, 0xec4899, 0.65)  // Neutralization
      ];
      tubes.forEach(tb => g.add(tb));
      ['Comb.', 'Decomp.', 'Displ.', 'Neutr.'].forEach((n, i) => {
        const l = labelSprite(n, '#143a7a', '#ebb91c', 0.62); l.position.set(-1.8 + i * 1.2, 1.78, 0); g.add(l);
      });
      buildHTMLControls([], () => '1. 2Mg + O₂ → 2MgO\n2. 2H₂O₂ → 2H₂O + O₂↑\n3. Fe + CuSO₄ → FeSO₄ + Cu↓\n4. HCl + NaOH → NaCl + H₂O');
      buildButtons([
        { label: 'Combination', onClick: () => { tubes[0].userData.liq.material.color.setHex(0xffffff); ctx.playFlameSound(); ctx.setObservation('2Mg + O₂ → 2MgO (white ash & bright light!)', 'म्याग्नेसियम सेतो प्रकाशसहित बल्यो!'); } },
        { label: 'Decomposition', onClick: () => { tubes[1].userData.liq.material.color.setHex(0x38bdf8); ctx.playBubbleSound(); ctx.setObservation('2H₂O₂ → 2H₂O + O₂↑ (vigorous O₂ bubbles!)', 'अक्सिजन ग्यासका फोका निस्किए!'); } },
        { label: 'Displacement', cls: 'primary', onClick: () => { tubes[2].userData.liq.material.color.setHex(0x4ade80); ctx.playClink(); ctx.setObservation('Fe + CuSO₄ (blue) → FeSO₄ (pale green) + Cu↓!', 'नीलो घोल हल्का हरियो भयो!'); } },
        { label: 'Neutralization', cls: 'gold', onClick: () => { tubes[3].userData.liq.material.color.setHex(0xf8fafc); ctx.playSuccess(); ctx.setObservation('HCl + NaOH → NaCl + H₂O (pink turned colorless!)', 'गुलाबी घोल रङ्गहीन (उदासीन) भयो!'); } }
      ]);
      registerRack([{ id: 'rxn', en: '4-Tube Reaction Kit', ne: '४ प्रतिक्रिया टेस्ट ट्युब', icon: 'R', descEn: 'Trigger each reaction below.', descNe: 'तलका प्रतिक्रिया चलाउनुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 18. C9 H2 & O2 GASES + METALS VS NON-METALS
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'h2_o2_metals') {
      const fH2 = makeBeaker(0.5, 1.1, 0xe0f2fe, 0.55); fH2.position.set(-1.6, 0, 0);
      const fO2 = makeBeaker(0.5, 1.1, 0xbae6fd, 0.55); fO2.position.set(0, 0, 0);
      const cu = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 0.45), metal(0xd97706, 0.2, 0.92)); cu.position.set(1.6, 0.125, -0.35);
      const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24), plastic(0xfacc15)); s.position.set(1.6, 0.24, 0.45);
      g.add(fH2, fO2, cu, s);
      buildHTMLControls([], () => 'H₂: Zn + 2HCl → ZnCl₂ + H₂↑ ("pop" sound)\nO₂: 2H₂O₂ → 2H₂O + O₂↑ (rekindles splint)\nCu = Metal (lustrous) | S = Non-metal (dull)');
      buildButtons([
        { label: 'Test H₂ ("Pop")', cls: 'primary', onClick: () => { ctx.playHissSound(); ctx.setObservation('H₂ burns with a sharp "POP" sound!', 'हाइड्रोजन "पप" आवाजसहित बल्यो!'); } },
        { label: 'Test O₂ (Glowing Splint)', cls: 'gold', onClick: () => { ctx.playFlameSound(); ctx.setObservation('O₂ rekindles the glowing splint brightly!', 'अक्सिजनले झिल्को सिन्का पुन: बाल्यो!'); } },
        { label: 'Compare Cu vs S', onClick: () => ctx.setObservation('Copper is lustrous & conductive; Sulphur is dull & brittle.', 'तामा चम्किलो सुचालक, गन्धक फुस्रो कुचालक।') }
      ]);
      registerRack([{ id: 'h2o2', en: 'H₂/O₂ Flasks + Cu/S', ne: 'H₂/O₂ र धातु/अधातु', icon: 'G', descEn: 'Run gas & metal tests.', descNe: 'परीक्षण गर्नुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 19. C10 DNA DOUBLE HELIX & TRAITS
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'dna') {
      const helix = new THREE.Group();
      const colors = [[0xef4444, 0xfacc15], [0x2563eb, 0x16a34a]];
      for (let i = 0; i < 16; i++) {
        const y = 0.2 + i * 0.18;
        const a = i * 0.42;
        const r = 0.72;
        const pair = colors[i % 2];
        const left = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), plastic(0x143a7a));
        const right = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), plastic(0x143a7a));
        left.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        right.position.set(-Math.cos(a) * r, y, -Math.sin(a) * r);
        const rung1 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, r, 8), plastic(pair[0]));
        const rung2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, r, 8), plastic(pair[1]));
        rung1.position.set(Math.cos(a) * r * 0.5, y, Math.sin(a) * r * 0.5);
        rung2.position.set(-Math.cos(a) * r * 0.5, y, -Math.sin(a) * r * 0.5);
        rung1.rotation.set(0, -a, Math.PI / 2);
        rung2.rotation.set(0, -a, Math.PI / 2);
        helix.add(left, right, rung1, rung2);
      }
      g.add(helix);
      const update = v => {
        const recPct = ((v.rec / v.tot) * 100).toFixed(1);
        setObs(['Trait Survey', 'Count', 'Percentage'], [['Total students', `${v.tot}`, '100%'], ['Dominant', `${v.tot - v.rec}`, `${(100 - parseFloat(recPct)).toFixed(1)}%`], ['Recessive', `${v.rec}`, `${recPct}%`]]);
      };
      const vals = buildHTMLControls([
        { id: 'tot', label: 'Class Students', min: 10, max: 60, step: 2, value: 40, unit: '' },
        { id: 'rec', label: 'Recessive Count', min: 0, max: 30, step: 1, value: 10, unit: '' }
      ], v => `Base Pairing: A = T (red-yellow) | G ≡ C (blue-green)\nDominant: ${Math.max(0, v.tot - v.rec)} (${Math.max(0, ((v.tot - v.rec) / v.tot) * 100).toFixed(1)}%)\nRecessive: ${v.rec} (${((v.rec / v.tot) * 100).toFixed(1)}%)`, update);
      update(vals);
      animFn = dt => { helix.rotation.y += dt * 0.55; };
      registerRack([{ id: 'dna', en: 'DNA Base-Pair Kit', ne: 'DNA जोडी किट', icon: 'D', descEn: 'Inspect rotating 3D helix.', descNe: 'DNA डबल हेलिक्स हेर्नुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 20. C10 TRANSPIRATION & FLOWER DISSECTION
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'transpiration_flower') {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.65, 16), wood(0xb45309)); pot.position.set(-1.5, 0.325, 0);
      const plant = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.0, 10), plastic(0x16a34a)); plant.position.set(-1.5, 1.05, 0);
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.85, 24, 1, true), solidGlass(0xe0f2fe, 0.32)); jar.position.set(-1.5, 0.925, 0);
      const flower = new THREE.Group(); flower.position.set(1.5, 1.1, 0);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), plastic(0xe11d48));
        p.scale.set(1.2, 0.25, 0.75);
        p.position.set(Math.cos(ang) * 0.42, 0, Math.sin(ang) * 0.42);
        p.rotation.y = -ang;
        flower.add(p);
      }
      const pistil = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.75, 12), plastic(0xfacc15));
      pistil.position.y = 0.25; flower.add(pistil);
      g.add(pot, plant, jar, flower);
      buildHTMLControls([], () => 'Bell Jar: H₂O drops condense via stomatal transpiration\nFlower: Calyx, Corolla, Androecium, Gynoecium');
      buildButtons([
        { label: 'Sunlight → Transpiration', cls: 'primary', onClick: () => { jar.material.opacity = 0.58; ctx.setObservation('Water droplets condensed on inner glass wall!', 'जारको भित्तामा पानीका थोपा जमे!'); } },
        { label: 'Dissect Flower Whorls', cls: 'gold', onClick: () => { flower.children.forEach((c, i) => { if (i < 6) c.position.y = -0.3; }); ctx.setObservation('Petals opened exposing central Stamen & Pistil!', 'फूल खुल्दा पुंकेसर र स्त्रीकेसर देखियो!'); } }
      ]);
      registerRack([{ id: 'tf', en: 'Bell Jar + Hibiscus Flower', ne: 'बेल जार र फूल', icon: 'F', descEn: 'Tap buttons to test both parts.', descNe: 'तलका बटन थिच्नुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 21. C10 SPECIFIC HEAT CAPACITY
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'specific_heat') {
      const cal = makeBeaker(0.65, 1.3, 0x38bdf8, 0.7); cal.position.set(0, 0, 0);
      const block = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), metal(0xd97706, 0.2, 0.92));
      block.position.set(0, 0.45, 0);
      g.add(cal, block);
      const update = v => {
        const sW = 4200;
        const tMix = (v.m1 * v.s1 * v.t1 + v.m2 * sW * v.t2) / (v.m1 * v.s1 + v.m2 * sW);
        setObs(['Hot Metal', 'Water Temp', 'Equilibrium T_m'], [[`${v.t1}°C`, `${v.t2}°C`, `${tMix.toFixed(2)}°C`]]);
      };
      const vals = buildHTMLControls([
        { id: 'm1', label: 'Solid Mass (m₁)', min: 0.1, max: 1.0, step: 0.05, value: 0.2, unit: ' kg' },
        { id: 's1', label: 'Specific Heat (s₁)', min: 300, max: 1000, step: 50, value: 400, unit: ' J/kg°C' },
        { id: 't1', label: 'Hot Temp (T₁)', min: 60, max: 100, step: 2, value: 90, unit: '°C' },
        { id: 'm2', label: 'Water Mass (m₂)', min: 0.1, max: 0.6, step: 0.05, value: 0.25, unit: ' kg' },
        { id: 't2', label: 'Water Temp (T₂)', min: 15, max: 35, step: 1, value: 25, unit: '°C' }
      ], v => {
        const tMix = (v.m1 * v.s1 * v.t1 + v.m2 * 4200 * v.t2) / (v.m1 * v.s1 + v.m2 * 4200);
        return `Heat Lost = Heat Gained\nT_mix = ${tMix.toFixed(2)} °C\nQ = ${(v.m2 * 4200 * (tMix - v.t2)).toFixed(0)} J`;
      }, update);
      update(vals);
      registerRack([{ id: 'cal', en: 'Calorimeter + Metal Block', ne: 'क्यालोरीमिटर र धातु', icon: 'Q', descEn: 'Adjust mass/temp to solve T_mix.', descNe: 'पिण्ड/तापक्रम मिलाउनुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 22. C10 CONVEX LENS FOCAL LENGTH & RAY DIAGRAMS
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'lenses') {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.12, 0.8), metal(0x475569));
      bench.position.set(0, 0.06, 0);
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 18), solidGlass(0x7dd3fc, 0.5));
      lens.scale.set(0.18, 1.0, 0.6); lens.position.set(0, 1.15, 0);
      const obj = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.65, 10), plastic(0xef4444));
      const img = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.65, 10), plastic(0x0ea5e9));
      g.add(bench, lens, obj, img);
      const update = v => {
        const f = 15;
        const u = v.u;
        obj.position.set(-Math.min(2.9, u / 16), 0.7, 0);
        if (Math.abs(u - f) < 0.8) {
          img.visible = false;
          setObs(['u', 'f', 'Image'], [[`${u} cm`, '15 cm', 'At Infinity (∞)']]);
          return;
        }
        const vImg = (f * u) / (u - f);
        img.visible = true;
        img.position.set(Math.max(-2.9, Math.min(2.9, vImg / 16)), vImg > 0 ? 0.4 : 0.9, 0);
        img.rotation.z = vImg > 0 ? Math.PI : 0;
        const mag = Math.min(2.2, Math.abs(vImg / u));
        img.scale.set(1, mag, 1);
        setObs(['u', 'v', 'Type'], [[`${u} cm`, `${vImg.toFixed(1)} cm`, vImg > 0 ? 'Real, Inverted' : 'Virtual, Erect']]);
      };
      const vals = buildHTMLControls([
        { id: 'u', label: 'Object Distance (u)', min: 8, max: 50, step: 1, value: 30, unit: ' cm' }
      ], v => {
        const f = 15;
        if (Math.abs(v.u - f) < 0.8) return `f = 15 cm | P = +6.67 D\nImage forms at INFINITY (∞)`;
        const vi = (f * v.u) / (v.u - f);
        return `1/f = 1/u + 1/v  (f = 15 cm, P = +6.67 D)\nv = ${vi.toFixed(1)} cm | m = ${(Math.abs(vi / v.u)).toFixed(2)}×\n${vi > 0 ? 'Real & Inverted' : 'Virtual & Erect'}`;
      }, update);
      update(vals);
      registerRack([{ id: 'lens', en: 'Convex Lens (f=15cm)', ne: 'उत्तल लेन्स', icon: 'L', descEn: 'Slide object distance u.', descNe: 'वस्तुको दूरी u सार्नुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 23. C10 ELECTROMAGNETIC INDUCTION & HOUSE WIRING
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'emi') {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.14, 14, 32), metal(0xd97706, 0.25, 0.92));
      coil.rotation.y = Math.PI / 2; coil.position.set(0, 1.0, 0);
      const magnet = new THREE.Group();
      const mN = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.3, 0.3), plastic(0xef4444)); mN.position.x = 0.325;
      const mS = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.3, 0.3), plastic(0x2563eb)); mS.position.x = -0.325;
      magnet.add(mN, mS); magnet.position.set(-1.6, 1.0, 0);
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 24), plastic(0xf8fafc));
      dial.rotation.x = Math.PI / 2; dial.position.set(1.8, 1.0, 0);
      const needle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.38, 0.05), plastic(0xb42318));
      needle.position.set(1.8, 1.08, 0.08);
      g.add(coil, magnet, dial, needle);
      let active = false, dir = 1;
      buildHTMLControls([], () => "Faraday's Law: ε = −N·(ΔΦ/Δt)\nHouse Wiring: Fuse on Live wire, Parallel sockets, Earth wire");
      buildButtons([
        { label: 'Plunge Magnet IN/OUT', cls: 'primary', onClick: () => { active = !active; ctx.setObservation(active ? 'Moving magnet induces alternating galvanometer deflection!' : 'Magnet stopped — induced EMF drops to zero!', active ? 'चुम्बक चलाउँदा सुई घुम्यो!' : 'चुम्बक रोकियो — EMF शून्य!'); } },
        { label: 'House Wiring Tip', cls: 'gold', onClick: () => ctx.setObservation('Live (Red/Brown) → Fuse → Switch → Parallel Load; Neutral (Blue/Black); Earth (Green).', 'लाइभ तारमा फ्युज, सबै उपकरण समानान्तर र अर्थ तार सुरक्षाको लागि।') }
      ]);
      animFn = dt => {
        if (!active) { needle.rotation.z *= 0.9; return; }
        t += dt;
        magnet.position.x = Math.sin(t * 2.5) * 1.4 - 0.1;
        needle.rotation.z = -Math.cos(t * 2.5) * 0.95;
      };
      registerRack([{ id: 'emi', en: 'Coil, Magnet & Galvanometer', ne: 'क्वाइल र चुम्बक', icon: 'I', descEn: 'Press Plunge Magnet IN/OUT.', descNe: 'चुम्बक चलाउन थिच्नुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 24. C10 3D MODERN PERIODIC TABLE (First 36 Elements)
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'periodic') {
      const elems = [
        [1,'H',0,0,'non'],[2,'He',17,0,'nob'],
        [3,'Li',0,1,'met'],[4,'Be',1,1,'met'],[5,'B',12,1,'mld'],[6,'C',13,1,'non'],[7,'N',14,1,'non'],[8,'O',15,1,'non'],[9,'F',16,1,'non'],[10,'Ne',17,1,'nob'],
        [11,'Na',0,2,'met'],[12,'Mg',1,2,'met'],[13,'Al',12,2,'met'],[14,'Si',13,2,'mld'],[15,'P',14,2,'non'],[16,'S',15,2,'non'],[17,'Cl',16,2,'non'],[18,'Ar',17,2,'nob'],
        [19,'K',0,3,'met'],[20,'Ca',1,3,'met'],[26,'Fe',7,3,'met'],[29,'Cu',10,3,'met'],[30,'Zn',11,3,'met'],[32,'Ge',13,3,'mld'],[33,'As',14,3,'mld'],[35,'Br',16,3,'non'],[36,'Kr',17,3,'nob']
      ];
      const meshes = [];
      const colMap = { met: 0x1d4ed8, mld: 0xf59e0b, non: 0x16a34a, nob: 0x9e2f59 };
      elems.forEach(([z, sym, col, row, cls]) => {
        const h = 0.25 + (z / 36) * 1.1;
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, h, 0.28), plastic(colMap[cls]));
        m.position.set(-2.7 + col * 0.32, h / 2, -0.8 + row * 0.45);
        m.userData = { cls, sym, z };
        g.add(m); meshes.push(m);
      });
      const filterCls = target => {
        meshes.forEach(m => { m.material.opacity = (target === 'all' || m.userData.cls === target) ? 1 : 0.15; m.material.transparent = true; });
      };
      buildHTMLControls([], () => 'Blue = Metals | Yellow = Metalloids\nGreen = Non-Metals | Rose = Noble Gases');
      setObs(['Class', 'Examples'], [['Metals', 'Li, Na, K, Ca, Fe, Cu, Zn'], ['Metalloids', 'B, Si, Ge, As'], ['Non-Metals', 'H, C, N, O, F, Cl, S'], ['Noble Gases', 'He, Ne, Ar, Kr']]);
      buildButtons([
        { label: 'All', cls: 'primary', onClick: () => filterCls('all') },
        { label: 'Metals', onClick: () => filterCls('met') },
        { label: 'Metalloids', cls: 'gold', onClick: () => filterCls('mld') },
        { label: 'Non-Metals', onClick: () => filterCls('non') },
        { label: 'Noble Gases', onClick: () => filterCls('nob') }
      ]);
      registerRack([{ id: 'pt', en: '3D Periodic Tiles', ne: '३D आवर्त तालिका', icon: 'P', descEn: 'Filter classes using buttons below.', descNe: 'समूह फिल्टर गर्नुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 25. C10 RATE OF CHEMICAL REACTIONS
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'rate') {
      const flask = makeBeaker(0.7, 1.4, 0x0ea5e9, 0.65);
      const bubbles = [];
      for (let i = 0; i < 20; i++) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        b.position.set((Math.random() - 0.5) * 0.9, 0.1 + Math.random() * 1.1, (Math.random() - 0.5) * 0.9);
        flask.add(b); bubbles.push(b);
      }
      g.add(flask);
      let speed = 1;
      const update = v => {
        speed = (v.temp / 25) * (v.conc / 1) * v.area * (v.cat ? 1.8 : 1);
        setObs(['Temp', 'Conc', 'Area Factor', 'Catalyst', 'Rate Index'], [[`${v.temp}°C`, `${v.conc} M`, `${v.area}×`, v.cat ? 'Yes' : 'No', `${speed.toFixed(2)}×`]]);
      };
      const vals = buildHTMLControls([
        { id: 'temp', label: 'Temperature (°C)', min: 10, max: 80, step: 5, value: 25, unit: '°C' },
        { id: 'conc', label: 'Acid Molarity (M)', min: 0.5, max: 3, step: 0.5, value: 1, unit: ' M' },
        { id: 'area', label: 'Surface Area (1=Chips, 3=Powder)', min: 1, max: 3, step: 1, value: 1, unit: '×' },
        { id: 'cat', label: 'Catalyst (0=Off, 1=On)', min: 0, max: 1, step: 1, value: 0, unit: '' }
      ], v => {
        const sp = (v.temp / 25) * v.conc * v.area * (v.cat ? 1.8 : 1);
        return `Relative Reaction Rate = ${sp.toFixed(2)}×\nFaster collisions → Higher CO₂ / O₂ evolution!`;
      }, update);
      update(vals);
      animFn = dt => {
        bubbles.forEach(b => {
          b.position.y += dt * (0.25 + speed * 0.35);
          if (b.position.y > 1.3) b.position.y = 0.1;
        });
      };
      registerRack([{ id: 'rate', en: 'Reaction Flask + Bubbles', ne: 'प्रतिक्रिया फ्लास्क', icon: 'K', descEn: 'Adjust sliders to change speed.', descNe: 'स्लाइडर चलाएर गति हेर्नुहोस्।' }], () => {});
    }

    // ═══════════════════════════════════════════════════════════════════════
    // 26. C10 HYDROCARBONS (CH4, C2H6, C2H4) + WATER HARDNESS + SOAP
    // ═══════════════════════════════════════════════════════════════════════
    else if (type === 'hydrocarbons') {
      const molGroup = new THREE.Group(); molGroup.position.set(-1.35, 1.35, 0.2);
      const rackBase = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 0.72), wood(0x78350f));
      rackBase.position.set(1.55, 0.07, 0);
      const tSoft = makeTestTube(1.1, 0.1, 0, 0x7dd3fc, 0.62);
      const tHard = makeTestTube(2.0, 0.1, 0, 0xcbd5e1, 0.62);
      const lSoft = labelSprite('Soft Water', '#0369a1', '#fef08a', 0.65); lSoft.position.set(1.1, 1.72, 0.15);
      const lHard = labelSprite('Hard Water', '#475569', '#fef08a', 0.65); lHard.position.set(2.0, 1.72, 0.15);
      g.add(molGroup, rackBase, tSoft, tHard, lSoft, lHard);

      function buildMol(kind) {
        while (molGroup.children.length) molGroup.remove(molGroup.children[0]);
        const cMat = plastic(0x18181b), hMat = plastic(0xf8fafc), bMat = metal(0x94a3b8);
        const atom = (x, y, z, col, r) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), col); m.position.set(x, y, z); molGroup.add(m); };
        const bond = (p1, p2, dbl = false) => {
          const a = new THREE.Vector3(...p1), b = new THREE.Vector3(...p2);
          const dir = new THREE.Vector3().subVectors(b, a);
          const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
          const make = off => {
            const cy = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, dir.length(), 8), bMat);
            cy.position.copy(mid).add(off);
            cy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
            molGroup.add(cy);
          };
          if (dbl) { make(new THREE.Vector3(0, 0.07, 0)); make(new THREE.Vector3(0, -0.07, 0)); }
          else make(new THREE.Vector3(0, 0, 0));
        };
        if (kind === 'ch4') {
          atom(0, 0, 0, cMat, 0.24);
          [[0.55,0.55,0.55],[0.55,-0.55,-0.55],[-0.55,0.55,-0.55],[-0.55,-0.55,0.55]].forEach(p => { atom(...p, hMat, 0.14); bond([0,0,0], p); });
          ctx.setObservation('Methane (CH₄): Saturated alkane, tetrahedral 109.5°.', 'मिथेन (CH₄): संतृप्त अल्केन।');
        } else if (kind === 'c2h6') {
          atom(-0.45,0,0,cMat,0.23); atom(0.45,0,0,cMat,0.23); bond([-0.45,0,0],[0.45,0,0]);
          [[-0.8,0.45,0.35],[-0.8,-0.45,0.35],[-0.8,0,-0.55]].forEach(p=>{atom(...p,hMat,0.13); bond([-0.45,0,0],p);});
          [[0.8,0.45,-0.35],[0.8,-0.45,-0.35],[0.8,0,0.55]].forEach(p=>{atom(...p,hMat,0.13); bond([0.45,0,0],p);});
          ctx.setObservation('Ethane (C₂H₆): Single C–C bond, saturated alkane.', 'इथेन (C₂H₆): एकल C–C बन्ध।');
        } else {
          atom(-0.42,0,0,cMat,0.23); atom(0.42,0,0,cMat,0.23); bond([-0.42,0,0],[0.42,0,0], true);
          [[-0.85,0.5,0],[-0.85,-0.5,0]].forEach(p=>{atom(...p,hMat,0.13); bond([-0.42,0,0],p);});
          [[0.85,0.5,0],[0.85,-0.5,0]].forEach(p=>{atom(...p,hMat,0.13); bond([0.42,0,0],p);});
          ctx.setObservation('Ethene (C₂H₄): Double C=C bond, unsaturated alkene!', 'इथिन (C₂H₄): दोहोरो C=C बन्ध!');
        }
      }
      buildMol('ch4');
      buildHTMLControls([], () => 'Alkanes: CₙH₂ₙ₊₂ (CH₄, C₂H₆)\nAlkenes: CₙH₂ₙ (C₂H₄ double bond)\nOpen Theory & Viva to view real RDKit 2D structures!');
      buildButtons([
        { label: 'Methane (CH₄)', cls: 'primary', onClick: () => buildMol('ch4') },
        { label: 'Ethane (C₂H₆)', onClick: () => buildMol('c2h6') },
        { label: 'Ethene (C₂H₄)', cls: 'gold', onClick: () => buildMol('c2h4') },
        { label: 'Shake Soap Test', onClick: () => { tSoft.userData.liq.material.color.setHex(0xffffff); tHard.userData.liq.material.color.setHex(0xa8a29e); ctx.playBubbleSound(); ctx.setObservation('Soft water produces rich lather; Hard water forms scum!', 'नरम पानीमा फिँज, कडा पानीमा स्कम बन्यो!'); } }
      ]);
      animFn = dt => { molGroup.rotation.y += dt * 0.6; };
      registerRack([{ id: 'kit', en: 'Ball-Stick Kit + Soap', ne: 'हाइड्रोकार्बन र साबुन किट', icon: 'C', descEn: 'Switch CH₄ / C₂H₆ / C₂H₄ or shake soap.', descNe: 'मिथेन/इथेन/इथिन छान्नुहोस्।' }], () => {});
    }

    return animFn;
  }

  window.SNSSCDCEngine = { mount: mountCDCPractical };
})();
