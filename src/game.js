(() => {
  'use strict';

  const DATA = window.LESEWELT_DATA;
  const THREE = window.THREE;
  if (!DATA || !THREE) {
    const el = document.getElementById('errorScreen');
    const text = document.getElementById('errorText');
    if (text) text.textContent = 'Three.js atau data game tidak termuat. Pastikan internet aktif.';
    if (el) el.classList.remove('hidden');
    return;
  }

  const $ = (id) => document.getElementById(id);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const WORLD = { min: -68, max: 68, size: 136 };
  const SAVE_KEY = DATA.meta.saveKey;

  const ui = {
    canvas: $('gameCanvas'), error: $('errorScreen'), errorText: $('errorText'), loading: $('loadingScreen'), loadingFill: $('loadingFill'), loadingText: $('loadingText'),
    mainMenu: $('mainMenu'), startBtn: $('startBtn'), continueBtn: $('continueBtn'), howToBtn: $('howToBtn'), competencyBtn: $('competencyBtn'), githubBtn: $('githubBtn'), resetBtn: $('resetBtn'),
    hud: $('hud'), score: $('scoreText'), level: $('levelText'), vocab: $('vocabText'), zone: $('zoneText'), clock: $('clockText'), day: $('dayText'), questPhase: $('questPhase'), questIndex: $('questIndexText'), questTitle: $('questTitle'), questDescription: $('questDescription'), questHint: $('questHint'), questProgress: $('questProgressFill'), inputDebug: $('inputDebug'), positionDebug: $('positionDebug'),
    interaction: $('interactionPrompt'), targetMarker: $('targetMarker'), miniMapCanvas: $('miniMapCanvas'),
    journalBtn: $('journalBtn'), mapBtn: $('mapBtn'), settingsBtn: $('settingsBtn'), fullscreenBtn: $('fullscreenBtn'),
    dialogue: $('dialogueBox'), dialogueName: $('dialogueName'), dialogueRole: $('dialogueRole'), dialogueText: $('dialogueText'), dialogueActions: $('dialogueActions'),
    readingModal: $('readingModal'), readingTag: $('readingTag'), readingTitle: $('readingTitle'), readingText: $('readingText'), readingVisual: $('readingVisual'), readingVocab: $('readingVocab'), startQuizBtn: $('startQuizBtn'),
    quizModal: $('quizModal'), quizTitle: $('quizTitle'), quizProgress: $('quizProgress'), quizQuestion: $('quizQuestion'), quizOptions: $('quizOptions'), quizFeedback: $('quizFeedback'),
    journalModal: $('journalModal'), journalEntries: $('journalEntries'), vocabCards: $('vocabCards'), helpModal: $('helpModal'), competencyModal: $('competencyModal'), githubModal: $('githubModal'), settingsModal: $('settingsModal'),
    shadowToggle: $('shadowToggle'), smoothCameraToggle: $('smoothCameraToggle'), autoRunToggle: $('autoRunToggle'), cameraDistanceRange: $('cameraDistanceRange'), qualitySelect: $('qualitySelect'),
    mobileControls: $('mobileControls'), joystick: $('joystick'), joystickKnob: $('joystickKnob'), mobileInteract: $('mobileInteract'), toastStack: $('toastStack')
  };

  let scene, camera, renderer, clock, player, playerBody, playerFace, lukas, targetRing;
  const colliders = [];
  const interactables = [];
  const labels = [];
  const animated = [];
  const buildingsForMap = [];
  const treesForMap = [];
  let nearest = null;
  let activeReading = null;
  let quiz = null;
  let started = false;
  let lastSave = 0;
  let lastZone = 'Startplatz';

  const progress = {
    score: 0,
    level: 1,
    questIndex: 0,
    vocab: [],
    quizDone: [],
    completed: [],
    journal: [],
    player: { x: 0, z: 12 },
    minute: 7 * 60,
    day: 1
  };

  const settings = {
    shadows: true,
    smoothCamera: true,
    alwaysRun: false,
    quality: 'medium'
  };

  const input = {
    keys: Object.create(null),
    pointer: { down: false, id: null, x: 0, y: 0, moved: false },
    joystick: { active: false, id: null, dx: 0, dy: 0 },
    camera: { yaw: Math.PI * .05, pitch: .72, distance: 24, targetDistance: 24, focusBehind: false }
  };

  const mats = {};

  function setLoading(pct, text) {
    ui.loadingFill.style.width = pct + '%';
    ui.loadingText.textContent = text;
  }

  function showError(err) {
    console.error(err);
    ui.errorText.textContent = err && err.message ? err.message : String(err);
    ui.error.classList.remove('hidden');
  }

  function material(name, color, roughness = .78, metalness = .03) {
    if (!mats[name]) mats[name] = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    return mats[name];
  }

  function initMaterials() {
    material('grass', 0x5fb96f); material('grassDark', 0x3e8a55); material('path', 0xd7c097); material('road', 0x5d676f);
    material('water', 0x54bddb, .28, .02); material('wood', 0x8b5a2b); material('trunk', 0x7a4b2a); material('leaf', 0x2f9a5b);
    material('leaf2', 0x5fbf67); material('roofRed', 0xb64a3e); material('roofBlue', 0x3a6ea5); material('roofGreen', 0x3b8654);
    material('wallCream', 0xffe7c2); material('wallWhite', 0xf0f4ef); material('wallBrick', 0xc78462); material('wallBlue', 0xb7d3ec);
    material('window', 0x9ad6ff, .25, .12); material('door', 0x67412b); material('gold', 0xffd66e, .32, .08); material('player', 0x3b7cff);
    material('shirt', 0xffd56d); material('skin', 0xf4c69e); material('black', 0x202020); material('white', 0xffffff); material('stone', 0xaab1aa);
  }

  function init() {
    try {
      setLoading(7, 'Menyiapkan renderer...');
      clock = new THREE.Clock();
      initMaterials();
      scene = new THREE.Scene();
      scene.background = new THREE.Color(0xaad7f4);
      scene.fog = new THREE.FogExp2(0xaad7f4, 0.009);

      camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 700);
      renderer = new THREE.WebGLRenderer({ canvas: ui.canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      renderer.setSize(innerWidth, innerHeight);

      setLoading(18, 'Membangun kota, pohon, dan bangunan...');
      createLights();
      createWorld();
      createPlayer();
      createNPCs();
      createInteractables();
      createTargetRing();
      createEvents();

      setLoading(72, 'Mengaktifkan input dan kamera orbit...');
      loadProgress();
      player.position.set(progress.player.x || 0, 0, progress.player.z || 12);
      updateHUD();
      updateCollectedVocab();
      ui.continueBtn.disabled = !localStorage.getItem(SAVE_KEY);
      ui.mobileControls.classList.toggle('hidden', !isTouchLike());
      setQuality(settings.quality);

      setLoading(100, 'Siap dimainkan.');
      setTimeout(() => {
        ui.loading.classList.remove('visible');
        ui.loading.classList.add('hidden');
        ui.mainMenu.classList.remove('hidden');
        ui.mainMenu.classList.add('visible');
        animate();
      }, 300);
    } catch (err) { showError(err); }
  }

  function createLights() {
    const hemi = new THREE.HemisphereLight(0xffffff, 0x5b755f, 1.35);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffedcb, 2.4);
    sun.position.set(-50, 80, 30);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -95; sun.shadow.camera.right = 95; sun.shadow.camera.top = 95; sun.shadow.camera.bottom = -95;
    sun.shadow.camera.near = 1; sun.shadow.camera.far = 190;
    scene.add(sun);
  }

  function add(mesh, cast = true, receive = true) {
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    scene.add(mesh);
    return mesh;
  }

  function box(w, h, d, mat, x, y, z, cast = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    return add(m, cast, true);
  }

  function cyl(r1, r2, h, mat, x, y, z, seg = 16) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat);
    m.position.set(x, y, z);
    return add(m, true, true);
  }

  function sphere(r, mat, x, y, z, seg = 16) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg), mat);
    m.position.set(x, y, z);
    return add(m, true, true);
  }

  function addCollider(x, z, w, d, label = 'object') {
    colliders.push({ x, z, hw: w / 2, hd: d / 2, label });
  }

  function createWorld() {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180, 32, 32), material('grass'));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Terrain patches
    for (let i = 0; i < 34; i++) {
      const x = rand(-62, 62), z = rand(-62, 62), s = rand(5, 12);
      const patch = new THREE.Mesh(new THREE.CircleGeometry(s, 18), material(i % 2 ? 'grassDark' : 'grass'));
      patch.rotation.x = -Math.PI / 2; patch.position.set(x, .012, z); patch.scale.z = rand(.55, 1.2);
      scene.add(patch);
    }

    // Roads and paths
    box(12, .08, 136, material('road'), 0, .02, 0, false);
    box(136, .08, 10, material('road'), 0, .025, 22, false);
    box(78, .08, 7, material('path'), -18, .04, 5, false);
    box(8, .08, 62, material('path'), -12, .045, -14, false);
    box(42, .08, 7, material('path'), 30, .045, -9, false);
    box(58, .08, 7, material('path'), -26, .045, -38, false);
    box(44, .08, 7, material('path'), 28, .045, -38, false);

    // Water canal
    const water = box(5, .05, 126, material('water'), 62, .03, 0, false);
    water.material.transparent = true; water.material.opacity = .72;
    for (let z = -56; z <= 56; z += 14) addBridge(62, z);

    // Main plaza
    cyl(11, 11, .12, material('path'), 0, .08, 12, 64);
    const fountain = cyl(3.2, 3.2, .45, material('stone'), 0, .3, 12, 32);
    fountain.receiveShadow = true;
    const waterTop = cyl(2.65, 2.65, .08, material('water'), 0, .58, 12, 32); waterTop.material.transparent = true; waterTop.material.opacity = .78;

    // Buildings
    addBuilding('Das Wohnhaus', -16, 3, 30, 20, 6, material('wallCream'), material('roofRed'), 'Rumah/Die Wohnung', 'wohnung', false);
    addBuilding('Die Schule', 28, -8, 22, 18, 8, material('wallWhite'), material('roofBlue'), 'Sekolah/Die Schule', 'schule');
    addBuilding('Die Bibliothek', 48, -10, 18, 18, 7, material('wallBlue'), material('roofGreen'), 'Bibliothek', 'bibliothek');
    addBuilding('Das Café', 20, 24, 16, 14, 5, material('wallBrick'), material('roofRed'), 'Café', 'cafe');
    addBuilding('Der Markt', 42, 26, 20, 12, 5, material('wallCream'), material('roofGreen'), 'Markt', 'markt');
    addBuilding('Der Bahnhof', -44, 30, 24, 12, 5, material('wallBlue'), material('roofBlue'), 'Bahnhof', 'bahnhof');
    addBuilding('Das Rathaus', -48, -2, 20, 18, 9, material('wallWhite'), material('roofRed'), 'Rathaus', 'rathaus');
    addBuilding('Das Museum', 12, -38, 28, 18, 7, material('wallCream'), material('roofGreen'), 'Museum', 'museum');

    // Interior markers of house as distinct rooms
    addRoomMarker('Wohnzimmer', -22, 6, 8, 7, 0x97c6ff);
    addRoomMarker('Küche', -10, 6, 7, 7, 0xffd68a);
    addRoomMarker('Bad', 2, 6, 6, 7, 0xaee7ff);
    addRoomMarker('Schlafzimmer', -22, -8, 9, 7, 0xd8b4ff);
    addRoomMarker('Garten', -10, -22, 18, 12, 0x8ce696);

    // Detailed props
    addBenches();
    addLamps();
    addForestAndTrees();
    addFences();
    addRailway();
    addSign('Reflexionsplatz', 0, -42);
    cyl(9, 9, .1, material('path'), 0, .07, -42, 48);
    interactables.push({ type: 'location', id: 'final', name: 'Reflexionsplatz', x: 0, z: -42, radius: 8 });
  }

  function addBridge(x, z) {
    box(11, .25, 6, material('wood'), x, .2, z, true);
    box(11, .8, .25, material('wood'), x, .72, z - 2.8, true);
    box(11, .8, .25, material('wood'), x, .72, z + 2.8, true);
  }

  function addBuilding(name, x, z, w, d, h, wallMat, roofMat, label, targetKey, solid = true) {
    const base = box(w, h, d, wallMat, x, h / 2, z, true);
    if (solid) addCollider(x, z, w + 1.2, d + 1.2, name);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * .72, 4.2, 4), roofMat);
    roof.position.set(x, h + 2, z);
    roof.rotation.y = Math.PI / 4;
    add(roof, true, true);
    for (let i = -1; i <= 1; i++) {
      if (Math.abs(i) === 1 || w > 18) {
        box(2.4, 2, .16, material('window'), x + i * w * .24, h * .62, z + d / 2 + .09, true);
        box(2.4, 2, .16, material('window'), x + i * w * .24, h * .62, z - d / 2 - .09, true);
      }
    }
    box(3.2, 3.7, .2, material('door'), x, 1.85, z + d / 2 + .14, true);
    addSign(label, x, z + d / 2 + 3.2);
    buildingsForMap.push({ x, z, w, d, name: label, targetKey });
    interactables.push({ type: 'location', id: targetKey, name: label, x, z, radius: Math.max(w, d) / 2 + 5, reading: targetKey });
  }

  function addRoomMarker(text, x, z, w, d, color) {
    const matRoom = new THREE.MeshStandardMaterial({ color, roughness: .6, transparent: true, opacity: .42 });
    box(w, .12, d, matRoom, x, .15, z, false);
    addSign(text, x, z);
    interactables.push({ type: 'location', id: normalizeTarget(text), name: text, x, z, radius: 5.5, reading: normalizeTarget(text) });
  }

  function normalizeTarget(text) {
    return ({ Wohnzimmer: 'wohnzimmer', Küche: 'kueche', Bad: 'bad', Schlafzimmer: 'schlafzimmer', Garten: 'garten' })[text] || text.toLowerCase();
  }

  function addSign(text, x, z) {
    const post = box(.28, 2.2, .28, material('wood'), x, 1.1, z, true);
    const board = box(5.2, 1.35, .34, material('wood'), x, 2.45, z, true);
    const label = makeTextSprite(text, 0xffffff, 'rgba(20,45,32,.95)', 420, 96);
    label.position.set(x, 3.35, z + .22);
    label.scale.set(4.5, 1.05, 1);
    scene.add(label);
    labels.push(label);
    return { post, board, label };
  }

  function makeTextSprite(text, color = 0xffffff, bg = 'rgba(20,40,30,.86)', w = 512, h = 128) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg; roundRect(ctx, 0, 0, w, h, 24); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 4; roundRect(ctx, 4, 4, w - 8, h - 8, 20); ctx.stroke();
    ctx.font = 'bold 46px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#' + color.toString(16).padStart(6, '0');
    ctx.fillText(text, w / 2, h / 2 + 2, w - 28);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    return sprite;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function addTree(x, z, s = 1, collide = false) {
    cyl(.35 * s, .48 * s, 2.6 * s, material('trunk'), x, 1.3 * s, z, 10);
    sphere(1.45 * s, material(Math.random() > .5 ? 'leaf' : 'leaf2'), x, 3.0 * s, z, 12);
    sphere(1.1 * s, material('leaf'), x + .75 * s, 3.1 * s, z + .2 * s, 12);
    sphere(1.05 * s, material('leaf2'), x - .55 * s, 3.35 * s, z - .45 * s, 12);
    treesForMap.push({ x, z });
    if (collide) addCollider(x, z, 2.0 * s, 2.0 * s, 'tree');
  }

  function addForestAndTrees() {
    // arranged trees around districts
    const clusters = [
      [-55, -50, 20], [55, 50, 18], [-55, 52, 16], [38, -50, 18], [-16, -28, 16], [-36, -25, 16]
    ];
    clusters.forEach(([cx, cz, n]) => {
      for (let i = 0; i < n; i++) addTree(cx + rand(-14, 14), cz + rand(-10, 10), rand(.8, 1.45), i % 3 === 0);
    });
    // street trees
    for (let z = -60; z <= 60; z += 10) { addTree(-9, z, .82, false); addTree(9, z, .82, false); }
    for (let x = -60; x <= 60; x += 10) { addTree(x, 15, .75, false); addTree(x, 31, .75, false); }
    for (let i = 0; i < 90; i++) {
      const x = rand(-66, 66), z = rand(-66, 66);
      if (Math.abs(x) < 11 || Math.abs(z - 22) < 8 || nearBuilding(x, z)) continue;
      addTree(x, z, rand(.65, 1.15), false);
    }
  }

  function nearBuilding(x, z) {
    return buildingsForMap.some(b => Math.abs(x - b.x) < b.w / 2 + 7 && Math.abs(z - b.z) < b.d / 2 + 7);
  }

  function addBenches() {
    const positions = [[-5, 18], [6, 18], [18, 15], [-18, 18], [-8, -29], [0, -47], [35, -22], [-40, -17], [48, 10]];
    positions.forEach(([x, z]) => {
      box(3.2, .34, .8, material('wood'), x, .75, z, true);
      box(.25, 1.0, .25, material('wood'), x - 1.2, .35, z - .25, true);
      box(.25, 1.0, .25, material('wood'), x + 1.2, .35, z - .25, true);
    });
  }

  function addLamps() {
    for (let z = -55; z <= 55; z += 18) { addLamp(-6.2, z); addLamp(6.2, z + 9); }
    for (let x = -55; x <= 55; x += 18) { addLamp(x, 16.5); addLamp(x + 8, 27.5); }
  }

  function addLamp(x, z) {
    cyl(.12, .16, 4.2, material('black'), x, 2.1, z, 8);
    const bulb = sphere(.45, new THREE.MeshStandardMaterial({ color: 0xfff0a6, emissive: 0xffd36a, emissiveIntensity: .55 }), x, 4.35, z, 12);
    animated.push({ type: 'bob', mesh: bulb, baseY: 4.35, speed: rand(.5, 1.1), amp: .04 });
  }

  function addFences() {
    for (let x = -28; x <= 8; x += 4) { box(2.2, .55, .28, material('wood'), x, .65, -30, true); }
    for (let z = -30; z <= -15; z += 4) { box(.28, .55, 2.2, material('wood'), -28, .65, z, true); box(.28, .55, 2.2, material('wood'), 8, .65, z, true); }
  }

  function addRailway() {
    box(46, .12, .28, material('black'), -44, .18, 38, true);
    box(46, .12, .28, material('black'), -44, .18, 42, true);
    for (let x = -66; x <= -22; x += 4) box(.45, .16, 5.2, material('wood'), x, .14, 40, true);
  }

  function createPlayer() {
    player = new THREE.Group();
    player.position.set(0, 0, 12);
    playerBody = cyl(.65, .75, 1.7, material('player'), 0, 1.15, 0, 18);
    playerBody.parent.remove(playerBody); player.add(playerBody);
    const head = sphere(.55, material('skin'), 0, 2.35, 0, 18); head.parent.remove(head); player.add(head);
    const hair = sphere(.58, material('black'), 0, 2.62, -.03, 18); hair.scale.y = .45; hair.parent.remove(hair); player.add(hair);
    playerFace = box(.18, .12, .08, material('white'), 0, 2.36, -.52, true); playerFace.parent.remove(playerFace); player.add(playerFace);
    const bag = box(.55, .75, .22, material('shirt'), 0, 1.35, .72, true); bag.parent.remove(bag); player.add(bag);
    scene.add(player);
  }

  function createNPCs() {
    lukas = new THREE.Group();
    const p = DATA.locations.lukas;
    lukas.position.set(p.x, 0, p.z);
    const body = cyl(.7, .78, 1.8, material('shirt'), 0, 1.15, 0, 18); body.parent.remove(body); lukas.add(body);
    const head = sphere(.58, material('skin'), 0, 2.38, 0, 18); head.parent.remove(head); lukas.add(head);
    const cap = sphere(.6, material('roofBlue'), 0, 2.75, 0, 18); cap.scale.y = .3; cap.parent.remove(cap); lukas.add(cap);
    scene.add(lukas);
    addSign('Lukas', p.x, p.z + 2.8);
    interactables.push({ type: 'npc', id: 'lukas', name: 'Lukas', x: p.x, z: p.z, radius: 4.5 });
  }

  function createInteractables() {
    DATA.vocab.forEach(v => {
      const group = new THREE.Group(); group.position.set(v.x, 0, v.z);
      const base = cyl(.9, .9, .18, material('gold'), 0, .18, 0, 20); base.parent.remove(base); group.add(base);
      const card = box(1.5, 1.2, .12, material('gold'), 0, 1.0, 0, true); card.parent.remove(card); group.add(card);
      const sprite = makeTextSprite(v.de, 0x1d301f, 'rgba(255,214,110,.95)', 420, 110); sprite.position.set(0, 2.0, 0); sprite.scale.set(3.6, .95, 1); group.add(sprite);
      scene.add(group);
      animated.push({ type: 'spin', mesh: group, speed: rand(.7, 1.3), baseY: 0 });
      interactables.push({ type: 'vocab', id: v.id, name: v.de, x: v.x, z: v.z, radius: 3.2, data: v, mesh: group });
    });
  }

  function createTargetRing() {
    const geo = new THREE.TorusGeometry(2.7, .09, 8, 48);
    const mat = new THREE.MeshStandardMaterial({ color: 0xffd66e, emissive: 0xffc74a, emissiveIntensity: .8 });
    targetRing = new THREE.Mesh(geo, mat);
    targetRing.rotation.x = Math.PI / 2;
    targetRing.position.y = .13;
    targetRing.visible = false;
    scene.add(targetRing);
  }

  function createEvents() {
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp, { passive: false });
    window.addEventListener('blur', () => { input.keys = Object.create(null); });

    ui.canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', onPointerUp, { passive: false });
    ui.canvas.addEventListener('wheel', onWheel, { passive: false });
    ui.canvas.addEventListener('contextmenu', e => e.preventDefault());

    ui.startBtn.addEventListener('click', () => { resetProgress(false); beginGame(true); });
    ui.continueBtn.addEventListener('click', () => { loadProgress(); beginGame(false); });
    ui.howToBtn.addEventListener('click', () => openModal(ui.helpModal));
    ui.competencyBtn.addEventListener('click', () => openModal(ui.competencyModal));
    ui.githubBtn.addEventListener('click', () => openModal(ui.githubModal));
    ui.resetBtn.addEventListener('click', () => { resetProgress(true); ui.continueBtn.disabled = true; });
    ui.journalBtn.addEventListener('click', () => { renderJournal(); openModal(ui.journalModal); });
    ui.mapBtn.addEventListener('click', centerCameraBehindPlayer);
    ui.settingsBtn.addEventListener('click', () => openModal(ui.settingsModal));
    ui.fullscreenBtn.addEventListener('click', toggleFullscreen);
    ui.startQuizBtn.addEventListener('click', startQuiz);
    document.querySelectorAll('[data-close]').forEach(btn => btn.addEventListener('click', () => closeModal($(btn.dataset.close))));

    ui.shadowToggle.addEventListener('change', () => setShadows(ui.shadowToggle.checked));
    ui.smoothCameraToggle.addEventListener('change', () => { settings.smoothCamera = ui.smoothCameraToggle.checked; });
    ui.autoRunToggle.addEventListener('change', () => { settings.alwaysRun = ui.autoRunToggle.checked; });
    ui.cameraDistanceRange.addEventListener('input', () => { input.camera.targetDistance = Number(ui.cameraDistanceRange.value); });
    ui.qualitySelect.addEventListener('change', () => setQuality(ui.qualitySelect.value));

    ui.mobileInteract.addEventListener('click', interact);
    setupJoystick();
  }

  function onKeyDown(e) {
    const k = e.key.toLowerCase();
    if (['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift','e','r','escape','enter'].includes(k)) e.preventDefault();
    input.keys[k] = true;
    if (!started && k === 'enter') beginGame(false);
    if (started && k === 'e') interact();
    if (started && k === 'r') centerCameraBehindPlayer();
    if (k === 'escape') closeTopModalOrDialogue();
  }

  function onKeyUp(e) { input.keys[e.key.toLowerCase()] = false; }

  function onPointerDown(e) {
    if (!started || isUIEvent(e)) return;
    e.preventDefault();
    ui.canvas.setPointerCapture?.(e.pointerId);
    input.pointer.down = true; input.pointer.id = e.pointerId; input.pointer.x = e.clientX; input.pointer.y = e.clientY; input.pointer.moved = false;
  }
  function onPointerMove(e) {
    if (!input.pointer.down || input.pointer.id !== e.pointerId) return;
    e.preventDefault();
    const dx = e.clientX - input.pointer.x, dy = e.clientY - input.pointer.y;
    input.pointer.x = e.clientX; input.pointer.y = e.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 1) input.pointer.moved = true;
    input.camera.yaw -= dx * 0.0062;
    input.camera.pitch = clamp(input.camera.pitch + dy * 0.0048, .24, 1.22);
  }
  function onPointerUp(e) {
    if (input.pointer.id === e.pointerId) { input.pointer.down = false; input.pointer.id = null; }
  }
  function onWheel(e) {
    if (!started) return;
    e.preventDefault();
    input.camera.targetDistance = clamp(input.camera.targetDistance + e.deltaY * .018, 12, 45);
    ui.cameraDistanceRange.value = Math.round(input.camera.targetDistance);
  }

  function isUIEvent(e) {
    return e.target && e.target !== ui.canvas;
  }

  function setupJoystick() {
    const joy = ui.joystick, knob = ui.joystickKnob;
    joy.addEventListener('pointerdown', e => {
      e.preventDefault(); input.joystick.active = true; input.joystick.id = e.pointerId; joy.setPointerCapture?.(e.pointerId); updateJoystick(e);
    });
    joy.addEventListener('pointermove', e => { if (input.joystick.active && input.joystick.id === e.pointerId) updateJoystick(e); });
    const end = e => {
      if (input.joystick.id === e.pointerId) { input.joystick.active = false; input.joystick.id = null; input.joystick.dx = 0; input.joystick.dy = 0; knob.style.transform = 'translate(-50%, -50%)'; }
    };
    joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);
  }
  function updateJoystick(e) {
    const r = ui.joystick.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = e.clientX - cx, dy = e.clientY - cy;
    const len = Math.hypot(dx, dy), max = r.width * .34;
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    input.joystick.dx = dx / max; input.joystick.dy = dy / max;
    ui.joystickKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  }

  function beginGame(newGame) {
    if (newGame) { resetProgress(false); player.position.set(0, 0, 12); }
    started = true;
    ui.mainMenu.classList.add('hidden'); ui.mainMenu.classList.remove('visible');
    ui.hud.classList.remove('hidden');
    closeTopModalOrDialogue(true);
    ui.canvas.focus?.();
    toast('Game aktif', 'Gunakan WASD/Arrow untuk bergerak. Drag mouse untuk mengelilingi kamera.');
    if (progress.questIndex === 0) showLukasIntro();
  }

  function onResize() {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight);
  }

  function setQuality(q) {
    settings.quality = q;
    const ratio = q === 'low' ? 1 : q === 'high' ? Math.min(devicePixelRatio, 2) : Math.min(devicePixelRatio, 1.5);
    renderer.setPixelRatio(ratio);
    scene.fog.density = q === 'low' ? .014 : .009;
    labels.forEach(l => l.visible = q !== 'low' || l.position.distanceTo(player?.position || new THREE.Vector3()) < 26);
  }

  function setShadows(on) {
    settings.shadows = on; renderer.shadowMap.enabled = on;
    scene.traverse(o => { if (o.isMesh) { o.castShadow = on && o.castShadow; o.receiveShadow = on && o.receiveShadow; } });
  }

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), .04);
    if (started) {
      progress.minute += dt * 4.5;
      if (progress.minute >= 24 * 60) { progress.minute = 6 * 60; progress.day += 1; }
      updatePlayer(dt);
      updateNearest();
      checkAutoQuest();
      updateTargetMarker();
      updateHUD();
      saveProgress(false);
    }
    updateCamera(dt);
    animateWorld(dt);
    renderMiniMap();
    renderer.render(scene, camera);
  }

  function updatePlayer(dt) {
    if (isModalOpen()) return;
    let x = 0, z = 0;
    if (input.keys.w || input.keys.arrowup) z += 1;
    if (input.keys.s || input.keys.arrowdown) z -= 1;
    if (input.keys.a || input.keys.arrowleft) x -= 1;
    if (input.keys.d || input.keys.arrowright) x += 1;
    x += input.joystick.dx;
    z += -input.joystick.dy;

    const moving = Math.hypot(x, z) > .05;
    ui.inputDebug.textContent = moving ? 'bergerak' : 'idle';
    if (!moving) return;

    const len = Math.hypot(x, z); x /= len; z /= len;
    const forward = new THREE.Vector3(-Math.sin(input.camera.yaw), 0, -Math.cos(input.camera.yaw));
    const right = new THREE.Vector3(Math.cos(input.camera.yaw), 0, -Math.sin(input.camera.yaw));
    const dir = new THREE.Vector3().addScaledVector(right, x).addScaledVector(forward, z).normalize();
    const speed = (input.keys.shift || settings.alwaysRun) ? 15.5 : 9.0;
    const nx = clamp(player.position.x + dir.x * speed * dt, WORLD.min + 2, WORLD.max - 2);
    const nz = clamp(player.position.z + dir.z * speed * dt, WORLD.min + 2, WORLD.max - 2);
    moveWithCollision(nx, nz);
    player.rotation.y = Math.atan2(dir.x, dir.z);
    playerBody.scale.y = 1 + Math.sin(performance.now() * .014) * .035;
  }

  function moveWithCollision(nx, nz) {
    const radius = 1.05;
    const oldX = player.position.x, oldZ = player.position.z;
    if (!hitsCollider(nx, oldZ, radius)) player.position.x = nx;
    if (!hitsCollider(player.position.x, nz, radius)) player.position.z = nz;
  }

  function hitsCollider(x, z, r) {
    return colliders.some(c => Math.abs(x - c.x) < c.hw + r && Math.abs(z - c.z) < c.hd + r);
  }

  function updateCamera(dt) {
    if (!player) return;
    if (input.camera.focusBehind) {
      const targetYaw = player.rotation.y + Math.PI;
      input.camera.yaw = lerpAngle(input.camera.yaw, targetYaw, .08);
      if (Math.abs(angleDelta(input.camera.yaw, targetYaw)) < .03) input.camera.focusBehind = false;
    }
    input.camera.distance = lerp(input.camera.distance, input.camera.targetDistance, settings.smoothCamera ? .08 : 1);
    const cp = Math.cos(input.camera.pitch), sp = Math.sin(input.camera.pitch);
    const target = new THREE.Vector3(player.position.x, 1.65, player.position.z);
    const desired = new THREE.Vector3(
      target.x + Math.sin(input.camera.yaw) * input.camera.distance * cp,
      target.y + sp * input.camera.distance,
      target.z + Math.cos(input.camera.yaw) * input.camera.distance * cp
    );
    camera.position.lerp(desired, settings.smoothCamera ? clamp(dt * 8, .08, .2) : 1);
    camera.lookAt(target);
  }

  function centerCameraBehindPlayer() { input.camera.focusBehind = true; toast('Kamera dipusatkan', 'Kamera mengikuti belakang karakter.'); }
  function lerpAngle(a, b, t) { return a + angleDelta(a, b) * t; }
  function angleDelta(a, b) { return Math.atan2(Math.sin(b - a), Math.cos(b - a)); }

  function animateWorld(dt) {
    const t = performance.now() * .001;
    animated.forEach(a => {
      if (a.type === 'spin') { a.mesh.rotation.y += dt * a.speed; a.mesh.position.y = .15 + Math.sin(t * 2 + a.speed) * .08; }
      if (a.type === 'bob') { a.mesh.position.y = a.baseY + Math.sin(t * a.speed) * a.amp; }
    });
    if (lukas) { lukas.rotation.y = Math.sin(t * .7) * .18; }
    if (targetRing?.visible) targetRing.rotation.z += dt * 1.3;
    labels.forEach(label => label.lookAt(camera.position));
  }

  function updateNearest() {
    nearest = null;
    let best = Infinity;
    interactables.forEach(i => {
      if (i.type === 'vocab' && progress.vocab.includes(i.id)) return;
      const d = Math.hypot(player.position.x - i.x, player.position.z - i.z);
      if (d < i.radius && d < best) { best = d; nearest = i; }
    });
    if (nearest) {
      ui.interaction.classList.remove('hidden');
      ui.interaction.innerHTML = `Tekan <b>E</b> untuk interaksi: ${nearest.name}`;
    } else ui.interaction.classList.add('hidden');

    const zone = findZone();
    if (zone !== lastZone) { lastZone = zone; ui.zone.textContent = zone; }
  }

  function findZone() {
    let best = { d: Infinity, name: 'Area Hijau' };
    Object.values(DATA.locations).forEach(l => {
      const d = Math.hypot(player.position.x - l.x, player.position.z - l.z);
      if (d < best.d) best = { d, name: l.name };
    });
    return best.d < 14 ? best.name : 'Jalan Kota';
  }

  function interact() {
    if (!started) return;
    if (isModalOpen()) return;
    if (!nearest) { toast('Belum ada objek dekat', 'Dekati Lukas, bangunan, atau kartu kosakata.'); return; }
    if (nearest.type === 'npc' && nearest.id === 'lukas') { interactLukas(); return; }
    if (nearest.type === 'vocab') { collectVocab(nearest); return; }
    if (nearest.type === 'location') { interactLocation(nearest); return; }
  }

  function interactLukas() {
    const q = currentQuest();
    if (q && q.target === 'lukas') completeQuest(q, 'Kamu berhasil memahami tahap Modeling. Lukas memberi contoh sebelum kamu melakukan misi inquiry.');
    showDialogue('Lukas', 'Mentor CTL', 'Hallo! Baca petunjuk Bahasa Jerman, amati peta, lalu datangi lokasi yang sesuai. Jangan menerjemahkan kata per kata saja—hubungkan teks dengan visual di sekitarmu.', [
      ['Lihat quest saat ini', () => { const cq = currentQuest(); showDialogue('Lukas', 'Quest', cq ? `${cq.text}\n\nHinweis: ${cq.hint}` : 'Semua quest selesai. Hebat!'); }],
      ['Tutup', hideDialogue]
    ]);
  }

  function interactLocation(i) {
    const q = currentQuest();
    if (q && q.target === i.id) {
      completeQuest(q, `Lokasi benar: ${i.name}. Kamu menghubungkan teks deskriptif dengan posisi objek di Virtual Map.`);
      const readingId = q.reading || i.reading;
      if (DATA.readings[readingId]) openReading(readingId);
      return;
    }
    if (DATA.readings[i.reading]) {
      showDialogue(i.name, 'Lokasi', `Kamu berada di ${i.name}. Buka teks deskriptif untuk latihan membaca?`, [
        ['Buka teks', () => { hideDialogue(); openReading(i.reading); }],
        ['Tutup', hideDialogue]
      ]);
    } else {
      toast(i.name, 'Lokasi ini belum memiliki teks bacaan.');
    }
  }

  function collectVocab(i) {
    progress.vocab.push(i.id);
    i.mesh.visible = false;
    progress.score += 12;
    addJournal('Vocabulary', `Mengumpulkan kosakata ${i.data.de} = ${i.data.idn}.`);
    toast('Kosakata dikumpulkan', `${i.data.de} = ${i.data.idn}`);
    const q = currentQuest();
    if (q && q.target === 'vocab' && progress.vocab.length >= q.requiredVocab) completeQuest(q, 'Kamu mengumpulkan cukup kosakata untuk membantu membaca teks deskriptif.');
    updateHUD(); saveProgress(true);
  }

  function completeQuest(q, note) {
    if (!q) return;
    progress.score += q.reward || 30;
    progress.completed.push(q.title);
    addJournal(q.phase, `${q.title}: ${note}`);
    progress.questIndex = Math.min(progress.questIndex + 1, DATA.quests.length);
    progress.level = 1 + Math.floor(progress.score / 140);
    toast('Quest selesai', `${q.title} +${q.reward || 30} poin`);
    updateHUD(); saveProgress(true);
  }

  function currentQuest() { return DATA.quests[progress.questIndex] || null; }

  function checkAutoQuest() {
    const q = currentQuest();
    if (q && q.target === 'vocab' && progress.vocab.length >= q.requiredVocab) {
      completeQuest(q, 'Jumlah kartu kosakata sudah memenuhi target misi.');
    }
  }

  function updateHUD() {
    ui.score.textContent = progress.score;
    ui.level.textContent = progress.level;
    ui.vocab.textContent = `${progress.vocab.length}/${DATA.vocab.length}`;
    ui.clock.textContent = fmtTime(progress.minute);
    ui.day.textContent = `Tag ${progress.day}`;
    ui.positionDebug.textContent = `${player.position.x.toFixed(1)}, ${player.position.z.toFixed(1)}`;
    const q = currentQuest();
    if (q) {
      ui.questPhase.textContent = q.phase;
      ui.questIndex.textContent = `${progress.questIndex + 1}/${DATA.quests.length}`;
      ui.questTitle.textContent = q.title;
      ui.questDescription.textContent = q.text;
      ui.questHint.textContent = q.hint;
      ui.questProgress.style.width = `${progress.questIndex / DATA.quests.length * 100}%`;
    } else {
      ui.questPhase.textContent = 'Completed';
      ui.questIndex.textContent = `${DATA.quests.length}/${DATA.quests.length}`;
      ui.questTitle.textContent = 'Semua misi selesai';
      ui.questDescription.textContent = 'Siswa telah menyelesaikan eksplorasi Virtual Map, membaca teks, dan refleksi CTL.';
      ui.questHint.textContent = 'Buka Jurnal CTL untuk melihat bukti proses.';
      ui.questProgress.style.width = '100%';
    }
    const target = getQuestTarget();
    if (targetRing) {
      targetRing.visible = !!target;
      if (target) targetRing.position.set(target.x, .16, target.z);
    }
  }

  function updateTargetMarker() {
    const target = getQuestTarget();
    if (!target) { ui.targetMarker.classList.add('hidden'); return; }
    const pos = new THREE.Vector3(target.x, 2.8, target.z).project(camera);
    const visible = pos.z < 1;
    if (!visible) { ui.targetMarker.classList.add('hidden'); return; }
    ui.targetMarker.classList.remove('hidden');
    ui.targetMarker.style.left = `${(pos.x * .5 + .5) * innerWidth}px`;
    ui.targetMarker.style.top = `${(-pos.y * .5 + .5) * innerHeight}px`;
  }

  function getQuestTarget() {
    const q = currentQuest(); if (!q) return null;
    if (q.target === 'vocab') {
      const v = interactables.find(i => i.type === 'vocab' && !progress.vocab.includes(i.id));
      return v ? { x: v.x, z: v.z } : DATA.locations.final;
    }
    const loc = DATA.locations[q.target];
    if (loc) return loc;
    const locInteract = interactables.find(i => i.id === q.target);
    return locInteract ? { x: locInteract.x, z: locInteract.z } : null;
  }

  function openReading(id) {
    const r = DATA.readings[id]; if (!r) return;
    activeReading = id;
    ui.readingTag.textContent = r.tag;
    ui.readingTitle.textContent = r.title;
    ui.readingText.innerHTML = r.text;
    ui.readingVisual.textContent = r.icon || '📍';
    ui.readingVocab.innerHTML = r.vocab.map(v => `<li>${escapeHtml(v)}</li>`).join('');
    openModal(ui.readingModal);
  }

  function startQuiz() {
    const r = DATA.readings[activeReading]; if (!r) return;
    closeModal(ui.readingModal);
    quiz = { id: activeReading, i: 0, correct: 0, items: r.quiz };
    renderQuiz(); openModal(ui.quizModal);
  }

  function renderQuiz() {
    const item = quiz.items[quiz.i];
    ui.quizTitle.textContent = `Kuis: ${DATA.readings[quiz.id].title}`;
    ui.quizProgress.textContent = `Pertanyaan ${quiz.i + 1}/${quiz.items.length}`;
    ui.quizQuestion.textContent = item.q;
    ui.quizFeedback.textContent = '';
    ui.quizOptions.innerHTML = '';
    item.options.forEach((op, idx) => {
      const btn = document.createElement('button'); btn.textContent = op;
      btn.addEventListener('click', () => answerQuiz(idx));
      ui.quizOptions.appendChild(btn);
    });
  }

  function answerQuiz(idx) {
    const item = quiz.items[quiz.i];
    if (idx === item.answer) { quiz.correct++; progress.score += 10; ui.quizFeedback.textContent = 'Richtig! Jawaban benar.'; }
    else ui.quizFeedback.textContent = `Falsch. Jawaban benar: ${item.options[item.answer]}`;
    Array.from(ui.quizOptions.children).forEach(b => b.disabled = true);
    setTimeout(() => {
      quiz.i++;
      if (quiz.i < quiz.items.length) renderQuiz();
      else finishQuiz();
    }, 750);
  }

  function finishQuiz() {
    const total = quiz.items.length;
    const correct = quiz.correct;
    const title = DATA.readings[quiz.id].title;
    if (!progress.quizDone.includes(quiz.id)) progress.quizDone.push(quiz.id);
    addJournal('Authentic Assessment', `Kuis ${title}: ${correct}/${total} jawaban benar.`);
    progress.score += correct * 8;
    progress.level = 1 + Math.floor(progress.score / 140);
    closeModal(ui.quizModal);
    toast('Kuis selesai', `${title}: ${correct}/${total} benar.`);
    updateHUD(); saveProgress(true);
  }

  function showLukasIntro() {
    showDialogue('Lukas', 'Mentor CTL', 'Willkommen! Ini adalah Virtual Map 3D. Kamu bisa berjalan bebas, memutar kamera mengelilingi karakter, dan mencari lokasi berdasarkan teks deskriptif Bahasa Jerman.', [
      ['Mulai misi Modeling', hideDialogue], ['Petunjuk kontrol', () => openModal(ui.helpModal)]
    ]);
  }

  function showDialogue(name, role, text, actions = [['Tutup', hideDialogue]]) {
    ui.dialogueName.textContent = name;
    ui.dialogueRole.textContent = role;
    ui.dialogueText.textContent = text;
    ui.dialogueActions.innerHTML = '';
    actions.forEach(([label, fn]) => {
      const b = document.createElement('button'); b.textContent = label; b.addEventListener('click', fn); ui.dialogueActions.appendChild(b);
    });
    ui.dialogue.classList.remove('hidden');
  }
  function hideDialogue() { ui.dialogue.classList.add('hidden'); }

  function openModal(modal) { modal.classList.remove('hidden'); modal.classList.add('visible'); }
  function closeModal(modal) { modal.classList.add('hidden'); modal.classList.remove('visible'); }
  function closeTopModalOrDialogue(force = false) {
    [ui.readingModal, ui.quizModal, ui.journalModal, ui.helpModal, ui.competencyModal, ui.githubModal, ui.settingsModal].forEach(m => closeModal(m));
    if (force || !ui.dialogue.classList.contains('hidden')) hideDialogue();
  }
  function isModalOpen() { return !!document.querySelector('.modal.visible') || !ui.dialogue.classList.contains('hidden'); }

  function renderJournal() {
    ui.journalEntries.innerHTML = progress.journal.length ? progress.journal.slice().reverse().map(j => `<div class="journal-item"><small>${escapeHtml(j.phase)}</small>${escapeHtml(j.text)}</div>`).join('') : '<p class="small">Belum ada catatan. Selesaikan misi untuk mengisi jurnal.</p>';
    ui.vocabCards.innerHTML = progress.vocab.length ? progress.vocab.map(id => {
      const v = DATA.vocab.find(x => x.id === id);
      return `<div class="vocab-card"><small>${escapeHtml(v.de)}</small>${escapeHtml(v.idn)}</div>`;
    }).join('') : '<p class="small">Belum ada kartu kosakata.</p>';
  }

  function addJournal(phase, text) { progress.journal.push({ phase, text, time: Date.now() }); if (progress.journal.length > 60) progress.journal.shift(); }

  function updateCollectedVocab() {
    interactables.forEach(i => { if (i.type === 'vocab' && progress.vocab.includes(i.id)) i.mesh.visible = false; });
  }

  function renderMiniMap() {
    if (!started) return;
    const c = ui.miniMapCanvas, ctx = c.getContext('2d'), w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(89, 164, 99, .75)'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(95,103,111,.85)';
    drawMapRect(ctx, 0, 0, 12, 136); drawMapRect(ctx, 0, 22, 136, 10);
    ctx.fillStyle = 'rgba(255,245,210,.75)'; drawMapCircle(ctx, 0, 12, 11);
    ctx.fillStyle = 'rgba(255,255,255,.55)'; buildingsForMap.forEach(b => drawMapRect(ctx, b.x, b.z, b.w, b.d));
    ctx.fillStyle = 'rgba(33,120,58,.9)'; treesForMap.filter((_, i) => i % 2 === 0).forEach(t => drawMapCircle(ctx, t.x, t.z, .9));
    const target = getQuestTarget(); if (target) { ctx.fillStyle = '#ffd66e'; drawMapCircle(ctx, target.x, target.z, 2.4); }
    ctx.fillStyle = '#347cff'; drawMapCircle(ctx, player.position.x, player.position.z, 2.1);
  }
  function mapX(x) { return (x - WORLD.min) / WORLD.size * ui.miniMapCanvas.width; }
  function mapY(z) { return (z - WORLD.min) / WORLD.size * ui.miniMapCanvas.height; }
  function drawMapRect(ctx, x, z, w, d) { ctx.fillRect(mapX(x - w / 2), mapY(z - d / 2), w / WORLD.size * ui.miniMapCanvas.width, d / WORLD.size * ui.miniMapCanvas.height); }
  function drawMapCircle(ctx, x, z, r) { ctx.beginPath(); ctx.arc(mapX(x), mapY(z), r / WORLD.size * ui.miniMapCanvas.width, 0, Math.PI * 2); ctx.fill(); }

  function saveProgress(force) {
    if (!started) return;
    const now = performance.now(); if (!force && now - lastSave < 1200) return; lastSave = now;
    progress.player.x = player.position.x; progress.player.z = player.position.z;
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  }
  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        Object.assign(progress, saved);
        progress.vocab = Array.isArray(progress.vocab) ? progress.vocab : [];
        progress.quizDone = Array.isArray(progress.quizDone) ? progress.quizDone : [];
        progress.completed = Array.isArray(progress.completed) ? progress.completed : [];
        progress.journal = Array.isArray(progress.journal) ? progress.journal : [];
        return true;
      }
    } catch (_) {}
    return false;
  }
  function resetProgress(showToast = false) {
    localStorage.removeItem(SAVE_KEY);
    Object.assign(progress, { score: 0, level: 1, questIndex: 0, vocab: [], quizDone: [], completed: [], journal: [], player: { x: 0, z: 12 }, minute: 7 * 60, day: 1 });
    interactables.forEach(i => { if (i.type === 'vocab') i.mesh.visible = true; });
    if (player) player.position.set(0, 0, 12);
    if (showToast) toast('Progress direset', 'Game kembali ke awal.');
    updateHUD();
  }

  function toast(title, text) {
    const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `<b>${escapeHtml(title)}</b>${escapeHtml(text)}`;
    ui.toastStack.appendChild(t); setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(20px)'; }, 3000); setTimeout(() => t.remove(), 3500);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.();
  }

  function fmtTime(minute) {
    const h = Math.floor(minute / 60) % 24, m = Math.floor(minute % 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  function escapeHtml(s) { return String(s).replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c])); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function isTouchLike() { return matchMedia('(pointer: coarse), (max-width: 980px)').matches; }

  document.addEventListener('DOMContentLoaded', init);
})();
