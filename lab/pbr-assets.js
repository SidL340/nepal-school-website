/* ============================================================================
   Shree Nepal Secondary School — Real PBR 3D Laboratory Assets Library
   Provides:
     - Procedural studio/lab PMREM environment map (real glass & metal reflections)
     - Procedural PBR canvas textures (granite, ceramic tile, wood grain,
       brushed steel, ruler ticks, graduated pyrex, thermometer, Vernier/screw
       scales, analog meters, live digital LCD readouts, periodic tiles)
     - Multi-part LatheGeometry / ExtrudeGeometry / TubeGeometry apparatus:
       beakers, Erlenmeyer flasks, distillation flasks, Liebig condenser,
       test tubes + wooden rack, retort stand + bosshead clamp, Bunsen burner
       with animated dual-cone flame, digital balance, stopwatch, meter scale,
       spring balance with helical coil, analog meters, bar magnet, solenoid,
       Vernier calipers, screw gauge, botanical specimens, Amoeba/Hydra/Worm/Fish
   ============================================================================ */
(function () {
  'use strict';

  // ── 1. Procedural Lab HDR-like Environment Map (PMREMGenerator) ───────────
  function buildLabEnvironment(renderer) {
    if (!renderer || typeof THREE.PMREMGenerator === 'undefined') return null;
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x475e78);

      // Bright ceiling studio softbox panels (gives crisp specular streaks on glass & steel!)
      const panelGeo = new THREE.PlaneGeometry(8, 2.5);
      const panelMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
      [[-5, 6, 0], [0, 6, -2], [5, 6, 0], [0, 6, 4]].forEach(([x, y, z]) => {
        const p = new THREE.Mesh(panelGeo, panelMat);
        p.position.set(x, y, z);
        p.rotation.x = Math.PI / 2;
        envScene.add(p);
      });
      // Cool daylight window wall
      const win = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshBasicMaterial({ color: 0xcbe6ff, side: THREE.DoubleSide }));
      win.position.set(-9, 2, 0);
      win.rotation.y = Math.PI / 2;
      envScene.add(win);
      // Warm opposite wall bounce + dark granite floor bounce
      const warm = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshBasicMaterial({ color: 0xead8be, side: THREE.DoubleSide }));
      warm.position.set(9, 2, 0);
      warm.rotation.y = -Math.PI / 2;
      envScene.add(warm);
      const floorBounce = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshBasicMaterial({ color: 0x1e293b, side: THREE.DoubleSide }));
      floorBounce.position.set(0, -4, 0);
      floorBounce.rotation.x = -Math.PI / 2;
      envScene.add(floorBounce);

      const rt = pmrem.fromScene(envScene, 0.035);
      pmrem.dispose();
      return rt.texture;
    } catch (e) {
      return null;
    }
  }

  // ── 2. Procedural PBR Canvas Textures ─────────────────────────────────────
  function makeGraniteTexture() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const x = c.getContext('2d');
    x.fillStyle = '#2c3543';
    x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6500; i++) {
      const px = Math.random() * 512, py = Math.random() * 512;
      const r = 0.7 + Math.random() * 2.1;
      const tone = Math.random();
      x.fillStyle = tone < 0.35 ? 'rgba(15,23,36,0.55)' : tone < 0.75 ? 'rgba(71,85,105,0.45)' : 'rgba(203,213,225,0.28)';
      x.fillRect(px, py, r, r);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1.4);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeLabTileWallTexture() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const x = c.getContext('2d');
    // Mid-dark school lab slate-blue ceramic tiles so glass & Pyrex markings pop clearly!
    x.fillStyle = '#364d68';
    x.fillRect(0, 0, 512, 256);
    for (let row = 0; row < 4; row++) {
      const off = (row % 2) * 64;
      for (let xx = -64; xx <= 512; xx += 128) {
        const shade = (Math.random() - 0.5) * 10;
        x.fillStyle = `rgb(${54 + shade}, ${77 + shade}, ${104 + shade})`;
        x.fillRect(xx + off + 2, row * 64 + 2, 124, 60);
        x.fillStyle = 'rgba(255,255,255,0.06)';
        x.fillRect(xx + off + 2, row * 64 + 2, 124, 5);
      }
    }
    x.strokeStyle = '#223347'; x.lineWidth = 3;
    for (let yy = 0; yy <= 256; yy += 64) {
      x.beginPath(); x.moveTo(0, yy); x.lineTo(512, yy); x.stroke();
    }
    for (let row = 0; row < 4; row++) {
      const off = (row % 2) * 64;
      for (let xx = -64; xx <= 512; xx += 128) {
        x.beginPath(); x.moveTo(xx + off, row * 64); x.lineTo(xx + off, (row + 1) * 64); x.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 3);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeWoodTexture(base = '#8f5a30', grain = '#633b1d') {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = base; x.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 65; i++) {
      x.strokeStyle = grain;
      x.globalAlpha = 0.14 + Math.random() * 0.22;
      x.lineWidth = 1 + Math.random() * 2.5;
      x.beginPath();
      const y0 = Math.random() * 256;
      x.moveTo(0, y0);
      x.bezierCurveTo(170, y0 + (Math.random() - 0.5) * 18, 340, y0 + (Math.random() - 0.5) * 18, 512, y0);
      x.stroke();
    }
    x.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeGraduatedTexture(label = 'PYREX 250 mL', maxMl = 250, steps = 5) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const x = c.getContext('2d');
    x.clearRect(0, 0, 512, 256);
    x.strokeStyle = 'rgba(255,255,255,0.92)';
    x.fillStyle = 'rgba(255,255,255,0.95)';
    x.font = 'bold 18px sans-serif';
    x.fillText(label, 195, 38);
    x.font = 'bold 16px monospace';
    for (let i = 1; i <= steps; i++) {
      const y = 225 - (i / steps) * 165;
      x.lineWidth = 3;
      x.beginPath(); x.moveTo(215, y); x.lineTo(275, y); x.stroke();
      x.fillText(`${Math.round((maxMl * i) / steps)}`, 284, y + 6);
      if (i < steps) {
        const yHalf = y - (165 / steps) / 2;
        x.lineWidth = 2;
        x.beginPath(); x.moveTo(235, yHalf); x.lineTo(265, yHalf); x.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeRulerTexture(maxCm = 30) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = '#f6d268';
    x.fillRect(0, 0, 1024, 128);
    x.strokeStyle = '#18202c';
    x.fillStyle = '#18202c';
    const pxPerCm = 960 / maxCm;
    for (let i = 0; i <= maxCm * 10; i++) {
      const px = 32 + (i / 10) * pxPerCm;
      const isCm = i % 10 === 0;
      const isHalf = i % 5 === 0;
      x.lineWidth = isCm ? 2.5 : 1.1;
      const len = isCm ? 38 : isHalf ? 25 : 15;
      x.beginPath(); x.moveTo(px, 0); x.lineTo(px, len); x.stroke();
      if (isCm && (maxCm <= 15 || i % 20 === 0)) {
        x.font = 'bold 20px monospace';
        x.textAlign = 'center';
        x.fillText(String(i / 10), px, 64);
      }
    }
    x.font = 'bold 18px sans-serif';
    x.textAlign = 'center';
    x.fillText('METRIC SCALE (cm / mm)', 512, 106);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeLCDCanvas(initialText = '0.0 g') {
    const c = document.createElement('canvas'); c.width = 256; c.height = 80;
    const x = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    function draw(txt, sub = 'SNSS LAB') {
      x.fillStyle = '#99b898'; x.fillRect(0, 0, 256, 80);
      x.strokeStyle = '#1e293b'; x.lineWidth = 6; x.strokeRect(3, 3, 250, 74);
      x.fillStyle = '#0f2412'; x.font = 'bold 38px monospace';
      x.textAlign = 'right'; x.textBaseline = 'middle';
      x.fillText(txt, 240, 44);
      x.font = 'bold 11px sans-serif'; x.textAlign = 'left';
      x.fillText(sub, 14, 18);
      tex.needsUpdate = true;
    }
    draw(initialText);
    return { texture: tex, draw };
  }

  function makeContactShadow() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(64, 64, 8, 64, 64, 60);
    gr.addColorStop(0, 'rgba(10,18,32,0.48)');
    gr.addColorStop(0.65, 'rgba(10,18,32,0.18)');
    gr.addColorStop(1, 'rgba(10,18,32,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    return tex;
  }
  const SHADOW_TEX = makeContactShadow();

  function addContactShadow(parent, radius = 0.65, y = 0.006) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(radius * 2.2, radius * 2.2),
      new THREE.MeshBasicMaterial({ map: SHADOW_TEX, transparent: true, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    parent.add(m);
    return m;
  }

  // ── 3. PBR Material Palette ───────────────────────────────────────────────
  function glassMat(color = 0xbde0fe, opacity = 0.44, map = null) {
    return new THREE.MeshPhysicalMaterial({
      color, map, transparent: true, opacity,
      roughness: 0.04, metalness: 0.14, clearcoat: 1.0,
      clearcoatRoughness: 0.03, reflectivity: 0.98,
      envMapIntensity: 1.65, side: THREE.DoubleSide, depthWrite: false
    });
  }
  function glassRimMat() {
    return new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0, transparent: true, opacity: 0.92,
      roughness: 0.06, metalness: 0.25, clearcoat: 1.0, envMapIntensity: 1.7
    });
  }
  function liquidMat(color = 0x0ea5e9, opacity = 0.9) {
    return new THREE.MeshPhysicalMaterial({
      color, transparent: true, opacity, roughness: 0.06,
      metalness: 0.03, clearcoat: 1.0, envMapIntensity: 1.25
    });
  }
  function metalMat(color = 0xcbd5e1, rough = 0.22, met = 0.92) {
    return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: met, envMapIntensity: 1.25 });
  }
  function brassMat() { return metalMat(0xd4a028, 0.24, 0.92); }
  function copperMat() { return metalMat(0xc87533, 0.26, 0.9); }
  function castIronMat() { return metalMat(0x27303f, 0.62, 0.68); }
  function rubberMat(color = 0x1e293b) {
    return new THREE.MeshStandardMaterial({ color, roughness: 0.88, metalness: 0.04 });
  }
  function woodMat(base = '#9a6536', grain = '#623a1a') {
    return new THREE.MeshStandardMaterial({ map: makeWoodTexture(base, grain), roughness: 0.68, metalness: 0.04 });
  }
  function matteMat(color, rough = 0.65) {
    return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.05 });
  }

  function labelSprite(text, bg = '#0e2857', fg = '#ebb91c', scale = 0.85) {
    const c = document.createElement('canvas'); c.width = 320; c.height = 68;
    const x = c.getContext('2d');
    x.fillStyle = bg; x.beginPath();
    x.roundRect ? x.roundRect(2, 2, 316, 64, 12) : x.rect(2, 2, 316, 64);
    x.fill();
    x.strokeStyle = fg; x.lineWidth = 4; x.stroke();
    x.fillStyle = '#ffffff'; x.font = 'bold 26px sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, 160, 35);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) }));
    sp.scale.set(1.25 * scale, 0.28 * scale, 1);
    return sp;
  }

  // ── 4. Real Multi-Part Apparatus Builders ─────────────────────────────────
  function createBeaker(opts = {}) {
    const r = opts.radius || 0.44, h = opts.height || 0.92;
    const col = opts.color !== undefined ? opts.color : 0x38bdf8;
    const fill = opts.fill !== undefined ? opts.fill : 0.62;
    const g = new THREE.Group();
    addContactShadow(g, r * 1.15);

    const pts = [
      new THREE.Vector2(0.01, 0.01),
      new THREE.Vector2(r * 0.94, 0.01),
      new THREE.Vector2(r, 0.07),
      new THREE.Vector2(r, h * 0.94),
      new THREE.Vector2(r * 1.07, h)
    ];
    const outer = new THREE.Mesh(new THREE.LatheGeometry(pts, 36), glassMat(0xbde0fe, 0.36));
    outer.castShadow = true;
    // Separate graduation decal layer so clearRect alpha=0 NEVER erases the glass wall!
    const decal = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 1.008, r * 1.008, h * 0.86, 36, 1, true, -0.95, 1.9),
      new THREE.MeshBasicMaterial({ map: makeGraduatedTexture(opts.label || 'PYREX 250 mL', opts.ml || 250), transparent: true, opacity: 0.94, depthWrite: false, side: THREE.FrontSide })
    );
    decal.position.y = h * 0.48;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.06, 0.02, 12, 36), glassRimMat());
    rim.rotation.x = Math.PI / 2; rim.position.y = h;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r * 0.96, 0.035, 32), glassRimMat());
    foot.position.y = 0.018;
    g.add(outer, decal, rim, foot);

    if (fill > 0) {
      const lh = (h - 0.08) * fill;
      const lm = liquidMat(col, 0.8);
      const liq = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.94, r * 0.94, lh, 32), lm);
      liq.position.y = 0.035 + lh / 2;
      const meniscus = new THREE.Mesh(new THREE.TorusGeometry(r * 0.91, 0.022, 8, 32), liquidMat(col, 0.92));
      meniscus.rotation.x = Math.PI / 2; meniscus.position.y = 0.035 + lh;
      g.add(liq, meniscus);
      g.userData.liq = liq;
      g.userData.meniscus = meniscus;
    }
    return g;
  }

  function createConicalFlask(opts = {}) {
    const r = opts.radius || 0.56, h = opts.height || 1.28;
    const col = opts.color !== undefined ? opts.color : 0x38bdf8;
    const fill = opts.fill !== undefined ? opts.fill : 0.45;
    const g = new THREE.Group();
    addContactShadow(g, r * 1.12);
    const pts = [
      new THREE.Vector2(0.01, 0.01),
      new THREE.Vector2(r * 0.92, 0.01),
      new THREE.Vector2(r, 0.1),
      new THREE.Vector2(r * 0.3, h * 0.68),
      new THREE.Vector2(r * 0.28, h * 0.94),
      new THREE.Vector2(r * 0.35, h)
    ];
    const shell = new THREE.Mesh(new THREE.LatheGeometry(pts, 36), glassMat(0xbde0fe, 0.38));
    const decal = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.62, r * 0.88, h * 0.42, 32, 1, true, -0.95, 1.9),
      new THREE.MeshBasicMaterial({ map: makeGraduatedTexture(opts.label || '250 mL', 250, 4), transparent: true, opacity: 0.9, depthWrite: false, side: THREE.FrontSide })
    );
    decal.position.y = h * 0.34;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.34, 0.02, 10, 28), glassRimMat());
    rim.rotation.x = Math.PI / 2; rim.position.y = h;
    g.add(shell, decal, rim);
    if (fill > 0) {
      const lh = h * 0.45 * fill + 0.15;
      const topR = THREE.MathUtils.lerp(r * 0.96, r * 0.34, lh / (h * 0.68));
      const liq = new THREE.Mesh(new THREE.CylinderGeometry(topR, r * 0.94, lh, 32), liquidMat(col, 0.8));
      liq.position.y = 0.03 + lh / 2;
      g.add(liq);
      g.userData.liq = liq;
    }
    return g;
  }

  function createTestTube(opts = {}) {
    const r = opts.radius || 0.135, h = opts.height || 1.25;
    const col = opts.color !== undefined ? opts.color : 0x38bdf8;
    const fill = opts.fill !== undefined ? opts.fill : 0.55;
    const g = new THREE.Group();
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * (Math.PI / 2);
      pts.push(new THREE.Vector2(Math.sin(a) * r, r - Math.cos(a) * r));
    }
    pts.push(new THREE.Vector2(r, h - 0.04));
    pts.push(new THREE.Vector2(r * 1.18, h));
    const shell = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), glassMat(0xe0f2fe, 0.34));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.16, 0.016, 8, 28), glassRimMat());
    rim.rotation.x = Math.PI / 2; rim.position.y = h;
    g.add(shell, rim);

    if (fill > 0) {
      const lh = Math.max(0.18, (h - r - 0.12) * fill);
      const liqMat = liquidMat(col, 0.86);
      const liq = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r * 0.9, lh, 24), liqMat);
      liq.position.y = r + lh / 2;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(r * 0.9, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), liqMat);
      cap.position.y = r;
      g.add(liq, cap);
      g.userData.liq = liq;
      g.userData.liqCap = cap;
      g.userData.setColor = hex => { liqMat.color.setHex(hex); };
    }
    if (opts.stopper) {
      const cork = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 0.86, 0.18, 20), rubberMat(0x2d3748));
      cork.position.y = h + 0.03;
      g.add(cork);
    }
    return g;
  }

  function createTestTubeRack(count = 3, spacing = 0.68) {
    const w = count * spacing + 0.5;
    const g = new THREE.Group();
    addContactShadow(g, w * 0.52);
    const wm = woodMat('#9e6632', '#5f3715');
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, 0.66), wm);
    base.position.y = 0.05; base.castShadow = true; base.receiveShadow = true;
    const mid = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, 0.62), wm);
    mid.position.y = 0.62; mid.castShadow = true;
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.82, 0.58), wm);
    sideL.position.set(-w / 2 + 0.08, 0.44, 0);
    const sideR = sideL.clone(); sideR.position.x = w / 2 - 0.08;
    const brass1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, w - 0.12, 10), brassMat());
    brass1.rotation.z = Math.PI / 2; brass1.position.set(0, 0.78, -0.22);
    const brass2 = brass1.clone(); brass2.position.z = 0.22;
    g.add(base, mid, sideL, sideR, brass1, brass2);
    return g;
  }

  function createRetortStand(height = 2.6) {
    const g = new THREE.Group();
    addContactShadow(g, 0.78);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.82), castIronMat());
    base.position.y = 0.05; base.castShadow = true; base.receiveShadow = true;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, height, 18), metalMat(0xcbd5e1, 0.18, 0.94));
    rod.position.set(-0.36, 0.1 + height / 2, -0.2); rod.castShadow = true;
    const boss = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.18), castIronMat());
    boss.position.set(-0.36, height * 0.68, -0.2);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.78, 12), metalMat(0xe2e8f0, 0.2, 0.9));
    arm.rotation.z = Math.PI / 2; arm.position.set(0.04, height * 0.68, -0.2);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 10, 28), castIronMat());
    ring.rotation.x = Math.PI / 2; ring.position.set(0.4, height * 0.68, -0.2);
    g.add(base, rod, boss, arm, ring);
    g.userData.ring = ring;
    return g;
  }

  function createBunsenBurner() {
    const g = new THREE.Group();
    addContactShadow(g, 0.45);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.12, 24), castIronMat());
    base.position.y = 0.06; base.castShadow = true;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.16, 18), brassMat());
    collar.position.y = 0.2;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.68, 20), metalMat(0xcbd5e1, 0.2, 0.92));
    tube.position.y = 0.6; tube.castShadow = true;
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.28, 10), brassMat());
    nozzle.rotation.z = Math.PI / 2; nozzle.position.set(-0.22, 0.15, 0);
    // Animated dual-cone gas flame
    const flameGroup = new THREE.Group();
    flameGroup.position.y = 0.94;
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 16), new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.7 }));
    outer.position.y = 0.22;
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 14), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.95 }));
    inner.position.y = 0.12;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.18, 12), new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.55 }));
    tip.position.y = 0.35;
    flameGroup.add(outer, inner, tip);
    flameGroup.visible = false;
    g.add(base, collar, tube, nozzle, flameGroup);
    g.userData.flame = flameGroup;
    return g;
  }

  function createTripodStand() {
    const g = new THREE.Group();
    addContactShadow(g, 0.58);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.032, 10, 28), castIronMat());
    ring.rotation.x = Math.PI / 2; ring.position.y = 1.05;
    g.add(ring);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.08, 10), castIronMat());
      leg.position.set(Math.cos(a) * 0.47, 0.52, Math.sin(a) * 0.47);
      leg.rotation.z = -Math.cos(a) * 0.12;
      leg.rotation.x = Math.sin(a) * 0.12;
      leg.castShadow = true;
      g.add(leg);
    }
    const gauze = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.022, 0.95), metalMat(0x64748b, 0.7, 0.6));
    gauze.position.y = 1.07;
    const cer = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.026, 20), matteMat(0xe2e8f0, 0.95));
    cer.position.y = 1.072;
    g.add(gauze, cer);
    return g;
  }

  function createDigitalBalance(initText = '360.0 g') {
    const g = new THREE.Group();
    addContactShadow(g, 0.95);
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.28, 1.45), matteMat(0xf1f5f9, 0.35));
    body.position.y = 0.14; body.castShadow = true; body.receiveShadow = true;
    const lcd = makeLCDCanvas(initText);
    const panStem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 18), metalMat(0x94a3b8));
    panStem.position.set(0, 0.31, -0.05);
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.52, 0.05, 32), metalMat(0xe2e8f0, 0.18, 0.92));
    pan.position.set(0, 0.36, -0.05); pan.castShadow = true;
    // Upright readable LCD panel angled cleanly toward student camera
    const lcdStand = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.32, 0.08), matteMat(0x0e2857, 0.45));
    lcdStand.position.set(0, 0.26, 0.72); lcdStand.rotation.x = -0.35;
    const lcdFace = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.24), new THREE.MeshBasicMaterial({ map: lcd.texture }));
    lcdFace.position.set(0, 0.275, 0.765); lcdFace.rotation.x = -0.35;
    g.add(body, panStem, pan, lcdStand, lcdFace);
    g.userData.lcd = lcd;
    return g;
  }

  function createMeterScale(len = 3.6, maxCm = 100) {
    const g = new THREE.Group();
    const ruler = new THREE.Mesh(
      new THREE.BoxGeometry(len, 0.045, 0.34),
      new THREE.MeshStandardMaterial({ map: makeRulerTexture(maxCm), roughness: 0.5, metalness: 0.05 })
    );
    ruler.position.y = 0.0225; ruler.castShadow = true; ruler.receiveShadow = true;
    g.add(ruler);
    return g;
  }

  function createThermometer() {
    const g = new THREE.Group();
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 1.85, 16), glassMat(0xf8fafc, 0.62));
    tube.position.y = 1.05;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 16), matteMat(0xdc2626, 0.2));
    bulb.position.y = 0.14;
    const colMat = matteMat(0xdc2626, 0.2);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.65, 10), colMat);
    col.position.y = 0.52;
    const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), matteMat(0x2563eb, 0.4));
    topCap.position.y = 1.97;
    g.add(tube, bulb, col, topCap);
    g.userData.setTemp = t => {
      const f = THREE.MathUtils.clamp((t - 10) / 100, 0.05, 1);
      col.scale.y = f * 2.4;
      col.position.y = 0.2 + col.scale.y * 0.325;
    };
    return g;
  }

  function createLiebigCondenser() {
    const g = new THREE.Group();
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.35, 16), glassMat(0xe0f2fe, 0.65));
    const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.52, 24), glassMat(0x7dd3fc, 0.42));
    const coreWater = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.42, 20), liquidMat(0x38bdf8, 0.38));
    const inlet = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.28, 10), glassRimMat());
    inlet.rotation.z = Math.PI / 2; inlet.position.set(0.24, -0.56, 0);
    const outlet = inlet.clone(); outlet.position.set(0.24, 0.56, 0);
    // Blue cooling water hose stubs
    const hIn = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.36, -0.56, 0), new THREE.Vector3(0.55, -0.68, -0.1), new THREE.Vector3(0.68, -1.05, -0.18)
    ]), 16, 0.028, 8, false), rubberMat(0x0284c7));
    const hOut = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.36, 0.56, 0), new THREE.Vector3(0.58, 0.48, -0.1), new THREE.Vector3(0.75, -0.2, -0.2)
    ]), 16, 0.028, 8, false), rubberMat(0x0ea5e9));
    const seal1 = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.1, 20), rubberMat()); seal1.position.y = 0.78;
    const seal2 = seal1.clone(); seal2.position.y = -0.78;
    g.add(coreWater, inner, jacket, inlet, outlet, hIn, hOut, seal1, seal2);
    // Tilted downward left-to-right from distillation flask to collection beaker
    g.rotation.z = Math.PI / 2 - 0.32;
    return g;
  }

  function createWire(points, color = 0xdc2626, radius = 0.026) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius, 8, false), rubberMat(color));
    m.castShadow = true;
    return m;
  }

  function createCurvedMirror(kind = 'plane') {
    const g = new THREE.Group();
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 0.85), woodMat());
    stand.position.y = 0.05; stand.castShadow = true;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.36, 14), brassMat());
    stem.position.y = 0.25;
    const silverMat = metalMat(0xf1f5f9, 0.04, 0.99);
    const backMat = castIronMat();
    let mirrorGroup = new THREE.Group();
    mirrorGroup.position.y = 1.05;
    if (kind === 'plane') {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.55, 1.75), silverMat);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.58, 1.78), backMat); b.position.x = 0.055;
      mirrorGroup.add(m, b);
    } else {
      // Real extruded circular-arc curved mirror (facing -X!)
      const R = 2.6, halfArc = 0.36, h = 1.55;
      const sign = kind === 'concave' ? 1 : -1;
      const shape = new THREE.Shape();
      const segs = 22;
      for (let i = 0; i <= segs; i++) {
        const a = -halfArc + (i / segs) * halfArc * 2;
        const px = sign * (Math.cos(a) * R - R);
        const pz = Math.sin(a) * R;
        i === 0 ? shape.moveTo(px, pz) : shape.lineTo(px, pz);
      }
      for (let i = segs; i >= 0; i--) {
        const a = -halfArc + (i / segs) * halfArc * 2;
        const px = sign * (Math.cos(a) * R - R) + 0.08;
        const pz = Math.sin(a) * R;
        shape.lineTo(px, pz);
      }
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
      geo.rotateX(Math.PI / 2);
      geo.translate(0, h / 2, 0);
      const mesh = new THREE.Mesh(geo, silverMat);
      const rim = new THREE.Mesh(new THREE.BoxGeometry(0.1, h + 0.06, 0.08), backMat);
      rim.position.set(sign * (Math.cos(halfArc) * R - R) + 0.05, 0, Math.sin(halfArc) * R);
      const rim2 = rim.clone(); rim2.position.z = -Math.sin(halfArc) * R;
      mirrorGroup.add(mesh, rim, rim2);
    }
    g.add(stand, stem, mirrorGroup);
    return g;
  }

  function createBiconvexLens(radius = 0.72) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.72), castIronMat());
    base.position.y = 0.04;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.44, 14), brassMat());
    stem.position.y = 0.28;
    // Real spherical biconvex lens profile via LatheGeometry rotated around Z so optical axis is X
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * Math.PI;
      const r = Math.sin(a) * radius;
      const y = Math.cos(a) * 0.14;
      pts.push(new THREE.Vector2(Math.max(0.004, r), y));
    }
    const lensMesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), glassMat(0xbae6fd, 0.52));
    lensMesh.rotation.z = Math.PI / 2;
    lensMesh.position.y = 1.15;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.036, 12, 32), brassMat());
    collar.rotation.y = Math.PI / 2;
    collar.position.y = 1.15;
    g.add(base, stem, lensMesh, collar);
    return g;
  }

  function createSpringBalance() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.25, 24), matteMat(0x143a7a, 0.35));
    body.castShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 10, 20), metalMat(0xe2e8f0));
    ring.position.y = 0.72;
    const lcd = makeLCDCanvas('0.0 N');
    const scaleFace = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.1), new THREE.MeshBasicMaterial({ map: lcd.texture }));
    scaleFace.position.set(0, 0.15, 0.185);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 8, 18, Math.PI * 1.4), metalMat(0xcbd5e1));
    hook.position.set(0, -0.82, 0); hook.rotation.z = Math.PI;
    const springPts = [];
    for (let i = 0; i <= 36; i++) {
      const a = (i / 36) * Math.PI * 10;
      springPts.push(new THREE.Vector3(Math.cos(a) * 0.06, -0.35 - (i / 36) * 0.35, Math.sin(a) * 0.06));
    }
    const spring = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(springPts), 40, 0.012, 6, false), metalMat(0x94a3b8));
    g.add(body, ring, scaleFace, spring, hook);
    g.userData.lcd = lcd;
    return g;
  }

  function createAnalogMeter(title = 'GALVANOMETER', unit = 'mA') {
    const g = new THREE.Group();
    addContactShadow(g, 0.6);
    const caseM = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 0.65), castIronMat());
    caseM.position.y = 0.525; caseM.castShadow = true;
    const c = document.createElement('canvas'); c.width = 256; c.height = 180;
    const x = c.getContext('2d');
    x.fillStyle = '#fdfaf2'; x.fillRect(0, 0, 256, 180);
    x.strokeStyle = '#18202c'; x.lineWidth = 4; x.beginPath();
    x.arc(128, 150, 108, Math.PI * 1.15, Math.PI * 1.85); x.stroke();
    for (let i = -5; i <= 5; i++) {
      const a = -Math.PI / 2 + i * 0.2;
      x.lineWidth = i === 0 ? 3 : 2;
      x.beginPath(); x.moveTo(128 + Math.cos(a) * 92, 150 + Math.sin(a) * 92);
      x.lineTo(128 + Math.cos(a) * 108, 150 + Math.sin(a) * 108); x.stroke();
    }
    x.fillStyle = '#143a7a'; x.font = 'bold 20px sans-serif'; x.textAlign = 'center';
    x.fillText(title, 128, 128);
    x.font = 'bold 16px monospace'; x.fillStyle = '#9e2f59'; x.fillText(unit, 128, 156);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.66), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }));
    face.position.set(0, 0.62, 0.332);
    const needle = new THREE.Group(); needle.position.set(0, 0.4, 0.342);
    const ptr = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.48, 0.015), matteMat(0xb42318));
    ptr.position.y = 0.22; needle.add(ptr);
    const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 14), matteMat(0xdc2626));
    postR.rotation.x = Math.PI / 2; postR.position.set(-0.34, 0.14, 0.36);
    const postB = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 14), matteMat(0x0f172a));
    postB.rotation.x = Math.PI / 2; postB.position.set(0.34, 0.14, 0.36);
    g.add(caseM, face, needle, postR, postB);
    g.userData.needle = needle;
    return g;
  }

  function createBarMagnet() {
    const g = new THREE.Group();
    const nMat = new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.3, metalness: 0.35 });
    const sMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3, metalness: 0.35 });
    const nPole = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.28, 0.36), nMat); nPole.position.x = 0.375; nPole.castShadow = true;
    const sPole = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.28, 0.36), sMat); sPole.position.x = -0.375; sPole.castShadow = true;
    const ln = labelSprite('N', '#991b1b', '#fef08a', 0.3); ln.position.set(0.42, 0.28, 0);
    const ls = labelSprite('S', '#1e3a8a', '#fef08a', 0.3); ls.position.set(-0.42, 0.28, 0);
    g.add(nPole, sPole, ln, ls);
    return g;
  }

  function createSolenoidCoil(turns = 18) {
    const g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 1.5, 28, 1, true), matteMat(0xf1f5f9, 0.8));
    core.rotation.z = Math.PI / 2;
    const cheek1 = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.08, 28), woodMat());
    cheek1.rotation.z = Math.PI / 2; cheek1.position.x = -0.75;
    const cheek2 = cheek1.clone(); cheek2.position.x = 0.75;
    const cm = copperMat();
    for (let i = 0; i < turns; i++) {
      const turn = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.036, 10, 32), cm);
      turn.rotation.y = Math.PI / 2;
      turn.position.x = -0.68 + (i / (turns - 1)) * 1.36;
      turn.castShadow = true;
      g.add(turn);
    }
    g.add(core, cheek1, cheek2);
    return g;
  }

  function createVernierCaliper() {
    const g = new THREE.Group();
    const sm = metalMat(0xd1d5db, 0.16, 0.96);
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 0.34, 0.1),
      new THREE.MeshStandardMaterial({ map: makeRulerTexture(15), roughness: 0.25, metalness: 0.75 })
    );
    beam.position.set(0, 1.15, 0); beam.castShadow = true;
    const jawShape = new THREE.Shape();
    jawShape.moveTo(0, 0); jawShape.lineTo(0.32, 0); jawShape.lineTo(0.28, -0.72);
    jawShape.lineTo(0.05, -1.08); jawShape.lineTo(0, -1.08); jawShape.closePath();
    const jawGeo = new THREE.ExtrudeGeometry(jawShape, { depth: 0.11, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 });
    const fixedJaw = new THREE.Mesh(jawGeo, sm);
    fixedJaw.position.set(-2.3, 1.0, -0.055); fixedJaw.castShadow = true;
    // Upper internal jaw (fixed)
    const upperF = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.1), sm);
    upperF.position.set(-2.22, 1.52, 0);
    // Sliding jaw carriage
    const slideGroup = new THREE.Group();
    const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.44, 0.14), metalMat(0x94a3b8, 0.2, 0.92));
    carriage.position.set(0.32, 1.15, 0);
    const movJaw = new THREE.Mesh(jawGeo, sm);
    movJaw.scale.x = -1; movJaw.position.set(0.02, 1.0, -0.055);
    const upperM = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.1), sm);
    upperM.position.set(-0.06, 1.52, 0);
    const lockScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 14), brassMat());
    lockScrew.position.set(0.32, 1.46, 0);
    const thumbRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 16), brassMat());
    thumbRoller.rotation.x = Math.PI / 2; thumbRoller.position.set(0.55, 0.92, 0);
    slideGroup.add(carriage, movJaw, upperM, lockScrew, thumbRoller);
    g.add(beam, fixedJaw, upperF, slideGroup);
    g.userData.slider = slideGroup;
    return g;
  }

  function createScrewGauge() {
    const g = new THREE.Group();
    const frameCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.0, 0.55, 0),
      new THREE.Vector3(-1.15, 0.05, 0),
      new THREE.Vector3(-0.35, -0.35, 0),
      new THREE.Vector3(0.45, 0.05, 0),
      new THREE.Vector3(0.35, 0.55, 0)
    ]);
    const uFrame = new THREE.Mesh(new THREE.TubeGeometry(frameCurve, 28, 0.11, 14, false), matteMat(0x1e3a8a, 0.35));
    const anvil = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.32, 18), metalMat(0xe2e8f0, 0.15, 0.96));
    anvil.rotation.z = Math.PI / 2; anvil.position.set(-0.82, 0.55, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.9, 20), metalMat(0xcbd5e1, 0.18, 0.95));
    sleeve.rotation.z = Math.PI / 2; sleeve.position.set(0.78, 0.55, 0);
    const thimble = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.65, 24), metalMat(0x64748b, 0.35, 0.88));
    thimble.rotation.z = Math.PI / 2; thimble.position.set(1.25, 0.55, 0);
    const ratchet = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.32, 16), brassMat());
    ratchet.rotation.z = Math.PI / 2; ratchet.position.set(1.72, 0.55, 0);
    const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 16), metalMat(0xe2e8f0, 0.12, 0.98));
    spindle.rotation.z = Math.PI / 2; spindle.position.set(-0.1, 0.55, 0);
    g.add(uFrame, anvil, sleeve, thimble, ratchet, spindle);
    g.userData.thimble = thimble; g.userData.spindle = spindle;
    return g;
  }

  function createBotanicalPlant(kind = 'marigold') {
    const g = new THREE.Group();
    const stemMat = matteMat(kind === 'cactus' ? 0x2f6f3e : 0x1e6b35, 0.65);
    if (kind === 'moss') {
      for (let i = 0; i < 24; i++) {
        const t = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18 + Math.random() * 0.12, 7), matteMat(0x22c55e, 0.85));
        t.position.set((Math.random() - 0.5) * 0.65, 0.12, (Math.random() - 0.5) * 0.65);
        g.add(t);
      }
      return g;
    }
    if (kind === 'cactus') {
      const main = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 1.25, 14), stemMat);
      main.position.y = 0.65;
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), stemMat); top.position.y = 1.27;
      const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.6, 12), stemMat);
      arm1.position.set(0.32, 0.85, 0); arm1.rotation.z = -0.6;
      const spMat = matteMat(0xfef3c7, 0.5);
      for (let y = 0.2; y < 1.25; y += 0.2) {
        for (let a = 0; a < 6; a++) {
          const ang = (a / 6) * Math.PI * 2;
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.14, 5), spMat);
          sp.position.set(Math.cos(ang) * 0.27, y, Math.sin(ang) * 0.27);
          sp.rotation.set(Math.sin(ang) * Math.PI / 2, 0, -Math.cos(ang) * Math.PI / 2);
          g.add(sp);
        }
      }
      g.add(main, top, arm1);
      return g;
    }
    // Curved stem + layered leaves
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.04, 0.45, 0.03), new THREE.Vector3(-0.03, 0.9, -0.02)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.038, 10, false), stemMat));
    const leafCol = kind === 'fern' ? 0x15803d : kind === 'tulsi' ? 0x3f6212 : kind === 'neem' ? 0x0f766e : 0x16a34a;
    const lm = matteMat(leafCol, 0.58);
    const leafCount = kind === 'fern' ? 12 : 7;
    for (let i = 0; i < leafCount; i++) {
      const ang = i * 2.1;
      const y = 0.22 + (i / leafCount) * 0.72;
      const lf = new THREE.Mesh(new THREE.SphereGeometry(kind === 'fern' ? 0.18 : 0.22, 10, 8), lm);
      lf.scale.set(1.5, 0.14, 0.55);
      lf.position.set(Math.cos(ang) * 0.24, y, Math.sin(ang) * 0.24);
      lf.rotation.set(0.25, -ang, 0.2);
      g.add(lf);
    }
    if (kind === 'marigold') {
      const fMat = matteMat(0xf59e0b, 0.45);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const pet = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), fMat);
        pet.scale.set(1.2, 0.5, 0.7);
        pet.position.set(Math.cos(a) * 0.16, 1.0, Math.sin(a) * 0.16);
        g.add(pet);
      }
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), matteMat(0xb45309));
      center.position.y = 1.03; g.add(center);
    }
    return g;
  }

  function createOrganism(kind = 'amoeba') {
    const g = new THREE.Group();
    if (kind === 'amoeba') {
      const shp = new THREE.Shape();
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const r = 0.2 + 0.08 * Math.sin(a * 3) + 0.05 * Math.cos(a * 5);
        i === 0 ? shp.moveTo(Math.cos(a) * r, Math.sin(a) * r) : shp.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shp, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02 }), liquidMat(0x7dd3fc, 0.72));
      body.position.z = -0.035;
      const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 12), matteMat(0x7c3aed));
      nuc.position.set(0.03, 0.02, 0.02);
      const vac = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), liquidMat(0xe0f2fe, 0.9));
      vac.position.set(-0.08, -0.05, 0.02);
      g.add(body, nuc, vac);
    } else if (kind === 'hydra') {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.095, 0.65, 14), matteMat(0x16a34a, 0.55));
      const bud = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.22, 10), matteMat(0x22c55e, 0.55));
      bud.position.set(0.11, -0.05, 0); bud.rotation.z = -0.8;
      g.add(stalk, bud);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.32, 0), new THREE.Vector3(Math.cos(a) * 0.14, 0.52, Math.sin(a) * 0.14), new THREE.Vector3(Math.cos(a) * 0.24, 0.44, Math.sin(a) * 0.24)]);
        g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 10, 0.016, 6, false), matteMat(0x4ade80, 0.5)));
      }
    } else if (kind === 'worm') {
      const wm = matteMat(0xa16244, 0.55);
      const clit = matteMat(0xd68c74, 0.45);
      for (let i = 0; i < 20; i++) {
        const seg = new THREE.Mesh(new THREE.SphereGeometry(i > 12 && i < 16 ? 0.085 : 0.068, 12, 10), i > 12 && i < 16 ? clit : wm);
        seg.scale.set(1.15, 0.72, 1.0);
        seg.position.set(Math.sin(i * 0.35) * 0.05, -0.42 + i * 0.044, 0);
        g.add(seg);
      }
    } else {
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 14), metalMat(0x94a3b8, 0.28, 0.75));
      body.scale.set(1.85, 0.78, 0.52);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.24, 6), liquidMat(0x64748b, 0.78));
      tail.rotation.z = Math.PI / 2; tail.position.x = -0.36; tail.scale.z = 0.2;
      const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 5), liquidMat(0x64748b, 0.78));
      dorsal.position.set(0, 0.16, 0); dorsal.scale.z = 0.18;
      const eye1 = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), matteMat(0x0f172a));
      eye1.position.set(0.24, 0.04, 0.065);
      const eye2 = eye1.clone(); eye2.position.z = -0.065;
      g.add(body, tail, dorsal, eye1, eye2);
    }
    return g;
  }

  window.SNSSLabs = {
    buildLabEnvironment,
    makeGraniteTexture,
    makeLabTileWallTexture,
    makeWoodTexture,
    makeGraduatedTexture,
    makeRulerTexture,
    makeLCDCanvas,
    addContactShadow,
    glassMat, glassRimMat, liquidMat, metalMat, brassMat, copperMat, castIronMat, rubberMat, woodMat, matteMat,
    labelSprite,
    createBeaker,
    createConicalFlask,
    createTestTube,
    createTestTubeRack,
    createRetortStand,
    createBunsenBurner,
    createTripodStand,
    createDigitalBalance,
    createMeterScale,
    createThermometer,
    createLiebigCondenser,
    createWire,
    createCurvedMirror,
    createBiconvexLens,
    createSpringBalance,
    createAnalogMeter,
    createBarMagnet,
    createSolenoidCoil,
    createVernierCaliper,
    createScrewGauge,
    createBotanicalPlant,
    createOrganism
  };
})();
