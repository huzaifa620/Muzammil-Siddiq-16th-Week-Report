/* Builders of the ten station models, taken unchanged from the single-machine models.
   Each runs with stand-in renderer, controls and page elements, so it only adds meshes to its station group. */
window.PLANT_MODELS = {
/* ---- chemical-control ---- */
chem: function (THREE, document, window, requestAnimationFrame, ResizeObserver, MutationObserver) {
(function () {
  var stage = document.getElementById('stage');
  var cs = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.insertBefore(renderer.domElement, stage.firstChild);
  var maxAniso = renderer.capabilities.getMaxAnisotropy();

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
  var controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.minDistance = 1.2; controls.maxDistance = 60;
  controls.autoRotateSpeed = 0.8;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x77808a, 1.05));
  var sun = new THREE.DirectionalLight(0xffffff, 0.85);
  sun.position.set(12, 20, 16);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  var sc = sun.shadow.camera; sc.left = -12; sc.right = 12; sc.top = 9; sc.bottom = -9; sc.near = 1; sc.far = 60;
  sun.shadow.bias = -0.0004;
  sun.target.position.set(7, 0, 3);
  scene.add(sun); scene.add(sun.target);
  var fillL = new THREE.DirectionalLight(0xffffff, 0.4);
  fillL.position.set(-6, 8, 14); scene.add(fillL);

  var ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.ShadowMaterial({ opacity: 0.18 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.11; ground.receiveShadow = true; scene.add(ground);
  var grid = new THREE.GridHelper(60, 60, 0x888888, 0x888888);
  grid.position.set(7, -0.105, 3); grid.material.transparent = true; grid.material.opacity = 0.4; scene.add(grid);

  function applyTheme() {
    renderer.setClearColor(new THREE.Color(cs('--stage') || '#d9e0e4'), 1);
    grid.material.color.copy(new THREE.Color(cs('--grid') || '#b4bec4'));
  }
  applyTheme();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- materials and textures ---------- */
  var allMats = [];
  function track(m) { allMats.push(m); return m; }
  function mat(c, m, r) { return track(new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r })); }
  function ctex(w, h, draw) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(c); t.anisotropy = maxAniso; return t;
  }
  function tmat(t, r) { return track(new THREE.MeshStandardMaterial({ map: t, metalness: 0.05, roughness: r || 0.8 })); }

  var M = {
    wall: mat(0xd6dade, 0.02, 0.95),
    wallDark: mat(0xb9c0c6, 0.02, 0.95),
    floorC: mat(0x59606a, 0.02, 0.95),
    floorR: mat(0xaab2b8, 0.02, 0.9),
    bin: mat(0x6e2a22, 0.35, 0.55),
    binIn: mat(0x8d8f8a, 0.5, 0.45),
    lid: mat(0x7a4a34, 0.3, 0.6),
    steel: mat(0xa9b0b6, 0.4, 0.4),
    chrome: mat(0xe0e3e5, 0.5, 0.3),
    dark: mat(0x1d1f22, 0.25, 0.6),
    black: mat(0x141618, 0.15, 0.65),
    kraft: mat(0xb48e5a, 0.02, 0.9),
    kraftD: mat(0x9d7a49, 0.02, 0.9),
    sack: mat(0xecd488, 0.02, 0.6),
    plastic: track(new THREE.MeshStandardMaterial({ color: 0xf6f3e6, metalness: 0, roughness: 0.35, transparent: true, opacity: 0.8 })),
    pYellow: mat(0xe6ee3c, 0, 0.9),
    pWhite: mat(0xf4f4f1, 0, 0.95),
    pCream: mat(0xf0e4b8, 0, 0.95),
    green: mat(0x2f6b3a, 0.2, 0.55),
    greenD: mat(0x245530, 0.2, 0.6),
    greenL: mat(0x3d8249, 0.2, 0.55),
    duct: mat(0xb6bcc0, 0.5, 0.4),
    hose: mat(0x2c2f33, 0.1, 0.7),
    panel: mat(0xc7ccce, 0.15, 0.6),
    panelTop: mat(0xd5d9da, 0.15, 0.6),
    door: mat(0x93999d, 0.3, 0.55),
    wire: track(new THREE.LineBasicMaterial({ color: 0x6f7a80 }))
  };

  function paper(code, name, col) {
    return tmat(ctex(256, 256, function (x, w, h) {
      x.fillStyle = '#6b4a3a'; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.05 + ')'; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, Math.random() * 24 + 4, 0, 6.3); x.fill(); }
      x.fillStyle = '#ecece8'; x.fillRect(160, 40, 56, 150);
      x.save(); x.translate(188, 115); x.rotate(Math.PI / 2); x.fillStyle = '#222'; x.font = 'bold 30px Arial'; x.textAlign = 'center'; x.fillText(code, 0, 10); x.restore();
      x.fillStyle = '#f3f1ea'; x.fillRect(40, 90, 100, 90);
      x.fillStyle = col; x.font = 'bold 30px "Courier New", monospace'; x.textAlign = 'center'; x.fillText(name, 90, 145);
    }), 0.8);
  }
  var bagFront = tmat(ctex(256, 128, function (x, w, h) {
    x.fillStyle = '#b8935e'; x.fillRect(0, 0, w, h);
    for (var i = 0; i < 50; i++) { x.fillStyle = 'rgba(80,50,20,' + Math.random() * 0.06 + ')'; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, Math.random() * 14 + 3, 0, 6.3); x.fill(); }
    x.fillStyle = '#2b2118'; x.font = 'bold 34px Arial'; x.textAlign = 'center'; x.fillText('FPC FORMOLON', 128, 50);
    x.fillStyle = '#b8431d'; x.font = 'bold 22px Arial'; x.fillText('GRADE: S-58', 128, 84);
    x.fillStyle = '#2b2118'; x.font = 'bold 16px Arial'; x.fillText('PVC RESIN   25 Kg', 128, 108);
    x.fillStyle = '#c04030'; x.fillRect(0, h - 10, w, 6);
  }), 0.9);
  var bagMats = [M.kraft, M.kraft, M.kraft, M.kraftD, bagFront, M.kraft];
  var floorPow = tmat(ctex(512, 384, function (x, w, h) {
    x.clearRect(0, 0, w, h);
    for (var i = 0; i < 70; i++) { x.fillStyle = 'rgba(240,240,236,' + (Math.random() * 0.28 + 0.05) + ')'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, Math.random() * 40 + 6, Math.random() * 18 + 4, Math.random() * 3, 0, 6.3); x.fill(); }
  }), 1);
  floorPow.transparent = true; floorPow.depthWrite = false;

  function panelTex(variant, title) {
    return tmat(ctex(300, 640, function (x, w, h) {
      var g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#c0c6c8'); g.addColorStop(0.5, '#d0d4d5'); g.addColorStop(1, '#bcc2c4');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#8c9396'; x.lineWidth = 3; x.strokeRect(10, 10, w - 20, h - 20);
      x.beginPath(); x.moveTo(10, 320); x.lineTo(w - 10, 320); x.stroke();
      x.fillStyle = '#1e2a3a'; x.fillRect(80, 24, 140, 26); x.fillStyle = '#fff'; x.font = 'bold 15px Arial'; x.textAlign = 'center'; x.fillText(title, 150, 43);
      function dial(cx, cy, r) { x.fillStyle = '#f0f0ea'; x.beginPath(); x.arc(cx, cy, r, 0, 6.3); x.fill(); x.strokeStyle = '#222'; x.lineWidth = 3; x.stroke(); x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + r * 0.6, cy - r * 0.5); x.stroke(); }
      function lamp(cx, cy, col) { x.shadowColor = col; x.shadowBlur = 10; x.fillStyle = col; x.beginPath(); x.arc(cx, cy, 11, 0, 6.3); x.fill(); x.shadowBlur = 0; x.strokeStyle = '#555'; x.lineWidth = 2; x.stroke(); }
      function sel(cx, cy) { x.fillStyle = '#111'; x.beginPath(); x.arc(cx, cy, 15, 0, 6.3); x.fill(); x.strokeStyle = '#ddd'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 8, cy - 9); x.stroke(); }
      function btn(cx, cy, col) { x.fillStyle = col; x.beginPath(); x.arc(cx, cy, 13, 0, 6.3); x.fill(); x.strokeStyle = '#ccc'; x.lineWidth = 3; x.stroke(); }
      if (variant === 0) {
        dial(70, 120, 28); dial(150, 120, 28); dial(230, 120, 28);
        lamp(70, 200, '#2fc24f'); lamp(150, 200, '#e8b81e'); lamp(230, 200, '#d92b25');
        sel(80, 270); sel(150, 270); btn(225, 270, '#2fa84a');
        btn(80, 400, '#2fa84a'); btn(150, 400, '#2fa84a'); btn(225, 400, '#d33a2f');
      } else if (variant === 1) {
        x.fillStyle = '#12151a'; x.fillRect(40, 80, 220, 150); x.fillStyle = '#2a5fa8'; x.fillRect(48, 88, 204, 134);
        x.fillStyle = '#d6e4f5'; x.font = '12px Arial'; x.fillText('AUTO   MANUAL', 150, 112); x.fillRect(60, 126, 80, 28); x.fillRect(160, 126, 80, 28); x.fillRect(60, 170, 80, 28); x.fillRect(160, 170, 80, 28);
        lamp(70, 280, '#2fc24f'); lamp(150, 280, '#e8b81e'); lamp(230, 280, '#d92b25');
        btn(100, 400, '#2fa84a'); btn(200, 400, '#d33a2f');
        x.fillStyle = '#c92a24'; x.beginPath(); x.arc(150, 480, 28, 0, 6.3); x.fill(); x.strokeStyle = '#e3c13a'; x.lineWidth = 6; x.stroke();
      } else {
        for (var r = 0; r < 2; r++) for (var c = 0; c < 3; c++) { var px = 28 + c * 90, py = 80 + r * 110; x.fillStyle = '#111'; x.fillRect(px, py, 74, 90); x.fillStyle = '#ff3a30'; x.font = 'bold 22px "Courier New", monospace'; x.textAlign = 'center'; x.fillText((120 + r * 7 + c * 3) + '.' + (c + 2), px + 37, py + 34); x.fillStyle = '#3ae065'; x.fillText((120 + r * 7 + c * 3) + '.0', px + 37, py + 64); }
        sel(80, 340); sel(150, 340); sel(220, 340); lamp(80, 420, '#2fc24f'); lamp(220, 420, '#d92b25'); btn(150, 420, '#d33a2f');
      }
      x.fillStyle = '#1a1c1e'; x.fillRect(250, 560, 14, 60); x.fillStyle = '#7d8487'; for (var s = 0; s < 6; s++) x.fillRect(30, 560 + s * 9, 150, 4);
    }), 0.75);
  }

  /* ---------- builders ---------- */
  var parts = {}, order = [];
  function part(key, name, desc, swatch) {
    var g = new THREE.Group(); g.name = key; scene.add(g);
    parts[key] = { name: name, desc: desc, group: g, swatch: swatch };
    order.push(key); return g;
  }
  function add(g, geo, m, x, y, z) {
    var me = new THREE.Mesh(geo, m);
    me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; me.userData.orig = m; g.add(me); return me;
  }
  function box(g, w, h, d, x, y, z, m) { return add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z); }
  function cyl(g, rt, rb, h, x, y, z, m, axis, seg) {
    var me = add(g, new THREE.CylinderGeometry(rt, rb, h, seg || 24), m, x, y, z);
    if (axis === 'x') me.rotation.z = Math.PI / 2;
    if (axis === 'z') me.rotation.x = Math.PI / 2;
    return me;
  }
  function plane(g, w, h, m, x, y, z) { var p = add(g, new THREE.PlaneGeometry(w, h), m, x, y, z); p.castShadow = false; return p; }
  function V(p) { return new THREE.Vector3(p[0], p[1], p[2]); }
  function ribbed(g, pts, r, m) {
    var cv = new THREE.CatmullRomCurve3(pts.map(V));
    add(g, new THREE.TubeGeometry(cv, 30, r * 0.9, 10, false), M.black, 0, 0, 0);
    var n = Math.round(cv.getLength() / (r * 0.7));
    for (var i = 0; i <= n; i++) {
      var t = i / n, p = cv.getPointAt(t), tg = cv.getTangentAt(t);
      var ring = add(g, new THREE.TorusGeometry(r, r * 0.16, 6, 14), m, p.x, p.y, p.z);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tg);
    }
  }

  var WH = 3.4;
  /* shell: always visible */
  var shell = new THREE.Group(); scene.add(shell);
  box(shell, 14.4, WH, 0.2, 7.0, WH / 2, -0.1, M.wall);
  box(shell, 0.2, WH, 6.2, -0.1, WH / 2, 2.9, M.wall);
  box(shell, 0.2, WH, 6.2, 14.1, WH / 2, 2.9, M.wall);
  box(shell, 0.2, WH, 2.0, 8.1, WH / 2, 1.0, M.wall);
  box(shell, 0.2, WH, 3.0, 8.1, WH / 2, 4.5, M.wall);
  box(shell, 0.2, WH - 2.2, 1.0, 8.1, 2.2 + (WH - 2.2) / 2, 2.5, M.wall);
  box(shell, 8.0, 0.1, 6.0, 4.0, -0.05, 3.0, M.floorC);
  box(shell, 5.9, 0.1, 6.0, 11.1, -0.05, 3.0, M.floorR);
  box(shell, 0.12, 2.2, 0.08, 8.1, 1.1, 1.97, M.door); box(shell, 0.12, 2.2, 0.08, 8.1, 1.1, 3.03, M.door); box(shell, 0.12, 0.08, 1.14, 8.1, 2.22, 2.5, M.door);
  var pw = plane(shell, 8.0, 6.0, floorPow, 4.0, 0.012, 3.0); pw.rotation.x = -Math.PI / 2;
  [0.6, 3.0, 5.4].forEach(function (z) { box(shell, 0.05, 0.05, 0.05, 0.05, 0.06, z, M.wallDark); });
  box(shell, 14.4, 0.06, 0.06, 7.0, 0.95, 0.02, M.wallDark);
  shell.traverse(function (o) { if (o.isMesh) { o.castShadow = false; o.userData.orig = o.material; } });

  /* cover: front wall and roof, hidden by default */
  var cover = new THREE.Group(); scene.add(cover); cover.visible = false;
  box(cover, 3.7, WH, 0.2, 1.85, WH / 2, 6.1, M.wall);
  box(cover, 9.3, WH, 0.2, 9.55, WH / 2, 6.1, M.wall);
  box(cover, 1.2, WH - 2.6, 0.2, 4.3, 2.6 + (WH - 2.6) / 2, 6.1, M.wall);
  box(cover, 14.6, 0.2, 6.6, 7.0, WH + 0.1, 2.9, M.wallDark);
  cover.traverse(function (o) { if (o.isMesh) { o.castShadow = false; o.userData.orig = o.material; } });
  /* gate frame always shown */
  box(shell, 0.1, 2.6, 0.2, 3.7, 1.3, 6.1, M.door); box(shell, 0.1, 2.6, 0.2, 4.9, 1.3, 6.1, M.door);

  /* 1. chemical bins ------------------------------------------------------------------ */
  var pb = part('bins', 'Chemical bins', 'Four open steel bins along the back wall with hinged lids standing up. From the left: sulphur (SU-0029), ZDMC (ZD-0154), DPTT and ZBS. Steel bowls with powder sit beside them.', 0x6e2a22);
  var defs = [['SU-0029', 'SUPER', M.pYellow, '#d6322a'], ['ZD-0154', 'ZDMC', M.pWhite, '#d6322a'], ['', 'DPTT', M.pCream, '#d6322a'], ['', 'ZBS', M.pWhite, '#d6322a']];
  defs.forEach(function (d, i) {
    var bx = 4.9 + i * 0.85, bz = 0.52;
    box(pb, 0.82, 0.55, 0.7, bx, 0.275, bz, M.bin);
    box(pb, 0.82, 0.04, 0.04, bx, 0.58, bz + 0.33, M.bin); box(pb, 0.82, 0.04, 0.04, bx, 0.58, bz - 0.33, M.bin);
    box(pb, 0.04, 0.04, 0.7, bx - 0.39, 0.58, bz, M.bin); box(pb, 0.04, 0.04, 0.7, bx + 0.39, 0.58, bz, M.bin);
    box(pb, 0.74, 0.02, 0.62, bx, 0.545, bz, M.binIn);
    var mound = add(pb, new THREE.SphereGeometry(0.34, 18, 8, 0, 6.3, 0, 1.2), d[2], bx, 0.52, bz); mound.scale.set(1, 0.45, 0.85);
    var hinge = new THREE.Group(); hinge.position.set(bx, 0.6, bz - 0.35); hinge.rotation.x = -1.62; pb.add(hinge);
    box(hinge, 0.82, 0.03, 0.7, 0, 0, 0.35, M.lid);
    var lp = plane(hinge, 0.8, 0.68, paper(d[0] || (d[1]), d[1], d[3]), 0, -0.02, 0.35); lp.rotation.x = Math.PI / 2;
  });
  [[3.95, 1.0, M.pYellow], [3.95, 1.55, M.pWhite]].forEach(function (b) {
    var bw = add(pb, new THREE.SphereGeometry(0.22, 20, 10, 0, 6.3, Math.PI / 2, Math.PI / 2), M.chrome, b[0], 0.1, b[1]); bw.scale.y = 0.55;
    add(pb, new THREE.CylinderGeometry(0.2, 0.2, 0.02, 20), b[2], b[0], 0.11, b[1]);
    add(pb, new THREE.CylinderGeometry(0.08, 0.08, 0.02, 12), M.steel, b[0], 0.01, b[1]);
  });

  /* 2. resin bags -------------------------------------------------------------------------- */
  var pr = part('resin', 'PVC resin bags and sacks', 'Stacks of kraft 25 kg Formolon S-58 PVC resin bags and large plastic-wrapped yellow powder sacks stacked against the right side.', 0xb48e5a);
  function bagStack(cx, cz, rows, cols, rotY) {
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var b = add(pr, new THREE.BoxGeometry(0.5, 0.2, 0.78), bagMats, cx + (c - (cols - 1) / 2) * 0.52 + (r % 2) * 0.04, 0.1 + r * 0.205, cz + (r % 2) * 0.03);
      b.rotation.y = rotY + (r % 3 - 1) * 0.04;
      var top = add(pr, new THREE.BoxGeometry(0.42, 0.04, 0.7), M.kraftD, b.position.x, b.position.y + 0.11, b.position.z); top.rotation.y = b.rotation.y;
    }
  }
  bagStack(5.0, 3.5, 6, 2, 0); bagStack(5.0, 4.5, 5, 2, 0.05); bagStack(6.2, 4.0, 3, 2, 0); bagStack(5.4, 5.2, 4, 3, 0);
  [[6.9, 3.3], [7.0, 4.3], [6.5, 5.3], [7.3, 5.3]].forEach(function (p, i) {
    for (var k = 0; k < 4 - (i % 2); k++) {
      var s = add(pr, new THREE.BoxGeometry(0.7, 0.42, 0.88), M.sack, p[0], 0.21 + k * 0.4, p[1]); s.rotation.y = (k % 2 ? 0.1 : -0.06); s.rotation.z = (k - 1.5) * 0.02;
      add(pr, new THREE.BoxGeometry(0.72, 0.1, 0.9), M.plastic, p[0], 0.4 + k * 0.4, p[1]).rotation.y = s.rotation.y;
    }
    var gather = add(pr, new THREE.ConeGeometry(0.28, 0.3, 8), M.plastic, p[0], 0.2 + (4 - (i % 2)) * 0.4 + 0.1, p[1]);
  });

  /* 3. dust collector ------------------------------------------------------------------------ */
  var CX = 1.8, CZ = 3.0;
  var pd = part('dust', 'Dust collector', 'Green bag-house dust collector on the left of the chemical room with a hopper and collection drum below, a fan and exhaust duct through the left wall, and a ducted line over the bins ending in two hoods with ribbed hoses that pull dust away from the chemicals.', 0x2f6b3a);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) { box(pd, 0.07, 1.5, 0.07, CX + p[0] * 0.55, 0.75, CZ + p[1] * 0.55, M.greenD); });
  box(pd, 1.3, 0.06, 0.06, CX, 1.45, CZ - 0.55, M.greenD); box(pd, 1.3, 0.06, 0.06, CX, 1.45, CZ + 0.55, M.greenD);
  cyl(pd, 0.25, 0.25, 0.5, CX, 0.25, CZ, M.steel, 'y', 24);
  cyl(pd, 0.12, 0.12, 0.34, CX, 0.62, CZ, M.greenL, 'x', 18);
  cyl(pd, 0.6, 0.14, 0.72, CX, 1.12, CZ, M.green, 'y', 32);
  cyl(pd, 0.6, 0.6, 1.4, CX, 2.17, CZ, M.green, 'y', 32);
  cyl(pd, 0.64, 0.64, 0.06, CX, 1.5, CZ, M.greenD, 'y', 32); cyl(pd, 0.64, 0.64, 0.06, CX, 2.87, CZ, M.greenD, 'y', 32);
  cyl(pd, 0.6, 0.0, 0.2, CX, 2.98, CZ, M.greenL, 'y', 32);
  cyl(pd, 0.07, 0.07, 0.8, CX, 3.1, CZ, M.steel, 'x', 14);
  [-0.25, 0, 0.25].forEach(function (dx) { cyl(pd, 0.04, 0.04, 0.12, CX + dx, 3.0, CZ, M.black, 'y', 10); });
  box(pd, 0.34, 0.42, 0.14, CX, 1.95, CZ + 0.66, M.panel);
  cyl(pd, 0.035, 0.035, 0.03, CX - 0.08, 2.05, CZ + 0.74, M.chrome, 'z', 12);
  cyl(pd, 0.03, 0.03, 0.03, CX + 0.08, 1.9, CZ + 0.74, M.dark, 'z', 12);
  cyl(pd, 0.14, 0.14, 0.3, CX - 0.75, 2.0, CZ, M.greenD, 'x', 18);
  cyl(pd, 0.34, 0.34, 0.24, CX - 1.0, 2.0, CZ, M.green, 'z', 28);
  cyl(pd, 0.18, 0.18, 0.4, CX - 1.0, 2.0, CZ - 0.32, M.dark, 'z', 20);
  box(pd, 0.8, 0.36, 0.36, 0.5, 2.0, CZ + 0.1, M.duct);
  box(pd, 0.04, 0.5, 0.5, 0.04, 2.0, CZ + 0.1, M.steel);
  box(pd, 1.6, 0.3, 0.3, CX + 1.4, 2.6, CZ, M.duct);
  box(pd, 0.3, 0.3, 2.7, 4.0, 2.6, 1.8, M.duct);
  box(pd, 3.8, 0.3, 0.3, 5.9, 2.6, 0.6, M.duct);
  [[4.0, 3.0], [4.0, 0.6]].forEach(function (p) { box(pd, 0.38, 0.38, 0.38, p[0], 2.6, p[1], M.duct); });
  [[5.3, 0.6], [7.0, 0.6]].forEach(function (p) {
    ribbed(pd, [[p[0], 2.45, p[1]], [p[0], 2.15, p[1] + 0.12], [p[0], 1.85, p[1] + 0.05]], 0.09, M.hose);
    var hood = add(pd, new THREE.CylinderGeometry(0.28, 0.5, 0.3, 4, 1), M.duct, p[0], 1.7, p[1]); hood.rotation.y = Math.PI / 4;
  });
  [[CX + 0.6, 2.6]].forEach(function (p) { cyl(pd, 0.14, 0.14, 0.1, p[0], p[1], CZ, M.duct, 'x', 14); });

  /* 4. control panels ------------------------------------------------------------------------ */
  var pp = part('panels', 'Control room panels', 'Five grey electrical panels. One on the back wall to the left of the entry door, two on the wall facing the door and two on the front wall to the right of the door.', 0xc7ccce);
  function cabinet(x, z, face, variant, title) {
    var g = new THREE.Group(); g.position.set(x, 0, z);
    g.rotation.y = face === 'x' ? -Math.PI / 2 : (face === '-z' ? Math.PI : 0);
    pp.add(g);
    box(g, 0.9, 2.1, 0.55, 0, 1.05, 0, M.panel);
    box(g, 0.94, 0.05, 0.58, 0, 2.12, 0, M.panelTop);
    box(g, 0.9, 0.1, 0.55, 0, 0.05, 0, M.dark);
    plane(g, 0.86, 2.0, panelTex(variant, title), 0, 1.07, 0.277);
    box(g, 0.5, 0.06, 0.4, 0, 2.2, 0, M.dark);
  }
  cabinet(11.0, 0.35, '+z', 0, 'PANEL 1');
  cabinet(13.72, 1.9, 'x', 1, 'PANEL 2');
  cabinet(13.72, 3.1, 'x', 2, 'PANEL 3');
  cabinet(10.0, 5.65, '-z', 0, 'PANEL 4');
  cabinet(12.0, 5.65, '-z', 1, 'PANEL 5');
  box(pp, 5.0, 0.08, 0.3, 11.0, 2.7, 0.35, M.duct);
  box(pp, 0.3, 0.08, 3.2, 13.7, 2.7, 2.5, M.duct);
  box(pp, 3.0, 0.08, 0.3, 11.0, 2.7, 5.65, M.duct);

  /* ---------- labels ---------- */
  var labels = [];
  function label(text, x, y, z, partKey, dy) {
    dy = dy || 0.8;
    var c = document.createElement('canvas'), g = c.getContext('2d');
    g.font = 'bold 34px Arial, sans-serif';
    var w = Math.ceil(g.measureText(text).width) + 36, h = 58; c.width = w; c.height = h;
    g.fillStyle = 'rgba(18,26,32,0.86)'; g.beginPath();
    g.moveTo(10, 0); g.arcTo(w, 0, w, h, 10); g.arcTo(w, h, 0, h, 10); g.arcTo(0, h, 0, 0, 10); g.arcTo(0, 0, w, 0, 10); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; g.stroke();
    g.font = 'bold 34px Arial, sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 2);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false, sizeAttenuation: false }));
    sp.center.set(0.5, 0); sp.position.set(x, y + dy, z);
    var sy = 0.026; sp.scale.set(sy * w / h, sy, 1); sp.renderOrder = 20; scene.add(sp);
    var ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, y, z), new THREE.Vector3(x, y + dy, z)]), M.wire);
    scene.add(ln); labels.push({ sp: sp, ln: ln, part: partKey });
  }
  label('Dust collector', CX, 3.2, CZ, 'dust', 0.5);
  label('Dust duct and hoods', 5.9, 2.75, 0.6, 'dust', 0.6);
  label('Sulphur SU-0029', 4.9, 1.0, 0.2, 'bins', 1.0);
  label('ZDMC ZD-0154', 5.75, 1.0, 0.2, 'bins', 1.3);
  label('DPTT', 6.6, 1.0, 0.2, 'bins', 1.0);
  label('ZBS', 7.45, 1.0, 0.2, 'bins', 1.3);
  label('Formolon S-58 PVC resin bags', 5.0, 1.3, 3.5, 'resin', 0.9);
  label('Plastic-wrapped powder sacks', 7.0, 1.7, 4.3, 'resin', 0.7);
  label('Panel 1', 11.0, 2.2, 0.35, 'panels', 0.9);
  label('Panel 2', 13.72, 2.2, 1.9, 'panels', 0.7);
  label('Panel 3', 13.72, 2.2, 3.1, 'panels', 1.2);
  label('Panel 4', 10.0, 2.2, 5.65, 'panels', 0.9);
  label('Panel 5', 12.0, 2.2, 5.65, 'panels', 0.9);

  /* ---------- state ---------- */
  var wire = false, selected = null, showLabels = true, showCover = false;
  var ghost = track(new THREE.MeshBasicMaterial({ color: 0x8a959b, transparent: true, opacity: 0.12, depthWrite: false }));
  function refresh() {
    order.forEach(function (k) {
      var dim = selected && selected !== k;
      parts[k].group.traverse(function (o) { if (!o.isMesh) return; o.material = dim ? ghost : o.userData.orig; o.castShadow = !dim; });
    });
    allMats.forEach(function (m) { if (m.isLineBasicMaterial || m === ghost) return; m.wireframe = wire; });
    labels.forEach(function (l) { var v = showLabels && (!selected || l.part === selected); l.sp.visible = v; l.ln.visible = v; });
    cover.visible = showCover;
    var info = document.getElementById('info');
    if (selected) info.innerHTML = '<b>' + parts[selected].name + '</b> <span>' + parts[selected].desc + '</span>';
    else info.innerHTML = '<b>Both rooms</b> <span>Roof and front wall are hidden so you can see inside. Pick a part below to isolate it.</span>';
    document.querySelectorAll('#parts button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.key === selected)); });
  }
  var holder = document.getElementById('parts');
  order.forEach(function (k) {
    var b = document.createElement('button'); b.dataset.key = k; b.setAttribute('aria-pressed', 'false');
    var s = document.createElement('span'); s.className = 'swatch';
    s.style.background = '#' + ('000000' + parts[k].swatch.toString(16)).slice(-6); s.style.border = '1px solid rgba(128,128,128,.6)';
    b.appendChild(s); b.appendChild(document.createTextNode(parts[k].name));
    b.addEventListener('click', function () { selected = selected === k ? null : k; refresh(); });
    holder.appendChild(b);
  });

  var views = {
    iso:    { p: [9, 12, 17],       t: [7, 1.0, 3] },
    top:    { p: [7, 24, 3.01],     t: [7, 0, 3] },
    chem:   { p: [6.3, 3.0, 6.0],   t: [6.2, 0.7, 1.0] },
    resin:  { p: [5.5, 3.6, 8.0],   t: [6.0, 0.7, 4.3] },
    dust:   { p: [2.4, 4.0, 8.0],   t: [CX, 1.6, CZ] },
    ctrl:   { p: [11, 8.5, 11],     t: [11, 1.2, 3] },
    panels: { p: [9.0, 2.0, 3.6],   t: [13.0, 1.2, 2.8] }
  };
  var tween = null;
  function goView(name) {
    var v = views[name];
    tween = { t: 0, fp: camera.position.clone(), tp: V(v.p), ft: controls.target.clone(), tt: V(v.t) };
  }
  document.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () { goView(b.dataset.view); }); });
  function toggle(id, fn) { var b = document.getElementById(id); b.addEventListener('click', function () { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); fn(on); }); }
  toggle('cover', function (on) { showCover = on; refresh(); });
  toggle('lab', function (on) { showLabels = on; refresh(); });
  toggle('rot', function (on) { controls.autoRotate = on; });
  toggle('wire', function (on) { wire = on; refresh(); });

  camera.position.copy(V(views.iso.p)); controls.target.copy(V(views.iso.t)); controls.update();

  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 1 ? 52 : 34; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage); resize();

  var last = performance.now();
  function loop(now) {
    var dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (tween) {
      tween.t += dt / (reduce ? 0.01 : 1.0);
      var e = Math.min(tween.t, 1); e = e * e * (3 - 2 * e);
      camera.position.lerpVectors(tween.fp, tween.tp, e); controls.target.lerpVectors(tween.ft, tween.tt, e);
      if (tween.t >= 1) tween = null;
    }
    controls.update(); renderer.render(scene, camera); requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  refresh();
})();

},
/* ---- rubber-cutting ---- */
cutting: function (THREE, document, window, requestAnimationFrame, ResizeObserver, MutationObserver) {
(function () {
  var stage = document.getElementById('stage');
  var cs = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.insertBefore(renderer.domElement, stage.firstChild);
  var maxAniso = renderer.capabilities.getMaxAnisotropy();

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  var controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.minDistance = 1.0; controls.maxDistance = 30;
  controls.autoRotateSpeed = 0.9;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x77808a, 0.95));
  var sun = new THREE.DirectionalLight(0xffffff, 0.75);
  sun.position.set(5, 9, 7);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  var sc = sun.shadow.camera; sc.left = -7; sc.right = 7; sc.top = 6; sc.bottom = -6; sc.near = 1; sc.far = 30;
  sun.shadow.bias = -0.0004;
  sun.target.position.set(0.8, 0, 0.3);
  scene.add(sun); scene.add(sun.target);
  var fillL = new THREE.DirectionalLight(0xffffff, 0.35);
  fillL.position.set(-5, 4, 6); scene.add(fillL);

  var grid = new THREE.GridHelper(30, 60, 0x888888, 0x888888);
  grid.position.set(0.8, -0.005, 0.3); grid.material.transparent = true; grid.material.opacity = 0.35; scene.add(grid);

  function applyTheme() {
    renderer.setClearColor(new THREE.Color(cs('--stage') || '#d9e0e4'), 1);
    grid.material.color.copy(new THREE.Color(cs('--grid') || '#b4bec4'));
  }
  applyTheme();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  var seed = 11;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  /* ---------- materials ---------- */
  var allMats = [];
  function track(m) { allMats.push(m); return m; }
  function mat(c, m, r) { return track(new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r })); }
  function ctex(w, h, draw) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(c); t.anisotropy = maxAniso; return t;
  }
  function tmat(t, r) { return track(new THREE.MeshStandardMaterial({ map: t, metalness: 0.05, roughness: r || 0.8 })); }
  var M = {
    blue: mat(0x1f62b3, 0.25, 0.55),
    blueD: mat(0x17508f, 0.3, 0.6),
    blueW: mat(0x3a6fb0, 0.25, 0.7),
    steel: mat(0xa9b0b5, 0.55, 0.4),
    steelD: mat(0x6f777c, 0.5, 0.5),
    chrome: mat(0xe3e6e8, 0.7, 0.2),
    black: mat(0x16181a, 0.3, 0.6),
    blade: mat(0xcfd5d9, 0.8, 0.25),
    motor: mat(0x2c2d2e, 0.35, 0.55),
    can: mat(0x2457c9, 0.05, 0.5),
    hose: mat(0x1c1d1f, 0.1, 0.8),
    brad: mat(0x3b3d40, 0.3, 0.6),
    wall: mat(0xe1e3e6, 0.02, 0.95),
    wallD: mat(0xc9ccd0, 0.02, 0.95),
    cab: mat(0xaeb3b6, 0.3, 0.6),
    rubber: mat(0xe3b24f, 0, 0.7),
    rubberD: mat(0xd49a3a, 0, 0.75),
    wrap: track(new THREE.MeshStandardMaterial({ color: 0xf4f6f6, metalness: 0, roughness: 0.25, transparent: true, opacity: 0.35, depthWrite: false })),
    paper: mat(0x6b4a33, 0, 0.9),
    box: mat(0xc9a36b, 0, 0.85),
    door: mat(0x9b8f77, 0.2, 0.7),
    pillar: mat(0xaaa59a, 0.05, 0.9),
    wire: track(new THREE.LineBasicMaterial({ color: 0x6f7a80 }))
  };
  var floorTex = ctex(1024, 768, function (x, w, h) {
    x.fillStyle = '#7c8084'; x.fillRect(0, 0, w, h);
    for (var i = 0; i < 160; i++) { var l = Math.random() > 0.5; x.fillStyle = (l ? 'rgba(210,212,212,' : 'rgba(40,42,44,') + (Math.random() * 0.16 + 0.03) + ')'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, Math.random() * 80 + 10, Math.random() * 36 + 6, Math.random() * 3, 0, 6.3); x.fill(); }
  });
  var panelTex = tmat(ctex(512, 340, function (x, w, h) {
    var g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#2a6cbd'); g.addColorStop(1, '#1d56a0'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (var i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.08 + ')'; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, Math.random() * 30 + 6, 0, 6.3); x.fill(); }
    function pb(cx, cy, col, rim) { x.fillStyle = '#2b2d30'; x.beginPath(); x.arc(cx, cy, 30, 0, 6.3); x.fill(); x.fillStyle = rim; x.beginPath(); x.arc(cx, cy, 24, 0, 6.3); x.fill(); x.fillStyle = col; x.beginPath(); x.arc(cx, cy, 15, 0, 6.3); x.fill(); }
    pb(350, 60, '#dfe6ea', '#9fb2c2'); pb(350, 150, '#dfe6ea', '#9fb2c2'); pb(350, 240, '#dfe6ea', '#9fb2c2');
    pb(450, 60, '#f08a24', '#c9d6df'); pb(450, 150, '#f08a24', '#c9d6df'); pb(450, 240, '#6a1d1a', '#2b2d30');
    x.fillStyle = '#17181a'; x.beginPath(); x.arc(350, 305, 14, 0, 6.3); x.fill();
  }), 0.6);
  var thermoTex = tmat(ctex(128, 128, function (x, w, h) {
    x.fillStyle = '#d7d9d9'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b2127'; x.fillRect(14, 18, 100, 70);
    x.fillStyle = '#d33'; x.font = 'bold 34px "Courier New", monospace'; x.textAlign = 'center'; x.fillText('55', 64, 64);
    x.fillStyle = '#888'; for (var i = 0; i < 4; i++) x.fillRect(22 + i * 24, 102, 16, 10);
  }), 0.6);

  /* ---------- builders ---------- */
  var parts = {}, order = [];
  function part(key, name, desc, swatch) {
    var g = new THREE.Group(); g.name = key; scene.add(g);
    parts[key] = { name: name, desc: desc, group: g, swatch: swatch };
    order.push(key); return g;
  }
  function add(g, geo, m, x, y, z) {
    var me = new THREE.Mesh(geo, m);
    me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; me.userData.orig = m; g.add(me); return me;
  }
  function box(g, w, h, d, x, y, z, m) { return add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z); }
  function cyl(g, rt, rb, h, x, y, z, m, axis, seg) {
    var me = add(g, new THREE.CylinderGeometry(rt, rb, h, seg || 24), m, x, y, z);
    if (axis === 'x') me.rotation.z = Math.PI / 2;
    if (axis === 'z') me.rotation.x = Math.PI / 2;
    return me;
  }
  function V(p) { return new THREE.Vector3(p[0], p[1], p[2]); }
  function hose(g, pts, r, m) { return add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), 50, r, 8, false), m, 0, 0, 0); }
  function ribbed(g, pts, r) {
    var cv = new THREE.CatmullRomCurve3(pts.map(V));
    add(g, new THREE.TubeGeometry(cv, 40, r * 0.9, 8, false), M.hose, 0, 0, 0);
    var n = Math.round(cv.getLength() / (r * 0.8));
    for (var i = 0; i <= n; i++) { var t = i / n, p = cv.getPointAt(t), tg = cv.getTangentAt(t); var rg = add(g, new THREE.TorusGeometry(r, r * 0.18, 6, 12), M.hose, p.x, p.y, p.z); rg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tg); }
  }

  /* room */
  var room = new THREE.Group(); scene.add(room);
  var fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.95 }));
  fl.rotation.x = -Math.PI / 2; fl.position.set(0.8, 0, 0.7); fl.receiveShadow = true; room.add(fl);
  box(room, 10, 4.2, 0.2, 0.8, 2.1, -1.0, M.wall);
  box(room, 0.2, 4.2, 6, -4.2, 2.1, 0.7, M.wallD);
  box(room, 0.35, 4.2, 0.3, 3.0, 2.1, -0.82, M.pillar);
  box(room, 1.3, 2.3, 0.08, 4.4, 1.15, -0.88, M.door);
  box(room, 0.03, 2.3, 0.09, 4.4, 1.15, -0.85, M.steelD); box(room, 1.3, 0.03, 0.09, 4.4, 1.15, -0.85, M.steelD);
  var th = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), thermoTex); th.position.set(-1.6, 2.0, -0.89); room.add(th);
  room.traverse(function (o) { if (o.isMesh) { o.castShadow = false; } });

  /* 1. portal frame and beam ------------------------------------------------------------------ */
  var pf = part('frame', 'Portal frame and control beam', 'Blue welded portal: a narrow left column with guide rails, a wider right column, and a deep control beam across the top whose front face carries the push buttons and lamps. Floor plates bolt the columns down.', 0x1f62b3);
  box(pf, 0.36, 1.75, 0.5, 0.0, 0.875, 0, M.blue);
  box(pf, 0.04, 1.2, 0.5, 0.2, 0.95, 0, M.black);
  [[-0.14, 0.27], [0.14, 0.27]].forEach(function (p) { box(pf, 0.03, 1.1, 0.03, p[0], 0.95, p[1], M.steelD); });
  box(pf, 0.42, 1.75, 0.6, 1.3, 0.875, 0, M.blue);
  box(pf, 0.55, 0.04, 0.7, 0.0, 0.02, 0, M.blueD); box(pf, 0.6, 0.04, 0.8, 1.3, 0.02, 0, M.blueD);
  box(pf, 1.95, 0.65, 0.58, 0.65, 2.025, 0, M.blue);
  box(pf, 1.97, 0.03, 0.6, 0.65, 2.36, 0, M.blueD);
  for (var vi = 0; vi < 6; vi++) { cyl(pf, 0.012, 0.012, 0.01, 0.0 + vi * 0.3, 1.75, 0.29, M.steel, 'z', 8); }
  var pnl = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.41), panelTex); pnl.position.set(1.25, 2.04, 0.2905); pf.add(pnl); pnl.userData.orig = panelTex;
  box(pf, 0.46, 0.55, 0.01, 1.28, 2.025, 0.2955, M.blue).visible = false;
  [[0.72, 0.17], [1.7, 0.17]].forEach(function (p) { box(pf, 0.02, 0.02, 0.02, p[0], 2.2, 0.295, M.steel); });

  /* 2. cylinder, ram and blade ----------------------------------------------------------------------- */
  var pc = part('ram', 'Hydraulic cylinder, ram and blade', 'Tall square hydraulic cylinder bolted on top of the beam with four tie rods and nuts. Its chrome ram pushes a black blade carrier down between the columns to cut the rubber on the table.', 0x2c2d2e);
  box(pc, 0.52, 0.08, 0.52, 0.5, 2.4, 0, M.blueD);
  box(pc, 0.4, 1.1, 0.4, 0.5, 2.99, 0, M.blue);
  box(pc, 0.52, 0.08, 0.52, 0.5, 3.57, 0, M.blueD);
  [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].forEach(function (p) {
    cyl(pc, 0.018, 0.018, 1.35, 0.5 + p[0], 3.0, p[1], M.steel, 'y', 10);
    cyl(pc, 0.035, 0.035, 0.05, 0.5 + p[0], 3.65, p[1], M.steelD, 'y', 6);
    cyl(pc, 0.035, 0.035, 0.05, 0.5 + p[0], 2.34, p[1], M.steelD, 'y', 6);
  });
  cyl(pc, 0.05, 0.05, 0.14, 0.76, 3.4, 0, M.steel, 'x', 12);
  cyl(pc, 0.05, 0.05, 0.14, 0.76, 2.55, 0, M.steel, 'x', 12);
  var ramG = new THREE.Group(); pc.add(ramG);
  var rod = add(ramG, new THREE.CylinderGeometry(0.06, 0.06, 1, 18), M.chrome, 0.55, 1.5, 0);
  var carrier = new THREE.Group(); ramG.add(carrier);
  var cb = box(carrier, 0.8, 0.3, 0.46, 0.55, 0, 0, M.black);
  var bl = box(carrier, 0.78, 0.22, 0.04, 0.55, -0.22, 0.2, M.blade);
  box(carrier, 0.8, 0.04, 0.5, 0.55, 0.17, 0, M.steelD);
  var BEAM_B = 1.7, CAR_TOP = 0.15;
  function setRam(y) {
    carrier.position.y = y;
    var len = BEAM_B - (y + CAR_TOP);
    rod.scale.y = len; rod.position.y = BEAM_B - len / 2;
  }
  setRam(1.3);

  /* 3. cutting table --------------------------------------------------------------------------------------- */
  var pt = part('table', 'Cutting table', 'Long blue steel bed running out to the left of the columns, with four steel rollers on bearing brackets for sliding the rubber under the blade, a dark blade slot, and a block of yellow rubber waiting to be cut.', 0x1f62b3);
  box(pt, 3.2, 0.3, 1.1, -0.65, 0.17, 0.1, M.blue);
  box(pt, 3.2, 0.04, 1.12, -0.65, 0.34, 0.1, M.blueW);
  box(pt, 0.9, 0.05, 1.0, 0.55, 0.36, 0.1, M.black);
  [-0.35, -0.12, 0.11, 0.34].forEach(function (dz) {
    cyl(pt, 0.04, 0.04, 2.2, -0.75, 0.42, 0.1 + dz, M.steel, 'x', 12);
    [-1.6, -0.9, -0.2].forEach(function (x) { box(pt, 0.08, 0.05, 0.08, x, 0.375, 0.1 + dz, M.steelD); });
  });
  [-1.7, -0.9].forEach(function (x) { cyl(pt, 0.02, 0.02, 0.06, x, 0.4, 0.62, M.steelD, 'y', 6); });
  box(pt, 0.45, 0.2, 0.5, 0.55, 0.47, 0.1, M.rubber).rotation.y = 0.06;
  var hole = cyl(pt, 0.09, 0.09, 0.02, -2.25, 0.18, 0.1, M.black, 'x', 18);
  [[-2.1, 0.7], [1.2, 0.7], [-2.1, -0.55], [1.2, -0.55]].forEach(function (p) { box(pt, 0.2, 0.02, 0.2, p[0], 0.01, p[1], M.steelD); });

  /* 4. power pack ------------------------------------------------------------------------------------------------ */
  var pp = part('pack', 'Hydraulic power pack', 'Blue oil tank on the floor in front of the right column with an electric motor and pump on top, a blue oil can, a breather cap and the hoses that feed the cylinder.', 0x2457c9);
  box(pp, 1.15, 0.85, 0.9, 1.95, 0.425, 1.05, M.blue);
  box(pp, 1.18, 0.04, 0.93, 1.95, 0.86, 1.05, M.blueD);
  for (var ti = 0; ti < 3; ti++) box(pp, 1.0, 0.03, 0.01, 1.95, 0.25 + ti * 0.24, 1.505, M.blueD);
  cyl(pp, 0.17, 0.17, 0.55, 1.6, 1.07, 1.0, M.motor, 'x', 24);
  cyl(pp, 0.18, 0.18, 0.1, 1.28, 1.07, 1.0, M.steelD, 'x', 24);
  for (var gi = 0; gi < 7; gi++) box(pp, 0.01, 0.01, 0.3, 1.22, 0.94 + gi * 0.04, 1.0, M.black);
  box(pp, 0.3, 0.07, 0.28, 1.65, 0.9, 1.0, M.steelD);
  box(pp, 0.16, 0.22, 0.2, 2.2, 1.0, 0.95, M.can);
  cyl(pp, 0.03, 0.03, 0.05, 2.2, 1.13, 0.95, M.can, 'y', 10);
  cyl(pp, 0.045, 0.045, 0.12, 2.5, 0.96, 1.15, M.steel, 'y', 12);
  cyl(pp, 0.065, 0.065, 0.03, 2.5, 1.03, 1.15, M.black, 'y', 12);
  box(pp, 0.1, 0.09, 0.28, 1.7, 1.25, 1.0, M.steelD).visible = false;

  /* 5. hoses -------------------------------------------------------------------------------------------------------- */
  var ph = part('hoses', 'Hoses and cables', 'Two braided hydraulic hoses from the top and bottom ports of the cylinder down to the power pack, a black corrugated conduit from the motor up to the control beam, and loose hoses lying on the floor to the right.', 0x1c1d1f);
  hose(ph, [[0.82, 3.4, 0.05], [1.3, 3.05, 0.5], [1.95, 2.5, 0.9], [2.1, 1.0, 1.05]], 0.028, M.brad);
  hose(ph, [[0.82, 2.55, 0.05], [1.35, 2.45, 0.5], [1.85, 1.9, 0.9], [1.9, 0.9, 1.0]], 0.028, M.brad);
  ribbed(ph, [[1.45, 1.1, 1.0], [1.4, 1.4, 0.8], [1.5, 1.68, 0.35]], 0.05);
  ribbed(ph, [[1.35, 1.1, 0.8], [1.0, 0.6, 1.5], [1.3, 0.04, 2.0], [2.2, 0.04, 2.2]], 0.045);
  hose(ph, [[2.5, 0.7, 1.3], [3.0, 0.5, 1.7], [3.6, 0.05, 1.8], [3.3, 0.04, 2.3], [2.6, 0.04, 2.0]], 0.03, M.brad);
  hose(ph, [[2.4, 0.4, 1.5], [3.4, 0.04, 1.3], [4.0, 0.04, 1.9]], 0.025, M.hose);

  /* 6. wall fan and cabinet ---------------------------------------------------------------------------------------- */
  var pw = part('wall', 'Wall fan and cabinet', 'Oscillating wall fan on an arm just right of the cylinder, a grey electrical cabinet on the wall behind the left column, and a wall socket and switch box.', 0xaeb3b6);
  box(pw, 0.5, 0.9, 0.16, -0.5, 1.3, -0.82, M.cab);
  box(pw, 0.54, 0.04, 0.2, -0.5, 1.76, -0.82, M.steelD);
  box(pw, 0.14, 0.14, 0.08, 1.45, 1.4, -0.86, M.steelD);
  box(pw, 0.08, 0.1, 0.05, 1.9, 1.6, -0.88, M.steel);
  var fanPivot = new THREE.Group(); fanPivot.position.set(1.25, 2.85, -0.4); fanPivot.rotation.y = 0.35; pw.add(fanPivot);
  box(pw, 0.05, 1.0, 0.05, 1.25, 2.4, -0.8, M.steelD);
  box(pw, 0.05, 0.05, 0.45, 1.25, 2.85, -0.62, M.steelD);
  cyl(fanPivot, 0.09, 0.09, 0.22, 0, 0, -0.08, M.black, 'z', 16);
  var cg = new THREE.TorusGeometry(0.34, 0.012, 6, 32); var cgM = add(fanPivot, cg, M.steelD, 0, 0, 0.08);
  var cg2 = add(fanPivot, new THREE.TorusGeometry(0.34, 0.012, 6, 32), M.steelD, 0, 0, -0.05);
  for (var si = 0; si < 10; si++) { var sp = add(fanPivot, new THREE.CylinderGeometry(0.004, 0.004, 0.68, 4), M.steelD, 0, 0, 0.08); sp.rotation.z = si * Math.PI / 10; }
  var blades = new THREE.Group(); blades.position.set(0, 0, 0.02); fanPivot.add(blades);
  for (var bi = 0; bi < 4; bi++) { var b2 = add(blades, new THREE.BoxGeometry(0.1, 0.3, 0.012), M.steel, 0, 0, 0); b2.geometry.translate(0, 0.17, 0); b2.rotation.z = bi * Math.PI / 2; }
  add(fanPivot, new THREE.CylinderGeometry(0.06, 0.06, 0.06, 14), M.steelD, 0, 0, 0.05).rotation.x = Math.PI / 2;

  /* 7. rubber bales ------------------------------------------------------------------------------------------------------- */
  var pb = part('bales', 'Rubber bales and scrap', 'A stack of rectangular yellow rubber bales wrapped in clear plastic on the left, crumpled brown paper scrap behind the table, and boxed yellow rubber blocks piled on the right.', 0xe3b24f);
  for (var ri = 0; ri < 5; ri++) {
    var rb2 = box(pb, 0.95, 0.24, 0.65, -3.0, 0.12 + ri * 0.25, 1.2, M.rubber); rb2.rotation.y = (ri % 2 ? 0.05 : -0.03);
    var wr = box(pb, 0.98, 0.245, 0.68, -3.0, 0.12 + ri * 0.25, 1.2, M.wrap); wr.rotation.y = rb2.rotation.y; wr.castShadow = false;
  }
  box(pb, 0.55, 0.22, 0.4, -3.0, 1.38, 1.2, M.rubberD);
  box(pb, 0.18, 0.3, 0.22, -2.6, 0.5, 1.5, M.rubberD).rotation.y = 0.4;
  for (var pi2 = 0; pi2 < 12; pi2++) { var pc2 = box(pb, 0.3 + rnd() * 0.3, 0.06 + rnd() * 0.1, 0.25 + rnd() * 0.25, -1.9 + rnd() * 1.4, 0.08 + rnd() * 0.1, -0.45 + rnd() * 0.5, M.paper); pc2.rotation.y = rnd() * 3; pc2.rotation.z = (rnd() - 0.5) * 0.4; }
  [[3.5, 1.4, 0.3], [3.9, 1.5, 0.28], [3.7, 1.0, 0.25], [4.1, 0.9, 0.25], [3.8, 1.25, 0.6]].forEach(function (p, i) {
    var bx = box(pb, 0.55, 0.35, 0.45, p[0], p[2] - 0.0 + (i > 2 ? 0.2 : 0), p[1], M.box); bx.rotation.y = rnd() * 0.5;
    var rb = box(pb, 0.4, 0.22, 0.3, p[0], bx.position.y + 0.25, p[1], M.rubber); rb.rotation.y = bx.rotation.y;
  });

  /* ---------- labels ---------- */
  var labels = [];
  function label(text, x, y, z, partKey, dy) {
    dy = dy || 0.6;
    var c = document.createElement('canvas'), g = c.getContext('2d');
    g.font = 'bold 34px Arial, sans-serif';
    var w = Math.ceil(g.measureText(text).width) + 36, h = 58; c.width = w; c.height = h;
    g.fillStyle = 'rgba(18,26,32,0.86)'; g.beginPath();
    g.moveTo(10, 0); g.arcTo(w, 0, w, h, 10); g.arcTo(w, h, 0, h, 10); g.arcTo(0, h, 0, 0, 10); g.arcTo(0, 0, w, 0, 10); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; g.stroke();
    g.font = 'bold 34px Arial, sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 2);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false, sizeAttenuation: false }));
    sp.center.set(0.5, 0); sp.position.set(x, y + dy, z);
    var sy = 0.026; sp.scale.set(sy * w / h, sy, 1); sp.renderOrder = 20; scene.add(sp);
    var ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, y, z), new THREE.Vector3(x, y + dy, z)]), M.wire);
    scene.add(ln); labels.push({ sp: sp, ln: ln, part: partKey });
  }
  label('Hydraulic cylinder', 0.5, 3.7, 0, 'ram', 0.5);
  label('Blade carrier', 0.55, 1.0, 0.25, 'ram', 0.2);
  label('Control beam and buttons', 1.25, 2.4, 0.3, 'frame', 1.5);
  label('Portal frame', 0.0, 1.6, 0.25, 'frame', 0.9);
  label('Cutting table with rollers', -1.2, 0.45, 0.4, 'table', 1.2);
  label('Power pack', 1.95, 1.3, 1.05, 'pack', 0.8);
  label('Hoses', 2.1, 2.0, 0.9, 'hoses', 0.6);
  label('Wall fan', 1.25, 3.2, -0.4, 'wall', 0.4);
  label('Rubber bales', -3.0, 1.5, 1.2, 'bales', 0.5);

  /* ---------- state ---------- */
  var wire = false, selected = null, showLabels = true, cutting = true;
  var ghost = track(new THREE.MeshBasicMaterial({ color: 0x8a959b, transparent: true, opacity: 0.12, depthWrite: false }));
  function refresh() {
    order.forEach(function (k) {
      var dim = selected && selected !== k;
      parts[k].group.traverse(function (o) { if (!o.isMesh) return; o.material = dim ? ghost : o.userData.orig; o.castShadow = !dim; });
    });
    allMats.forEach(function (m) { if (m.isLineBasicMaterial || m === ghost) return; m.wireframe = wire; });
    labels.forEach(function (l) { var v = showLabels && (!selected || l.part === selected); l.sp.visible = v; l.ln.visible = v; });
    var info = document.getElementById('info');
    if (selected) info.innerHTML = '<b>' + parts[selected].name + '</b> <span>' + parts[selected].desc + '</span>';
    else info.innerHTML = '<b>Whole machine</b> <span>Press Cut stroke to see the blade come down. Pick a part below to isolate it.</span>';
    document.querySelectorAll('#parts button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.key === selected)); });
  }
  var holder = document.getElementById('parts');
  order.forEach(function (k) {
    var b = document.createElement('button'); b.dataset.key = k; b.setAttribute('aria-pressed', 'false');
    var s = document.createElement('span'); s.className = 'swatch';
    s.style.background = '#' + ('000000' + parts[k].swatch.toString(16)).slice(-6); s.style.border = '1px solid rgba(128,128,128,.6)';
    b.appendChild(s); b.appendChild(document.createTextNode(parts[k].name));
    b.addEventListener('click', function () { selected = selected === k ? null : k; refresh(); });
    holder.appendChild(b);
  });

  var views = {
    iso:   { p: [5.5, 3.8, 6.5],    t: [0.6, 1.4, 0.3] },
    front: { p: [0.6, 2.2, 8.0],    t: [0.6, 1.5, 0.3] },
    side:  { p: [8.0, 2.2, 0.4],    t: [0.6, 1.4, 0.3] },
    top:   { p: [0.4, 11, 0.4],     t: [0.4, 0, 0.3] },
    ram:   { p: [2.6, 2.4, 2.6],    t: [0.5, 1.6, 0] },
    panel: { p: [1.5, 2.2, 2.4],    t: [1.25, 2.0, 0.2] },
    pack:  { p: [4.0, 2.2, 3.6],    t: [1.9, 0.8, 1.0] }
  };
  var tween = null;
  function goView(name) {
    var v = views[name];
    tween = { t: 0, fp: camera.position.clone(), tp: V(v.p), ft: controls.target.clone(), tt: V(v.t) };
  }
  document.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () { goView(b.dataset.view); }); });
  function toggle(id, fn) { var b = document.getElementById(id); b.addEventListener('click', function () { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); fn(on); }); }
  toggle('cut', function (on) { cutting = on; if (!on) setRam(1.3); });
  toggle('lab', function (on) { showLabels = on; refresh(); });
  toggle('rot', function (on) { controls.autoRotate = on; });
  toggle('wire', function (on) { wire = on; refresh(); });

  camera.position.copy(V(views.iso.p)); controls.target.copy(V(views.iso.t)); controls.update();

  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 1 ? 52 : 34; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage); resize();

  var last = performance.now(), clock = 0;
  function loop(now) {
    var dt = Math.min((now - last) / 1000, 0.05); last = now; clock += dt;
    if (!reduce) {
      blades.rotation.z += dt * 5;
      if (cutting) { var ph = (clock % 5) / 5, k = ph < 0.35 ? ph / 0.35 : (ph < 0.5 ? 1 : (ph < 0.85 ? 1 - (ph - 0.5) / 0.35 : 0)); var e0 = k * k * (3 - 2 * k); setRam(1.3 - e0 * 0.82); }
    }
    if (tween) {
      tween.t += dt / (reduce ? 0.01 : 1.0);
      var e = Math.min(tween.t, 1); e = e * e * (3 - 2 * e);
      camera.position.lerpVectors(tween.fp, tween.tp, e); controls.target.lerpVectors(tween.ft, tween.tt, e);
      if (tween.t >= 1) tween = null;
    }
    controls.update(); renderer.render(scene, camera); requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  refresh();
})();

},
/* ---- kneader ---- */
kneader: function (THREE, document, window, requestAnimationFrame, ResizeObserver, MutationObserver) {
(function () {
  var stage = document.getElementById('stage');
  var cs = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };

  var renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.insertBefore(renderer.domElement, stage.firstChild);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
  var controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.minDistance = 2.5;
  controls.maxDistance = 45;
  controls.autoRotateSpeed = 1.2;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b767d, 0.95));
  var sun = new THREE.DirectionalLight(0xffffff, 0.85);
  sun.position.set(6, 14, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  var sc = sun.shadow.camera; sc.left = -14; sc.right = 14; sc.top = 12; sc.bottom = -12; sc.near = 1; sc.far = 50;
  sun.target.position.set(-2.5, 0, 0);
  scene.add(sun); scene.add(sun.target);
  var fill = new THREE.DirectionalLight(0xffffff, 0.35);
  fill.position.set(-10, 5, -8);
  scene.add(fill);

  var ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.22 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  var grid = new THREE.GridHelper(40, 40, 0x888888, 0x888888);
  grid.position.set(-2.5, 0.002, 0);
  grid.material.transparent = true;
  grid.material.opacity = 0.5;
  scene.add(grid);

  function applyTheme() {
    renderer.setClearColor(new THREE.Color(cs('--stage') || '#dce2e6'), 1);
    grid.material.color.copy(new THREE.Color(cs('--grid') || '#b6c0c6'));
  }
  applyTheme();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- control panel face, drawn on a canvas ---------- */
  function panelTexture() {
    var W = 600, H = 850, c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');
    x.fillStyle = '#cdd0ce'; x.fillRect(0, 0, W, H);
    for (var i = 0; i < 240; i++) {
      x.fillStyle = 'rgba(90,90,80,' + (Math.random() * 0.05) + ')';
      x.beginPath(); x.arc(Math.random() * W, Math.random() * H, Math.random() * 28 + 4, 0, 6.3); x.fill();
    }
    function plate(px, py, w, h, lines, fs) {
      x.fillStyle = '#111'; x.fillRect(px, py, w, h);
      x.strokeStyle = '#8b8e8b'; x.lineWidth = 2; x.strokeRect(px, py, w, h);
      x.fillStyle = '#fff'; x.font = 'bold ' + fs + 'px Arial, sans-serif';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      lines.forEach(function (t, k) { x.fillText(t, px + w / 2, py + h / 2 + (k - (lines.length - 1) / 2) * (fs + 2)); });
    }
    function label(t, cx, cy, fs) {
      x.fillStyle = '#e8e8e8'; x.font = 'bold ' + (fs || 12) + 'px Arial, sans-serif';
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, cx, cy);
    }
    function btn(cx, cy, r, col, lit) {
      x.fillStyle = '#2a2a2a'; x.beginPath(); x.arc(cx, cy, r + 6, 0, 6.3); x.fill();
      x.strokeStyle = '#9a9a9a'; x.lineWidth = 2; x.stroke();
      if (lit) { x.shadowColor = col; x.shadowBlur = 16; }
      x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, 6.3); x.fill();
      x.shadowBlur = 0;
    }
    function dial(cx, cy, r) {
      x.fillStyle = '#e9eaea'; x.beginPath(); x.arc(cx, cy, r, 0, 6.3); x.fill();
      x.strokeStyle = '#888'; x.lineWidth = 3; x.stroke();
      for (var a = 0; a < 40; a++) { var t = a / 40 * 6.283; x.beginPath(); x.moveTo(cx + Math.cos(t) * (r - 8), cy + Math.sin(t) * (r - 8)); x.lineTo(cx + Math.cos(t) * (r - 2), cy + Math.sin(t) * (r - 2)); x.stroke(); }
      x.fillStyle = '#bfc2c3'; x.beginPath(); x.arc(cx, cy, r * 0.42, 0, 6.3); x.fill();
      x.strokeStyle = '#222'; x.lineWidth = 5; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx - r * 0.5, cy + r * 0.55); x.stroke();
    }
    plate(40, 18, 520, 62, ['100 Ltr. DISPERSION KNEADER', '( 150 HP PANEL )'], 20);
    plate(55, 100, 150, 28, ['HOOTER'], 14);
    plate(228, 96, 160, 36, ['MULTIFUNCTION', 'METER'], 13);
    plate(410, 96, 150, 36, ['KNEADER MIXER', 'CURRENT'], 13);
    x.fillStyle = '#3f7a68'; x.fillRect(70, 150, 140, 120); x.strokeStyle = '#2d5a4b'; x.lineWidth = 5;
    x.beginPath(); x.arc(140, 210, 46, 0, 6.3); x.stroke();
    x.fillStyle = '#10151a'; x.fillRect(228, 150, 160, 122);
    x.fillStyle = '#e8a63a'; for (var m = 0; m < 4; m++) { x.beginPath(); x.arc(250 + m * 38, 258, 7, 0, 6.3); x.fill(); }
    x.fillStyle = '#f4f1dc'; x.fillRect(412, 150, 148, 122); x.strokeStyle = '#111'; x.lineWidth = 5; x.strokeRect(412, 150, 148, 122);
    x.fillStyle = '#111'; x.font = 'bold 22px Arial'; x.textAlign = 'left'; x.fillText('A', 424, 176);
    x.font = 'bold 13px Arial'; x.fillText('150', 520, 182); x.fillText('100', 462, 196); x.fillText('50', 430, 226); x.fillText('0', 428, 252);
    x.lineWidth = 3; x.beginPath(); x.moveTo(520, 250); x.lineTo(468, 248); x.stroke();
    x.fillStyle = '#e8d66a'; x.fillRect(500, 226, 52, 44);
    plate(45, 290, 150, 26, ['CYCLE-1 TIMER'], 13);
    plate(228, 288, 160, 38, ['TEMPERATURE', 'CONTROLLER'], 12);
    plate(415, 286, 145, 26, ['CYCLE-2 TIMER'], 13);
    dial(122, 375, 62); dial(485, 372, 62);
    x.fillStyle = '#0c0f12'; x.fillRect(260, 340, 100, 74);
    x.fillStyle = '#f4f4f4'; x.font = 'bold 36px Arial'; x.textAlign = 'center'; x.fillText('35.0', 308, 366);
    x.fillStyle = '#5bd36b'; x.font = 'bold 24px Arial'; x.fillText('120.8', 308, 398);
    x.fillStyle = '#e59a3a'; x.fillRect(240, 425, 130, 28);
    x.fillStyle = '#111'; x.fillRect(32, 462, 536, 340);
    x.strokeStyle = '#8f8f8f'; x.lineWidth = 2;
    function rr(px, py, w, h) { x.beginPath(); x.moveTo(px + 14, py); x.arcTo(px + w, py, px + w, py + h, 14); x.arcTo(px + w, py + h, px, py + h, 14); x.arcTo(px, py + h, px, py, 14); x.arcTo(px, py, px + w, py, 14); x.closePath(); x.stroke(); }
    rr(48, 520, 130, 190); rr(48, 715, 130, 74); rr(188, 520, 112, 270); rr(310, 520, 100, 100); rr(310, 626, 100, 164); rr(420, 520, 100, 270);
    function lamp(px, py, w, h, col, text) {
      x.fillStyle = '#1b1b1b'; x.fillRect(px - 5, py - 5, w + 10, h + 10);
      x.fillStyle = col; x.fillRect(px, py, w, h);
      if (text) { x.fillStyle = '#6dff7a'; x.font = 'bold 15px Arial'; x.textAlign = 'center'; x.fillText(text[0], px + w / 2, py + h / 2 - 9); x.fillText(text[1], px + w / 2, py + h / 2 + 9); }
    }
    lamp(58, 478, 70, 30, '#5b1a1c'); lamp(148, 478, 70, 30, '#0d0d0d'); lamp(238, 478, 70, 30, '#2f8a3a');
    lamp(328, 478, 70, 30, '#4a1a1d'); lamp(440, 474, 128, 36, '#0b1510', ['SAFE LOADING', 'UNLOADING']);
    lamp(510, 568, 58, 48, '#efe8b4'); lamp(510, 690, 58, 48, '#0c1a12');
    label('DUST COLLECTOR', 113, 536); label('START', 113, 551);
    btn(113, 586, 17, '#3d8f46');
    label('DUST COLLECTOR', 113, 632); label('STOP', 113, 647);
    btn(113, 686, 17, '#ff3b57', true);
    label('BUZZER RESET', 113, 726); btn(113, 760, 15, '#8d2a2a');
    label('ROTOR INCH', 244, 536); btn(244, 570, 17, '#2f8a3a');
    label('ROTOR START', 244, 616); btn(244, 650, 17, '#1f5a2a');
    label('ROTOR STOP', 244, 700); btn(244, 742, 17, '#ff3b57', true);
    label('MAN  CYL-1  CYL-2', 360, 536, 11); btn(360, 576, 18, '#1a1a1a');
    label('TUBE TURN', 360, 648); btn(360, 690, 17, '#d8d8d0');
    label('TUBE RETURN', 360, 736); btn(360, 764, 15, '#a06a4a');
    label('COOLING', 470, 530); label('MAN  STOP  AUTO', 470, 546, 11); btn(470, 585, 18, '#e8e8e8');
    label('COOLING', 470, 636); label('START', 470, 651); btn(470, 686, 17, '#3d8f46');
    label('COOLING', 470, 722); label('STOP', 470, 737); btn(470, 770, 16, '#c43a3a');
    var tex = new THREE.CanvasTexture(c);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return tex;
  }

  /* ---------- materials ---------- */
  function mat(color, metal, rough) { return new THREE.MeshStandardMaterial({ color: color, metalness: metal, roughness: rough }); }
  var M = {
    blue: mat(0x1f66b5, 0.15, 0.6),
    blueDark: mat(0x174f8f, 0.2, 0.6),
    steel: mat(0xa9b0b6, 0.3, 0.5),
    steelLight: mat(0xd0d5d8, 0.2, 0.55),
    dark: mat(0x1c1e20, 0.25, 0.6),
    door: mat(0xb9bdbc, 0.1, 0.8),
    dust: mat(0xaeb2b4, 0.05, 0.9),
    chrome: mat(0xe2e5e7, 0.5, 0.3),
    glass: mat(0xd9c76a, 0.1, 0.3),
    yellowHose: mat(0xe3b21a, 0.1, 0.6),
    cable: mat(0x9aa0a4, 0.1, 0.7),
    black: mat(0x16181a, 0.1, 0.7),
    red: mat(0xc0282b, 0.1, 0.5),
    brass: mat(0xb88a3c, 0.5, 0.4),
    green: mat(0x2f6b3a, 0.15, 0.7),
    greenDark: mat(0x24562e, 0.2, 0.7),
    hose: mat(0x9a9d99, 0.05, 0.85),
    hoseRing: mat(0x7e817e, 0.05, 0.9),
    beige: mat(0xb9ab8c, 0.02, 0.9),
    concrete: mat(0x7f8486, 0.02, 0.95),
    panelBody: mat(0xc9ccca, 0.1, 0.8),
    panelFace: new THREE.MeshStandardMaterial({ map: panelTexture(), metalness: 0.05, roughness: 0.75 })
  };

  /* ---------- builders ---------- */
  var parts = {}, order = [];
  function part(key, name, desc, swatch) {
    var g = new THREE.Group(); g.name = key; scene.add(g);
    parts[key] = { name: name, desc: desc, group: g, swatch: swatch };
    order.push(key); return g;
  }
  function add(g, geo, m, x, y, z) {
    var me = new THREE.Mesh(geo, m);
    me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true;
    me.userData.orig = m; g.add(me); return me;
  }
  function box(g, w, h, d, x, y, z, m) { return add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z); }
  function cyl(g, rt, rb, h, x, y, z, m, axis) {
    var me = add(g, new THREE.CylinderGeometry(rt, rb, h, 28), m, x, y, z);
    if (axis === 'x') me.rotation.z = Math.PI / 2;
    if (axis === 'z') me.rotation.x = Math.PI / 2;
    return me;
  }
  function curveOf(pts) { return new THREE.CatmullRomCurve3(pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); })); }
  function tube(g, pts, r, m) { return add(g, new THREE.TubeGeometry(curveOf(pts), 80, r, 10, false), m, 0, 0, 0); }
  function ribbed(g, pts, r) {
    var c = curveOf(pts);
    add(g, new THREE.TubeGeometry(c, 160, r, 12, false), M.hose, 0, 0, 0);
    var n = Math.floor(c.getLength() / 0.055), geo = new THREE.TorusGeometry(r, 0.02, 6, 16), z = new THREE.Vector3(0, 0, 1);
    for (var i = 0; i <= n; i++) {
      var t = i / n, p = c.getPointAt(t), tg = c.getTangentAt(t);
      var me = add(g, geo, M.hoseRing, p.x, p.y, p.z);
      me.quaternion.setFromUnitVectors(z, tg);
    }
  }

  /* 1. kneader body ------------------------------------------------ */
  var kn = part('kneader', 'Kneader body', 'Blue mixer frame with two tall side wings, a centre feed opening with a grey hopper door, a grimy floor tray and a red button on the right wing.', 0x1f66b5);
  box(kn, 5.3, 0.25, 1.5, -1.575, 0.125, 0, M.blueDark);
  [-0.65, 0.65].forEach(function (x) {
    box(kn, 0.55, 2.2, 1.3, x, 1.35, 0, M.blue);
    cyl(kn, 0.275, 0.275, 1.3, x, 2.45, 0, M.blue, 'z');
  });
  box(kn, 0.75, 2.4, 1.1, 0, 1.45, -0.05, M.blue);
  box(kn, 0.7, 0.55, 0.06, 0, 1.76, 0.52, M.dark);
  box(kn, 0.78, 0.05, 0.14, 0, 1.47, 0.55, M.blueDark);
  box(kn, 0.72, 0.55, 0.08, 0, 2.35, 0.54, M.door);
  box(kn, 0.9, 0.03, 0.9, 0, 0.265, 0.6, M.dust);
  cyl(kn, 0.05, 0.05, 0.05, 0.72, 2.0, 0.66, M.dark, 'z');
  cyl(kn, 0.035, 0.035, 0.06, 0.72, 2.0, 0.7, M.red, 'z');

  /* 2. ram cylinder ------------------------------------------------ */
  var rm = part('ram', 'Ram cylinder', 'Pneumatic ram standing on a plate above the hopper, with a yellow sight tube, a yellow air hose to the right wing and grey hoses looping from the top.', 0xe3b21a);
  box(rm, 0.8, 0.08, 0.7, 0, 2.69, 0, M.blueDark);
  box(rm, 0.35, 0.85, 0.35, 0, 3.15, 0, M.blue);
  box(rm, 0.42, 0.07, 0.42, 0, 3.62, 0, M.blueDark);
  cyl(rm, 0.035, 0.035, 0.65, 0, 3.15, 0.2, M.glass);
  box(rm, 0.1, 0.05, 0.08, 0, 2.82, 0.2, M.blueDark);
  box(rm, 0.1, 0.05, 0.08, 0, 3.47, 0.2, M.blueDark);
  cyl(rm, 0.03, 0.03, 0.3, 0, 3.82, 0, M.steel);
  tube(rm, [[0.17, 2.85, 0.1], [0.4, 2.8, 0.32], [0.55, 2.84, 0.42], [0.65, 2.78, 0.46]], 0.025, M.yellowHose);
  tube(rm, [[0.1, 3.58, 0.1], [0.35, 3.9, 0.0], [0.5, 3.5, -0.1], [0.42, 3.0, 0.0]], 0.02, M.cable);
  tube(rm, [[-0.1, 3.55, 0.12], [-0.38, 3.85, 0.05], [-0.5, 3.4, 0.1], [-0.35, 2.9, 0.2]], 0.02, M.cable);

  /* 3. main drive -------------------------------------------------- */
  var dr = part('drive', 'Main drive', 'Large finned motor with a round fan cover at the far end, a coupling and a blue gearbox feeding the mixer rotors.', 0x174f8f);
  box(dr, 1.1, 0.1, 0.85, -3.05, 0.3, 0, M.blueDark);
  cyl(dr, 0.5, 0.5, 1.3, -3.05, 0.85, 0, M.blue, 'x');
  for (var k = 0; k < 6; k++) cyl(dr, 0.53, 0.53, 0.03, -3.55 + k * 0.2, 0.85, 0, M.blueDark, 'x');
  box(dr, 0.3, 0.25, 0.3, -3.0, 1.45, 0, M.blueDark);
  cyl(dr, 0.5, 0.5, 0.15, -3.78, 0.85, 0, M.dark, 'x');
  [0.12, 0.3, 0.45].forEach(function (rad) { var t = add(dr, new THREE.TorusGeometry(rad, 0.012, 6, 32), M.steelLight, -3.87, 0.85, 0); t.rotation.y = Math.PI / 2; });
  cyl(dr, 0.2, 0.2, 0.4, -2.2, 0.85, 0, M.dark, 'x');
  box(dr, 0.85, 0.8, 0.8, -1.55, 0.65, 0, M.blue);
  cyl(dr, 0.1, 0.1, 0.22, -1.04, 0.7, 0, M.chrome, 'x');

  /* 4. control panel ----------------------------------------------- */
  var pn = part('panel', 'Control panel', 'Grey panel on two posts, nameplate "100 Ltr. Dispersion Kneader (150 HP panel)": hooter, multifunction meter, ammeter, two cycle timers, temperature controller and the start/stop buttons.', 0xcdd0ce);
  box(pn, 0.8, 1.15, 0.18, -1.4, 1.55, 0.8, M.panelBody);
  add(pn, new THREE.PlaneGeometry(0.8, 1.15), M.panelFace, -1.4, 1.55, 0.892);
  cyl(pn, 0.03, 0.03, 0.98, -1.75, 0.49, 0.8, M.steel);
  cyl(pn, 0.03, 0.03, 0.98, -1.05, 0.49, 0.8, M.steel);
  box(pn, 0.06, 0.25, 0.08, -0.98, 1.5, 0.78, M.steel);
  tube(pn, [[-1.0, 1.95, 0.8], [-0.97, 2.05, 0.6], [-0.93, 2.15, 0.3]], 0.03, M.black);
  tube(pn, [[-1.4, 0.97, 0.8], [-1.5, 0.6, 0.6], [-1.55, 0.4, 0.3]], 0.025, M.black);

  /* 5. pneumatic / hydraulic unit ---------------------------------- */
  var ut = part('utilities', 'Side utilities', 'Blue control box on the right with two knobs, air filter-regulator units below it, a small blue motor and blue water or oil pipework on a floor plate.', 0x5aa2f0);
  box(ut, 1.6, 0.08, 0.9, 1.5, 0.04, 0, M.blueDark);
  box(ut, 0.85, 0.57, 0.5, 1.4, 1.56, -0.15, M.blue);
  box(ut, 0.3, 0.08, 0.02, 1.4, 1.72, 0.11, M.steelLight);
  cyl(ut, 0.04, 0.04, 0.04, 1.2, 1.55, 0.12, M.dark, 'z');
  cyl(ut, 0.04, 0.04, 0.04, 1.6, 1.55, 0.12, M.dark, 'z');
  [1.0, 1.8].forEach(function (x) { box(ut, 0.06, 1.3, 0.06, x, 0.65, -0.3, M.blueDark); });
  cyl(ut, 0.05, 0.05, 0.26, 1.35, 1.1, 0.0, M.chrome);
  cyl(ut, 0.06, 0.05, 0.12, 1.35, 0.92, 0.0, M.brass);
  cyl(ut, 0.05, 0.05, 0.26, 1.55, 1.1, 0.0, M.chrome);
  cyl(ut, 0.06, 0.05, 0.12, 1.55, 0.92, 0.0, M.brass);
  cyl(ut, 0.17, 0.17, 0.45, 1.3, 0.55, 0.25, M.blue, 'z');
  cyl(ut, 0.17, 0.17, 0.04, 1.3, 0.55, 0.49, M.dark, 'z');
  cyl(ut, 0.04, 0.04, 0.9, 1.75, 0.55, 0.15, M.blue);
  cyl(ut, 0.04, 0.04, 1.0, 2.25, 0.5, 0.15, M.blue, 'x');
  cyl(ut, 0.04, 0.04, 0.5, 2.5, 0.75, 0.15, M.blue);
  cyl(ut, 0.04, 0.04, 0.5, 2.0, 0.32, 0.4, M.blue, 'z');
  tube(ut, [[0.93, 1.8, 0.0], [1.0, 1.95, 0.25], [0.9, 2.1, 0.45], [0.7, 2.1, 0.6]], 0.03, M.cable);
  tube(ut, [[1.75, 1.5, 0.1], [2.3, 1.3, 0.5], [3.0, 0.9, 0.8], [3.3, 0.05, 1.0]], 0.035, M.black);

  /* 6. dust collector ---------------------------------------------- */
  var dc = part('dust', 'Dust collector', 'Green cabinet on a base slab with a small motor on top, a valve at its lower inlet, plus the red extinguisher and beige pillar beside it.', 0x2f6b3a);
  box(dc, 1.0, 0.12, 0.9, -7.4, 0.06, -1.0, M.greenDark);
  box(dc, 0.9, 1.5, 0.8, -7.4, 0.87, -1.0, M.green);
  box(dc, 0.55, 0.05, 0.55, -7.4, 1.645, -1.0, M.greenDark);
  cyl(dc, 0.13, 0.13, 0.4, -7.4, 1.87, -1.0, M.greenDark);
  cyl(dc, 0.09, 0.09, 0.06, -7.4, 2.1, -1.0, M.greenDark);
  box(dc, 0.14, 0.14, 0.14, -7.4, 1.95, -0.84, M.dark);
  box(dc, 0.5, 0.7, 0.02, -7.4, 0.85, -0.59, M.greenDark);
  box(dc, 0.3, 0.12, 0.12, -7.2, 0.4, -0.5, M.steel);
  cyl(dc, 0.1, 0.1, 0.5, -6.0, 0.25, -1.35, M.red);
  cyl(dc, 0.04, 0.04, 0.12, -6.0, 0.55, -1.35, M.black);
  box(dc, 0.18, 0.04, 0.04, -5.93, 0.6, -1.35, M.black);
  box(dc, 0.6, 0.5, 0.6, -5.5, 0.25, -1.7, M.concrete);
  box(dc, 0.4, 4.0, 0.4, -5.5, 2.5, -1.7, M.beige);

  /* 7. suction hose ------------------------------------------------ */
  var hs = part('hose', 'Suction hose', 'Grey corrugated hose from a collar on the left wing of the kneader, over the drive and panel, down to the dust collector inlet valve.', 0x9a9d99);
  cyl(hs, 0.16, 0.16, 0.15, -0.95, 2.25, -0.25, M.dark, 'x');
  ribbed(hs, [[-0.95, 2.25, -0.25], [-1.6, 2.45, -0.35], [-2.8, 2.7, -0.6], [-4.4, 2.75, -0.9], [-5.8, 2.6, -1.0], [-6.5, 2.25, -1.0], [-6.7, 1.5, -1.0], [-6.7, 0.9, -1.0], [-6.7, 0.7, -1.0]], 0.13);
  box(hs, 0.22, 0.12, 0.22, -6.7, 0.6, -1.0, M.steel);
  box(hs, 0.3, 0.03, 0.05, -6.78, 0.67, -0.9, M.steel);
  cyl(hs, 0.1, 0.1, 0.22, -6.7, 0.46, -1.0, M.steel);
  cyl(hs, 0.1, 0.1, 0.3, -6.82, 0.4, -1.0, M.steel, 'x');

  /* ---------- ghosting, wireframe, selection ---------- */
  var ghost = new THREE.MeshBasicMaterial({ color: 0x8a959b, transparent: true, opacity: 0.12, depthWrite: false });
  var wire = false, selected = null;
  function refresh() {
    order.forEach(function (k) {
      var dim = selected && selected !== k;
      parts[k].group.traverse(function (o) {
        if (!o.isMesh) return;
        o.material = dim ? ghost : o.userData.orig;
        o.castShadow = !dim;
      });
    });
    Object.keys(M).forEach(function (k) { M[k].wireframe = wire; });
    ghost.wireframe = wire;
    var info = document.getElementById('info');
    if (selected) info.innerHTML = '<b>' + parts[selected].name + '</b> <span>' + parts[selected].desc + '</span>';
    else info.innerHTML = '<b>Whole line</b> <span>Pick a part below to isolate it.</span>';
    document.querySelectorAll('#parts button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.key === selected)); });
  }

  var holder = document.getElementById('parts');
  order.forEach(function (k) {
    var b = document.createElement('button');
    b.dataset.key = k; b.setAttribute('aria-pressed', 'false');
    var s = document.createElement('span'); s.className = 'swatch';
    s.style.background = '#' + ('000000' + parts[k].swatch.toString(16)).slice(-6);
    s.style.border = '1px solid rgba(128,128,128,.6)';
    b.appendChild(s); b.appendChild(document.createTextNode(parts[k].name));
    b.addEventListener('click', function () { selected = selected === k ? null : k; refresh(); });
    holder.appendChild(b);
  });

  /* ---------- views ---------- */
  var views = {
    iso:   { p: [5.5, 7.5, 12.5],   t: [-2.4, 1.5, -0.3] },
    front: { p: [-2.4, 2.6, 19],    t: [-2.4, 1.5, -0.3] },
    back:  { p: [-2.4, 2.6, -19],   t: [-2.4, 1.5, -0.3] },
    top:   { p: [-2.4, 24, 0.01],   t: [-2.4, 0, -0.3] },
    panel: { p: [-1.4, 1.7, 3.6],   t: [-1.4, 1.55, 0.8] },
    dust:  { p: [-5.2, 2.6, 3.8],   t: [-6.9, 1.1, -1.0] }
  };
  var tween = null;
  function goView(name) {
    var v = views[name];
    tween = { t: 0, fp: camera.position.clone(), tp: new THREE.Vector3(v.p[0], v.p[1], v.p[2]),
              ft: controls.target.clone(), tt: new THREE.Vector3(v.t[0], v.t[1], v.t[2]) };
  }
  document.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () { goView(b.dataset.view); }); });
  var rot = document.getElementById('rot');
  rot.addEventListener('click', function () {
    controls.autoRotate = !controls.autoRotate;
    rot.setAttribute('aria-pressed', String(controls.autoRotate));
  });
  var wb = document.getElementById('wire');
  wb.addEventListener('click', function () { wire = !wire; wb.setAttribute('aria-pressed', String(wire)); refresh(); });

  camera.position.set(views.iso.p[0], views.iso.p[1], views.iso.p[2]);
  controls.target.set(views.iso.t[0], views.iso.t[1], views.iso.t[2]);
  controls.update();

  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 52 : 34;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var last = performance.now();
  function loop(now) {
    var dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (tween) {
      tween.t += dt / (reduce ? 0.01 : 0.9);
      var e = Math.min(tween.t, 1); e = e * e * (3 - 2 * e);
      camera.position.lerpVectors(tween.fp, tween.tp, e);
      controls.target.lerpVectors(tween.ft, tween.tt, e);
      if (tween.t >= 1) tween = null;
    }
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  refresh();
})();

},
/* ---- bucket-conveyor ---- */
conveyor: function (THREE, document, window, requestAnimationFrame, ResizeObserver, MutationObserver) {
(function () {
  var stage = document.getElementById('stage');
  var cs = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };

  var renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.insertBefore(renderer.domElement, stage.firstChild);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
  var controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.minDistance = 2.5;
  controls.maxDistance = 50;
  controls.autoRotateSpeed = 1.2;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b767d, 0.95));
  var sun = new THREE.DirectionalLight(0xffffff, 0.85);
  sun.position.set(10, 15, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  var sc = sun.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 14; sc.bottom = -14; sc.near = 1; sc.far = 60;
  sun.target.position.set(0, 0, 4);
  scene.add(sun); scene.add(sun.target);
  var fill = new THREE.DirectionalLight(0xffffff, 0.35);
  fill.position.set(-10, 5, -8);
  scene.add(fill);

  var ground = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.ShadowMaterial({ opacity: 0.22 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  var grid = new THREE.GridHelper(44, 44, 0x888888, 0x888888);
  grid.position.set(0, 0.002, 4);
  grid.material.transparent = true;
  grid.material.opacity = 0.5;
  scene.add(grid);

  function applyTheme() {
    renderer.setClearColor(new THREE.Color(cs('--stage') || '#dce2e6'), 1);
    grid.material.color.copy(new THREE.Color(cs('--grid') || '#b6c0c6'));
  }
  applyTheme();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- nameplate drawn on a canvas ---------- */
  function plateTexture() {
    var c = document.createElement('canvas'); c.width = 512; c.height = 220;
    var x = c.getContext('2d');
    x.fillStyle = '#dccb86'; x.fillRect(0, 0, 512, 220);
    x.strokeStyle = '#6b5a22'; x.lineWidth = 6; x.strokeRect(8, 8, 496, 204);
    x.fillStyle = '#1c1c1c'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = 'bold 56px Arial, sans-serif'; x.fillText('SANTOSH', 256, 72);
    x.font = 'bold 30px Arial, sans-serif'; x.fillText('SANTOSH RUBBER', 256, 140);
    x.fillText('MACHINERY PVT LTD', 256, 180);
    var tex = new THREE.CanvasTexture(c);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return tex;
  }

  /* ---------- materials ---------- */
  function mat(color, metal, rough) { return new THREE.MeshStandardMaterial({ color: color, metalness: metal, roughness: rough }); }
  var M = {
    blue: mat(0x1f66b5, 0.15, 0.6),
    blueDark: mat(0x174f8f, 0.2, 0.6),
    steel: mat(0xa9b0b6, 0.3, 0.5),
    steelLight: mat(0xd0d5d8, 0.2, 0.55),
    roll: mat(0x5d656b, 0.5, 0.3),
    dark: mat(0x1c1e20, 0.25, 0.6),
    rubber: mat(0x1b1d1f, 0.05, 0.85),
    cleat: mat(0x2b2e31, 0.05, 0.8),
    chrome: mat(0xe2e5e7, 0.5, 0.3),
    brass: mat(0xb88a3c, 0.5, 0.4),
    black: mat(0x16181a, 0.1, 0.7),
    yellow: mat(0xe3b21a, 0.1, 0.6),
    stock: mat(0x6e6a3a, 0.02, 0.95),
    green: mat(0x2f6b3a, 0.15, 0.7),
    greenDark: mat(0x24562e, 0.2, 0.7),
    hose: mat(0x9a9d99, 0.05, 0.85),
    hoseRing: mat(0x7e817e, 0.05, 0.9),
    red: mat(0xc0282b, 0.1, 0.5),
    plate: new THREE.MeshStandardMaterial({ map: plateTexture(), metalness: 0.2, roughness: 0.6 })
  };

  /* ---------- builders ---------- */
  var parts = {}, order = [];
  function part(key, name, desc, swatch) {
    var g = new THREE.Group(); g.name = key; scene.add(g);
    parts[key] = { name: name, desc: desc, group: g, swatch: swatch };
    order.push(key); return g;
  }
  function add(g, geo, m, x, y, z) {
    var me = new THREE.Mesh(geo, m);
    me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true;
    me.userData.orig = m; g.add(me); return me;
  }
  function box(g, w, h, d, x, y, z, m) { return add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z); }
  function cyl(g, rt, rb, h, x, y, z, m, axis) {
    var me = add(g, new THREE.CylinderGeometry(rt, rb, h, 32), m, x, y, z);
    if (axis === 'x') me.rotation.z = Math.PI / 2;
    if (axis === 'z') me.rotation.x = Math.PI / 2;
    return me;
  }
  function curveOf(pts) { return new THREE.CatmullRomCurve3(pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); })); }
  function tube(g, pts, r, m) { return add(g, new THREE.TubeGeometry(curveOf(pts), 80, r, 10, false), m, 0, 0, 0); }
  function ribbed(g, pts, r) {
    var c = curveOf(pts);
    add(g, new THREE.TubeGeometry(c, 200, r, 12, false), M.hose, 0, 0, 0);
    var n = Math.floor(c.getLength() / 0.055), geo = new THREE.TorusGeometry(r, 0.02, 6, 16), z = new THREE.Vector3(0, 0, 1);
    for (var i = 0; i <= n; i++) {
      var t = i / n, p = c.getPointAt(t), tg = c.getTangentAt(t);
      var me = add(g, geo, M.hoseRing, p.x, p.y, p.z);
      me.quaternion.setFromUnitVectors(z, tg);
    }
  }

  /* 4. inclined conveyor --------------------------------------------- */
  var cv = part('conveyor', 'Inclined conveyor', 'Blue triangular side frames with a dark cleated belt rising to a half-round arched head, a head drum, a discharge chute and a Santosh nameplate.', 0x1f66b5);
  var alpha = Math.atan2(2.35, 4.36), Cz = 0.9, Cy = 2.2, R = 0.7, Rb = 0.55;
  var th1 = Math.PI / 2 - alpha, th2 = 200 * Math.PI / 180;
  var P1 = { z: Cz + R * Math.cos(th1), y: Cy + R * Math.sin(th1) };
  var footZ = 5.6, footY = P1.y + (P1.z - footZ) * Math.tan(alpha);
  var sh = new THREE.Shape();
  sh.moveTo(footZ, 0); sh.lineTo(footZ, footY); sh.lineTo(P1.z, P1.y);
  for (var i = 1; i <= 16; i++) { var t = th1 + (th2 - th1) * i / 16; sh.lineTo(Cz + R * Math.cos(t), Cy + R * Math.sin(t)); }
  sh.lineTo(Cz + R * Math.cos(th2), 0); sh.lineTo(footZ, 0);
  var hole = new THREE.Path(); hole.absarc(Cz, Cy, 0.45, 0, Math.PI * 2, true); sh.holes.push(hole);
  var pGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false });
  [-0.62, 0.62].forEach(function (x) {
    var me = add(cv, pGeo, M.blue, x + 0.03, 0, 0); me.rotation.y = -Math.PI / 2;
  });
  [[1.4, 0.9], [3.0, 0.3], [4.6, 0.25]].forEach(function (b) { box(cv, 1.3, 0.1, 0.12, 0, b[1], b[0], M.blueDark); });
  box(cv, 1.3, 0.12, 0.12, 0, 0.12, 5.5, M.blueDark);
  var plate = add(cv, new THREE.PlaneGeometry(0.62, 0.27), M.plate, 0.655, 0.95, 3.5); plate.rotation.y = Math.PI / 2;
  var up = { z: Math.cos(th1), y: Math.sin(th1) };
  var Pa = { z: 5.5, y: P1.y + (P1.z - 5.5) * Math.tan(alpha) - 0.15 * up.y };
  Pa.z = 5.5 - 0.15 * up.z;
  var Pb = { z: Cz + Rb * Math.cos(th1), y: Cy + Rb * Math.sin(th1) };
  var Lb = Math.hypot(Pb.z - Pa.z, Pb.y - Pa.y);
  var bs = box(cv, 1.1, 0.04, Lb, (Pa.z + Pb.z) / 2, (Pa.y + Pb.y) / 2, 0, M.rubber);
  bs.position.set(0, (Pa.y + Pb.y) / 2, (Pa.z + Pb.z) / 2); bs.rotation.x = alpha;
  for (var q = 0.5; q < Lb - 0.2; q += 0.5) {
    var f = q / Lb, cz = Pa.z + (Pb.z - Pa.z) * f, cy2 = Pa.y + (Pb.y - Pa.y) * f;
    var cl = box(cv, 1.0, 0.1, 0.05, 0, cy2 + 0.05 * up.y, cz + 0.05 * up.z, M.cleat); cl.rotation.x = alpha;
  }
  var N = 18, dth = (190 * Math.PI / 180 - th1) / N, chord = 2 * Rb * Math.sin(dth / 2) * 1.04;
  for (var n = 0; n < N; n++) {
    var tm = th1 + dth * (n + 0.5);
    var seg = box(cv, 1.1, 0.04, chord, 0, Cy + Rb * Math.sin(tm), Cz + Rb * Math.cos(tm), M.rubber);
    seg.rotation.x = Math.atan2(-Math.cos(tm), -Math.sin(tm));
    if (n % 3 === 1) {
      var cl2 = box(cv, 1.0, 0.09, 0.05, 0, Cy + (Rb + 0.045) * Math.sin(tm), Cz + (Rb + 0.045) * Math.cos(tm), M.cleat);
      cl2.rotation.x = seg.rotation.x;
    }
  }
  cyl(cv, 0.26, 0.26, 1.25, 0, Cy, Cz, M.chrome, 'x');
  cyl(cv, 0.1, 0.1, 1.5, 0, 0.45, 5.4, M.chrome, 'x');
  var ch = box(cv, 1.1, 0.04, 0.95, 0, 1.82, -0.1, M.steel); ch.rotation.x = -0.39;
  [-0.55, 0.55].forEach(function (x) { var w = box(cv, 0.04, 0.2, 0.95, x, 1.92, -0.1, M.steel); w.rotation.x = -0.39; });
  cv.position.z = 0.7;

  /* 5. feed hopper --------------------------------------------------- */
  var hp = part('hopper', 'Feed hopper', 'Open steel trough with flared side walls at the low end of the conveyor where compound is loaded, with a little material left on the floor.', 0x6e6a3a);
  var fl = box(hp, 1.3, 0.05, 1.5, 0, 0.3, 6.3, M.steel); fl.rotation.x = 0.12;
  [-1, 1].forEach(function (s2) { var w = box(hp, 0.05, 0.55, 1.5, s2 * 0.7, 0.55, 6.3, M.blue); w.rotation.z = -s2 * 0.22; });
  var fw = box(hp, 1.45, 0.5, 0.05, 0, 0.55, 7.05, M.blue); fw.rotation.x = -0.15;
  box(hp, 0.9, 0.08, 0.7, 0.05, 0.37, 6.1, M.stock);
  hp.position.z = 0.7;
  hp.position.z = 0.7;

  /* ---------- ghosting, wireframe, selection ---------- */
  var ghost = new THREE.MeshBasicMaterial({ color: 0x8a959b, transparent: true, opacity: 0.12, depthWrite: false });
  var wire = false, selected = null;
  function refresh() {
    order.forEach(function (k) {
      var dim = selected && selected !== k;
      parts[k].group.traverse(function (o) {
        if (!o.isMesh) return;
        o.material = dim ? ghost : o.userData.orig;
        o.castShadow = !dim;
      });
    });
    Object.keys(M).forEach(function (k) { M[k].wireframe = wire; });
    ghost.wireframe = wire;
    var info = document.getElementById('info');
    if (selected) info.innerHTML = '<b>' + parts[selected].name + '</b> <span>' + parts[selected].desc + '</span>';
    else info.innerHTML = '<b>Whole line</b> <span>Pick a part below to isolate it.</span>';
    document.querySelectorAll('#parts button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.key === selected)); });
  }

  var holder = document.getElementById('parts');
  order.forEach(function (k) {
    var b = document.createElement('button');
    b.dataset.key = k; b.setAttribute('aria-pressed', 'false');
    var s = document.createElement('span'); s.className = 'swatch';
    s.style.background = '#' + ('000000' + parts[k].swatch.toString(16)).slice(-6);
    s.style.border = '1px solid rgba(128,128,128,.6)';
    b.appendChild(s); b.appendChild(document.createTextNode(parts[k].name));
    b.addEventListener('click', function () { selected = selected === k ? null : k; refresh(); });
    holder.appendChild(b);
  });

  /* ---------- views ---------- */
  var views = {
    iso:   { p: [9, 6.5, 12.5],  t: [0, 1.3, 3.9] },
    front: { p: [0, 2.6, 17],    t: [0, 1.3, 3.9] },
    side:  { p: [15, 2.6, 3.9],  t: [0, 1.3, 3.9] },
    back:  { p: [0, 3, -9],      t: [0, 1.3, 3.9] },
    top:   { p: [0, 20, 3.95],   t: [0, 0, 3.9] },
    head:  { p: [4.2, 3.6, 4.2], t: [0, 2.2, 1.6] },
    hop:   { p: [4, 2.2, 10],    t: [0, 0.5, 7] }
  };
  var tween = null;
  function goView(name) {
    var v = views[name];
    tween = { t: 0, fp: camera.position.clone(), tp: new THREE.Vector3(v.p[0], v.p[1], v.p[2]),
              ft: controls.target.clone(), tt: new THREE.Vector3(v.t[0], v.t[1], v.t[2]) };
  }
  document.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () { goView(b.dataset.view); }); });
  var rot = document.getElementById('rot');
  rot.addEventListener('click', function () {
    controls.autoRotate = !controls.autoRotate;
    rot.setAttribute('aria-pressed', String(controls.autoRotate));
  });
  var wb = document.getElementById('wire');
  wb.addEventListener('click', function () { wire = !wire; wb.setAttribute('aria-pressed', String(wire)); refresh(); });

  camera.position.set(views.iso.p[0], views.iso.p[1], views.iso.p[2]);
  controls.target.set(views.iso.t[0], views.iso.t[1], views.iso.t[2]);
  controls.update();

  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 52 : 34;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var last = performance.now();
  function loop(now) {
    var dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (tween) {
      tween.t += dt / (reduce ? 0.01 : 0.9);
      var e = Math.min(tween.t, 1); e = e * e * (3 - 2 * e);
      camera.position.lerpVectors(tween.fp, tween.tp, e);
      controls.target.lerpVectors(tween.ft, tween.tt, e);
      if (tween.t >= 1) tween = null;
    }
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  refresh();
})();

},
/* ---- mixing-mill ---- */
mill: function (THREE, document, window, requestAnimationFrame, ResizeObserver, MutationObserver) {
(function () {
  var stage = document.getElementById('stage');
  var cs = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };

  var renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.insertBefore(renderer.domElement, stage.firstChild);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
  var controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.minDistance = 2;
  controls.maxDistance = 45;
  controls.autoRotateSpeed = 1.2;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b767d, 1.0));
  var sun = new THREE.DirectionalLight(0xffffff, 0.9);
  sun.position.set(6, 14, 11);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  var sc = sun.shadow.camera; sc.left = -12; sc.right = 12; sc.top = 10; sc.bottom = -10; sc.near = 1; sc.far = 50;
  sun.target.position.set(-2.2, 0, 0);
  scene.add(sun); scene.add(sun.target);
  var fill = new THREE.DirectionalLight(0xffffff, 0.4);
  fill.position.set(-10, 5, -8);
  scene.add(fill);

  var ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.22 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  var grid = new THREE.GridHelper(40, 40, 0x888888, 0x888888);
  grid.position.set(-2.2, 0.002, 0);
  grid.material.transparent = true;
  grid.material.opacity = 0.5;
  scene.add(grid);

  function applyTheme() {
    renderer.setClearColor(new THREE.Color(cs('--stage') || '#dce2e6'), 1);
    grid.material.color.copy(new THREE.Color(cs('--grid') || '#b6c0c6'));
  }
  applyTheme();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- canvas textures: nameplates and nip dial ---------- */
  function nameTex(vertical) {
    var w = vertical ? 120 : 420, h = vertical ? 420 : 120;
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d');
    x.fillStyle = '#f1f1ec'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#1c1c1c'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12);
    x.fillStyle = '#151515'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = 'bold ' + (vertical ? 60 : 72) + 'px Arial, sans-serif';
    if (vertical) { x.translate(w / 2, h / 2); x.rotate(Math.PI / 2); x.fillText('SANTOSH', 0, 4); }
    else x.fillText('SANTOSH', w / 2, h / 2 + 4);
    var tex = new THREE.CanvasTexture(c);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return tex;
  }
  function dialTex() {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var x = c.getContext('2d');
    x.fillStyle = '#1b1b1b'; x.beginPath(); x.arc(128, 128, 126, 0, 6.3); x.fill();
    x.strokeStyle = '#bdbdbd'; x.lineWidth = 3; x.beginPath(); x.arc(128, 128, 100, 0, 6.3); x.stroke();
    x.fillStyle = '#e8e8e8'; x.font = 'bold 28px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (var i = 0; i < 8; i++) {
      var a = -Math.PI / 2 + (i + 1) * (Math.PI * 2 / 8) - Math.PI / 2 * 0;
      x.fillText(String(i), 128 + Math.cos(a) * 78, 128 + Math.sin(a) * 78);
    }
    x.fillStyle = '#6c6c6c'; x.beginPath(); x.arc(128, 128, 38, 0, 6.3); x.fill();
    x.fillStyle = '#222'; x.beginPath(); x.arc(128, 128, 24, 0, 6.3); x.fill();
    var tex = new THREE.CanvasTexture(c);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return tex;
  }

  /* ---------- materials ---------- */
  function mat(color, metal, rough) { return new THREE.MeshStandardMaterial({ color: color, metalness: metal, roughness: rough }); }
  var M = {
    blue: mat(0x2a82cc, 0.12, 0.6),
    blueDark: mat(0x1f67a8, 0.15, 0.6),
    blueDeep: mat(0x1b4f86, 0.25, 0.55),
    steel: mat(0xa9b0b6, 0.3, 0.5),
    steelLight: mat(0xd0d5d8, 0.2, 0.55),
    chrome: mat(0xe8ecee, 0.45, 0.18),
    roll: mat(0x9aa2a8, 0.45, 0.28),
    dark: mat(0x1c1e20, 0.25, 0.6),
    black: mat(0x16181a, 0.1, 0.7),
    orange: mat(0xe8681a, 0.15, 0.5),
    red: mat(0xb8321f, 0.2, 0.55),
    redBtn: mat(0xd9302a, 0.1, 0.4),
    greenBtn: mat(0x2faa4a, 0.1, 0.4),
    grey: mat(0xcfd2d0, 0.1, 0.75),
    pump: mat(0x3a3836, 0.3, 0.6),
    plastic: new THREE.MeshStandardMaterial({ color: 0xf2f6f8, metalness: 0, roughness: 0.4, transparent: true, opacity: 0.78 }),
    plateH: new THREE.MeshStandardMaterial({ map: nameTex(false), roughness: 0.6 }),
    plateV: new THREE.MeshStandardMaterial({ map: nameTex(true), roughness: 0.6 }),
    dial: new THREE.MeshStandardMaterial({ map: dialTex(), roughness: 0.5 })
  };

  /* ---------- builders ---------- */
  var parts = {}, order = [];
  function part(key, name, desc, swatch) {
    var g = new THREE.Group(); g.name = key; scene.add(g);
    parts[key] = { name: name, desc: desc, group: g, swatch: swatch };
    order.push(key); return g;
  }
  function add(g, geo, m, x, y, z) {
    var me = new THREE.Mesh(geo, m);
    me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true;
    me.userData.orig = m; g.add(me); return me;
  }
  function box(g, w, h, d, x, y, z, m) { return add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z); }
  function cyl(g, rt, rb, h, x, y, z, m, axis) {
    var me = add(g, new THREE.CylinderGeometry(rt, rb, h, 36), m, x, y, z);
    if (axis === 'x') me.rotation.z = Math.PI / 2;
    if (axis === 'z') me.rotation.x = Math.PI / 2;
    return me;
  }
  function curveOf(pts) { return new THREE.CatmullRomCurve3(pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); })); }
  function tube(g, pts, r, m) { return add(g, new THREE.TubeGeometry(curveOf(pts), 80, r, 10, false), m, 0, 0, 0); }

  var RY = 0.95, RR = 0.28, RZ = 0.285;

  /* 1. frames and base ----------------------------------------------- */
  var fr = part('frames', 'Frames and base', 'Long blue base plate with a SANTOSH nameplate, a tall drive-end housing for the pinion gears and a slimmer idler-end frame joined by tie bars.', 0x2a82cc);
  box(fr, 8.0, 0.25, 1.7, -2.2, 0.125, 0, M.blueDark);
  box(fr, 0.9, 1.8, 1.2, -1.2, 1.15, 0, M.blue);
  box(fr, 0.96, 0.12, 1.26, -1.2, 2.11, 0, M.blueDark);
  box(fr, 0.5, 1.7, 1.1, 1.0, 1.1, 0, M.blue);
  box(fr, 0.56, 0.12, 1.16, 1.0, 1.96, 0, M.blueDark);
  [-0.42, 0.42].forEach(function (z) {
    cyl(fr, 0.04, 0.04, 1.6, 0, 1.75, z, M.steel, 'x');
    box(fr, 1.5, 0.18, 0.18, 0, 0.5, z * 1.15, M.blueDark);
  });
  box(fr, 1.5, 0.05, 0.9, 0, 0.42, 0, M.dark);
  var np = add(fr, new THREE.PlaneGeometry(0.75, 0.21), M.plateH, 0.2, 0.2, 0.86);
  box(fr, 1.0, 0.28, 0.02, 0.2, 0.2, 0.85, M.steelLight);
  np.position.z = 0.865;

  /* 2. mixing rolls --------------------------------------------------- */
  var rl = part('rolls', 'Mixing rolls', 'Two large polished steel rolls running side by side with a narrow nip between them, supported on necks through both end frames.', 0x9aa2a8);
  [-RZ, RZ].forEach(function (z) {
    cyl(rl, RR, RR, 1.5, 0, RY, z, M.roll, 'x');
    cyl(rl, 0.12, 0.12, 2.1, 0, RY, z, M.steel, 'x');
  });
  box(rl, 1.4, 0.03, 0.4, 0, 1.28, 0.0, M.dark);

  /* 3. nip adjustment, safety rod and lever ---------------------------- */
  var ad = part('adjust', 'Nip adjustment and safety', 'Round numbered dial boss and orange handwheel on the front of the idler end, a black safety trip rod across the front and an orange lever beside the base.', 0xe8681a);
  cyl(ad, 0.24, 0.26, 0.16, 1.02, 1.1, 0.62, M.blueDark, 'z');
  var dl = add(ad, new THREE.CircleGeometry(0.2, 40), M.dial, 1.02, 1.1, 0.705);
  var hw = add(ad, new THREE.TorusGeometry(0.22, 0.03, 8, 32), M.orange, 0.62, 0.62, 0.68);
  for (var s = 0; s < 3; s++) { var sp = box(ad, 0.03, 0.44, 0.03, 0.62, 0.62, 0.68, M.orange); sp.rotation.z = s * Math.PI / 3; }
  cyl(ad, 0.04, 0.04, 0.35, 0.62, 0.62, 0.55, M.steel, 'z');
  cyl(ad, 0.02, 0.02, 2.2, 0.05, 1.12, 0.76, M.black, 'x');
  [-0.9, 0.9].forEach(function (x) { box(ad, 0.05, 0.3, 0.05, x, 1.05, 0.7, M.black); });
  var lv = box(ad, 0.16, 1.15, 0.1, 0.35, 0.78, 0.98, M.orange); lv.rotation.z = -0.38;
  cyl(ad, 0.07, 0.07, 0.14, 0.2, 1.28, 0.98, M.steel, 'z');

  /* 4. upper chrome rolls ---------------------------------------------- */
  var up = part('upper', 'Upper chrome rolls', 'A second pair of chrome rolls above the mill on two blue columns carrying SANTOSH plates, with a threaded screw, a chrome water pipe and a plastic-wrapped geared motor at the left.', 0xe8ecee);
  box(up, 0.4, 1.2, 0.6, -0.95, 2.72, 0, M.blue);
  box(up, 0.34, 1.3, 0.56, 0.95, 2.62, 0, M.blue);
  [-0.21, 0.21].forEach(function (z) { cyl(up, 0.2, 0.2, 1.65, 0, 2.62, z, M.chrome, 'x'); });
  cyl(up, 0.24, 0.24, 0.3, 0.7, 2.62, 0, M.black, 'x');
  cyl(up, 0.03, 0.03, 1.4, 0, 2.15, 0.56, M.dark, 'x');
  tube(up, [[0.25, 2.8, 0.3], [0.4, 3.1, 0.3], [0.55, 3.05, 0.3], [0.65, 2.78, 0.3]], 0.025, M.chrome);
  var p1 = add(up, new THREE.PlaneGeometry(0.2, 0.7), M.plateV, -0.95, 2.62, 0.305);
  var p2 = add(up, new THREE.PlaneGeometry(0.2, 0.7), M.plateV, 0.95, 2.62, 0.285);
  box(up, 0.85, 0.7, 0.8, -1.75, 3.05, -0.15, M.plastic);
  cyl(up, 0.2, 0.2, 0.5, -1.7, 2.45, -0.15, M.blueDeep, 'x');
  box(up, 0.9, 0.08, 0.7, -1.7, 2.68, -0.15, M.steel);

  /* 5. main drive ------------------------------------------------------- */
  var dr = part('drive', 'Main drive', 'In-line drive: large blue finned motor with black cables on a ladder tray, a red oil unit, a tall blue gearbox with three bolt pockets, then an orange coupling guard into the pinion housing.', 0x2a82cc);
  box(dr, 1.5, 0.3, 1.0, -5.3, 0.4, 0, M.blueDark);
  cyl(dr, 0.55, 0.55, 1.4, -5.3, RY, 0, M.blueDeep, 'x');
  for (var k = 0; k < 7; k++) cyl(dr, 0.58, 0.58, 0.035, -5.9 + k * 0.2, RY, 0, M.blueDark, 'x');
  cyl(dr, 0.55, 0.55, 0.14, -6.12, RY, 0, M.dark, 'x');
  box(dr, 0.5, 0.35, 0.45, -5.2, 1.65, 0.0, M.blueDark);
  tube(dr, [[-5.35, 1.8, 0.15], [-5.7, 2.1, 0.5], [-6.1, 1.0, 0.75], [-6.2, 0.1, 0.85]], 0.04, M.black);
  tube(dr, [[-5.2, 1.8, 0.2], [-5.6, 2.2, 0.6], [-6.0, 1.1, 0.85], [-6.1, 0.1, 0.95]], 0.04, M.black);
  [0.55, 0.95].forEach(function (z) { box(dr, 0.05, 1.2, 0.05, -4.75, 0.85, z, M.black); });
  for (var r2 = 0; r2 < 5; r2++) box(dr, 0.05, 0.04, 0.45, -4.75, 0.35 + r2 * 0.24, 0.75, M.black);
  cyl(dr, 0.12, 0.12, 0.75, -4.55, 0.7, 0.55, M.red);
  cyl(dr, 0.07, 0.07, 0.2, -4.55, 1.15, 0.55, M.red);
  box(dr, 1.5, 1.7, 1.3, -3.45, 1.1, 0, M.blue);
  box(dr, 1.0, 0.28, 1.0, -3.45, 2.09, 0, M.blueDark);
  [-3.85, -3.45, -3.05].forEach(function (x) { box(dr, 0.2, 0.15, 0.06, x, 1.45, 0.66, M.dark); });
  box(dr, 1.5, 0.12, 0.08, -3.45, 0.7, 0.67, M.blueDark);
  cyl(dr, 0.3, 0.3, 0.3, -2.55, RY, 0, M.blueDeep, 'x');
  cyl(dr, 0.4, 0.4, 0.26, -2.4, RY, 0, M.orange, 'x');
  add(dr, new THREE.CylinderGeometry(0.52, 0.52, 0.7, 6), M.orange, -2.0, RY, 0).rotation.z = Math.PI / 2;
  [0.3, -0.3].forEach(function (dy) { box(dr, 0.25, 0.07, 0.04, -2.0, RY + dy, 0.5, M.orange); });
  cyl(dr, 0.3, 0.3, 0.25, -1.62, RY, 0, M.blueDeep, 'x');

  /* 6. controls and floor equipment -------------------------------------- */
  var ct = part('controls', 'Controls and floor equipment', 'Green and red push-button station on a post at the front, a grey control box on a post at the right, a blue floor plinth with plastic-wrapped oil cans and a small orange pump with a hose.', 0x2faa4a);
  box(ct, 0.15, 0.9, 0.15, 1.5, 0.7, 0.78, M.blueDark);
  box(ct, 0.24, 0.38, 0.14, 1.5, 1.34, 0.78, M.grey);
  cyl(ct, 0.036, 0.036, 0.04, 1.5, 1.43, 0.86, M.greenBtn, 'z');
  cyl(ct, 0.036, 0.036, 0.04, 1.5, 1.28, 0.86, M.redBtn, 'z');
  box(ct, 0.1, 1.7, 0.1, 1.85, 1.1, -0.1, M.blueDark);
  box(ct, 0.62, 0.8, 0.22, 1.9, 2.1, -0.1, M.grey);
  for (var rr = 0; rr < 4; rr++) for (var cc = 0; cc < 3; cc++) {
    var colr = (rr + cc) % 3 === 0 ? M.redBtn : ((rr + cc) % 3 === 1 ? M.greenBtn : M.dark);
    cyl(ct, 0.025, 0.025, 0.03, 1.78 + cc * 0.12, 1.92 + rr * 0.12, 0.02, colr, 'z');
  }
  box(ct, 1.3, 0.3, 0.9, 0.2, 0.15, 1.5, M.blueDark);
  box(ct, 0.3, 0.36, 0.3, -0.2, 0.48, 1.5, M.plastic);
  box(ct, 0.3, 0.32, 0.3, 0.4, 0.46, 1.5, M.plastic);
  box(ct, 0.5, 0.4, 0.34, -4.3, 0.2, 1.6, M.pump);
  cyl(ct, 0.14, 0.14, 0.2, -4.3, 0.5, 1.6, M.orange);
  tube(ct, [[-4.1, 0.25, 1.7], [-3.8, 0.05, 2.0], [-3.2, 0.05, 2.2]], 0.03, M.blueDeep);

  /* ---------- ghosting, wireframe, selection ---------- */
  var ghost = new THREE.MeshBasicMaterial({ color: 0x8a959b, transparent: true, opacity: 0.12, depthWrite: false });
  var wire = false, selected = null;
  function refresh() {
    order.forEach(function (k) {
      var dim = selected && selected !== k;
      parts[k].group.traverse(function (o) {
        if (!o.isMesh) return;
        o.material = dim ? ghost : o.userData.orig;
        o.castShadow = !dim;
      });
    });
    Object.keys(M).forEach(function (k) { M[k].wireframe = wire; });
    ghost.wireframe = wire;
    var info = document.getElementById('info');
    if (selected) info.innerHTML = '<b>' + parts[selected].name + '</b> <span>' + parts[selected].desc + '</span>';
    else info.innerHTML = '<b>Whole mill</b> <span>Pick a part below to isolate it.</span>';
    document.querySelectorAll('#parts button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.key === selected)); });
  }

  var holder = document.getElementById('parts');
  order.forEach(function (k) {
    var b = document.createElement('button');
    b.dataset.key = k; b.setAttribute('aria-pressed', 'false');
    var s = document.createElement('span'); s.className = 'swatch';
    s.style.background = '#' + ('000000' + parts[k].swatch.toString(16)).slice(-6);
    s.style.border = '1px solid rgba(128,128,128,.6)';
    b.appendChild(s); b.appendChild(document.createTextNode(parts[k].name));
    b.addEventListener('click', function () { selected = selected === k ? null : k; refresh(); });
    holder.appendChild(b);
  });

  /* ---------- views ---------- */
  var views = {
    iso:    { p: [4.5, 6.5, 12],     t: [-2.2, 1.3, 0] },
    front:  { p: [-2.2, 2.6, 15],    t: [-2.2, 1.3, 0] },
    side:   { p: [14, 2.6, 0.5],     t: [-2.2, 1.3, 0] },
    back:   { p: [-2.2, 3, -14],     t: [-2.2, 1.3, 0] },
    top:    { p: [-2.2, 19, 0.01],   t: [-2.2, 0, 0] },
    rolls:  { p: [2.4, 2.6, 4.2],    t: [0, 1.4, 0] },
    adjust: { p: [3.2, 1.6, 3.4],    t: [0.9, 0.95, 0.5] },
    drive:  { p: [-4.5, 2.6, 6],     t: [-3.6, 1.1, 0] }
  };
  var tween = null;
  function goView(name) {
    var v = views[name];
    tween = { t: 0, fp: camera.position.clone(), tp: new THREE.Vector3(v.p[0], v.p[1], v.p[2]),
              ft: controls.target.clone(), tt: new THREE.Vector3(v.t[0], v.t[1], v.t[2]) };
  }
  document.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () { goView(b.dataset.view); }); });
  var rot = document.getElementById('rot');
  rot.addEventListener('click', function () {
    controls.autoRotate = !controls.autoRotate;
    rot.setAttribute('aria-pressed', String(controls.autoRotate));
  });
  var wb = document.getElementById('wire');
  wb.addEventListener('click', function () { wire = !wire; wb.setAttribute('aria-pressed', String(wire)); refresh(); });

  camera.position.set(views.iso.p[0], views.iso.p[1], views.iso.p[2]);
  controls.target.set(views.iso.t[0], views.iso.t[1], views.iso.t[2]);
  controls.update();

  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 52 : 34;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var last = performance.now();
  function loop(now) {
    var dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (tween) {
      tween.t += dt / (reduce ? 0.01 : 0.9);
      var e = Math.min(tween.t, 1); e = e * e * (3 - 2 * e);
      camera.position.lerpVectors(tween.fp, tween.tp, e);
      controls.target.lerpVectors(tween.ft, tween.tt, e);
      if (tween.t >= 1) tween = null;
    }
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  refresh();
})();

},
/* ---- sliding-conveyor ---- */
sliding: function (THREE, document, window, requestAnimationFrame, ResizeObserver, MutationObserver) {
(function () {
  var stage = document.getElementById('stage');
  var cs = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.insertBefore(renderer.domElement, stage.firstChild);
  var maxAniso = renderer.capabilities.getMaxAnisotropy();

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  var controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.minDistance = 1.0; controls.maxDistance = 30;
  controls.autoRotateSpeed = 0.9;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b767d, 1.0));
  var sun = new THREE.DirectionalLight(0xffffff, 0.9);
  sun.position.set(5, 9, 7);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  var sc = sun.shadow.camera; sc.left = -6; sc.right = 6; sc.top = 5; sc.bottom = -5; sc.near = 1; sc.far = 30;
  sun.shadow.bias = -0.0004;
  sun.target.position.set(1.5, 0, 0);
  scene.add(sun); scene.add(sun.target);
  var fillL = new THREE.DirectionalLight(0xffffff, 0.35);
  fillL.position.set(-5, 4, -6); scene.add(fillL);

  var ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.22 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = 0.004; ground.receiveShadow = true; scene.add(ground);
  var grid = new THREE.GridHelper(30, 60, 0x888888, 0x888888);
  grid.position.set(1.5, 0.006, 0); grid.material.transparent = true; grid.material.opacity = 0.45; scene.add(grid);

  function applyTheme() {
    renderer.setClearColor(new THREE.Color(cs('--stage') || '#d9e0e4'), 1);
    grid.material.color.copy(new THREE.Color(cs('--grid') || '#b4bec4'));
  }
  applyTheme();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- materials ---------- */
  var allMats = [];
  function track(m) { allMats.push(m); return m; }
  function mat(c, m, r) { return track(new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r })); }
  function ctex(w, h, draw) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(c); t.anisotropy = maxAniso; return t;
  }
  var M = {
    blue: mat(0x1d5fae, 0.25, 0.55),
    blueD: mat(0x174d8f, 0.3, 0.6),
    orange: mat(0xe0561c, 0.15, 0.5),
    yellow: mat(0xe8b81c, 0.1, 0.5),
    steel: mat(0xa8afb4, 0.5, 0.4),
    steelD: mat(0x6f777c, 0.5, 0.5),
    black: mat(0x16181a, 0.1, 0.8),
    rubber: mat(0x1a1c1e, 0.05, 0.9),
    grey: mat(0x8c9296, 0.3, 0.6),
    box: mat(0xb9b09a, 0.3, 0.6),
    motor: mat(0x3b4a5a, 0.35, 0.5),
    floor: mat(0xaaaca8, 0.02, 0.95),
    wire: track(new THREE.LineBasicMaterial({ color: 0x6f7a80 }))
  };
  var beltTex = ctex(512, 128, function (x, w, h) {
    x.fillStyle = '#17191b'; x.fillRect(0, 0, w, h);
    for (var i = 0; i < 40; i++) { x.fillStyle = 'rgba(60,120,60,' + (Math.random() * 0.22 + 0.05) + ')'; x.beginPath(); x.ellipse(Math.random() * w, 20 + Math.random() * 90, Math.random() * 50 + 10, Math.random() * 10 + 3, Math.random() * 0.4, 0, 6.3); x.fill(); }
    x.strokeStyle = 'rgba(220,225,220,0.35)'; x.lineWidth = 1;
    for (var j = 0; j < 140; j++) { var sx = Math.random() * w, sy = Math.random() * h; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + Math.random() * 30 - 15, sy + Math.random() * 24 - 12); x.stroke(); }
  });
  beltTex.wrapS = THREE.RepeatWrapping; beltTex.repeat.set(2, 1);
  var beltMat = track(new THREE.MeshStandardMaterial({ map: beltTex, metalness: 0.05, roughness: 0.85 }));
  var btnTex = ctex(128, 192, function (x, w, h) {
    x.fillStyle = '#c4b99f'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#2f2f2f'; x.beginPath(); x.arc(64, 62, 30, 0, 6.3); x.fill();
    x.fillStyle = '#2fc24f'; x.beginPath(); x.arc(64, 62, 20, 0, 6.3); x.fill();
    x.fillStyle = '#2f2f2f'; x.beginPath(); x.arc(64, 132, 30, 0, 6.3); x.fill();
    x.fillStyle = '#d92b25'; x.beginPath(); x.arc(64, 132, 20, 0, 6.3); x.fill();
  });
  var btnMat = track(new THREE.MeshStandardMaterial({ map: btnTex, metalness: 0.1, roughness: 0.6 }));

  /* ---------- builders ---------- */
  var parts = {}, order = [];
  function part(key, name, desc, swatch) {
    var g = new THREE.Group(); g.name = key; scene.add(g);
    parts[key] = { name: name, desc: desc, group: g, swatch: swatch };
    order.push(key); return g;
  }
  function add(g, geo, m, x, y, z) {
    var me = new THREE.Mesh(geo, m);
    me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; me.userData.orig = m; g.add(me); return me;
  }
  function box(g, w, h, d, x, y, z, m) { return add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z); }
  function cyl(g, rt, rb, h, x, y, z, m, axis, seg) {
    var me = add(g, new THREE.CylinderGeometry(rt, rb, h, seg || 24), m, x, y, z);
    if (axis === 'x') me.rotation.z = Math.PI / 2;
    if (axis === 'z') me.rotation.x = Math.PI / 2;
    return me;
  }
  function V(p) { return new THREE.Vector3(p[0], p[1], p[2]); }

  var L = 3.2, AL = 0.45, PY = 0.7, TA = Math.tan(AL);
  function tilt(g) { var t = new THREE.Group(); t.position.set(0, PY, 0); t.rotation.z = AL; g.add(t); return t; }
  function railBottom(x) { return PY + x * TA - 0.06; }

  var floor = new THREE.Mesh(new THREE.BoxGeometry(9, 0.1, 5), M.floor);
  floor.position.set(1.5, -0.05, 0); floor.receiveShadow = true; scene.add(floor);

  /* 1. frame ------------------------------------------------------------------------ */
  var pf = part('frame', 'Frame and legs', 'Blue steel frame: two side rails with a top lip, cross members, a tall leg set at the head end, shorter legs towards the drive end, floor ties and diagonal braces. A yellow stripe runs along the far rail.', 0x1d5fae);
  var tf = tilt(pf);
  [-0.5, 0.5].forEach(function (z) {
    box(tf, L + 0.3, 0.2, 0.05, L / 2, 0.05, z, M.blue);
    box(tf, L + 0.3, 0.03, 0.12, L / 2, 0.15, z + (z < 0 ? -0.03 : 0.03), M.blue);
  });
  box(tf, L, 0.012, 0.06, L / 2, 0.168, -0.5, M.yellow);
  for (var ci = 0; ci < 5; ci++) box(tf, 0.06, 0.06, 1.0, 0.3 + ci * 0.65, -0.08, 0, M.blueD);
  [0.25, 1.45, 2.65].forEach(function (x) {
    var top = railBottom(x);
    [-0.56, 0.56].forEach(function (z) { box(pf, 0.08, top, 0.08, x, top / 2, z, M.blue); box(pf, 0.2, 0.02, 0.2, x, 0.01, z, M.steelD); });
    box(pf, 0.06, 0.06, 1.12, x, top - 0.12, 0, M.blue);
    box(pf, 0.06, 0.06, 1.12, x, 0.28, 0, M.blue);
  });
  [-0.56, 0.56].forEach(function (z) {
    box(pf, 2.4, 0.06, 0.06, 1.45, 0.28, z, M.blue);
    var d1 = box(pf, 1.5, 0.06, 0.05, 3.0, 0.75, z, M.blueD); d1.rotation.z = 0.95;
    var d2 = box(pf, 1.0, 0.05, 0.05, 0.8, 0.45, z, M.blueD); d2.rotation.z = -0.55;
  });

  /* 2. belt and bed ------------------------------------------------------------------------ */
  var pb = part('belt', 'Belt and sliding bed', 'Black rubber belt carrying material up the incline. It slides over a flat steel bed between the side rails instead of riding on idler rollers, which is why it is called a sliding conveyor.', 0x1a1c1e);
  var tb = tilt(pb);
  var top = add(tb, new THREE.PlaneGeometry(L, 0.92), beltMat, L / 2, 0.102, 0); top.rotation.x = -Math.PI / 2; top.castShadow = false;
  var bot = add(tb, new THREE.PlaneGeometry(L, 0.92), M.rubber, L / 2, -0.102, 0); bot.rotation.x = Math.PI / 2; bot.castShadow = false;
  box(tb, L, 0.03, 0.9, L / 2, 0.075, 0, M.steel);

  /* 3. rollers -------------------------------------------------------------------------------- */
  var pr = part('rollers', 'Rollers and tension bolts', 'Head roller at the top and tail roller at the bottom in pillow-block bearings, with long tensioning bolts at the head end, and a black press roller lying across the belt near the low end.', 0x2a2d30);
  var tr = tilt(pr);
  [0, L].forEach(function (x) {
    cyl(tr, 0.102, 0.102, 0.92, x, 0, 0, M.rubber, 'z', 28);
    cyl(tr, 0.03, 0.03, 1.24, x, 0, 0, M.steel, 'z', 12);
    [-0.6, 0.6].forEach(function (z) {
      box(tr, 0.16, 0.12, 0.08, x, 0, z, M.black);
      cyl(tr, 0.045, 0.045, 0.1, x, 0, z + (z < 0 ? -0.06 : 0.06), M.steelD, 'z', 14);
    });
  });
  [-0.56, 0.56].forEach(function (z) {
    cyl(tr, 0.014, 0.014, 0.42, L + 0.28, 0, z, M.steel, 'x', 8);
    box(tr, 0.04, 0.05, 0.05, L + 0.46, 0, z, M.steelD);
    box(tr, 0.04, 0.05, 0.05, L + 0.1, 0, z, M.steelD);
    cyl(tr, 0.03, 0.03, 0.03, L + 0.14, 0, z, M.steelD, 'x', 6);
  });
  var pxl = 0.62;
  cyl(tr, 0.09, 0.09, 0.9, pxl, 0.2, 0, M.rubber, 'z', 28);
  cyl(tr, 0.022, 0.022, 1.08, pxl, 0.2, 0, M.steel, 'z', 12);
  [-0.5, 0.5].forEach(function (z) {
    box(tr, 0.12, 0.2, 0.04, pxl, 0.17, z + (z < 0 ? -0.04 : 0.04), M.blue);
    cyl(tr, 0.05, 0.05, 0.05, pxl, 0.2, z + (z < 0 ? -0.07 : 0.07), M.steelD, 'z', 12);
  });

  /* 4. drive ------------------------------------------------------------------------------------- */
  var pd = part('drive', 'Drive: orange guard and motor', 'Orange chain guard hanging from the tail roller down to the drive sprocket, with the gear motor behind it on the floor frame.', 0xe0561c);
  var sh = new THREE.Shape();
  var r1 = 0.22, r2 = 0.12, dd = 0.75, k, a;
  for (k = 0; k <= 16; k++) { a = k / 16 * Math.PI; sh.lineTo(r1 * Math.cos(a), r1 * Math.sin(a)); }
  for (k = 0; k <= 16; k++) { a = Math.PI + k / 16 * Math.PI; sh.lineTo(r2 * Math.cos(a), -dd + r2 * Math.sin(a)); }
  sh.lineTo(r1, 0);
  var hole = new THREE.Path(); hole.absarc(0, 0.01, 0.045, 0, Math.PI * 2, true); sh.holes.push(hole);
  var gg = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 16 }), M.orange);
  gg.position.set(0, PY, 0.62); gg.rotation.z = 0.35; gg.castShadow = true; gg.receiveShadow = true; gg.userData.orig = M.orange; pd.add(gg);
  cyl(pd, 0.03, 0.03, 0.25, 0, PY, 0.66, M.steel, 'z', 10);
  cyl(pd, 0.17, 0.17, 0.42, 0.3, 0.2, 0.28, M.motor, 'z', 24);
  box(pd, 0.3, 0.2, 0.42, 0.3, 0.07, 0.28, M.blueD);
  cyl(pd, 0.14, 0.14, 0.05, 0.3, 0.2, 0.52, M.steelD, 'z', 20);
  cyl(pd, 0.07, 0.07, 0.04, 0.26, 0.15, 0.68, M.black, 'z', 16);
  for (var fi = 0; fi < 6; fi++) box(pd, 0.02, 0.32, 0.43, 0.16 + fi * 0.05, 0.22, 0.28, M.steelD);
  box(pd, 0.5, 0.04, 0.5, 0.3, 0.02, 0.38, M.steelD);

  /* 5. controls --------------------------------------------------------------------------------------- */
  var pc = part('controls', 'Push-button box', 'Start and stop box with a green and a red button, mounted on a small post beside the drive end with a black cable running down to the floor.', 0x2fc24f);
  box(pc, 0.06, 0.95, 0.06, 1.0, 0.475, 0.7, M.blue);
  box(pc, 0.13, 0.24, 0.1, 1.0, 0.99, 0.7, M.box);
  var bp = add(pc, new THREE.PlaneGeometry(0.11, 0.22), btnMat, 1.0, 0.99, 0.752); bp.castShadow = false;
  var cab = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V([1.03, 0.9, 0.74]), V([1.1, 0.55, 0.8]), V([1.12, 0.2, 0.9]), V([1.4, 0.02, 1.2])]), 20, 0.018, 8, false);
  add(pc, cab, M.black, 0, 0, 0);

  /* ---------- labels ---------- */
  var labels = [];
  var convW = new THREE.Group(); convW.position.set(0, PY, 0); convW.rotation.z = AL; convW.updateMatrixWorld(true);
  function W(x, y, z) { return new THREE.Vector3(x, y, z).applyMatrix4(convW.matrixWorld); }
  function label(text, p, partKey, dy) {
    dy = dy || 0.6;
    var c = document.createElement('canvas'), g = c.getContext('2d');
    g.font = 'bold 34px Arial, sans-serif';
    var w = Math.ceil(g.measureText(text).width) + 36, h = 58; c.width = w; c.height = h;
    g.fillStyle = 'rgba(18,26,32,0.86)'; g.beginPath();
    g.moveTo(10, 0); g.arcTo(w, 0, w, h, 10); g.arcTo(w, h, 0, h, 10); g.arcTo(0, h, 0, 0, 10); g.arcTo(0, 0, w, 0, 10); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; g.stroke();
    g.font = 'bold 34px Arial, sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 2);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false, sizeAttenuation: false }));
    sp.center.set(0.5, 0); sp.position.set(p.x, p.y + dy, p.z);
    var sy = 0.026; sp.scale.set(sy * w / h, sy, 1); sp.renderOrder = 20; scene.add(sp);
    var ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([p, new THREE.Vector3(p.x, p.y + dy, p.z)]), M.wire);
    scene.add(ln); labels.push({ sp: sp, ln: ln, part: partKey });
  }
  label('Belt', W(1.8, 0.1, 0), 'belt', 0.7);
  label('Press roller', W(pxl, 0.3, 0), 'rollers', 0.9);
  label('Head roller and tension bolts', W(L + 0.2, 0, 0.55), 'rollers', 0.6);
  label('Orange chain guard', new THREE.Vector3(0.13, 0.35, 0.7), 'drive', 0.8);
  label('Gear motor', new THREE.Vector3(0.3, 0.2, 0.28), 'drive', 1.5);
  label('Push-button box', new THREE.Vector3(1.0, 1.1, 0.7), 'controls', 0.7);
  label('Steel frame', new THREE.Vector3(2.65, 0.9, 0.56), 'frame', 0.7);

  /* ---------- state ---------- */
  var wire = false, selected = null, showLabels = true, running = true;
  var ghost = track(new THREE.MeshBasicMaterial({ color: 0x8a959b, transparent: true, opacity: 0.12, depthWrite: false }));
  function refresh() {
    order.forEach(function (k) {
      var dim = selected && selected !== k;
      parts[k].group.traverse(function (o) { if (!o.isMesh) return; o.material = dim ? ghost : o.userData.orig; o.castShadow = !dim; });
    });
    allMats.forEach(function (m) { if (m.isLineBasicMaterial || m === ghost) return; m.wireframe = wire; });
    labels.forEach(function (l) { var v = showLabels && (!selected || l.part === selected); l.sp.visible = v; l.ln.visible = v; });
    var info = document.getElementById('info');
    if (selected) info.innerHTML = '<b>' + parts[selected].name + '</b> <span>' + parts[selected].desc + '</span>';
    else info.innerHTML = '<b>Whole conveyor</b> <span>The belt rises from the low drive end to the high head end. Pick a part below to isolate it.</span>';
    document.querySelectorAll('#parts button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.key === selected)); });
  }
  var holder = document.getElementById('parts');
  order.forEach(function (k) {
    var b = document.createElement('button'); b.dataset.key = k; b.setAttribute('aria-pressed', 'false');
    var s = document.createElement('span'); s.className = 'swatch';
    s.style.background = '#' + ('000000' + parts[k].swatch.toString(16)).slice(-6); s.style.border = '1px solid rgba(128,128,128,.6)';
    b.appendChild(s); b.appendChild(document.createTextNode(parts[k].name));
    b.addEventListener('click', function () { selected = selected === k ? null : k; refresh(); });
    holder.appendChild(b);
  });

  var views = {
    iso:    { p: [5.2, 3.4, 5.2],   t: [1.6, 1.0, 0] },
    side:   { p: [1.6, 1.4, 7.5],   t: [1.6, 1.1, 0] },
    top:    { p: [1.6, 8.5, 0.01],  t: [1.6, 0, 0] },
    drive:  { p: [2.0, 1.4, 2.6],   t: [0.3, 0.6, 0.5] },
    roller: { p: [1.6, 2.2, 2.4],   t: [0.6, 1.1, 0] },
    head:   { p: [4.8, 2.6, 2.6],   t: [2.9, 1.9, 0] }
  };
  var tween = null;
  function goView(name) {
    var v = views[name];
    tween = { t: 0, fp: camera.position.clone(), tp: V(v.p), ft: controls.target.clone(), tt: V(v.t) };
  }
  document.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () { goView(b.dataset.view); }); });
  function toggle(id, fn) { var b = document.getElementById(id); b.addEventListener('click', function () { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); fn(on); }); }
  toggle('run', function (on) { running = on; });
  toggle('lab', function (on) { showLabels = on; refresh(); });
  toggle('rot', function (on) { controls.autoRotate = on; });
  toggle('wire', function (on) { wire = on; refresh(); });

  camera.position.copy(V(views.iso.p)); controls.target.copy(V(views.iso.t)); controls.update();

  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 1 ? 52 : 34; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage); resize();

  var last = performance.now();
  function loop(now) {
    var dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (running && !reduce) beltTex.offset.x += dt * 0.25;
    if (tween) {
      tween.t += dt / (reduce ? 0.01 : 1.0);
      var e = Math.min(tween.t, 1); e = e * e * (3 - 2 * e);
      camera.position.lerpVectors(tween.fp, tween.tp, e); controls.target.lerpVectors(tween.ft, tween.tt, e);
      if (tween.t >= 1) tween = null;
    }
    controls.update(); renderer.render(scene, camera); requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  refresh();
})();

},
/* ---- batch-off ---- */
batchoff: function (THREE, document, window, requestAnimationFrame, ResizeObserver, MutationObserver) {
(function () {
  var stage = document.getElementById('stage');
  var cs = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };

  var renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.insertBefore(renderer.domElement, stage.firstChild);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
  var controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.minDistance = 4;
  controls.maxDistance = 45;
  controls.autoRotateSpeed = 1.2;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b767d, 0.95));
  var sun = new THREE.DirectionalLight(0xffffff, 0.85);
  sun.position.set(8, 14, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  var sc = sun.shadow.camera; sc.left = -14; sc.right = 14; sc.top = 12; sc.bottom = -12; sc.near = 1; sc.far = 50;
  scene.add(sun);
  var fill = new THREE.DirectionalLight(0xffffff, 0.35);
  fill.position.set(-8, 5, -8);
  scene.add(fill);

  var ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.22 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  var grid = new THREE.GridHelper(40, 40, 0x888888, 0x888888);
  grid.position.y = 0.002;
  grid.material.transparent = true;
  grid.material.opacity = 0.5;
  scene.add(grid);

  function applyTheme() {
    var c = new THREE.Color(cs('--stage') || '#dde3e5');
    renderer.setClearColor(c, 1);
    var g = new THREE.Color(cs('--grid') || '#b7c1c5');
    grid.material.color.copy(g);
  }
  applyTheme();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* materials */
  function mat(color, metal, rough) { return new THREE.MeshStandardMaterial({ color: color, metalness: metal, roughness: rough }); }
  var M = {
    steel: mat(0xa9b0b6, 0.3, 0.5),
    steelLight: mat(0xd0d5d8, 0.2, 0.55),
    panel: mat(0xc4c9cc, 0.1, 0.75),
    dark: mat(0x1c1e20, 0.25, 0.6),
    rubber: mat(0x1f9158, 0, 0.85),
    yellow: mat(0xe3b21a, 0.1, 0.6),
    chrome: mat(0xe2e5e7, 0.5, 0.3),
    motor: mat(0x26292c, 0.3, 0.5),
    gear: mat(0x8896a2, 0.3, 0.5)
  };

  /* part registry */
  var parts = {}, order = [];
  function part(key, name, desc, swatch) {
    var g = new THREE.Group(); g.name = key; scene.add(g);
    parts[key] = { name: name, desc: desc, group: g, swatch: swatch };
    order.push(key); return g;
  }
  function add(g, geo, m, x, y, z) {
    var me = new THREE.Mesh(geo, m);
    me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true;
    me.userData.orig = m; g.add(me); return me;
  }
  function box(g, w, h, d, x, y, z, m) { return add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z); }
  function cyl(g, rt, rb, h, x, y, z, m, axis) {
    var me = add(g, new THREE.CylinderGeometry(rt, rb, h, 28), m, x, y, z);
    if (axis === 'x') me.rotation.z = Math.PI / 2;
    if (axis === 'z') me.rotation.x = Math.PI / 2;
    return me;
  }
  function slab(g, len, th, wid, cx, cy, ang, m) {
    var me = box(g, len, th, wid, cx, cy, 0, m); me.rotation.z = ang; return me;
  }
  function guard(g, cx, cy, w, h, z) {
    var t = 0.05;
    box(g, t, h, 0.06, cx - w / 2, cy, z, M.yellow);
    box(g, t, h, 0.06, cx + w / 2, cy, z, M.yellow);
    box(g, w, t, 0.06, cx, cy + h / 2, z, M.yellow);
    box(g, w, t, 0.06, cx, cy - h / 2, z, M.yellow);
    var n = Math.floor(h / 0.14);
    for (var i = 1; i < n; i++) box(g, w - 0.08, 0.045, 0.03, cx, cy - h / 2 + i * (h / n), z - 0.01, M.dark);
  }

  /* 1. spool cabinet (feed end) */
  var cab = part('cabinet', 'Spool cabinet', 'Grey stepped cabinet at the feed end with two columns of black discs and yellow louvred guards.', 0xc4c9cc);
  box(cab, 2.6, 1.9, 1.5, -5.0, 1.0, 0, M.panel);
  box(cab, 2.1, 2.9, 1.5, -2.75, 1.5, 0, M.panel);
  box(cab, 2.7, 0.06, 1.56, -5.0, 1.97, 0, M.steelLight);
  box(cab, 2.2, 0.06, 1.56, -2.75, 2.97, 0, M.steelLight);
  for (var i = 0; i < 5; i++) cyl(cab, 0.15, 0.15, 0.12, -5.6, 0.45 + i * 0.32, 0.78, M.dark, 'z');
  for (var j = 0; j < 4; j++) cyl(cab, 0.22, 0.22, 0.14, -4.5, 0.4 + j * 0.43, 0.79, M.dark, 'z');
  guard(cab, -1.9, 1.35, 0.6, 2.3, 0.78);
  guard(cab, -6.05, 1.2, 0.35, 1.2, 0.78);
  box(cab, 0.45, 0.14, 0.14, -6.55, 2.05, 0.4, M.dark);
  cyl(cab, 0.07, 0.07, 0.3, -6.75, 2.05, 0.4, M.chrome, 'x');

  /* 2. steel frame */
  var fr = part('frame', 'Steel frame', 'Welded tube frame carrying the conveyor, hoppers and drive.', 0xa9b0b6);
  var xs = [-1.3, 1.05, 3.4];
  xs.forEach(function (x) { [-0.85, 0.85].forEach(function (z) { box(fr, 0.1, 1.5, 0.1, x, 0.75, z, M.steel); }); });
  [-0.85, 0.85].forEach(function (z) { [0.05, 0.78, 1.5].forEach(function (y) { box(fr, 4.8, 0.08, 0.08, 1.05, y, z, M.steel); }); });
  xs.forEach(function (x) { [0.05, 1.5].forEach(function (y) { box(fr, 0.08, 0.08, 1.7, x, y, 0, M.steel); }); });
  box(fr, 4.8, 0.05, 0.4, 1.05, 0.03, 0, M.steel);

  /* 3. tower and inclined belt */
  var tw = part('tower', 'Tower and inclined belt', 'Open tower with a steep green belt running up to the top rollers and two small geared drives.', 0x1f9158);
  [-1.1, 0.5].forEach(function (x) { [-0.7, 0.7].forEach(function (z) { box(tw, 0.09, 2.2, 0.09, x, 2.6, z, M.steel); }); });
  [-0.7, 0.7].forEach(function (z) { [3.7, 2.6].forEach(function (y) { box(tw, 1.7, 0.07, 0.07, -0.3, y, z, M.steel); }); });
  [-1.1, 0.5].forEach(function (x) { [3.7, 2.6].forEach(function (y) { box(tw, 0.07, 0.07, 1.5, x, y, 0, M.steel); }); });
  box(tw, 0.38, 0.3, 0.38, -1.3, 3.85, 0.4, M.gear);
  box(tw, 0.38, 0.3, 0.38, -1.3, 3.5, 0.4, M.gear);
  cyl(tw, 0.1, 0.1, 1.45, 0.15, 3.45, 0, M.chrome, 'z');
  cyl(tw, 0.1, 0.1, 1.45, -0.95, 1.75, 0, M.chrome, 'z');
  var ang = Math.atan2(1.7, 1.1), len = Math.hypot(1.1, 1.7);
  slab(tw, len, 0.04, 1.2, -0.4, 2.6, ang, M.rubber);
  slab(tw, len, 0.04, 1.2, -0.4 + Math.sin(ang) * 0.22, 2.6 - Math.cos(ang) * 0.22, ang, M.rubber);
  [-0.62, 0.62].forEach(function (z) { slab(tw, len, 0.1, 0.04, -0.4, 2.6, ang, M.dark).position.z = z; });

  /* 4. low conveyor + cooling hoppers */
  var hp = part('hoppers', 'Cooling hoppers', 'Two stainless hoppers under the frame, a low green belt, front panels and drain taps.', 0xd0d5d8);
  [0.2, 2.2].forEach(function (x) {
    var g = new THREE.CylinderGeometry(0.99, 0.35, 0.9, 4, 1); g.rotateY(Math.PI / 4);
    var me = add(hp, g, M.steelLight, x, 0.68, 0); me.scale.z = 1.05;
  });
  slab(hp, 2.9, 0.04, 1.1, 1.4, 1.22, 0, M.rubber);
  cyl(hp, 0.09, 0.09, 1.2, -0.05, 1.22, 0, M.chrome, 'z');
  cyl(hp, 0.09, 0.09, 1.2, 2.85, 1.22, 0, M.chrome, 'z');
  box(hp, 1.2, 0.7, 0.04, -0.7, 0.55, 0.9, M.steelLight);
  box(hp, 1.2, 0.7, 0.04, 1.45, 0.55, 0.9, M.steelLight);
  cyl(hp, 0.03, 0.03, 0.14, -0.95, 0.28, 0.97, M.chrome, 'z');
  cyl(hp, 0.03, 0.03, 0.14, 1.9, 0.5, 0.97, M.chrome, 'z');

  /* 5. drive */
  var dr = part('drive', 'Drive motor', 'Black motor with cooling fins feeding a gearbox, bolted to a plate on the frame top.', 0x26292c);
  box(dr, 0.95, 0.06, 0.5, 1.4, 1.54, 0.55, M.steel);
  cyl(dr, 0.22, 0.22, 0.6, 1.2, 1.78, 0.55, M.motor, 'x');
  for (var k = 0; k < 6; k++) cyl(dr, 0.245, 0.245, 0.02, 0.98 + k * 0.09, 1.78, 0.55, M.motor, 'x');
  box(dr, 0.35, 0.38, 0.35, 1.65, 1.78, 0.55, M.gear);
  cyl(dr, 0.04, 0.04, 0.3, 1.85, 1.78, 0.55, M.chrome, 'x');

  /* 6. roller head */
  var hd = part('head', 'Roller head', 'Stepped grey housing at the discharge end with a row of seven polished cylinders along its front edge.', 0xc4c9cc);
  box(hd, 1.5, 1.15, 1.3, 4.15, 2.05, 0, M.panel);
  box(hd, 1.4, 0.5, 1.0, 4.2, 2.9, -0.1, M.steelLight);
  box(hd, 1.45, 0.14, 0.26, 4.15, 2.68, 0.55, M.dark);
  for (var n = 0; n < 7; n++) {
    var cx = 3.6 + n * 0.19;
    cyl(hd, 0.07, 0.07, 0.5, cx, 2.95, 0.55, M.chrome);
    cyl(hd, 0.08, 0.08, 0.05, cx, 3.22, 0.55, M.dark);
  }
  box(hd, 0.1, 1.2, 0.1, 3.5, 0.7 + 0.55, 0.65, M.steel);

  /* 7. discharge conveyor */
  var dc = part('discharge', 'Discharge conveyor', 'Long green belt sloping down from the head on a tube frame with side rails and legs.', 0x1f9158);
  var a2 = Math.atan2(-0.9, 2.8), l2 = Math.hypot(2.8, 0.9);
  slab(dc, l2, 0.04, 1.3, 6.0, 1.0, a2, M.rubber);
  [-0.68, 0.68].forEach(function (z) { slab(dc, l2, 0.13, 0.06, 6.0, 0.95, a2, M.steel).position.z = z; });
  cyl(dc, 0.08, 0.08, 1.4, 4.6, 1.45, 0, M.chrome, 'z');
  cyl(dc, 0.08, 0.08, 1.4, 7.4, 0.55, 0, M.chrome, 'z');
  [5.2, 6.2, 7.2].forEach(function (x) {
    var y = 1.45 - (x - 4.6) * (0.9 / 2.8) - 0.07;
    [-0.62, 0.62].forEach(function (z) { box(dc, 0.07, y, 0.07, x, y / 2, z, M.steel); });
    box(dc, 0.06, 0.06, 1.3, x, y * 0.4, 0, M.steel);
  });

  /* ghosting, wireframe, selection */
  var ghost = new THREE.MeshBasicMaterial({ color: 0x8a959b, transparent: true, opacity: 0.12, depthWrite: false });
  var wire = false, selected = null;
  function refresh() {
    order.forEach(function (k) {
      var dim = selected && selected !== k;
      parts[k].group.traverse(function (o) {
        if (!o.isMesh) return;
        o.material = dim ? ghost : o.userData.orig;
        o.castShadow = !dim;
      });
    });
    Object.keys(M).forEach(function (k) { M[k].wireframe = wire; });
    ghost.wireframe = wire;
    var info = document.getElementById('info');
    if (selected) info.innerHTML = '<b>' + parts[selected].name + '</b> <span>' + parts[selected].desc + '</span>';
    else info.innerHTML = '<b>Whole machine</b> <span>Pick a part below to isolate it.</span>';
    document.querySelectorAll('#parts button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.key === selected)); });
  }

  var holder = document.getElementById('parts');
  order.forEach(function (k) {
    var b = document.createElement('button');
    b.dataset.key = k; b.setAttribute('aria-pressed', 'false');
    var s = document.createElement('span'); s.className = 'swatch';
    s.style.background = '#' + ('000000' + parts[k].swatch.toString(16)).slice(-6);
    s.style.border = '1px solid rgba(128,128,128,.6)';
    b.appendChild(s); b.appendChild(document.createTextNode(parts[k].name));
    b.addEventListener('click', function () { selected = selected === k ? null : k; refresh(); });
    holder.appendChild(b);
  });

  /* views */
  var T = new THREE.Vector3(0.5, 1.6, 0);
  var views = {
    iso: [10, 7.5, 14],
    front: [0.5, 2.4, 21],
    back: [0.5, 2.4, -21],
    top: [0.5, 24, 0.01]
  };
  var tween = null;
  function goView(name) {
    var v = views[name];
    tween = { t: 0, from: camera.position.clone(), to: new THREE.Vector3(v[0], v[1], v[2]) };
  }
  document.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () { goView(b.dataset.view); }); });
  var rot = document.getElementById('rot');
  rot.addEventListener('click', function () {
    controls.autoRotate = !controls.autoRotate;
    rot.setAttribute('aria-pressed', String(controls.autoRotate));
  });
  var wb = document.getElementById('wire');
  wb.addEventListener('click', function () { wire = !wire; wb.setAttribute('aria-pressed', String(wire)); refresh(); });

  camera.position.set(views.iso[0], views.iso[1], views.iso[2]);
  controls.target.copy(T);
  controls.update();

  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 52 : 34;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var last = performance.now();
  function loop(now) {
    var dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (tween) {
      tween.t += dt / (reduce ? 0.01 : 0.8);
      var e = Math.min(tween.t, 1); e = e * e * (3 - 2 * e);
      camera.position.lerpVectors(tween.from, tween.to, e);
      if (tween.t >= 1) tween = null;
    }
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  refresh();
})();

},
/* ---- extruder ---- */
extruder: function (THREE, document, window, requestAnimationFrame, ResizeObserver, MutationObserver) {
(function () {
  var stage = document.getElementById('stage');
  var cs = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.insertBefore(renderer.domElement, stage.firstChild);
  var maxAniso = renderer.capabilities.getMaxAnisotropy();

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 300);
  var controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.minDistance = 1.5; controls.maxDistance = 90;
  controls.autoRotateSpeed = 0.8;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b767d, 1.0));
  var sun = new THREE.DirectionalLight(0xffffff, 0.9);
  sun.position.set(20, 30, 24);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  var sc = sun.shadow.camera; sc.left = -24; sc.right = 24; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 100;
  sun.shadow.bias = -0.0004;
  sun.target.position.set(1.5, 0, -0.5);
  scene.add(sun); scene.add(sun.target);
  var fillL = new THREE.DirectionalLight(0xffffff, 0.35);
  fillL.position.set(-10, 8, 14); scene.add(fillL);

  var ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.2 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = 0.004; ground.receiveShadow = true; scene.add(ground);
  var grid = new THREE.GridHelper(100, 100, 0x888888, 0x888888);
  grid.position.set(1.5, 0.006, 0); grid.material.transparent = true; grid.material.opacity = 0.45; scene.add(grid);

  function applyTheme() {
    renderer.setClearColor(new THREE.Color(cs('--stage') || '#d9e0e4'), 1);
    grid.material.color.copy(new THREE.Color(cs('--grid') || '#b4bec4'));
  }
  applyTheme();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- materials and textures ---------- */
  var allMats = [];
  function track(m) { allMats.push(m); return m; }
  function mat(c, m, r) { return track(new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r })); }
  function ctex(w, h, draw) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(c); t.anisotropy = maxAniso; return t;
  }
  function tmat(t, r) { return track(new THREE.MeshStandardMaterial({ map: t, metalness: 0.05, roughness: r || 0.7 })); }

  var M = {
    frame: mat(0x1a1c1f, 0.3, 0.6),
    blue: mat(0x1f5fb0, 0.15, 0.45),
    blueDark: mat(0x174f8f, 0.2, 0.6),
    pipeBlue: mat(0x2a6fd0, 0.15, 0.45),
    white: mat(0xe9ebec, 0.05, 0.55),
    cream: mat(0xdadbd6, 0.05, 0.6),
    grey: mat(0xc3c6c7, 0.15, 0.55),
    steel: mat(0xa9b0b6, 0.3, 0.5),
    chrome: mat(0xe2e5e7, 0.5, 0.3),
    dark: mat(0x1c1e20, 0.25, 0.6),
    black: mat(0x131517, 0.15, 0.65),
    insul: mat(0x1b1d1f, 0.05, 0.85),
    yellow: mat(0xe3b01c, 0.1, 0.5),
    orange: mat(0xd9561b, 0.1, 0.5),
    red: mat(0xb8261f, 0.15, 0.5),
    redCab: mat(0x8a2a28, 0.1, 0.7),
    green: mat(0x1f5a35, 0.2, 0.35),
    greenDark: mat(0x174a2b, 0.2, 0.5),
    brown: mat(0x7a3d24, 0.1, 0.7),
    floor: mat(0xa9aaa6, 0.02, 0.95),
    wall: mat(0x8d9190, 0.02, 0.95),
    glass: track(new THREE.MeshStandardMaterial({ color: 0xcfe6f2, metalness: 0, roughness: 0.2, transparent: true, opacity: 0.55 })),
    wire: track(new THREE.LineBasicMaterial({ color: 0x6f7a80 }))
  };

  function round(x, a, b, w, h, r) {
    x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
    x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
  }
  var compFront = tmat(ctex(512, 640, function (x, w, h) {
    var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a68c4'); g.addColorStop(0.55, '#1f5db8'); g.addColorStop(1, '#194a96');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (var i = 0; i < 60; i++) { x.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.05 + ')'; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, Math.random() * 34 + 6, 0, 6.3); x.fill(); }
    x.fillStyle = '#e8cc44'; x.fillRect(70, 28, 170, 22);
    x.fillStyle = '#222'; x.font = 'bold 11px Arial'; x.textAlign = 'center'; x.fillText('MAINTENANCE SCHEDULE', 155, 43);
    x.fillStyle = '#f1f1ee'; x.fillRect(70, 50, 170, 110);
    x.strokeStyle = '#9a9a9a'; x.lineWidth = 1;
    for (var r = 0; r < 9; r++) { x.beginPath(); x.moveTo(70, 62 + r * 12); x.lineTo(240, 62 + r * 12); x.stroke(); }
    for (var c = 0; c < 8; c++) { x.beginPath(); x.moveTo(70 + c * 21, 50); x.lineTo(70 + c * 21, 160); x.stroke(); }
    x.fillStyle = '#f2f4f5'; round(x, 118, 470, 276, 92, 8); x.fill();
    x.strokeStyle = '#3d6aa8'; x.lineWidth = 5;
    for (var k = 0; k < 4; k++) { x.beginPath(); x.moveTo(138 + k * 14, 482); x.bezierCurveTo(150 + k * 14, 500, 130 + k * 14, 530, 144 + k * 14, 548); x.stroke(); }
    x.fillStyle = '#1b2d46'; x.textAlign = 'left'; x.font = 'bold 52px Arial'; x.fillText('SCR', 214, 524);
    x.font = 'bold 30px Arial'; x.fillText('COMP', 224, 556);
  }), 0.6);
  var compTop = tmat(ctex(512, 120, function (x, w, h) {
    x.fillStyle = '#eceeed'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#c8cbcb'; x.font = 'bold 40px Arial'; x.textAlign = 'left'; x.fillText('SCR 25M', 18, 74);
    x.fillStyle = '#26292c'; x.fillRect(200, 18, 140, 84);
    x.fillStyle = 'rgba(210,214,216,0.5)'; x.fillRect(196, 14, 148, 92);
    x.fillStyle = '#d7d8cf'; x.fillRect(356, 16, 140, 90);
    x.fillStyle = '#555'; for (var i = 0; i < 6; i++) x.fillRect(364, 26 + i * 12, 124, 3);
    x.fillStyle = '#e3c13a'; x.beginPath(); x.arc(380, 60, 0, 0, 1); x.fill();
  }), 0.6);
  var dryerBox = tmat(ctex(256, 300, function (x, w, h) {
    x.fillStyle = '#e8e8e4'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#d3bf98'; x.fillRect(20, 20, 216, 260);
    x.fillStyle = '#2b1111'; x.fillRect(60, 36, 136, 24);
    x.fillStyle = '#ff4a3a'; x.font = 'bold 18px "Courier New", monospace'; x.textAlign = 'center'; x.fillText('8888', 128, 54);
    x.strokeStyle = '#2a2a2a'; x.lineWidth = 2;
    x.strokeRect(50, 90, 36, 36); x.strokeRect(170, 90, 36, 36); x.strokeRect(50, 160, 36, 36); x.strokeRect(170, 160, 36, 36);
    x.beginPath(); x.moveTo(86, 108); x.lineTo(170, 108); x.moveTo(86, 178); x.lineTo(170, 178); x.moveTo(68, 126); x.lineTo(68, 160); x.moveTo(188, 126); x.lineTo(188, 160); x.moveTo(128, 108); x.lineTo(128, 178); x.stroke();
    x.fillStyle = '#c4553a'; x.fillRect(100, 225, 56, 18);
  }), 0.6);
  var chillFront = tmat(ctex(480, 960, function (x, w, h) {
    x.fillStyle = '#8b2c2a'; x.fillRect(0, 0, w, h);
    for (var i = 0; i < 160; i++) { x.fillStyle = 'rgba(' + (Math.random() > 0.5 ? '255,255,255,' : '0,0,0,') + Math.random() * 0.06 + ')'; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, Math.random() * 20 + 3, 0, 6.3); x.fill(); }
    x.strokeStyle = '#a8403c'; x.lineWidth = 3; x.strokeRect(14, 14, w - 28, 340); x.strokeRect(14, 372, w - 28, 80); x.strokeRect(14, 468, w - 28, 392);
    x.fillStyle = '#1a1a1a'; x.fillRect(48, 56, 384, 262);
    x.fillStyle = '#a7a79b'; x.fillRect(56, 62, 368, 250);
    x.strokeStyle = 'rgba(70,70,60,0.35)'; x.lineWidth = 1;
    for (var m = 0; m < 46; m++) { x.beginPath(); x.moveTo(56 + m * 8, 62); x.lineTo(56 + m * 8, 312); x.stroke(); }
    for (var n = 0; n < 32; n++) { x.beginPath(); x.moveTo(56, 62 + n * 8); x.lineTo(424, 62 + n * 8); x.stroke(); }
    x.fillStyle = '#e0a31c'; x.fillRect(150, 28, 180, 16);
    x.fillStyle = '#7a1b12'; x.font = 'bold 10px Arial'; x.textAlign = 'center'; x.fillText('PLEASE CLEAN FILTER EVERY WEEK', 240, 40);
    [100, 380].forEach(function (cx) {
      x.fillStyle = '#d8d8d2'; x.beginPath(); x.arc(cx, 412, 26, 0, 6.3); x.fill();
      x.strokeStyle = '#444'; x.lineWidth = 4; x.stroke();
      x.strokeStyle = '#222'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, 412); x.lineTo(cx + 12, 396); x.stroke();
    });
    x.fillStyle = '#7d2220'; x.beginPath(); x.moveTo(240, 394); x.lineTo(262, 430); x.lineTo(218, 430); x.closePath(); x.fill();
    x.fillStyle = '#c9a15a'; x.fillRect(222, 560, 150, 100);
    x.fillStyle = '#e5d8b0'; x.fillRect(228, 566, 138, 88);
    x.fillStyle = '#334a73'; x.fillRect(240, 574, 80, 24);
    x.fillStyle = '#b9a98a'; for (var q = 0; q < 6; q++) x.fillRect(330 + (q % 2) * 18, 574 + Math.floor(q / 2) * 18, 12, 12);
    x.fillStyle = '#e8a6a0'; x.beginPath(); x.arc(250, 700, 20, 0, 6.3); x.fill();
    x.strokeStyle = '#555'; x.lineWidth = 3; x.stroke();
    x.fillStyle = '#d0c9c4'; x.beginPath(); x.arc(330, 700, 11, 0, 6.3); x.fill();
    x.fillStyle = '#c8bcb6'; x.fillRect(418, 640, 26, 60); x.fillStyle = '#6a3a38'; x.fillRect(424, 652, 14, 36);
    x.fillStyle = '#2a1a1a'; x.beginPath(); x.arc(450, 540, 7, 0, 6.3); x.fill(); x.beginPath(); x.arc(450, 780, 7, 0, 6.3); x.fill();
  }), 0.75);
  var extPanel = tmat(ctex(512, 512, function (x, w, h) {
    var g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#d7dadb'); g.addColorStop(0.5, '#eef0f0'); g.addColorStop(1, '#bfc3c5');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#8f9496'; x.lineWidth = 4; x.strokeRect(14, 14, w - 28, h - 28);
    x.fillStyle = '#1a1a1c'; x.fillRect(70, 70, 170, 76);
    x.fillStyle = '#ff2f2f'; x.font = 'bold 56px "Courier New", monospace'; x.textAlign = 'center'; x.fillText('1.9', 155, 126);
    x.fillStyle = '#1a1a1c'; x.fillRect(290, 60, 150, 126);
    x.fillStyle = '#ff3a2f'; x.font = 'bold 44px "Courier New", monospace'; x.fillText('1.0', 365, 112);
    x.fillStyle = '#3ae065'; x.fillText('38.4', 365, 166);
    x.fillStyle = '#444'; x.font = '10px Arial'; x.fillText('SPEED DISPLAY', 155, 164); x.fillText('HEAD PRESSURE DISPLAY', 365, 206);
    [100, 200, 300].forEach(function (cx) { x.fillStyle = '#26b04a'; x.beginPath(); x.arc(cx, 280, 22, 0, 6.3); x.fill(); x.strokeStyle = '#ccc'; x.lineWidth = 3; x.stroke(); });
    [100, 200, 300].forEach(function (cx) { x.fillStyle = '#c92a24'; x.beginPath(); x.arc(cx, 370, 22, 0, 6.3); x.fill(); x.strokeStyle = '#ccc'; x.lineWidth = 3; x.stroke(); });
    x.fillStyle = '#444'; x.font = '10px Arial'; x.fillText('VACUUM PUMP ON', 200, 318); x.fillText('VACUUM PUMP OFF', 200, 408);
    x.fillStyle = '#16171a'; x.beginPath(); x.arc(400, 370, 26, 0, 6.3); x.fill();
    x.fillStyle = '#e6e6e6'; x.beginPath(); x.arc(400, 370, 11, 0, 6.3); x.fill();
  }), 0.35);
  var grilleTex = ctex(128, 128, function (x, w, h) {
    x.fillStyle = '#d9dbdb'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#2a2c2d'; x.beginPath(); x.arc(64, 64, 58, 0, 6.3); x.fill();
    x.fillStyle = '#8b8f90'; for (var a = 0; a < 18; a++) for (var b = 0; b < 18; b++) { var px = 12 + a * 6, py = 12 + b * 6; if ((px - 64) * (px - 64) + (py - 64) * (py - 64) < 3100) x.fillRect(px, py, 3, 3); }
    x.fillStyle = '#ddd'; x.beginPath(); x.arc(64, 64, 18, 0, 6.3); x.fill();
  });
  var grilleMat = tmat(grilleTex, 0.6);
  var stickerMat = tmat(ctex(128, 64, function (x, w, h) {
    x.fillStyle = '#eef0f1'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b2d46'; x.font = 'bold 26px Arial'; x.textAlign = 'center';
    x.fillText('SCR', 64, 30); x.font = 'bold 18px Arial'; x.fillText('COMP', 64, 52);
  }), 0.6);

  /* ---------- builders ---------- */
  var parts = {}, order = [];
  function part(key, name, desc, swatch) {
    var g = new THREE.Group(); g.name = key; scene.add(g);
    parts[key] = { name: name, desc: desc, group: g, swatch: swatch };
    order.push(key); return g;
  }
  function add(g, geo, m, x, y, z) {
    var me = new THREE.Mesh(geo, m);
    me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; me.userData.orig = m; g.add(me); return me;
  }
  function box(g, w, h, d, x, y, z, m) { return add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z); }
  function cyl(g, rt, rb, h, x, y, z, m, axis, seg) {
    var me = add(g, new THREE.CylinderGeometry(rt, rb, h, seg || 24), m, x, y, z);
    if (axis === 'x') me.rotation.z = Math.PI / 2;
    if (axis === 'z') me.rotation.x = Math.PI / 2;
    return me;
  }
  function plane(g, w, h, m, x, y, z) { var p = add(g, new THREE.PlaneGeometry(w, h), m, x, y, z); p.castShadow = false; return p; }
  function dome(g, r, x, y, z, m, flip, sy) {
    var d = add(g, new THREE.SphereGeometry(r, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), m, x, y, z);
    d.scale.y = sy || 0.4; if (flip) d.rotation.x = Math.PI; return d;
  }
  function ring(g, r, t, x, y, z, m, axis) {
    var me = add(g, new THREE.TorusGeometry(r, t, 8, 28), m, x, y, z);
    if (axis === 'x') me.rotation.y = Math.PI / 2;
    if (axis === 'y') me.rotation.x = Math.PI / 2;
    return me;
  }
  function V(p) { return new THREE.Vector3(p[0], p[1], p[2]); }
  function rounded(pts, rad) {
    var P = pts.map(V), path = new THREE.CurvePath(), prev = P[0].clone();
    for (var i = 1; i < P.length - 1; i++) {
      var a = P[i - 1], b = P[i], c = P[i + 1];
      var d1 = a.clone().sub(b).normalize(), d2 = c.clone().sub(b).normalize();
      var r = Math.min(rad, a.distanceTo(b) / 2, b.distanceTo(c) / 2);
      var p1 = b.clone().add(d1.multiplyScalar(r)), p2 = b.clone().add(d2.multiplyScalar(r));
      path.add(new THREE.LineCurve3(prev, p1)); path.add(new THREE.QuadraticBezierCurve3(p1, b, p2)); prev = p2;
    }
    path.add(new THREE.LineCurve3(prev, P[P.length - 1])); return path;
  }
  function pipe(g, pts, r, m, rad) {
    var path = rounded(pts, rad || 0.14);
    add(g, new THREE.TubeGeometry(path, 260, r, 10, false), m, 0, 0, 0); return path;
  }
  function curveOf(pts) { return new THREE.CatmullRomCurve3(pts.map(V)); }
  function hose(g, pts, r, m) { return add(g, new THREE.TubeGeometry(curveOf(pts), 40, r, 8, false), m, 0, 0, 0); }

  var CZ = -3.0;          /* z of utility machines: the extruder's left side */
  var XC = 3.0, XR = 5.4, XD = 7.8, XH = 0.6;

  /* floor and back wall */
  var floorG = new THREE.Group(); scene.add(floorG);
  box(floorG, 26, 0.1, 9.6, 4.5, -0.05, -0.3, M.floor);
  box(floorG, 18, 4.2, 0.2, 4.5, 2.1, -4.1, M.wall);
  floorG.traverse(function (o) { if (o.isMesh) o.castShadow = false; });

  /* 1. screw compressor ------------------------------------------------- */
  var pc = part('comp', 'Screw compressor SCR 25M', 'Blue and white rotary screw air compressor with a front panel carrying the maintenance schedule, a screen and emergency stop on the top, and a discharge port on the right side feeding the air receiver.', 0x1f5fb0);
  box(pc, 1.12, 0.14, 1.46, XC, 0.07, CZ, M.brown);
  box(pc, 1.06, 1.5, 1.4, XC, 0.89, CZ, M.white);
  plane(pc, 0.74, 1.18, compFront, XC + 0.06, 0.82, CZ + 0.702);
  box(pc, 0.07, 1.5, 0.02, XC - 0.45, 0.89, CZ + 0.705, M.white);
  var ctl = new THREE.Group(); ctl.position.set(XC, 1.78, CZ + 0.32); ctl.rotation.x = -0.28; pc.add(ctl);
  box(ctl, 1.06, 0.24, 0.55, 0, 0, 0, M.white);
  plane(ctl, 1.0, 0.22, compTop, 0, 0, 0.277);
  cyl(pc, 0.045, 0.045, 0.03, XC + 0.38, 1.76, CZ + 0.56, M.red, 'z', 16);
  box(pc, 0.02, 0.9, 1.0, XC - 0.535, 0.75, CZ + 0.05, M.dark);
  for (var gi = 0; gi < 12; gi++) box(pc, 0.03, 0.02, 0.9, XC - 0.54, 0.36 + gi * 0.07, CZ + 0.05, M.steel);
  cyl(pc, 0.06, 0.06, 0.14, XC + 0.58, 1.2, CZ, M.pipeBlue, 'x', 16);

  /* 2. air receiver ------------------------------------------------------ */
  var pr = part('recv', 'Air receiver tank', 'Vertical green compressed-air receiver with domed ends on three legs, a pressure gauge, a drain valve near the bottom and a safety valve on top. It buffers the compressor output before the dryer.', 0x1f5a35);
  cyl(pr, 0.5, 0.5, 1.9, XR, 1.35, CZ, M.green, 'y', 40);
  dome(pr, 0.5, XR, 2.3, CZ, M.green, false); dome(pr, 0.5, XR, 0.4, CZ, M.greenDark, true);
  ring(pr, 0.5, 0.014, XR, 2.3, CZ, M.greenDark, 'y'); ring(pr, 0.5, 0.014, XR, 0.4, CZ, M.greenDark, 'y');
  [0, 2.1, 4.2].forEach(function (a) { box(pr, 0.07, 0.4, 0.07, XR + Math.cos(a + 0.5) * 0.4, 0.2, CZ + Math.sin(a + 0.5) * 0.4, M.greenDark); });
  cyl(pr, 0.08, 0.08, 0.05, XR, 1.7, CZ + 0.5, M.chrome, 'z', 24);
  cyl(pr, 0.07, 0.07, 0.04, XR, 1.7, CZ + 0.53, M.white, 'z', 24);
  cyl(pr, 0.04, 0.04, 0.08, XR, 0.75, CZ + 0.52, M.dark, 'z', 12);
  cyl(pr, 0.03, 0.03, 0.14, XR, 2.52, CZ, M.steel, 'y', 12);
  cyl(pr, 0.045, 0.045, 0.1, XR + 0.0, 2.64, CZ - 0.1, M.orange, 'y', 12);
  plane(pr, 0.14, 0.18, stickerMat, XR + 0.12, 1.2, CZ + 0.495);
  cyl(pr, 0.05, 0.05, 0.2, XR - 0.5, 1.2, CZ, M.pipeBlue, 'x', 16);

  /* 3. dryer, in two groups: dryer and air piping/filters ------------------ */
  var pd = part('dryer', 'Compressed air dryer', 'Twin-tower desiccant dryer (SCR COMP) on a blue frame: two tall blue towers joined by a top manifold with a red handwheel valve, a gauge on each tower and a control box between them. Air passes through one tower while the other regenerates.', 0x1f4fa8);
  box(pd, 1.5, 0.1, 0.6, XD, 0.05, CZ, M.blueDark);
  [-0.3, 0.3].forEach(function (dx) {
    cyl(pd, 0.14, 0.14, 2.0, XD + dx, 1.4, CZ, M.blue, 'y', 28);
    dome(pd, 0.14, XD + dx, 2.4, CZ, M.blue, false, 0.55); dome(pd, 0.14, XD + dx, 0.4, CZ, M.blue, true, 0.55);
    cyl(pd, 0.16, 0.16, 0.05, XD + dx, 2.3, CZ, M.blueDark, 'y', 28);
    cyl(pd, 0.04, 0.04, 0.1, XD + dx, 0.28, CZ, M.steel, 'y', 12);
    cyl(pd, 0.065, 0.065, 0.04, XD + dx, 1.95, CZ + 0.15, M.chrome, 'z', 20);
    cyl(pd, 0.058, 0.058, 0.03, XD + dx, 1.95, CZ + 0.17, M.white, 'z', 20);
    box(pd, 0.08, 1.0, 0.34, XD + dx * 2.0 + (dx < 0 ? -0.04 : 0.04), 0.55, CZ, M.blue);
    ring(pd, 0.03, 0.01, XD + dx, 2.52, CZ, M.steel, 'y');
  });
  box(pd, 0.52, 0.5, 0.22, XD, 1.05, CZ + 0.08, M.cream);
  plane(pd, 0.46, 0.52, dryerBox, XD, 1.05, CZ + 0.192);
  box(pd, 0.7, 0.04, 0.3, XD, 0.78, CZ + 0.05, M.blueDark);
  box(pd, 0.7, 0.04, 0.3, XD, 1.3, CZ, M.blueDark);
  plane(pd, 0.14, 0.1, stickerMat, XD - 0.3, 1.2, CZ + 0.145);
  cyl(pd, 0.035, 0.035, 0.6, XD, 2.58, CZ, M.steel, 'x', 12);
  [-0.17, 0.17].forEach(function (dx) { ring(pd, 0.05, 0.015, XD + dx, 2.58, CZ, M.steel, 'x'); });
  cyl(pd, 0.012, 0.012, 0.14, XD, 2.65, CZ, M.chrome, 'y', 8);
  ring(pd, 0.06, 0.014, XD, 2.73, CZ, M.red, 'y');
  cyl(pd, 0.03, 0.03, 0.2, XD - 0.3, 0.2, CZ, M.pipeBlue, 'y', 12);
  cyl(pd, 0.03, 0.03, 0.2, XD + 0.3, 0.2, CZ, M.pipeBlue, 'y', 12);
  cyl(pd, 0.035, 0.035, 0.6, XD, 0.2, CZ + 0.08, M.pipeBlue, 'x', 12);

  /* 4. chiller ----------------------------------------------------------------- */
  var ph = part('chill', 'Water chiller', 'Red cabinet chiller with a filter window on the upper front panel, two pressure gauges, a digital temperature controller, an emergency stop and key switch. Supply and return pipes leave from the lower right side to the extruder cooling manifold.', 0x8a2a28);
  box(ph, 1.2, 2.4, 0.8, XH, 1.2, CZ, M.redCab);
  plane(ph, 1.16, 2.32, chillFront, XH, 1.2, CZ + 0.402);
  ring(ph, 0.07, 0.015, XH - 0.52, 2.44, CZ, M.steel, 'z'); ring(ph, 0.07, 0.015, XH + 0.52, 2.44, CZ, M.steel, 'z');
  box(ph, 1.24, 0.03, 0.84, XH, 2.41, CZ, M.redCab);
  cyl(ph, 0.09, 0.09, 0.08, XH - 0.6, 0.35, CZ + 0.2, M.insul, 'x', 16);
  cyl(ph, 0.09, 0.09, 0.08, XH - 0.6, 0.55, CZ + 0.0, M.insul, 'x', 16);

  /* 5. air piping and filters --------------------------------------------------------- */
  var pa = part('air', 'Air piping and filters', 'Blue compressed-air line. Compressor to receiver along the floor side, receiver up and over a first filter into the dryer, then dry air through a second filter and along the wall to a distribution pipe at the back of the extruder.', 0x2a6fd0);
  var air1 = pipe(pa, [[XC + 0.58, 1.2, CZ], [XR - 0.58, 1.2, CZ]], 0.04, M.pipeBlue);
  var air2 = pipe(pa, [[XR, 2.5, CZ], [XR, 2.7, CZ], [XD - 0.3, 2.7, CZ], [XD - 0.3, 2.5, CZ]], 0.04, M.pipeBlue);
  var air3 = pipe(pa, [[XD + 0.3, 2.5, CZ], [XD + 0.3, 2.7, CZ], [XD + 0.3, 2.7, -0.85], [XD + 0.3, 1.0, -0.85]], 0.04, M.pipeBlue);
  function filterAt(x, z) {
    box(pa, 0.2, 0.12, 0.12, x, 2.7, z, M.blueDark);
    cyl(pa, 0.07, 0.07, 0.3, x, 2.5, z, M.blue, 'y', 20);
    cyl(pa, 0.06, 0.06, 0.22, x, 2.25, z, M.glass, 'y', 20);
    cyl(pa, 0.02, 0.02, 0.1, x, 2.09, z, M.steel, 'y', 8);
    add(pa, new THREE.SphereGeometry(0.07, 14, 10), M.blueDark, x, 1.98, z);
  }
  filterAt(6.6, CZ); filterAt(XD + 0.3, -1.9);
  [1.5, 4.2, 6.6].forEach(function (x) { box(pa, 0.04, 0.14, 0.06, x, 2.78, CZ - 0.12, M.dark); });

  /* 6. chilled water piping --------------------------------------------------------------- */
  var pw = part('water', 'Chilled-water pipes', 'Two black insulated pipes from the chiller, supply and return, running along the floor in front of the extruder and rising to the cooling manifold under the barrel.', 0x1b1d1f);
  var w1 = pipe(pw, [[XH - 0.64, 0.55, CZ], [-0.9, 0.55, CZ], [-0.9, 0.12, -1.5], [-0.9, 0.12, 1.65], [6.7, 0.12, 1.65], [6.7, 0.6, 0.92]], 0.07, M.insul, 0.2);
  var w2 = pipe(pw, [[XH - 0.64, 0.35, CZ + 0.2], [-0.65, 0.35, CZ + 0.2], [-0.65, 0.12, -1.5], [-0.65, 0.12, 1.35], [6.4, 0.12, 1.35], [6.4, 0.6, 0.82]], 0.07, M.insul, 0.2);

  /* 7. extruder ---------------------------------------------------------------------------------- */
  var pe = part('extr', 'Extruder', 'Rubber extruder: a large white motor with a fan cover on a blue base with yellow plinths, a grey gearbox, a long white barrel with bolted flanges, a row of vacuum and heater units under it, a stainless control panel on a white boom, and a die head with eight outlets feeding the roller table.', 0xe9ebec);
  box(pe, 10.0, 0.3, 1.5, 4.9, 0.3, 0, M.blue);
  box(pe, 1.9, 0.12, 1.1, 1.2, 0.51, 0, M.yellow);
  cyl(pe, 0.5, 0.5, 1.5, 0.9, 1.05, 0, M.white, 'x', 36);
  for (var fi = 0; fi < 9; fi++) ring(pe, 0.5, 0.012, 0.25 + fi * 0.18, 1.05, 0, M.grey, 'x');
  var mg = plane(pe, 0.9, 0.9, grilleMat, 0.14, 1.05, 0); mg.rotation.y = -Math.PI / 2;
  cyl(pe, 0.52, 0.52, 0.2, 1.8, 1.05, 0, M.yellow, 'x', 36);
  box(pe, 1.3, 1.7, 1.1, 2.6, 1.3, 0, M.cream);
  box(pe, 0.3, 0.4, 0.25, 2.0, 2.35, 0.2, M.grey);
  cyl(pe, 0.025, 0.025, 0.55, 2.3, 2.3, -0.3, M.steel, 'y', 8);
  cyl(pe, 0.06, 0.06, 0.12, 2.3, 2.62, -0.3, M.red, 'y', 12);
  cyl(pe, 0.52, 0.52, 0.2, 3.35, 1.55, 0, M.white, 'x', 36);
  cyl(pe, 0.42, 0.42, 5.0, 5.8, 1.55, 0, M.white, 'x', 36);
  [4.4, 5.9, 7.3, 8.1].forEach(function (x) { cyl(pe, 0.57, 0.57, 0.12, x, 1.55, 0, M.white, 'x', 36); });
  for (var bi = 0; bi < 12; bi++) { var ba = bi / 12 * 6.283; cyl(pe, 0.02, 0.02, 0.05, 3.28, 1.55 + Math.cos(ba) * 0.46, Math.sin(ba) * 0.46, M.steel, 'x', 8); }
  cyl(pe, 0.53, 0.53, 0.6, 8.5, 1.55, 0, M.black, 'x', 32);
  var hubG = add(pe, new THREE.CylinderGeometry(0.5, 0.5, 0.5, 8), M.steel, 9.0, 1.55, 0); hubG.rotation.z = Math.PI / 2;
  box(pe, 9.2, 0.04, 0.06, 5.0, 1.12, 0.66, M.orange);
  for (var pi = 0; pi < 8; pi++) {
    var px = pi < 4 ? 3.75 + pi * 0.5 : 6.2 + (pi - 4) * 0.5;
    box(pe, 0.42, 0.62, 0.3, px, 0.8, 0.46, M.cream);
    box(pe, 0.1, 0.1, 0.02, px - 0.1, 1.0, 0.62, M.orange);
    var u = add(pe, new THREE.TorusGeometry(0.07, 0.016, 6, 14, Math.PI), M.black, px, 0.55, 0.62); u.rotation.z = Math.PI;
    cyl(pe, 0.03, 0.03, 0.09, px + 0.1, 1.2, 0.5, M.steel, 'y', 8);
    hose(pe, [[px + 0.1, 1.2, 0.5], [px + 0.15, 1.45, 0.62], [px + 0.05, 1.7, 0.38]], 0.016, M.black);
  }
  box(pe, 0.5, 0.35, 0.3, 5.8, 0.78, 0.4, M.dark);
  cyl(pe, 0.03, 0.03, 4.6, 5.8, 0.58, 0.8, M.chrome, 'x', 12);
  /* air distribution pipe at back */
  cyl(pe, 0.03, 0.03, 4.7, 5.75, 1.0, -0.85, M.pipeBlue, 'x', 12);
  [4.5, 6.0, 7.5].forEach(function (x) { cyl(pe, 0.025, 0.025, 0.35, x, 1.2, -0.85, M.pipeBlue, 'y', 10); box(pe, 0.12, 0.12, 0.1, x, 1.42, -0.85, M.dark); });
  /* head stand and control boom */
  [-0.7, 0.7].forEach(function (z) { box(pe, 0.08, 0.7, 0.08, 8.8, 0.8, z, M.blue); box(pe, 0.08, 0.7, 0.08, 9.6, 0.8, z, M.blue); });
  box(pe, 1.0, 0.06, 1.5, 9.2, 1.14, 0, M.blue);
  box(pe, 0.14, 2.6, 0.14, 7.6, 1.75, 0.85, M.white);
  box(pe, 2.7, 0.14, 0.14, 6.3, 3.0, 0.85, M.white);
  box(pe, 0.14, 0.3, 0.14, 4.95, 2.85, 0.85, M.white);
  box(pe, 0.85, 0.85, 0.25, 4.95, 2.35, 0.85, M.cream);
  plane(pe, 0.8, 0.8, extPanel, 4.95, 2.35, 0.978);
  box(pe, 0.05, 0.6, 0.05, 4.5, 2.35, 0.95, M.grey); box(pe, 0.05, 0.6, 0.05, 5.4, 2.35, 0.95, M.grey);
  /* die head and tubes */
  var dy = [], dz = [];
  for (var dk = 0; dk < 8; dk++) {
    var da = dk * Math.PI / 4, ty = 1.55 + Math.cos(da) * 0.62, tz = Math.sin(da) * 0.62;
    cyl(pe, 0.14, 0.14, 0.7, 9.1, ty, tz, M.steel, 'x', 20);
    cyl(pe, 0.15, 0.15, 0.06, 9.46, ty, tz, M.chrome, 'x', 20);
    cyl(pe, 0.045, 0.045, 0.07, 9.48, ty, tz, M.dark, 'x', 12);
    dy.push(ty); dz.push(tz);
  }
  for (var tk = 0; tk < 8; tk++) {
    var zf = -0.8 + tk * (1.6 / 7);
    hose(pe, [[9.48, dy[tk], dz[tk]], [10.1, dy[tk] * 0.55 + 0.5, dz[tk] * 0.9 + zf * 0.1], [11.0, 1.02, zf], [14.9, 1.02, zf]], 0.03, M.black);
  }
  for (var rk = 0; rk < 20; rk++) cyl(pe, 0.055, 0.055, 1.9, 10.6 + rk * 0.22, 0.93, 0, M.steel, 'z', 14);
  [-1.0, 1.0].forEach(function (z) { box(pe, 4.8, 0.1, 0.06, 12.8, 0.92, z, M.blue); [10.6, 12.6, 14.6].forEach(function (x) { box(pe, 0.07, 0.9, 0.07, x, 0.45, z, M.blue); }); });
  [10.6, 12.6, 14.6].forEach(function (x) { box(pe, 0.06, 0.06, 2.0, x, 0.1, 0, M.blue); });

  /* ---------- labels ---------- */
  var labels = [];
  function label(text, x, y, z, partKey, dy) {
    dy = dy || 1.0;
    var c = document.createElement('canvas'), g = c.getContext('2d');
    g.font = 'bold 34px Arial, sans-serif';
    var w = Math.ceil(g.measureText(text).width) + 36, h = 58; c.width = w; c.height = h;
    g.fillStyle = 'rgba(18,26,32,0.86)'; g.beginPath();
    g.moveTo(10, 0); g.arcTo(w, 0, w, h, 10); g.arcTo(w, h, 0, h, 10); g.arcTo(0, h, 0, 0, 10); g.arcTo(0, 0, w, 0, 10); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; g.stroke();
    g.font = 'bold 34px Arial, sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 2);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false, sizeAttenuation: false }));
    sp.center.set(0.5, 0); sp.position.set(x, y + dy, z);
    var sy = 0.026; sp.scale.set(sy * w / h, sy, 1); sp.renderOrder = 20; scene.add(sp);
    var ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, y, z), new THREE.Vector3(x, y + dy, z)]), M.wire);
    scene.add(ln); labels.push({ sp: sp, ln: ln, part: partKey });
  }
  label('Compressor SCR 25M', XC, 2.0, CZ, 'comp', 1.3);
  label('Air receiver tank', XR, 2.75, CZ, 'recv', 1.5);
  label('Compressed air dryer', XD, 2.8, CZ, 'dryer', 0.9);
  label('Water chiller', XH, 2.45, CZ, 'chill', 1.7);
  label('Air filter', 6.6, 2.8, CZ, 'air', 1.1);
  label('Air filter', XD + 0.3, 2.8, -1.9, 'air', 1.1);
  label('Compressed air line', 5.0, 1.0, -0.85, 'air', 1.2);
  label('Chilled-water pipes', 2.0, 0.15, 1.5, 'water', 0.9);
  label('Extruder motor', 0.9, 1.6, 0, 'extr', 1.6);
  label('Gearbox', 2.6, 2.15, 0, 'extr', 1.3);
  label('Barrel', 6.2, 2.1, 0, 'extr', 1.3);
  label('Control panel', 4.95, 2.8, 0.85, 'extr', 0.9);
  label('Die head, 8 outlets', 9.1, 2.3, 0, 'extr', 1.1);
  label('Roller table with tubes', 12.8, 1.1, 0, 'extr', 1.5);

  /* ---------- animated flow beads ---------- */
  var flowG = new THREE.Group(); scene.add(flowG);
  var beads = [];
  function beadsOn(path, r, col, spd) {
    var len = path.getLength(), n = Math.max(4, Math.round(len * 1.6));
    var m = new THREE.MeshBasicMaterial({ color: col });
    for (var i = 0; i < n; i++) {
      var b = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), m); flowG.add(b);
      beads.push({ m: b, path: path, f: i / n, spd: spd / len });
    }
  }
  beadsOn(air1, 0.052, 0xd8f4ff, 0.9); beadsOn(air2, 0.052, 0xd8f4ff, 0.9); beadsOn(air3, 0.052, 0xd8f4ff, 0.9);
  beadsOn(w1, 0.085, 0x7cc4ff, 1.0); beadsOn(w2, 0.085, 0xbfe4ff, 1.0);
  function updateFlow(dt) {
    beads.forEach(function (b) { b.f = (b.f + dt * b.spd) % 1; var pt = b.path.getPointAt(Math.min(b.f, 0.9995)); if (pt) b.m.position.copy(pt); });
  }

  /* ---------- state ---------- */
  var wire = false, selected = null, showLabels = true, showFlow = true;
  var ghost = track(new THREE.MeshBasicMaterial({ color: 0x8a959b, transparent: true, opacity: 0.12, depthWrite: false }));
  function refresh() {
    order.forEach(function (k) {
      var dim = selected && selected !== k;
      parts[k].group.traverse(function (o) { if (!o.isMesh) return; o.material = dim ? ghost : o.userData.orig; o.castShadow = !dim; });
    });
    allMats.forEach(function (m) { if (m.isLineBasicMaterial || m === ghost) return; m.wireframe = wire; });
    labels.forEach(function (l) { var v = showLabels && (!selected || l.part === selected); l.sp.visible = v; l.ln.visible = v; });
    flowG.visible = showFlow && (!selected || selected === 'air' || selected === 'water');
    var info = document.getElementById('info');
    if (selected) info.innerHTML = '<b>' + parts[selected].name + '</b> <span>' + parts[selected].desc + '</span>';
    else info.innerHTML = '<b>Whole area</b> <span>The four utility machines stand on the left side of the extruder. Pick one below to isolate it.</span>';
    document.querySelectorAll('#parts button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.key === selected)); });
  }
  var holder = document.getElementById('parts');
  order.forEach(function (k) {
    var b = document.createElement('button'); b.dataset.key = k; b.setAttribute('aria-pressed', 'false');
    var s = document.createElement('span'); s.className = 'swatch';
    s.style.background = '#' + ('000000' + parts[k].swatch.toString(16)).slice(-6); s.style.border = '1px solid rgba(128,128,128,.6)';
    b.appendChild(s); b.appendChild(document.createTextNode(parts[k].name));
    b.addEventListener('click', function () { selected = selected === k ? null : k; refresh(); });
    holder.appendChild(b);
  });

  /* ---------- views ---------- */
  var views = {
    iso:   { p: [10, 12, 16],       t: [4.5, 1.0, -1.0] },
    front: { p: [4.5, 7, 21],       t: [4.5, 1.0, -1.0] },
    top:   { p: [4.5, 40, 0.01],    t: [4.5, 0, -0.8] },
    util:  { p: [4.2, 8, 6],        t: [4.2, 1.3, -3.0] },
    comp:  { p: [3.4, 4, 1.2],      t: [XC, 1.0, CZ] },
    recv:  { p: [6.0, 4.2, 1.2],    t: [XR, 1.3, CZ] },
    dryer: { p: [8.2, 4.2, 1.2],    t: [XD, 1.4, CZ] },
    chill: { p: [1.0, 4, 1.2],      t: [XH, 1.3, CZ] },
    extr:  { p: [6, 5, 10],         t: [5, 1.3, 0] },
    head:  { p: [14, 3.2, 6],       t: [10, 1.3, 0] }
  };
  var tween = null;
  function goView(name) {
    var v = views[name];
    tween = { t: 0, fp: camera.position.clone(), tp: V(v.p), ft: controls.target.clone(), tt: V(v.t) };
  }
  document.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () { goView(b.dataset.view); }); });
  function toggle(id, fn) { var b = document.getElementById(id); b.addEventListener('click', function () { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); fn(on); }); }
  toggle('lab', function (on) { showLabels = on; refresh(); });
  toggle('flow', function (on) { showFlow = on; refresh(); });
  toggle('rot', function (on) { controls.autoRotate = on; });
  toggle('wire', function (on) { wire = on; refresh(); });

  camera.position.copy(V(views.iso.p)); controls.target.copy(V(views.iso.t)); controls.update();

  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 1 ? 52 : 34; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage); resize();

  updateFlow(0);
  var last = performance.now();
  function loop(now) {
    var dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!reduce && showFlow) updateFlow(dt);
    if (tween) {
      tween.t += dt / (reduce ? 0.01 : 1.0);
      var e = Math.min(tween.t, 1); e = e * e * (3 - 2 * e);
      camera.position.lerpVectors(tween.fp, tween.tp, e); controls.target.lerpVectors(tween.ft, tween.tt, e);
      if (tween.t >= 1) tween = null;
    }
    controls.update(); renderer.render(scene, camera); requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  refresh();
})();

},
/* ---- tube-line ---- */
tube: function (THREE, document, window, requestAnimationFrame, ResizeObserver, MutationObserver) {
(function () {
  var stage = document.getElementById('stage');
  var cs = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.insertBefore(renderer.domElement, stage.firstChild);
  var maxAniso = renderer.capabilities.getMaxAnisotropy();

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 400);
  var controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.minDistance = 2;
  controls.maxDistance = 130;
  controls.autoRotateSpeed = 0.8;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b767d, 1.0));
  var sun = new THREE.DirectionalLight(0xffffff, 0.9);
  sun.position.set(34, 36, 26);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  var sc = sun.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 130;
  sun.shadow.bias = -0.0004;
  sun.target.position.set(18, 0, -1);
  scene.add(sun); scene.add(sun.target);
  var fillL = new THREE.DirectionalLight(0xffffff, 0.35);
  fillL.position.set(-10, 8, -14);
  scene.add(fillL);

  var ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.2 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = 0.004; ground.receiveShadow = true;
  scene.add(ground);
  var grid = new THREE.GridHelper(120, 120, 0x888888, 0x888888);
  grid.position.set(18, 0.006, -1);
  grid.material.transparent = true; grid.material.opacity = 0.45;
  scene.add(grid);

  function applyTheme() {
    renderer.setClearColor(new THREE.Color(cs('--stage') || '#d9e0e4'), 1);
    grid.material.color.copy(new THREE.Color(cs('--grid') || '#b4bec4'));
  }
  applyTheme();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- materials and textures ---------- */
  var allMats = [];
  function track(m) { allMats.push(m); return m; }
  function mat(c, m, r) { return track(new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r })); }
  function ctex(w, h, draw, rep) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(c); t.anisotropy = maxAniso;
    if (rep) { t.wrapS = THREE.RepeatWrapping; t.repeat.set(rep, 1); }
    return t;
  }
  function tmat(t, r) { return track(new THREE.MeshStandardMaterial({ map: t, metalness: 0.05, roughness: r || 0.7 })); }

  var M = {
    frame: mat(0x1a1c1f, 0.3, 0.6),
    cyan: mat(0x1b93d1, 0.12, 0.6),
    blueO: mat(0x1d73bf, 0.12, 0.6),
    newBlue: mat(0x1158c4, 0.1, 0.28),
    blueDark: mat(0x174f8f, 0.2, 0.6),
    orange: mat(0xe5541e, 0.1, 0.5),
    yellow: mat(0xeab11d, 0.1, 0.5),
    steel: mat(0xa9b0b6, 0.3, 0.5),
    steelLight: mat(0xd0d5d8, 0.2, 0.55),
    chrome: mat(0xe2e5e7, 0.5, 0.3),
    dark: mat(0x1c1e20, 0.25, 0.6),
    tube: mat(0x14171a, 0.1, 0.55),
    belt: mat(0x2e8f43, 0, 0.8),
    cab: mat(0xc9cfd1, 0.1, 0.75),
    cabTop: mat(0xd6dadb, 0.1, 0.7),
    stain: mat(0xc3c8cc, 0.55, 0.35),
    stainDark: mat(0x9ba1a6, 0.5, 0.4),
    plastic: track(new THREE.MeshStandardMaterial({ color: 0xf2f6f8, metalness: 0, roughness: 0.4, transparent: true, opacity: 0.7 })),
    red: mat(0xb8261f, 0.15, 0.5),
    blueDrum: mat(0x2457c9, 0.1, 0.5),
    black: mat(0x15171a, 0.15, 0.6),
    kraftW: mat(0xa6845a, 0.02, 0.9),
    floor: mat(0x9ea3a5, 0.02, 0.95),
    pad: mat(0xb6b8ae, 0.02, 0.95),
    concrete: mat(0x858b8e, 0.02, 0.95),
    green: mat(0x2f6b3a, 0.15, 0.7),
    wire: track(new THREE.LineBasicMaterial({ color: 0x6f7a80 }))
  };

  var slotMat = tmat(ctex(64, 32, function (x, w, h) {
    x.fillStyle = '#e8ab1a'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#1b1b1b'; x.beginPath(); x.moveTo(27, 6); x.lineTo(37, 6); x.lineTo(37, 26); x.lineTo(27, 26); x.closePath(); x.fill();
  }, 52), 0.5);

  function selector(x, cx, cy) {
    x.fillStyle = '#0f0f10'; x.beginPath(); x.arc(cx, cy, 22, 0, 6.3); x.fill();
    x.strokeStyle = '#bfc3c4'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 10, cy - 14); x.stroke();
  }
  function headFace(pv, sv, inv, note) {
    return tmat(ctex(480, 340, function (x) {
      x.fillStyle = '#2b343b'; x.fillRect(0, 0, 480, 340);
      x.fillStyle = '#e8e8e8'; x.font = 'bold 20px Arial'; x.textAlign = 'center'; x.fillText('Heating', 370, 34);
      if (note) { x.fillStyle = '#e6e8e8'; x.fillRect(28, 22, 160, 118); x.fillStyle = '#9aa2a6'; for (var k = 0; k < 5; k++) x.fillRect(40, 40 + k * 20, 120, 4); }
      else { x.fillStyle = '#14181c'; x.fillRect(28, 22, 160, 118); x.fillStyle = '#394047'; x.fillRect(48, 70, 120, 26); }
      x.fillStyle = '#0d1114'; x.fillRect(28, 152, 160, 150);
      x.fillStyle = '#ff3b30'; x.font = 'bold 44px "Courier New", monospace'; x.fillText(inv, 108, 225);
      x.fillStyle = '#9aa4aa'; x.font = '12px Arial'; x.fillText('Start        Stop', 108, 292);
      x.fillStyle = '#111'; x.beginPath(); x.arc(250, 58, 20, 0, 6.3); x.fill();
      x.fillStyle = '#777'; x.beginPath(); x.arc(250, 58, 8, 0, 6.3); x.fill();
      x.shadowColor = '#ff3b30'; x.shadowBlur = 22; x.fillStyle = '#ff4a3a'; x.beginPath(); x.arc(250, 140, 24, 0, 6.3); x.fill(); x.shadowBlur = 0;
      x.fillStyle = '#dddddd'; x.font = '13px Arial'; x.fillText('Power Indicator', 250, 184);
      selector(x, 250, 245); x.fillStyle = '#dddddd'; x.fillText('Fan', 250, 288);
      x.fillStyle = '#0c0f12'; x.fillRect(300, 50, 140, 84);
      x.font = 'bold 36px "Courier New", monospace'; x.fillStyle = '#ff4034'; x.fillText(pv, 370, 88);
      x.fillStyle = '#38e060'; x.fillText(sv, 370, 124);
      selector(x, 370, 185);
      x.fillStyle = '#2fb24a'; x.beginPath(); x.arc(322, 250, 18, 0, 6.3); x.fill();
      x.fillStyle = '#d02a20'; x.beginPath(); x.arc(410, 250, 26, 0, 6.3); x.fill();
      x.fillStyle = '#dddddd'; x.font = '11px Arial'; x.fillText('Total Stop / Emergency Stop', 370, 296);
    }), 0.6);
  }
  function cabFace(a, b, ctrl) {
    return tmat(ctex(512, 480, function (x) {
      x.fillStyle = '#c9cfd1'; x.fillRect(0, 0, 512, 480);
      for (var i = 0; i < 90; i++) { x.fillStyle = 'rgba(120,125,120,' + Math.random() * 0.06 + ')'; x.beginPath(); x.arc(Math.random() * 512, Math.random() * 480, Math.random() * 30 + 6, 0, 6.3); x.fill(); }
      x.strokeStyle = '#7f878b'; x.lineWidth = 3; x.beginPath(); x.moveTo(300, 0); x.lineTo(300, 480); x.stroke();
      for (var g = 0; g < 4; g++) {
        x.fillStyle = '#e6e6e0'; x.fillRect(22 + g * 68, 95, 54, 54); x.strokeStyle = '#555'; x.lineWidth = 3; x.strokeRect(22 + g * 68, 95, 54, 54);
        x.strokeStyle = '#222'; x.lineWidth = 2; x.beginPath(); x.moveTo(49 + g * 68, 140); x.lineTo(40 + g * 68 + g * 4, 112); x.stroke();
      }
      if (ctrl) {
        [[330, a], [420, b]].forEach(function (c) {
          x.fillStyle = '#101417'; x.fillRect(c[0], 85, 72, 66);
          x.font = 'bold 22px "Courier New", monospace'; x.textAlign = 'center';
          x.fillStyle = '#ff4034'; x.fillText(c[1][0], c[0] + 36, 114); x.fillStyle = '#38e060'; x.fillText(c[1][1], c[0] + 36, 140);
        });
      }
      x.fillStyle = '#18191a'; x.fillRect(350, 330, 22, 80); x.fillStyle = '#3a3a3a'; x.fillRect(362, 340, 40, 12);
    }), 0.8);
  }
  function touchFace() {
    return tmat(ctex(400, 340, function (x) {
      x.fillStyle = '#ecece8'; x.fillRect(0, 0, 400, 340);
      x.fillStyle = '#666'; x.font = '11px Arial'; x.textAlign = 'center'; x.fillText('Nanjing Baishun Rubber & Plastic Machinery Co.,Ltd', 200, 26);
      x.fillStyle = '#20252b'; x.fillRect(30, 40, 340, 190);
      x.fillStyle = '#c9c1e8'; x.fillRect(42, 70, 70, 130);
      x.fillStyle = '#9fd04a'; x.fillRect(52, 104, 50, 26); x.fillStyle = '#d6423a'; x.fillRect(52, 150, 50, 26);
      var cols = ['#e8e2b0', '#e8e2b0', '#e8e2b0', '#e8e2b0'];
      for (var c = 0; c < 4; c++) {
        x.fillStyle = cols[c]; x.fillRect(124 + c * 61, 58, 54, 150);
        x.fillStyle = '#d9692d'; x.fillRect(124 + c * 61, 64, 54, 32);
        x.fillStyle = '#58c1d9'; x.fillRect(124 + c * 61, 178, 54, 22);
      }
      x.fillStyle = '#ddd'; x.font = '12px Arial'; x.fillText('Conveyor', 200, 54);
      x.fillStyle = '#f1f1ee'; x.beginPath(); x.arc(70, 285, 16, 0, 6.3); x.fill();
      x.fillStyle = '#b3262a'; x.beginPath(); x.arc(200, 285, 16, 0, 6.3); x.fill();
      x.fillStyle = '#c4282c'; x.beginPath(); x.arc(320, 285, 24, 0, 6.3); x.fill();
      x.fillStyle = '#555'; x.font = '10px Arial'; x.fillText('Power indication', 70, 320); x.fillText('Fault indication', 200, 320); x.fillText('Emergency stop', 320, 326);
    }), 0.5);
  }
  function printFace() {
    return tmat(ctex(460, 512, function (x) {
      x.fillStyle = '#d6d1c2'; x.fillRect(0, 0, 460, 512);
      x.fillStyle = '#f3f1e8'; x.fillRect(40, 40, 170, 220); x.fillStyle = '#c9a63a'; x.setLineDash([8, 6]); x.strokeStyle = '#c9a63a'; x.lineWidth = 3; x.strokeRect(50, 150, 150, 100); x.setLineDash([]);
      x.fillStyle = '#9a9a9a'; for (var k = 0; k < 4; k++) x.fillRect(60, 170 + k * 20, 120, 5);
      var lamps = [['#27b34a', 250], ['#ff7a1f', 320], ['#f2b01e', 390]];
      lamps.forEach(function (l) { x.shadowColor = l[0]; x.shadowBlur = 14; x.fillStyle = l[0]; x.beginPath(); x.arc(l[1], 75, 24, 0, 6.3); x.fill(); });
      x.shadowBlur = 0;
      x.fillStyle = '#7a1f1c'; x.beginPath(); x.arc(330, 170, 16, 0, 6.3); x.fill();
      x.fillStyle = '#15191d'; x.fillRect(140, 285, 190, 110); x.fillStyle = '#c7d0d6'; x.fillRect(150, 295, 170, 90);
      x.fillStyle = '#1b3b6a'; x.font = 'bold 11px Arial'; x.fillText('DELTA', 160, 310);
      x.fillStyle = '#d33a2f'; x.beginPath(); x.arc(250, 430, 22, 0, 6.3); x.fill();
      [['#2fa84a', 140], ['#2fa84a', 210], ['#d33a2f', 280]].forEach(function (b) { x.fillStyle = b[0]; x.beginPath(); x.arc(b[1] + 30, 482, 14, 0, 6.3); x.fill(); });
    }), 0.75);
  }
  function cutFace() {
    return tmat(ctex(420, 420, function (x) {
      x.fillStyle = '#cfd3d5'; x.fillRect(0, 0, 420, 420);
      x.fillStyle = '#14181c'; x.fillRect(70, 50, 280, 150); x.fillStyle = '#26466f'; x.fillRect(80, 60, 260, 130);
      x.fillStyle = '#d6dde2'; x.font = 'bold 18px Arial'; x.textAlign = 'center'; x.fillText('CUTTING', 210, 130);
      x.fillStyle = '#d33a2f'; x.beginPath(); x.arc(320, 290, 28, 0, 6.3); x.fill();
      [['#2fa84a', 80], ['#2fa84a', 150], ['#e8b81e', 220]].forEach(function (b) { x.fillStyle = b[0]; x.beginPath(); x.arc(b[1], 290, 20, 0, 6.3); x.fill(); });
      x.fillStyle = '#444'; x.font = '12px Arial'; x.fillText('Start       Auto       Stop', 150, 340);
    }), 0.75);
  }
  var boxMat = tmat(ctex(256, 160, function (x) {
    x.fillStyle = '#cba66a'; x.fillRect(0, 0, 256, 160);
    x.fillStyle = '#1d3f7a'; x.font = 'bold 36px Arial'; x.textAlign = 'center'; x.fillText('GULF-O-FLEX', 128, 70);
    x.fillStyle = '#b3431b'; x.font = 'bold 16px Arial'; x.fillText('RUBBER INSULATION TUBE', 128, 104);
    x.strokeStyle = '#9d7f45'; x.lineWidth = 3; x.strokeRect(8, 8, 240, 144);
  }), 0.9);

  /* ---------- builders ---------- */
  var parts = {}, order = [];
  function part(key, name, desc, swatch) {
    var g = new THREE.Group(); g.name = key; scene.add(g);
    parts[key] = { name: name, desc: desc, group: g, swatch: swatch };
    order.push(key); return g;
  }
  function add(g, geo, m, x, y, z) {
    var me = new THREE.Mesh(geo, m);
    me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true;
    me.userData.orig = m; g.add(me); return me;
  }
  function box(g, w, h, d, x, y, z, m) { return add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z); }
  function cyl(g, rt, rb, h, x, y, z, m, axis, seg) {
    var me = add(g, new THREE.CylinderGeometry(rt, rb, h, seg || 24), m, x, y, z);
    if (axis === 'x') me.rotation.z = Math.PI / 2;
    if (axis === 'z') me.rotation.x = Math.PI / 2;
    return me;
  }
  function plane(g, w, h, m, x, y, z) { var p = add(g, new THREE.PlaneGeometry(w, h), m, x, y, z); p.castShadow = false; return p; }
  function curveOf(pts) { return new THREE.CatmullRomCurve3(pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); })); }
  function tube(g, pts, r, m, seg) { return add(g, new THREE.TubeGeometry(curveOf(pts), seg || 60, r, 8, false), m, 0, 0, 0); }
  function ring(g, r, t, x, y, z, m, axis) {
    var me = add(g, new THREE.TorusGeometry(r, t, 8, 28), m, x, y, z);
    if (axis === 'x') me.rotation.y = Math.PI / 2;
    if (axis === 'y') me.rotation.x = Math.PI / 2;
    return me;
  }

  var OL = 5.5, TY = 1.23, TZ = [-0.5, -0.25, 0, 0.25, 0.5];
  var OX = [0, 6, 12, 18, 24];

  function ovenFrame(g, x0) {
    [x0 + 0.15, x0 + 1.9, x0 + 3.6, x0 + 5.35].forEach(function (x) { [-0.62, 0.62].forEach(function (z) { box(g, 0.12, 0.55, 0.12, x, 0.275, z, M.frame); }); });
    [-0.62, 0.62].forEach(function (z) { box(g, OL, 0.1, 0.1, x0 + 2.75, 0.5, z, M.frame); box(g, OL, 0.08, 0.08, x0 + 2.75, 0.08, z, M.frame); });
    [x0 + 0.15, x0 + 3.6].forEach(function (x) { box(g, 0.08, 0.08, 1.3, x, 0.08, 0, M.frame); });
  }
  function bearings(g, x0) {
    for (var i = 0; i < 20; i++) {
      var x = x0 + 0.35 + i * 0.24;
      cyl(g, 0.085, 0.085, 0.07, x, 0.98, 0.73, M.dark, 'z', 16);
      cyl(g, 0.03, 0.03, 0.1, x, 0.98, 0.76, M.steel, 'z', 10);
    }
  }
  function door(g, x, y, z, w, h, m, big) {
    box(g, w, h, 0.05, x, y, z, m);
    box(g, 0.1, 0.12, 0.06, x - w / 2 - 0.05, y + h * 0.3, z - 0.02, M.dark);
    box(g, 0.1, 0.12, 0.06, x - w / 2 - 0.05, y - h * 0.3, z - 0.02, M.dark);
    if (big) cyl(g, 0.035, 0.035, 0.22, x + w / 2 - 0.15, y, z + 0.08, M.chrome, 'x', 10);
    else box(g, 0.06, 0.05, 0.05, x + w / 2 - 0.08, y, z + 0.05, M.chrome);
  }
  function oldOven(g, x0, col, kind) {
    ovenFrame(g, x0);
    box(g, OL, 1.4, 1.4, x0 + 2.75, 1.25, 0, M[col]);
    box(g, OL + 0.02, 0.03, 1.42, x0 + 2.75, 1.6, 0, M.blueDark);
    box(g, OL + 0.02, 0.4, 1.42, x0 + 2.75, 0.8, 0, M[col]);
    bearings(g, x0);
    if (kind === 'pre') {
      door(g, x0 + 4.9, 1.55, 0.72, 0.5, 0.45, M.orange, false);
      door(g, x0 + 3.9, 1.55, 0.72, 0.5, 0.45, M.orange, false);
      cyl(g, 0.06, 0.06, 0.55, x0 + 5.25, 1.2, 0.85, M.stainDark);
      cyl(g, 0.04, 0.04, 0.5, x0 + 5.25, 1.2, 0.85, M.tube);
      cyl(g, 0.012, 0.012, 0.6, x0 + 5.25, 0.55, 0.85, M.chrome);
      box(g, 0.2, 0.2, 0.18, x0 + 5.25, 0.2, 0.85, M.dark);
      tube(g, [[x0 + 5.05, 1.5, 0.8], [x0 + 4.6, 0.9, 0.95], [x0 + 3.5, 0.5, 0.98]], 0.012, M.orange);
      tube(g, [[x0 + 4.2, 2.0, 0.74], [x0 + 4.0, 1.1, 0.9], [x0 + 3.9, 0.15, 0.95]], 0.03, M.tube);
    } else {
      door(g, x0 + 1.0, 1.55, 0.72, 1.0, 0.62, M.orange, true);
      door(g, x0 + 3.6, 1.55, 0.72, 0.6, 0.45, M.orange, false);
    }
  }
  function newOven(g, x0, idx) {
    ovenFrame(g, x0);
    box(g, OL, 1.4, 1.4, x0 + 2.75, 1.25, 0, M.newBlue);
    box(g, 2.6, 0.75, 1.1, x0 + 1.4, 2.32, 0, M.newBlue);
    box(g, 2.62, 0.07, 0.07, x0 + 1.4, 2.7, 0.56, M.yellow);
    box(g, 1.6, 0.45, 1.0, x0 + 3.9, 2.18, 0, M.newBlue);
    box(g, 1.62, 0.06, 0.06, x0 + 3.9, 2.4, 0.5, M.yellow);
    plane(g, OL, 0.2, slotMat, x0 + 2.75, 1.05, 0.711);
    door(g, x0 + 1.0, 1.55, 0.72, 1.0, 0.6, M.orange, true);
    door(g, x0 + 1.0, 0.8, 0.72, 1.0, 0.4, M.yellow, false);
    door(g, x0 + 3.9, 1.55, 0.72, 0.55, 0.45, M.orange, true);
    door(g, x0 + 3.9, 0.8, 0.72, 0.55, 0.35, M.yellow, false);
    box(g, OL, 0.18, 0.02, x0 + 2.75, 0.62, 0.71, M.newBlue);
    if (idx === 3) {
      [-0.2, 0.2].forEach(function (dz) { cyl(g, 0.025, 0.025, 2.9, x0 + 2.4 + dz * 0.5, 1.45, 0.85 + dz * 0.5, M.yellow); });
      for (var r = 0; r < 8; r++) box(g, 0.4, 0.03, 0.03, x0 + 2.4, 0.3 + r * 0.33, 0.85, M.yellow);
      cyl(g, 0.055, 0.055, 1.9, x0 - 0.1, 0.95, 0.9, M.orange);
      cyl(g, 0.06, 0.06, 0.1, x0 - 0.1, 1.5, 0.9, M.orange);
      box(g, 0.07, 0.03, 0.2, x0 - 0.2, 1.52, 0.97, M.blueDrum);
      cyl(g, 0.09, 0.09, 0.12, x0 - 0.1, 0.06, 0.9, M.stain);
    }
  }

  /* 1. mixing mill ----------------------------------------------------- */
  var mm = part('mill', 'Mixing mill', 'Open two-roll mill at the start of the line with a motor, gearbox and orange coupling guard, feeding a short belt into the first oven.', 0x2a82cc);
  box(mm, 7.2, 0.22, 1.7, -7.0, 0.11, 0, M.blueDark);
  box(mm, 0.45, 1.8, 1.2, -6.1, 1.1, 0, M.blueO);
  box(mm, 0.5, 1.6, 1.2, -4.5, 1.0, 0, M.blueO);
  [-0.29, 0.29].forEach(function (z) { cyl(mm, 0.28, 0.28, 1.4, -5.3, 0.95, z, M.chrome, 'x', 32); });
  box(mm, 1.2, 1.4, 1.1, -8.3, 0.9, 0, M.blueO);
  cyl(mm, 0.45, 0.45, 1.1, -9.7, 0.95, 0, M.blueDark, 'x', 28);
  add(mm, new THREE.CylinderGeometry(0.42, 0.42, 0.55, 6), M.orange, -7.3, 0.95, 0).rotation.z = Math.PI / 2;
  box(mm, 3.6, 0.06, 0.9, -2.1, 1.17, 0, M.dark);
  [-3.7, -2.1, -0.5].forEach(function (x) { [-0.4, 0.4].forEach(function (z) { box(mm, 0.07, 1.15, 0.07, x, 0.58, z, M.frame); }); });
  cyl(mm, 0.07, 0.07, 1.0, -3.9, 1.2, 0, M.chrome, 'z', 12);

  /* 2-4. ovens --------------------------------------------------------- */
  var o1 = part('oven1', 'Oven 1 · Preheater', 'Cyan-blue preheater with a row of bearing blocks along the front, small orange doors near the exit, a white air cylinder with an orange hose and black conduit.', 0x1b93d1);
  oldOven(o1, OX[0], 'cyan', 'pre');
  var o23 = part('oven23', 'Ovens 2–3 · Blowing ovens', 'Two darker blue ovens with large orange doors, hinge blocks and a row of roller bearings along the front.', 0x1d73bf);
  oldOven(o23, OX[1], 'blueO', 'blow');
  oldOven(o23, OX[2], 'blueO', 'blow');
  var o45 = part('oven45', 'Ovens 4–5 · New blue ovens', 'Glossy new ovens with stepped blower boxes on top, orange and yellow doors with latches, a yellow slotted duct strip, a yellow ladder, an orange drain pipe with blue valve and an extinguisher.', 0x1158c4);
  newOven(o45, OX[3], 3);
  newOven(o45, OX[4], 4);
  cyl(o45, 0.1, 0.1, 0.55, 22.6, 0.28, 1.5, M.red);
  cyl(o45, 0.04, 0.04, 0.1, 22.6, 0.6, 1.5, M.black);
  [5.75, 11.75, 17.75, 23.75].forEach(function (x, i) { box(i < 2 ? o23 : (i === 2 ? o45 : o45), 0.55, 0.6, 0.85, x, 1.22, 0, M.dark); });

  /* 5. oven panels ----------------------------------------------------- */
  var op = part('opanels', 'Oven panels (1–5)', 'One panel per oven on the right-hand end at the front. Ovens 1–3 have grey cabinets with a tilted heating head and meters; ovens 4–5 have plastic-wrapped pedestal touch screens.', 0xcdd0ce);
  var heads = [['119.4', '119.5', '7.90', true], ['132.0', '132.0', '6.80', false], ['129.4', '129.0', '84', true]];
  var cabCtl = [null, ['124.4', '116.7'], ['128.2', '120.9']];
  [0, 1, 2].forEach(function (i) {
    var px = OX[i] + 4.6, pz = 1.55;
    box(op, 1.0, 0.95, 0.55, px, 0.475, pz, M.cab);
    box(op, 1.06, 0.06, 0.6, px, 0.98, pz, M.cabTop);
    var cf = cabCtl[i] ? cabFace([cabCtl[i][0], '191.8'], [cabCtl[i][1], '184.1'], true) : cabFace(['', ''], ['', ''], false);
    plane(op, 0.94, 0.88, cf, px, 0.5, pz + 0.277);
    var hg = new THREE.Group(); hg.position.set(px - 0.15, 1.32, pz); hg.rotation.x = -0.28; op.add(hg);
    box(hg, 0.68, 0.46, 0.26, 0, 0, 0, M.cabTop);
    plane(hg, 0.62, 0.44, headFace(heads[i][0], heads[i][1], heads[i][2], heads[i][3]), 0, 0, 0.131);
    box(hg, 0.04, 0.2, 0.04, 0.37, 0.05, 0, M.stainDark);
    box(op, 0.3, 0.04, 0.3, px - 0.15, 1.03, pz, M.steel);
  });
  [3, 4].forEach(function (i) {
    var px = OX[i] + 4.6, pz = 1.45;
    box(op, 0.5, 0.95, 0.35, px, 0.5, pz, M.stainDark);
    box(op, 0.58, 0.06, 0.42, px, 0.02, pz, M.stain);
    box(op, 0.56, 1.0, 0.42, px, 0.5, pz, M.plastic);
    var hg = new THREE.Group(); hg.position.set(px, 1.2, pz); hg.rotation.x = -0.42; op.add(hg);
    box(hg, 0.78, 0.62, 0.12, 0, 0, 0, M.cabTop);
    plane(hg, 0.72, 0.6, touchFace(), 0, 0, 0.062);
    box(hg, 0.84, 0.68, 0.16, 0, 0, 0, M.plastic);
  });

  /* 6. take-off belt and tubes ------------------------------------------ */
  var bl = part('belt', 'Take-off belt and tubes', 'Green belt with yellow edge stripes on a blue frame carrying the five black tubes out of oven 5. The tubes run continuously from the mill feed belt through all five ovens.', 0x2e8f43);
  box(bl, 10.4, 0.04, 1.5, 34.7, 1.18, 0, M.belt);
  [-0.55, 0.55].forEach(function (z) { box(bl, 10.4, 0.004, 0.05, 34.7, 1.202, z, M.yellow); });
  [-0.8, 0.8].forEach(function (z) { box(bl, 10.4, 0.14, 0.08, 34.7, 1.05, z, M.blueO); });
  for (var lx = 30; lx <= 39.5; lx += 1.9) { [-0.8, 0.8].forEach(function (z) { box(bl, 0.08, 1.0, 0.08, lx, 0.5, z, M.blueO); }); box(bl, 0.06, 0.06, 1.6, lx, 0.15, 0, M.blueO); }
  cyl(bl, 0.08, 0.08, 1.55, 29.6, 1.12, 0, M.steel, 'z', 12);
  TZ.forEach(function (z) {
    var sag = (z * 3);
    tube(bl, [[-3.8, TY, z], [10, TY, z], [29, TY, z], [33, TY, z + sag * 0.02], [38.6, TY, z]], 0.032, M.tube, 120);
  });

  /* 7. printing --------------------------------------------------------- */
  var pr = part('print', 'Printing machine, panel and sensor', 'Gantry over the green belt with a stainless print head on a rail and corrugated hose, a Hitachi inkjet unit on a table, a photo sensor on a bracket and the print machine panel on a stand.', 0xd6d1c2);
  [-1.0, 1.0].forEach(function (z) { box(pr, 0.12, 1.0, 0.12, 33.2, 1.7, z, M.blueO); box(pr, 0.5, 0.06, 0.2, 33.2, 1.2, z, M.blueO); });
  cyl(pr, 0.035, 0.035, 2.1, 33.2, 2.15, 0, M.chrome, 'z', 12);
  box(pr, 0.2, 0.26, 0.16, 33.2, 2.0, 0.1, M.stain);
  box(pr, 0.1, 0.42, 0.1, 33.2, 1.64, 0.1, M.stain);
  cyl(pr, 0.02, 0.02, 0.06, 33.2, 1.4, 0.1, M.dark);
  tube(pr, [[33.2, 2.15, 0.1], [33.45, 2.7, -0.2], [33.7, 2.75, -0.7], [33.5, 2.4, -1.0]], 0.03, M.dark);
  box(pr, 0.06, 0.55, 0.06, 32.0, 1.5, 0.95, M.stainDark);
  box(pr, 0.2, 0.05, 0.05, 32.1, 1.3, 0.95, M.stainDark);
  cyl(pr, 0.032, 0.032, 0.12, 32.2, 1.3, 0.95, M.red, 'z', 14);
  tube(pr, [[32.0, 1.7, 0.95], [31.9, 1.9, 1.3], [32.6, 1.7, 1.9]], 0.01, M.dark);
  [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]].forEach(function (p) { box(pr, 0.04, 0.8, 0.04, 33.6 + p[0], 0.4, 2.0 + p[1], M.black); });
  box(pr, 0.95, 0.05, 0.65, 33.6, 0.82, 2.0, M.black);
  box(pr, 0.78, 0.52, 0.52, 33.5, 1.1, 2.0, M.stain);
  var scr = box(pr, 0.72, 0.38, 0.08, 33.5, 1.5, 1.82, M.dark); scr.rotation.x = -0.4;
  box(pr, 0.3, 0.12, 0.02, 33.4, 1.0, 1.77, M.stainDark);
  tube(pr, [[33.3, 1.2, 1.78], [33.25, 1.15, 1.2], [33.2, 1.45, 0.3]], 0.012, M.tube);
  [34.95, 35.55].forEach(function (x) { box(pr, 0.06, 1.15, 0.06, x, 0.58, 1.9, M.steelLight); });
  box(pr, 0.9, 0.06, 0.06, 35.25, 0.1, 1.9, M.steelLight);
  box(pr, 0.95, 1.0, 0.35, 35.25, 1.7, 1.9, M.cab);
  plane(pr, 0.9, 0.99, printFace(), 35.25, 1.7, 2.078);
  box(pr, 0.4, 0.5, 0.2, 36.0, 1.9, 1.9, M.cab);
  box(pr, 0.2, 0.12, 0.02, 36.0, 2.0, 2.01, M.black);
  cyl(pr, 0.05, 0.05, 0.02, 36.0, 1.82, 2.01, M.red, 'z', 12);

  /* 8. cutting ----------------------------------------------------------- */
  var ct = part('cut', 'Cutting machine and panel', 'Blue portal frame over the belt with a rail, a sliding blade carriage, a hold-down bar and a cutting plate, plus the cutting machine panel on a stand.', 0x2a82cc);
  [-1.0, 1.0].forEach(function (z) { box(ct, 0.15, 1.9, 0.15, 38.3, 0.95, z, M.blueO); });
  box(ct, 0.22, 0.24, 2.3, 38.3, 1.95, 0, M.blueO);
  cyl(ct, 0.025, 0.025, 2.0, 38.3, 1.65, 0, M.chrome, 'z', 10);
  box(ct, 0.34, 0.3, 0.3, 38.3, 1.65, 0.1, M.stain);
  box(ct, 0.4, 0.28, 0.34, 38.3, 1.92, 0.1, M.dark);
  cyl(ct, 0.28, 0.28, 0.015, 38.3, 1.36, 0.1, M.chrome, 'x', 40);
  cyl(ct, 0.06, 0.06, 0.05, 38.3, 1.36, 0.1, M.dark, 'x', 12);
  box(ct, 0.14, 0.3, 0.5, 38.22, 1.52, 0.1, M.red);
  box(ct, 0.12, 0.08, 1.5, 37.95, 1.34, 0, M.dark);
  box(ct, 0.6, 0.03, 1.5, 38.3, 1.19, 0, M.steel);
  [39.7, 40.3].forEach(function (x) { box(ct, 0.06, 1.15, 0.06, x, 0.58, 1.9, M.steelLight); });
  box(ct, 0.9, 0.06, 0.06, 40.0, 0.1, 1.9, M.steelLight);
  box(ct, 0.75, 0.85, 0.3, 40.0, 1.55, 1.9, M.cab);
  plane(ct, 0.7, 0.84, cutFace(), 40.0, 1.55, 2.053);
  [0.5, 0.25, 0, -0.25, -0.5].forEach(function (z) { cyl(ct, 0.03, 0.03, 1.2, 39.6, TY, z, M.tube, 'x', 12); cyl(ct, 0.03, 0.03, 1.2, 41.0, TY, z, M.tube, 'x', 12); });
  box(ct, 2.5, 0.04, 1.2, 40.45, 1.18, 0, M.belt);
  [-0.55, 0.55].forEach(function (z) { box(ct, 2.5, 0.14, 0.08, 40.45, 1.05, z + (z > 0 ? 0.25 : -0.25), M.blueO); });
  [39.3, 41.6].forEach(function (x) { [-0.8, 0.8].forEach(function (z) { box(ct, 0.08, 1.0, 0.08, x, 0.5, z, M.blueO); }); });

  /* 9. final product ----------------------------------------------------- */
  var pd = part('product', 'Final product', 'Cut tubes stacked and packed in printed Gulf-O-Flex rubber insulation tube cartons on a wooden pallet.', 0xcba66a);
  box(pd, 1.5, 0.12, 1.1, 43.0, 0.06, 1.8, M.kraftW);
  [[42.6, 1.55], [43.4, 1.55], [42.6, 2.05], [43.4, 2.05]].forEach(function (p) { add(pd, new THREE.BoxGeometry(0.72, 0.42, 0.46), boxMat, p[0], 0.33, p[1]); });
  [[42.6, 1.8], [43.4, 1.8]].forEach(function (p) { add(pd, new THREE.BoxGeometry(0.72, 0.42, 0.46), boxMat, p[0], 0.75, p[1]); });
  add(pd, new THREE.BoxGeometry(0.72, 0.42, 0.46), boxMat, 43.0, 1.17, 1.8);
  for (var cr = 0; cr < 6; cr++) cyl(pd, 0.035, 0.035, 1.2, 41.9, 0.9, 0.7 + cr * 0.0, M.tube, 'x', 10).position.set(42.8, 0.2 + (cr % 3) * 0.07, -0.6 + cr * 0.0 - 0.15 * 0 + (cr > 2 ? 0.07 : 0) + ((cr % 3) - 1) * 0.07);

  /* 10. scrubber and duct ------------------------------------------------ */
  var sb = part('scrub', 'Scrubber and exhaust duct', 'Duct leaves the top of oven 5, runs back and drops into a stainless scrubber box with a hopper bottom under a flat canopy. A damper duct leads to a second box. Residue and hazards settle into the hopper and a bin below.', 0xc3c8cc);
  box(sb, 0.55, 1.15, 0.55, 27.8, 2.95, 0, M.stain);
  box(sb, 0.55, 0.55, 5.9, 27.8, 3.5, -2.75, M.stain);
  box(sb, 0.55, 0.7, 0.55, 27.8, 3.2, -5.6, M.stain);
  box(sb, 0.62, 0.06, 0.62, 27.8, 2.45, 0, M.stainDark);
  box(sb, 2.4, 1.4, 1.5, 27.8, 2.2, -5.6, M.stain);
  var hop = new THREE.CylinderGeometry(1.2, 0.2, 1.0, 4, 1); hop.rotateY(Math.PI / 4);
  var hm = add(sb, hop, M.stain, 27.8, 1.0, -5.6); hm.scale.z = 0.62;
  cyl(sb, 0.08, 0.08, 0.2, 27.8, 0.4, -5.6, M.stainDark);
  box(sb, 0.7, 0.3, 0.55, 27.8, 0.15, -5.6, M.black);
  [[-1.15, -0.7], [1.15, -0.7], [-1.15, 0.7], [1.15, 0.7]].forEach(function (p) { box(sb, 0.07, 1.5, 0.07, 27.8 + p[0], 0.75, -5.6 + p[1], M.stainDark); box(sb, 0.07, 1.5, 0.07, 27.8 + p[0], 3.45, -5.6 + p[1], M.stainDark).scale.y = 0.9; });
  box(sb, 3.4, 0.05, 2.7, 27.8, 4.15, -5.6, M.stainDark);
  [[-1.15, -0.7], [1.15, 0.7]].forEach(function (p) { box(sb, 0.04, 0.55, 0.04, 27.8 + p[0], 4.0, -5.6 + p[1] * 0.6, M.stainDark); });
  [[-1.0, 0.5], [1.0, 0.5]].forEach(function (p) { box(sb, 0.06, 0.2, 0.06, 27.8 + p[0], 1.55, -5.6 + p[1] - 0.5, M.stainDark); });
  [[-0.55, -0.5], [0.55, -0.5], [-0.55, 0.5], [0.55, 0.5]].forEach(function (p) { box(sb, 0.07, 1.5, 0.07, 31.0 + p[0], 0.75, -5.6 + p[1], M.stainDark); });
  box(sb, 1.3, 1.2, 1.4, 31.0, 2.1, -5.6, M.stain);
  cyl(sb, 0.33, 0.33, 1.4, 29.7, 2.2, -5.6, M.stain, 'x');
  ring(sb, 0.34, 0.03, 29.1, 2.2, -5.6, M.stainDark, 'x'); ring(sb, 0.34, 0.03, 30.3, 2.2, -5.6, M.stainDark, 'x');
  var dh = box(sb, 0.05, 0.05, 0.55, 29.5, 2.2, -5.1, M.stainDark); dh.rotation.y = 0.4;
  cyl(sb, 0.38, 0.38, 1.4, 32.35, 2.2, -5.6, M.stain, 'x');
  ring(sb, 0.4, 0.03, 31.7, 2.2, -5.6, M.stainDark, 'x');

  /* 11. blower and natural air intake ------------------------------------ */
  var bw = part('blower', 'Blower and natural air intake', 'Round bolted blower casing on a steel A-frame stand with a rectangular outlet duct that bends into the chimney, and an angled open pipe underneath that draws natural air in, with a green bucket below.', 0xc3c8cc);
  cyl(bw, 0.9, 0.9, 0.75, 33.6, 2.2, -5.6, M.stain, 'x', 40);
  cyl(bw, 0.62, 0.62, 0.05, 33.1, 2.2, -5.6, M.stainDark, 'x', 32);
  for (var bi = 0; bi < 12; bi++) { var ba = bi / 12 * Math.PI * 2; cyl(bw, 0.02, 0.02, 0.05, 33.05, 2.2 + Math.cos(ba) * 0.55, -5.6 + Math.sin(ba) * 0.55, M.dark, 'x', 8); }
  [[-0.7, -0.5], [-0.7, 0.5], [0.7, -0.5], [0.7, 0.5]].forEach(function (p) { box(bw, 0.07, 1.35, 0.07, 33.6 + p[0] * 0.8, 0.68, -5.6 + p[1], M.stainDark); });
  box(bw, 1.5, 0.06, 1.2, 33.6, 1.32, -5.6, M.stainDark);
  box(bw, 0.7, 1.2, 0.55, 34.0, 3.3, -5.6, M.stain);
  box(bw, 0.7, 0.7, 0.55, 34.0, 4.3, -5.6, M.stain);
  var ang = Math.atan2(1.3, 1.9);
  var ad = box(bw, 2.5, 0.6, 0.55, 35.0, 4.85, -5.6, M.stain); ad.rotation.z = ang;
  ring(bw, 0.62, 0.03, 36.0, 5.3, -5.6, M.stainDark, 'x');
  tube(bw, [[33.4, 1.45, -5.3], [33.0, 1.0, -4.9], [32.4, 0.5, -4.5]], 0.3, M.stain, 30);
  ring(bw, 0.32, 0.03, 32.5, 0.58, -4.55, M.stainDark, 'y');
  cyl(bw, 0.24, 0.2, 0.4, 32.2, 0.2, -4.4, M.green, 'y', 20);
  cyl(bw, 0.015, 0.015, 0.55, 33.1, 0.75, -4.9, M.stainDark);

  /* 12. chimney ----------------------------------------------------------- */
  var ch = part('chimney', 'Chimney (connected to oven 5)', 'Tall stainless chimney with flanged joints and steel guy wires, fed from the oven 5 exhaust through the scrubber and blower. Smoke leaves at the top.', 0x9ba1a6);
  box(ch, 1.6, 0.4, 1.6, 36.4, 0.2, -5.8, M.concrete);
  cyl(ch, 0.55, 0.55, 12.4, 36.4, 6.6, -5.8, M.stain, 'y', 36);
  for (var fl = 1; fl <= 11; fl++) ring(ch, 0.6, 0.04, 36.4, 0.4 + fl * 1.1, -5.8, M.stainDark, 'y');
  cyl(ch, 0.6, 0.55, 0.15, 36.4, 12.85, -5.8, M.stainDark, 'y', 36);
  [[33.2, -9.8], [39.6, -9.8], [36.4, -1.8]].forEach(function (p) { tube(ch, [[36.4, 9.6, -5.8], [p[0], 0.05, p[1]]], 0.012, M.dark, 2); });

  /* 13. cooling system ---------------------------------------------------- */
  var cl = part('cooling', 'Cooling system for chimney', 'Black perforated shower tank on a steel frame above a black water tank with a blue drum beside it. Blue pipes carry cooling water to the scrubber spray and to a spray ring around the chimney base.', 0x15171a);
  [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]].forEach(function (p) { box(cl, 0.06, 2.5, 0.06, 23.0 + p[0], 1.25, -7.4 + p[1], M.stainDark); });
  box(cl, 1.8, 0.05, 1.8, 23.0, 2.2, -7.4, M.stainDark);
  cyl(cl, 0.75, 0.75, 1.3, 23.0, 2.9, -7.4, M.black, 'y', 36);
  cyl(cl, 0.78, 0.78, 0.06, 23.0, 3.58, -7.4, M.black, 'y', 36);
  for (var hr = 0; hr < 4; hr++) for (var hc = 0; hc < 3; hc++) cyl(cl, 0.04, 0.04, 0.04, 22.7 + hc * 0.3, 2.45 + hr * 0.18, -6.67 - Math.abs(hc - 1) * 0.02, M.dark, 'z', 10);
  cyl(cl, 0.6, 0.6, 1.5, 23.0, 0.8, -7.4, M.black, 'y', 32);
  add(cl, new THREE.SphereGeometry(0.6, 20, 8, 0, 6.3, 0, 1.2), M.black, 23.0, 1.55, -7.4);
  cyl(cl, 0.3, 0.3, 0.9, 24.9, 0.45, -6.8, M.blueDrum, 'y', 24);
  tube(cl, [[23.6, 2.7, -7.0], [25.0, 3.8, -6.8], [26.8, 3.6, -6.3], [27.2, 3.1, -5.9]], 0.04, M.blueDrum);
  tube(cl, [[23.6, 0.3, -6.7], [28.0, 0.15, -7.8], [34.0, 0.15, -7.6], [35.55, 1.2, -6.4]], 0.04, M.blueDrum, 80);
  ring(cl, 0.62, 0.035, 36.4, 1.7, -5.8, M.blueDrum, 'y');

  /* indoor floor and outdoor pad */
  var floorG = part('floor', 'Floor', '', 0x9ea3a5);
  box(floorG, 58, 0.1, 9.4, 17.5, -0.05, 0.7, M.floor);
  box(floorG, 26, 0.1, 8, 29.5, -0.05, -8.0, M.pad);
  delete parts.floor; order.pop();
  floorG.traverse(function (o) { if (o.isMesh) { o.userData.orig = o.material; o.castShadow = false; } });

  /* ---------- labels ---------- */
  var labels = [];
  function label(text, x, y, z, partKey, dy) {
    dy = dy || 1.2;
    var c = document.createElement('canvas'), g = c.getContext('2d');
    g.font = 'bold 34px Arial, sans-serif';
    var w = Math.ceil(g.measureText(text).width) + 36, h = 58;
    c.width = w; c.height = h;
    g.fillStyle = 'rgba(18,26,32,0.86)'; g.beginPath();
    g.moveTo(10, 0); g.arcTo(w, 0, w, h, 10); g.arcTo(w, h, 0, h, 10); g.arcTo(0, h, 0, 0, 10); g.arcTo(0, 0, w, 0, 10); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; g.stroke();
    g.font = 'bold 34px Arial, sans-serif'; g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 2);
    var tx = new THREE.CanvasTexture(c);
    var sm = new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false, sizeAttenuation: false });
    var sp = new THREE.Sprite(sm);
    sp.center.set(0.5, 0);
    sp.position.set(x, y + dy, z);
    var sy = 0.026; sp.scale.set(sy * w / h, sy, 1);
    sp.renderOrder = 20;
    scene.add(sp);
    var geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, y, z), new THREE.Vector3(x, y + dy, z)]);
    var ln = new THREE.Line(geo, M.wire);
    scene.add(ln);
    labels.push({ sp: sp, ln: ln, part: partKey });
  }
  label('Mixing mill', -6.6, 2.2, 0, 'mill', 1.6);
  label('Oven 1 · Preheater', 2.75, 2.0, 0, 'oven1', 1.6);
  label('Oven 2 · Blowing oven', 8.75, 2.0, 0, 'oven23', 1.6);
  label('Oven 3 · Blowing oven', 14.75, 2.0, 0, 'oven23', 1.6);
  label('Oven 4 · New blue oven', 20.75, 2.75, 0, 'oven45', 1.6);
  label('Oven 5 · New blue oven', 26.75, 2.75, 0, 'oven45', 1.6);
  label('Oven 1 panel', 4.45, 1.6, 1.55, 'opanels', 1.0);
  label('Oven 2 panel', 10.45, 1.6, 1.55, 'opanels', 1.0);
  label('Oven 3 panel', 16.45, 1.6, 1.55, 'opanels', 1.0);
  label('Last 2 ovens panel (oven 4)', 22.6, 1.6, 1.45, 'opanels', 1.0);
  label('Last 2 ovens panel (oven 5)', 28.6, 1.6, 1.45, 'opanels', 1.0);
  label('Pipes come out after oven 5', 31.0, 1.3, 0, 'belt', 1.4);
  label('Print machine', 33.5, 1.7, 2.0, 'print', 1.4);
  label('Print machine panel', 35.25, 2.25, 1.9, 'print', 1.0);
  label('Sensor', 32.0, 1.6, 0.95, 'print', 1.3);
  label('Cutting machine', 38.3, 2.1, 0, 'cut', 1.2);
  label('Cutting machine panel', 40.0, 2.0, 1.9, 'cut', 1.0);
  label('Final product', 43.0, 1.4, 1.8, 'product', 1.2);
  label('Scrubber', 27.8, 3.0, -5.6, 'scrub', 1.1);
  label('Residue / hazards fall below the fins', 27.8, 0.45, -5.6, 'scrub', 0.9);
  label('Blower', 33.6, 3.1, -5.6, 'blower', 1.0);
  label('Natural air intake', 32.5, 0.6, -4.5, 'blower', 1.0);
  label('Chimney connected to oven 5', 36.4, 9.0, -5.8, 'chimney', 1.0);
  label('Cooling system for chimney', 23.0, 3.7, -7.4, 'cooling', 1.0);

  /* ---------- animated smoke, drips, flow arrows ---------- */
  var smoke = new THREE.Group(); scene.add(smoke);
  var sTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'); var gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  var puffs = [];
  for (var sp = 0; sp < 34; sp++) {
    var sm = new THREE.SpriteMaterial({ map: sTex, color: 0x8d969b, transparent: true, opacity: 0.3, depthWrite: false });
    var s = new THREE.Sprite(sm); smoke.add(s); puffs.push({ s: s, age: sp / 34, ox: (Math.random() - 0.5) * 0.3, oz: (Math.random() - 0.5) * 0.3 });
  }
  function updateSmoke(dt) {
    puffs.forEach(function (p) {
      p.age += dt / 9; if (p.age > 1) p.age -= 1;
      var a = p.age;
      p.s.position.set(36.4 + p.ox + a * 4.5, 12.9 + a * 7.5, -5.8 + p.oz);
      var sc2 = 0.7 + a * 3.6; p.s.scale.set(sc2, sc2, 1);
      p.s.material.opacity = 0.34 * Math.pow(1 - a, 1.3) * Math.min(1, a * 8);
    });
  }
  var drips = new THREE.Group(); scene.add(drips);
  var dripMat = new THREE.MeshStandardMaterial({ color: 0x5b6266, roughness: 0.5 });
  var dripList = [];
  for (var dp = 0; dp < 3; dp++) { var dm = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), dripMat); drips.add(dm); dripList.push({ m: dm, t: dp / 3 }); }
  function updateDrips(dt) { dripList.forEach(function (d) { d.t += dt * 0.9; if (d.t > 1) d.t -= 1; d.m.position.set(27.8, 0.3 - d.t * 0.14, -5.6); d.m.visible = d.t < 0.97; }); }

  var flowG = new THREE.Group(); scene.add(flowG);
  var arrows = [], flowMat = new THREE.MeshBasicMaterial({ color: 0xf2b01e, transparent: true, opacity: 0.85 });
  var arrowGeo = new THREE.ConeGeometry(0.16, 0.5, 4); arrowGeo.rotateZ(-Math.PI / 2); arrowGeo.scale(1, 1, 0.6);
  for (var ar = 0; ar < 26; ar++) { var am = new THREE.Mesh(arrowGeo, flowMat); flowG.add(am); arrows.push({ m: am, x: -9.5 + ar * 2.1 }); }
  function updateFlow(dt) {
    arrows.forEach(function (a) { a.x += dt * 2.2; if (a.x > 45) a.x -= 54.6; a.m.position.set(a.x, 0.09, 3.7); });
  }

  /* ---------- state ---------- */
  var wire = false, selected = null, showLabels = true, showFlow = true;
  function refresh() {
    var ghost = refresh.ghost || (refresh.ghost = track(new THREE.MeshBasicMaterial({ color: 0x8a959b, transparent: true, opacity: 0.12, depthWrite: false })));
    order.forEach(function (k) {
      var dim = selected && selected !== k;
      parts[k].group.traverse(function (o) {
        if (!o.isMesh) return;
        o.material = dim ? ghost : o.userData.orig;
        o.castShadow = !dim;
      });
    });
    allMats.forEach(function (m) { if (m.isLineBasicMaterial) return; m.wireframe = wire; });
    labels.forEach(function (l) { var v = showLabels && (!selected || l.part === selected); l.sp.visible = v; l.ln.visible = v; });
    smoke.visible = !selected || selected === 'chimney';
    drips.visible = !selected || selected === 'scrub';
    flowG.visible = showFlow && !selected;
    var info = document.getElementById('info');
    if (selected) info.innerHTML = '<b>' + parts[selected].name + '</b> <span>' + parts[selected].desc + '</span>';
    else info.innerHTML = '<b>Whole line</b> <span>Tubes travel left to right. Pick a section below to isolate it.</span>';
    document.querySelectorAll('#parts button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.key === selected)); });
  }

  var holder = document.getElementById('parts');
  order.forEach(function (k) {
    var b = document.createElement('button');
    b.dataset.key = k; b.setAttribute('aria-pressed', 'false');
    var s = document.createElement('span'); s.className = 'swatch';
    s.style.background = '#' + ('000000' + parts[k].swatch.toString(16)).slice(-6);
    s.style.border = '1px solid rgba(128,128,128,.6)';
    b.appendChild(s); b.appendChild(document.createTextNode(parts[k].name));
    b.addEventListener('click', function () { selected = selected === k ? null : k; refresh(); });
    holder.appendChild(b);
  });

  /* ---------- views ---------- */
  var views = {
    iso:     { p: [42, 24, 40],   t: [17, 1.5, -1] },
    front:   { p: [17, 7, 54],    t: [17, 1.5, -1] },
    top:     { p: [17, 70, 0.01], t: [17, 0, -1] },
    ovens:   { p: [12, 5.5, 13],  t: [12, 1.3, 0] },
    panels:  { p: [14, 3, 7],     t: [14, 1.1, 1.4] },
    print:   { p: [36, 4, 8.5],   t: [34.8, 1.5, 1.0] },
    cut:     { p: [43, 3.4, 8],   t: [39.5, 1.3, 0.8] },
    exhaust: { p: [32, 8, -20],   t: [31, 3.5, -5.5] }
  };
  var tween = null;
  function goView(name) {
    var v = views[name];
    tween = { t: 0, fp: camera.position.clone(), tp: new THREE.Vector3(v.p[0], v.p[1], v.p[2]),
              ft: controls.target.clone(), tt: new THREE.Vector3(v.t[0], v.t[1], v.t[2]) };
  }
  document.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () { goView(b.dataset.view); }); });
  function toggle(id, fn) { var b = document.getElementById(id); b.addEventListener('click', function () { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); fn(on); }); }
  toggle('lab', function (on) { showLabels = on; refresh(); });
  toggle('flow', function (on) { showFlow = on; refresh(); });
  toggle('rot', function (on) { controls.autoRotate = on; });
  toggle('wire', function (on) { wire = on; refresh(); });

  camera.position.set(views.iso.p[0], views.iso.p[1], views.iso.p[2]);
  controls.target.set(views.iso.t[0], views.iso.t[1], views.iso.t[2]);
  controls.update();

  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 52 : 34;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  updateSmoke(0); updateDrips(0); updateFlow(0);
  var last = performance.now();
  function loop(now) {
    var dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!reduce) { updateSmoke(dt); updateDrips(dt); if (showFlow) updateFlow(dt); }
    if (tween) {
      tween.t += dt / (reduce ? 0.01 : 1.0);
      var e = Math.min(tween.t, 1); e = e * e * (3 - 2 * e);
      camera.position.lerpVectors(tween.fp, tween.tp, e);
      controls.target.lerpVectors(tween.ft, tween.tt, e);
      if (tween.t >= 1) tween = null;
    }
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  refresh();
})();

},
/* ---- powder-room ---- */
powder: function (THREE, document, window, requestAnimationFrame, ResizeObserver, MutationObserver) {
(function () {
  var stage = document.getElementById('stage');
  var cs = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.insertBefore(renderer.domElement, stage.firstChild);
  var maxAniso = renderer.capabilities.getMaxAnisotropy();

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  var controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.minDistance = 1.0; controls.maxDistance = 30;
  controls.autoRotateSpeed = 0.9;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a929a, 0.9));
  var sun = new THREE.DirectionalLight(0xffffff, 0.55);
  sun.position.set(6, 12, 10);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  var sc = sun.shadow.camera; sc.left = -6; sc.right = 6; sc.top = 5; sc.bottom = -5; sc.near = 1; sc.far = 30;
  sun.shadow.bias = -0.0004;
  sun.target.position.set(3, 0, 2.5);
  scene.add(sun); scene.add(sun.target);
  var fillL = new THREE.DirectionalLight(0xffffff, 0.4);
  fillL.position.set(-4, 5, 8); scene.add(fillL);

  var grid = new THREE.GridHelper(30, 60, 0x888888, 0x888888);
  grid.position.set(3, -0.105, 2.5); grid.material.transparent = true; grid.material.opacity = 0.35; scene.add(grid);

  function applyTheme() {
    renderer.setClearColor(new THREE.Color(cs('--stage') || '#d9e0e4'), 1);
    grid.material.color.copy(new THREE.Color(cs('--grid') || '#b4bec4'));
  }
  applyTheme();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- seeded random ---------- */
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  /* ---------- materials and textures ---------- */
  var allMats = [];
  function track(m) { allMats.push(m); return m; }
  function mat(c, m, r) { return track(new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r })); }
  function ctex(w, h, draw) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(c); t.anisotropy = maxAniso; return t;
  }
  function tmat(t, r) { return track(new THREE.MeshStandardMaterial({ map: t, metalness: 0.05, roughness: r || 0.85 })); }

  var M = {
    wall: mat(0xe8ebef, 0.02, 0.95),
    wallD: mat(0xcdd2d8, 0.02, 0.95),
    ceil: mat(0xdfe3e8, 0.02, 0.95),
    steel: mat(0xaeb5ba, 0.5, 0.45),
    steelD: mat(0x7c8489, 0.5, 0.5),
    black: mat(0x17191b, 0.2, 0.7),
    glass: track(new THREE.MeshStandardMaterial({ color: 0xdceaf2, metalness: 0, roughness: 0.15, transparent: true, opacity: 0.22, depthWrite: false })),
    powder: mat(0xf1f0ec, 0, 1),
    post: mat(0x6d5a46, 0.2, 0.7),
    bucket: mat(0xe9e9e6, 0, 0.6),
    yellow: mat(0xe8c21c, 0.1, 0.5),
    door: mat(0x4a4d50, 0.3, 0.55),
    kraft: mat(0xb9925e, 0.02, 0.9),
    orange: mat(0xe0904f, 0.02, 0.6),
    peach: mat(0xe9b08a, 0.02, 0.6),
    light: track(new THREE.MeshBasicMaterial({ color: 0xffffff })),
    wire: track(new THREE.LineBasicMaterial({ color: 0x6f7a80 }))
  };
  var sackCols = [0xa9a395, 0x9b9486, 0xb9b3a5, 0x8d8777, 0xafa99b].map(function (c) { return mat(c, 0, 0.95); });

  var floorTex = ctex(1024, 860, function (x, w, h) {
    x.fillStyle = '#5c6268'; x.fillRect(0, 0, w, h);
    for (var i = 0; i < 240; i++) { x.fillStyle = 'rgba(235,235,230,' + (Math.random() * 0.16 + 0.03) + ')'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, Math.random() * 60 + 8, Math.random() * 26 + 4, Math.random() * 3, 0, 6.3); x.fill(); }
    for (var f = 0; f < 36; f++) { x.fillStyle = 'rgba(40,42,46,0.28)'; x.beginPath(); x.ellipse(120 + Math.random() * 760, 60 + Math.random() * 720, 12, 26, Math.random() * 1.2, 0, 6.3); x.fill(); }
  });
  var cartonSide = tmat(ctex(512, 128, function (x, w, h) {
    x.fillStyle = '#c49c66'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#1a2a52'; x.font = 'bold 40px Arial'; x.textAlign = 'center'; x.fillText('GULF-O-FLEX', 220, 62);
    x.fillStyle = '#a0301c'; x.font = 'bold 18px Arial'; x.fillText('RUBBER INSULATION TUBE', 220, 94);
    x.fillStyle = '#d4582c'; x.beginPath(); x.moveTo(420, 30); x.lineTo(470, 30); x.lineTo(470, 80); x.lineTo(445, 104); x.lineTo(420, 80); x.closePath(); x.fill();
    x.fillStyle = '#fff'; x.font = 'bold 36px Arial'; x.fillText('G', 445, 72);
  }), 0.9);
  var cartonTop = tmat(ctex(128, 512, function (x, w, h) {
    x.fillStyle = '#c49c66'; x.fillRect(0, 0, w, h);
    x.save(); x.translate(64, 256); x.rotate(-Math.PI / 2);
    x.fillStyle = '#1a2a52'; x.font = 'bold 40px Arial'; x.textAlign = 'center'; x.fillText('GULF-O-FLEX', 0, -6);
    x.fillStyle = '#a0301c'; x.font = 'bold 18px Arial'; x.fillText('RUBBER INSULATION TUBE', 0, 26); x.restore();
    x.fillStyle = '#d4582c'; x.beginPath(); x.moveTo(40, 440); x.lineTo(88, 440); x.lineTo(88, 484); x.lineTo(64, 504); x.lineTo(40, 484); x.closePath(); x.fill();
  }), 0.9);
  var cartonEnd = tmat(ctex(128, 128, function (x, w, h) {
    x.fillStyle = '#c49c66'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#d4582c'; x.beginPath(); x.moveTo(30, 10); x.lineTo(98, 10); x.lineTo(98, 50); x.lineTo(64, 76); x.lineTo(30, 50); x.closePath(); x.fill();
    x.fillStyle = '#fff'; x.font = 'bold 34px Arial'; x.textAlign = 'center'; x.fillText('G', 64, 46);
    x.fillStyle = '#fff'; x.fillRect(10, 86, 108, 34); x.fillStyle = '#555'; x.font = '9px Arial'; x.textAlign = 'left';
    x.fillText('BATCH NO.', 14, 96); x.fillText('Thickness  Length  PCS', 14, 108); x.strokeStyle = '#888'; x.strokeRect(10, 86, 108, 34);
  }), 0.9);
  var cartonMats = [cartonSide, cartonSide, cartonTop, cartonTop, cartonEnd, cartonEnd];
  var rollTex = tmat(ctex(512, 256, function (x, w, h) {
    x.fillStyle = '#d99a58'; x.fillRect(0, 0, w, h);
    for (var i = 0; i < 40; i++) { x.fillStyle = 'rgba(120,70,30,' + Math.random() * 0.12 + ')'; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, Math.random() * 30 + 5, 0, 6.3); x.fill(); }
    x.fillStyle = '#fff4e4'; x.font = 'bold 38px Arial'; x.textAlign = 'center';
    x.fillText('GULF-O-FLEX', 256, 80); x.font = 'bold 22px Arial'; x.fillText('CLASS RUBBER', 256, 120); x.fillText('INSULATION SHEET ROLL', 256, 152);
  }), 0.7);
  var panelTex = tmat(ctex(256, 512, function (x, w, h) {
    x.fillStyle = '#a89a78'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#3d3e3c'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12);
    x.beginPath(); x.moveTo(6, h / 2); x.lineTo(w - 6, h / 2); x.stroke();
    x.fillStyle = '#ece9e0'; x.fillRect(150, 60, 70, 70); x.fillStyle = '#888'; for (var l = 0; l < 6; l++) x.fillRect(158, 72 + l * 9, 54, 3);
  }), 0.7);
  var posterTex = tmat(ctex(128, 160, function (x, w, h) {
    x.fillStyle = '#f2f1ec'; x.fillRect(0, 0, w, h); x.fillStyle = '#999'; for (var l = 0; l < 12; l++) x.fillRect(14, 20 + l * 11, 100 - (l % 3) * 14, 3);
  }), 0.9);
  var dustSprite = (function () { var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'); var gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();

  /* ---------- builders ---------- */
  var parts = {}, order = [];
  function part(key, name, desc, swatch) {
    var g = new THREE.Group(); g.name = key; scene.add(g);
    parts[key] = { name: name, desc: desc, group: g, swatch: swatch };
    order.push(key); return g;
  }
  function add(g, geo, m, x, y, z) {
    var me = new THREE.Mesh(geo, m);
    me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; me.userData.orig = m; g.add(me); return me;
  }
  function box(g, w, h, d, x, y, z, m) { return add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z); }
  function cyl(g, rt, rb, h, x, y, z, m, axis, seg) {
    var me = add(g, new THREE.CylinderGeometry(rt, rb, h, seg || 24), m, x, y, z);
    if (axis === 'x') me.rotation.z = Math.PI / 2;
    if (axis === 'z') me.rotation.x = Math.PI / 2;
    return me;
  }
  function V(p) { return new THREE.Vector3(p[0], p[1], p[2]); }
  function sack(g, w, h, d, x, y, z, ry, rz, m) {
    var geo = new THREE.BoxGeometry(w, h, d, 6, 3, 8), p = geo.attributes.position;
    for (var i = 0; i < p.count; i++) {
      var nx = p.getX(i) / (w / 2), nz = p.getZ(i) / (d / 2), by = (1 - nx * nx) * (1 - nz * nz);
      p.setY(i, p.getY(i) + Math.sign(p.getY(i) || 1) * h * 0.32 * by + (rnd() - 0.5) * 0.012);
      p.setX(i, p.getX(i) * (1 + 0.05 * (1 - nz * nz)));
    }
    geo.computeVertexNormals();
    var s = add(g, geo, m || sackCols[Math.floor(rnd() * sackCols.length)], x, y, z); s.rotation.y = ry; s.rotation.z = rz || 0; return s;
  }

  var RW = 6, RD = 5, RH = 2.9;
  /* shell */
  var shell = new THREE.Group(); scene.add(shell);
  var fl = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.95, metalness: 0 }));
  fl.rotation.x = -Math.PI / 2; fl.position.set(RW / 2, 0, RD / 2); fl.receiveShadow = true; shell.add(fl);
  var slab = new THREE.Mesh(new THREE.BoxGeometry(RW + 0.5, 0.1, RD + 0.5), M.wallD); slab.position.set(RW / 2, -0.06, RD / 2); shell.add(slab);
  box(shell, RW + 0.4, RH, 0.2, RW / 2, RH / 2, -0.1, M.wall);
  box(shell, 0.2, RH, RD + 0.2, -0.1, RH / 2, RD / 2 - 0.1, M.wall);
  box(shell, 0.2, RH, RD + 0.2, RW + 0.1, RH / 2, RD / 2 - 0.1, M.wall);
  var poster = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), posterTex); poster.position.set(1.0, 1.5, 0.01); shell.add(poster);
  [1.2, 3.3, 5.0].forEach(function (x) { box(shell, 0.14, 0.14, RD, x, RH - 0.1, RD / 2, M.steelD); });
  box(shell, RW, 0.14, 0.14, RW / 2, RH - 0.1, 2.2, M.steelD);
  [[2.2, 1.3], [4.4, 3.5]].forEach(function (p) {
    box(shell, 1.3, 0.05, 0.12, p[0], RH - 0.19, p[1], M.light);
    box(shell, 1.36, 0.03, 0.2, p[0], RH - 0.16, p[1], M.steel);
  });
  shell.traverse(function (o) { if (o.isMesh) { o.castShadow = false; o.userData.orig = o.material; } });

  var cover = new THREE.Group(); scene.add(cover); cover.visible = false;
  box(cover, 4.55, RH, 0.2, 2.275, RH / 2, RD + 0.1, M.wall);
  box(cover, 0.45, RH, 0.2, 5.775, RH / 2, RD + 0.1, M.wall);
  box(cover, 1.0, RH - 2.15, 0.2, 5.0, 2.15 + (RH - 2.15) / 2, RD + 0.1, M.wall);
  box(cover, RW + 0.5, 0.15, RD + 0.5, RW / 2, RH + 0.07, RD / 2, M.ceil);
  cover.traverse(function (o) { if (o.isMesh) { o.castShadow = false; o.userData.orig = o.material; } });

  /* 1. dusting booth ----------------------------------------------------------------------- */
  var pb = part('booth', 'Dusting booth and table', 'A long steel table against the back wall carrying a glass-fronted booth with a sloped steel tray, powder heaps inside and a round exhaust fan on the back panel that pulls dust away.', 0xaeb5ba);
  var bx = 4.5, bz = 0.9;
  [[-1.2, -0.42], [1.2, -0.42], [-1.2, 0.42], [1.2, 0.42]].forEach(function (p) { box(pb, 0.05, 0.9, 0.05, bx + p[0], 0.45, bz + p[1], M.steel); });
  box(pb, 2.6, 0.04, 0.05, bx, 0.3, bz - 0.42, M.steel); box(pb, 2.6, 0.04, 0.05, bx, 0.3, bz + 0.42, M.steel);
  box(pb, 0.05, 0.04, 0.84, bx - 1.2, 0.3, bz, M.steel); box(pb, 0.05, 0.04, 0.84, bx + 1.2, 0.3, bz, M.steel);
  box(pb, 2.7, 0.04, 1.0, bx, 0.92, bz, M.steel);
  var tray = box(pb, 2.5, 0.03, 0.8, bx, 1.1, bz, M.steelD); tray.rotation.x = 0.18;
  var heap = add(pb, new THREE.SphereGeometry(0.55, 24, 10, 0, 6.3, 0, 1.3), M.powder, bx + 0.4, 1.06, bz + 0.05); heap.scale.set(1.5, 0.45, 0.75);
  var heap2 = add(pb, new THREE.SphereGeometry(0.3, 18, 8, 0, 6.3, 0, 1.3), M.powder, bx - 0.8, 1.06, bz + 0.1); heap2.scale.set(1.2, 0.5, 0.8);
  box(pb, 2.7, 0.04, 1.0, bx, 1.94, bz, M.steel);
  [[-1.3, -0.48], [1.3, -0.48], [-1.3, 0.48], [1.3, 0.48]].forEach(function (p) { box(pb, 0.04, 1.0, 0.04, bx + p[0], 1.44, bz + p[1], M.steel); });
  box(pb, 2.6, 0.04, 0.04, bx, 1.6, bz + 0.48, M.steel);
  box(pb, 2.6, 0.9, 0.02, bx, 1.44, bz + 0.49, M.glass);
  box(pb, 0.02, 0.9, 0.96, bx - 1.3, 1.44, bz, M.glass); box(pb, 0.02, 0.9, 0.96, bx + 1.3, 1.44, bz, M.glass);
  box(pb, 2.6, 0.9, 0.04, bx, 1.44, bz - 0.48, M.wallD);
  var fanB = new THREE.Group(); fanB.position.set(bx + 0.5, 1.45, bz - 0.44); pb.add(fanB);
  var fring = add(pb, new THREE.TorusGeometry(0.3, 0.03, 8, 30), M.steelD, bx + 0.5, 1.45, bz - 0.44);
  cyl(fanB, 0.05, 0.05, 0.08, 0, 0, 0.02, M.black, 'z', 12);
  for (var bi = 0; bi < 5; bi++) { var bl = box(fanB, 0.26, 0.09, 0.012, 0, 0, 0, M.steelD); bl.geometry.translate(0.15, 0, 0); bl.rotation.z = bi * Math.PI * 2 / 5; bl.rotation.x = 0.35; }
  var dustBox = box(pb, 0.3, 0.2, 0.2, bx + 1.1, 1.05, bz + 0.3, M.powder);

  /* 2. powder sacks --------------------------------------------------------------------------- */
  var ps = part('sacks', 'Powder sacks', 'Two piles of paper sacks coated in white dust: a tall pile against the right wall and a lower pile in front of it, with orange plastic sheeting draped over the front.', 0xcfcac0);
  var rows = [[4.75, 2.3, 5, 3], [4.8, 3.0, 4, 3], [3.75, 3.5, 3, 3], [4.25, 4.1, 2, 3]];
  rows.forEach(function (r) {
    for (var l = 0; l < r[2]; l++) {
      var n = Math.max(1, r[3] - Math.floor(l / 2));
      for (var i = 0; i < n; i++) sack(ps, 0.52, 0.17, 0.78, r[0] + (i - (n - 1) / 2) * 0.58 + (rnd() - 0.5) * 0.06, 0.1 + l * 0.17, r[1] + (rnd() - 0.5) * 0.08, (rnd() - 0.5) * 0.5, (rnd() - 0.5) * 0.08);
    }
  });
  for (var li = 0; li < 5; li++) sack(ps, 0.52, 0.17, 0.78, 3.55 + li * 0.06, 0.1 + li * 0.15, 3.0, 0.1, 0.18);
  [[5.35, 2.6, 1.3], [5.4, 3.1, 1.1]].forEach(function (p) { sack(ps, 0.55, 0.18, 0.8, p[0], p[2] * 0.5, p[1], 0.3, 0.1); });
  var sh1 = box(ps, 1.3, 0.025, 0.9, 4.8, 0.38, 4.0, M.peach); sh1.rotation.x = 0.45; sh1.rotation.y = 0.2;
  var sh2 = box(ps, 0.9, 0.025, 0.6, 5.3, 0.15, 4.05, M.orange); sh2.rotation.x = 0.1; sh2.rotation.z = 0.2;
  for (var sd = 0; sd < 4; sd++) { var spill = add(ps, new THREE.SphereGeometry(0.2, 12, 6, 0, 6.3, 0, 1.2), M.powder, 3.3 + sd * 0.35, 0.01, 4.5 + (sd % 2) * 0.2); spill.scale.set(1.5, 0.3, 1); }

  /* 3. cartons ----------------------------------------------------------------------------------- */
  var pc = part('cartons', 'Gulf-O-Flex cartons', 'Two long kraft cartons of Gulf-O-Flex rubber insulation tube standing on the floor, strapped, with printed side and end labels.', 0xb9925e);
  [0.95, 1.38].forEach(function (x) {
    add(pc, new THREE.BoxGeometry(0.34, 0.26, 1.25), cartonMats, x, 0.13, 3.95);
    box(pc, 0.02, 0.27, 1.26, x, 0.13, 3.95, M.yellow).scale.set(1, 1.02, 0.02);
  });

  /* 4. wall fan and post ----------------------------------------------------------------------------- */
  var pf = part('fan', 'Steel post and wall fan', 'Square steel post from floor to ceiling beam with an oscillating wall fan mounted on its left side, tied with yellow cord.', 0x6d5a46);
  box(pf, 0.2, RH - 0.1, 0.14, 2.55, (RH - 0.1) / 2, 2.2, M.post);
  var fg = new THREE.Group(); fg.position.set(2.0, 1.95, 2.2); pf.add(fg);
  box(pf, 0.22, 0.08, 0.1, 2.3, 1.95, 2.2, M.black);
  cyl(pf, 0.08, 0.08, 0.25, 2.1, 2.05, 2.2, M.black, 'x', 16);
  var cage = add(pf, new THREE.TorusGeometry(0.33, 0.012, 6, 28), M.black, 1.88, 1.95, 2.2); cage.rotation.y = Math.PI / 2;
  var cage2 = add(pf, new THREE.TorusGeometry(0.15, 0.008, 6, 24), M.black, 1.88, 1.95, 2.2); cage2.rotation.y = Math.PI / 2;
  for (var ci = 0; ci < 8; ci++) { var sp = cyl(pf, 0.004, 0.004, 0.66, 1.88, 1.95, 2.2, M.black, 'y', 4); sp.rotation.x = ci * Math.PI / 8; }
  var fanBlades = new THREE.Group(); fanBlades.position.set(1.94, 1.95, 2.2); pf.add(fanBlades);
  for (var fb = 0; fb < 3; fb++) { var b2 = box(fanBlades, 0.02, 0.28, 0.1, 0, 0, 0, M.steelD); b2.geometry.translate(0, 0.16, 0); b2.rotation.x = fb * Math.PI * 2 / 3; b2.rotation.y = 0.25; }
  cyl(pf, 0.05, 0.05, 0.08, 1.96, 1.95, 2.2, M.black, 'x', 12);
  [1.75, 2.1].forEach(function (y) { box(pf, 0.24, 0.02, 0.18, 2.55, y - 0.15, 2.2, M.yellow); });

  /* 5. side table ---------------------------------------------------------------------------------------- */
  var pt = part('table', 'Side table, bucket and hose', 'Small steel table against the left wall, a white bucket on the floor beside it and a yellow air hose coiling across the dusty floor.', 0xe9e9e6);
  [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]].forEach(function (p) { box(pt, 0.04, 0.8, 0.04, 0.8 + p[0], 0.4, 0.8 + p[1], M.steel); });
  box(pt, 1.2, 0.04, 0.7, 0.8, 0.82, 0.8, M.steel); box(pt, 1.1, 0.03, 0.6, 0.8, 0.35, 0.8, M.steel);
  cyl(pt, 0.16, 0.13, 0.3, 1.75, 0.15, 0.95, M.bucket, 'y', 20);
  cyl(pt, 0.15, 0.15, 0.02, 1.75, 0.3, 0.95, M.powder, 'y', 20);
  add(pt, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V([1.75, 0.3, 0.95]), V([1.7, 0.4, 1.2]), V([1.5, 0.05, 1.7]), V([1.9, 0.03, 2.0]), V([1.5, 0.03, 2.4]), V([2.2, 0.03, 2.7]), V([2.3, 0.03, 3.4])]), 80, 0.018, 8, false), M.yellow, 0, 0, 0);

  /* 6. sheet roll ---------------------------------------------------------------------------------------- */
  var pr = part('roll', 'Orange sheet roll', 'Large roll of Gulf-O-Flex class rubber insulation sheet wrapped in orange paper, standing near the door.', 0xd99a58);
  var rl = cyl(pr, 0.46, 0.46, 1.25, 4.9, 0.46, 4.45, rollTex, 'z', 32);
  var cap1 = cyl(pr, 0.46, 0.46, 0.02, 4.9, 0.46, 5.08, M.orange, 'z', 32);
  var cap2 = cyl(pr, 0.46, 0.46, 0.02, 4.9, 0.46, 3.82, M.orange, 'z', 32);
  cyl(pr, 0.1, 0.1, 0.03, 4.9, 0.46, 5.09, M.kraft, 'z', 16);

  /* 7. door ----------------------------------------------------------------------------------------------- */
  var pd = part('door', 'Door', 'Black-framed panelled door standing open into the room, with a notice sheet on the upper panel.', 0x4a4d50);
  box(pd, 0.08, 2.15, 0.2, 4.5, 1.075, RD + 0.1, M.door); box(pd, 0.08, 2.15, 0.2, 5.5, 1.075, RD + 0.1, M.door);
  box(pd, 1.08, 0.08, 0.2, 5.0, 2.15, RD + 0.1, M.door);
  var leaf = new THREE.Group(); leaf.position.set(5.5, 1.05, RD - 0.2); leaf.rotation.y = 1.3; pd.add(leaf);
  box(leaf, 1.0, 2.1, 0.05, -0.5, 0, 0, M.door);
  var lp = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.0), panelTex); lp.position.set(-0.5, 0, 0.027); lp.castShadow = false; leaf.add(lp); lp.userData.orig = panelTex;
  leaf.position.x = 5.5; leaf.children[0].position.x = 0.5; lp.position.x = 0.5; leaf.rotation.y = -1.3;

  /* ---------- floating dust ---------- */
  var dustG = new THREE.Group(); scene.add(dustG);
  var motes = [];
  for (var di = 0; di < 90; di++) {
    var dm = new THREE.SpriteMaterial({ map: dustSprite, color: 0xffffff, transparent: true, opacity: 0.1 + rnd() * 0.12, depthWrite: false });
    var dsp = new THREE.Sprite(dm); var s0 = 0.3 + rnd() * 0.5; dsp.scale.set(s0, s0, 1);
    var m0 = { s: dsp, x: rnd() * RW, y: 0.3 + rnd() * 2.3, z: rnd() * RD, ph: rnd() * 6.28, sp: 0.1 + rnd() * 0.2 };
    dustG.add(dsp); motes.push(m0);
  }
  function updateDust(t) {
    motes.forEach(function (m) { m.s.position.set(m.x + Math.sin(t * m.sp + m.ph) * 0.3, m.y + Math.sin(t * m.sp * 0.7 + m.ph) * 0.15, m.z + Math.cos(t * m.sp + m.ph) * 0.3); });
  }

  /* ---------- labels ---------- */
  var labels = [];
  function label(text, x, y, z, partKey, dy) {
    dy = dy || 0.7;
    var c = document.createElement('canvas'), g = c.getContext('2d');
    g.font = 'bold 34px Arial, sans-serif';
    var w = Math.ceil(g.measureText(text).width) + 36, h = 58; c.width = w; c.height = h;
    g.fillStyle = 'rgba(18,26,32,0.86)'; g.beginPath();
    g.moveTo(10, 0); g.arcTo(w, 0, w, h, 10); g.arcTo(w, h, 0, h, 10); g.arcTo(0, h, 0, 0, 10); g.arcTo(0, 0, w, 0, 10); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; g.stroke();
    g.font = 'bold 34px Arial, sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 2);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false, sizeAttenuation: false }));
    sp.center.set(0.5, 0); sp.position.set(x, y + dy, z);
    var sy = 0.026; sp.scale.set(sy * w / h, sy, 1); sp.renderOrder = 20; scene.add(sp);
    var ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, y, z), new THREE.Vector3(x, y + dy, z)]), M.wire);
    scene.add(ln); labels.push({ sp: sp, ln: ln, part: partKey });
  }
  label('Dusting booth', 4.0, 1.95, 0.9, 'booth', 0.8);
  label('Exhaust fan', 5.0, 1.75, 0.5, 'booth', 0.5);
  label('Powder sacks', 4.75, 1.1, 2.3, 'sacks', 1.0);
  label('Gulf-O-Flex cartons', 1.15, 0.3, 3.95, 'cartons', 0.9);
  label('Wall fan', 1.9, 2.3, 2.2, 'fan', 0.4);
  label('Side table and bucket', 1.1, 0.85, 0.85, 'table', 1.0);
  label('Orange sheet roll', 4.9, 0.95, 4.45, 'roll', 0.8);
  label('Door', 5.0, 2.2, RD + 0.1, 'door', 0.4);

  /* ---------- state ---------- */
  var wire = false, selected = null, showLabels = true, showCover = false, showDust = true;
  var ghost = track(new THREE.MeshBasicMaterial({ color: 0x8a959b, transparent: true, opacity: 0.12, depthWrite: false }));
  function refresh() {
    order.forEach(function (k) {
      var dim = selected && selected !== k;
      parts[k].group.traverse(function (o) { if (!o.isMesh) return; o.material = dim ? ghost : (o.userData.orig || o.material); o.castShadow = !dim; });
    });
    allMats.forEach(function (m) { if (m.isLineBasicMaterial || m === ghost) return; m.wireframe = wire; });
    labels.forEach(function (l) { var v = showLabels && (!selected || l.part === selected); l.sp.visible = v; l.ln.visible = v; });
    cover.visible = showCover; dustG.visible = showDust && !selected;
    var info = document.getElementById('info');
    if (selected) info.innerHTML = '<b>' + parts[selected].name + '</b> <span>' + parts[selected].desc + '</span>';
    else info.innerHTML = '<b>Whole room</b> <span>Roof and front wall are hidden so you can see inside. Pick a part below to isolate it.</span>';
    document.querySelectorAll('#parts button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.key === selected)); });
  }
  var holder = document.getElementById('parts');
  order.forEach(function (k) {
    var b = document.createElement('button'); b.dataset.key = k; b.setAttribute('aria-pressed', 'false');
    var s = document.createElement('span'); s.className = 'swatch';
    s.style.background = '#' + ('000000' + parts[k].swatch.toString(16)).slice(-6); s.style.border = '1px solid rgba(128,128,128,.6)';
    b.appendChild(s); b.appendChild(document.createTextNode(parts[k].name));
    b.addEventListener('click', function () { selected = selected === k ? null : k; refresh(); });
    holder.appendChild(b);
  });

  var views = {
    iso:     { p: [8.5, 6.0, 9.5],   t: [3, 0.9, 2.3] },
    top:     { p: [3, 13, 2.51],     t: [3, 0, 2.5] },
    booth:   { p: [4.4, 2.4, 3.4],   t: [4.5, 1.3, 0.9] },
    sacks:   { p: [3.0, 2.4, 6.4],   t: [4.6, 0.7, 3.2] },
    cartons: { p: [1.5, 1.8, 6.2],   t: [1.15, 0.2, 3.95] },
    door:    { p: [3.5, 2.0, 7.4],   t: [5.0, 1.0, 4.9] }
  };
  var tween = null;
  function goView(name) {
    var v = views[name];
    tween = { t: 0, fp: camera.position.clone(), tp: V(v.p), ft: controls.target.clone(), tt: V(v.t) };
  }
  document.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () { goView(b.dataset.view); }); });
  function toggle(id, fn) { var b = document.getElementById(id); b.addEventListener('click', function () { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); fn(on); }); }
  toggle('cover', function (on) { showCover = on; refresh(); });
  toggle('dust', function (on) { showDust = on; refresh(); });
  toggle('lab', function (on) { showLabels = on; refresh(); });
  toggle('rot', function (on) { controls.autoRotate = on; });
  toggle('wire', function (on) { wire = on; refresh(); });

  camera.position.copy(V(views.iso.p)); controls.target.copy(V(views.iso.t)); controls.update();

  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 1 ? 52 : 34; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage); resize();

  var last = performance.now(), clock = 0;
  updateDust(0);
  function loop(now) {
    var dt = Math.min((now - last) / 1000, 0.05); last = now; clock += dt;
    if (!reduce) { updateDust(clock); fanB.rotation.z -= dt * 3; fanBlades.rotation.x += dt * 2; }
    if (tween) {
      tween.t += dt / (reduce ? 0.01 : 1.0);
      var e = Math.min(tween.t, 1); e = e * e * (3 - 2 * e);
      camera.position.lerpVectors(tween.fp, tween.tp, e); controls.target.lerpVectors(tween.ft, tween.tt, e);
      if (tween.t >= 1) tween = null;
    }
    controls.update(); renderer.render(scene, camera); requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  refresh();
})();

},
};
