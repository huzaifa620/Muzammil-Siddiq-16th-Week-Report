/* One 3D plant. Each station model's own builder (models.js) runs against stand-in renderer,
   controls and page elements; the machines it builds are lined up from the chemical room to the
   powder room in one scene, with one renderer. */
(function () {
  'use strict';

  var ORDER = [
    { k: 'chem',     sign: '1–2  Chemical · Control room' },
    { k: 'cutting',  sign: '3  Rubber cutter' },
    { k: 'kneader',  sign: '3  Kneader' },
    { k: 'conveyor', sign: '4  Bucket conveyor', rotY: Math.PI / 2 },
    { k: 'mill',     sign: '5  Mixing mill' },
    { k: 'sliding',  sign: '6  Sliding conveyor' },
    { k: 'batchoff', sign: '7  Batch-off line' },
    { k: 'extruder', sign: '8–9  Utilities · Extruder' },
    // The tube-line model has its own feed mill in front of oven 1; here the extruder feeds the ovens, so it is hidden.
    { k: 'tube',     sign: '10–14  Ovens to final product', hide: ['mill'], hideLabelsBelowX: -4 },
    { k: 'powder',   sign: '15  Powder room' }
  ];
  var GAP = 4;

  // Runs one station's builder. Returns { group, loops }.
  function buildStation(key) {
    var group = new THREE.Group();
    var loops = [];
    var els = {};
    var noop = function () {};
    var fakeDoc = {
      getElementById: function (id) { return els[id] || (els[id] = document.createElement('div')); },
      querySelectorAll: function () { return []; },
      querySelector: function () { return document.createElement('div'); },
      createElement: function (t) { return document.createElement(t); },
      createTextNode: function (t) { return document.createTextNode(t); },
      documentElement: document.documentElement
    };
    function FakeRenderer() {
      this.domElement = document.createElement('canvas');
      this.shadowMap = {};
      this.capabilities = { getMaxAnisotropy: function () { return 8; } };
    }
    FakeRenderer.prototype.setSize = FakeRenderer.prototype.setPixelRatio =
      FakeRenderer.prototype.setClearColor = FakeRenderer.prototype.render = noop;
    function FakeControls() { this.target = new THREE.Vector3(); }
    FakeControls.prototype.update = FakeControls.prototype.addEventListener = noop;
    function Obs() {}
    Obs.prototype.observe = noop;
    var T = Object.create(THREE);
    T.WebGLRenderer = FakeRenderer;
    T.OrbitControls = FakeControls;
    T.Scene = function () { return group; };
    // Each builder's loop asks for the next frame every frame; keep only the newest request.
    var raf = function (fn) { loops.length = 0; loops.push(fn); };
    window.PLANT_MODELS[key](T, fakeDoc, window, raf, Obs, Obs);
    return { group: group, loops: loops };
  }

  // Box of the visible meshes only (no labels, smoke, ground or grid).
  function meshBox(root) {
    root.updateMatrixWorld(true);
    var box = new THREE.Box3(), b = new THREE.Box3();
    root.traverseVisible(function (o) {
      if (!o.isMesh || !o.geometry || (o.material && o.material.type === 'ShadowMaterial')) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
      box.union(b);
    });
    return box;
  }

  function textSprite(text, px, fixed) {
    var c = document.createElement('canvas'), g = c.getContext('2d');
    var font = 'bold ' + px + 'px Arial, sans-serif';
    g.font = font;
    var w = Math.ceil(g.measureText(text).width) + px * 1.4, h = Math.round(px * 1.9);
    c.width = w; c.height = h;
    g.fillStyle = '#0b2a4a'; g.beginPath();
    var r = h / 2;
    g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, r); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, w, 0, r); g.fill();
    g.strokeStyle = '#6fb1ff'; g.lineWidth = 3; g.stroke();
    g.font = font; g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 1);
    var tex = new THREE.CanvasTexture(c);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, sizeAttenuation: !fixed }));
    sp.center.set(0.5, 0);
    sp.renderOrder = 30;
    sp.userData.aspect = w / h;
    return sp;
  }

  function start(host, onReady) {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    // Shadows are redrawn only when the view moves (and now and then for moving parts): half the draw calls.
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0xd9e0e4, 1);
    host.insertBefore(renderer.domElement, host.firstChild);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 1500);
    var controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.minDistance = 2;
    controls.maxDistance = 420;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x6b767d, 1.0));
    var sun = new THREE.DirectionalLight(0xffffff, 0.9);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    var sc = sun.shadow.camera; sc.left = -38; sc.right = 38; sc.top = 38; sc.bottom = -38; sc.near = 1; sc.far = 160;
    sun.shadow.bias = -0.0004;
    scene.add(sun); scene.add(sun.target);
    var fill = new THREE.DirectionalLight(0xffffff, 0.35);
    fill.position.set(-40, 30, -60);
    scene.add(fill);

    // Build and line up the stations.
    var stations = [], cursor = 0;
    ORDER.forEach(function (o) {
      var s = buildStation(o.k);
      var g = s.group;
      g.children.slice().forEach(function (c) {
        var drop = c.isLight || c.type === 'GridHelper' ||
          (c.isMesh && c.material && c.material.type === 'ShadowMaterial') ||
          (c.type === 'Object3D' && !c.children.length);
        if (drop) g.remove(c);
      });
      (o.hide || []).forEach(function (n) { var c = g.getObjectByName(n); if (c) c.visible = false; });
      // The builder's own leader labels go in one group, shown only for the station in focus.
      var labels = new THREE.Group();
      g.children.slice().forEach(function (c) {
        if (!(c.isSprite || c.isLine)) return;
        if (o.hideLabelsBelowX != null && c.position.x < o.hideLabelsBelowX) { g.remove(c); return; }
        if (c.isLine && c.geometry && c.geometry.attributes.position) {
          var p = c.geometry.attributes.position;
          if (o.hideLabelsBelowX != null && p.getX(0) < o.hideLabelsBelowX) { g.remove(c); return; }
        }
        labels.add(c);
      });
      labels.visible = false;
      var holder = new THREE.Group();
      g.rotation.y = o.rotY || 0;
      holder.add(g);
      holder.add(labels);
      labels.rotation.y = g.rotation.y;
      var box = meshBox(g);
      holder.position.set(cursor - box.min.x, 0, -(box.min.z + box.max.z) / 2);
      scene.add(holder);
      holder.updateMatrixWorld(true);
      var wbox = meshBox(g);
      cursor = wbox.max.x + GAP;

      var sign = textSprite(o.sign, 30, true);
      sign.scale.set(0.028 * sign.userData.aspect, 0.028, 1);
      // Signs step through three rows on screen, so neighbours do not overlap.
      sign.center.set(0.5, -1.2 * (stations.length % 3));
      sign.position.set((wbox.min.x + wbox.max.x) / 2, wbox.max.y + 1.2, 0);
      scene.add(sign);

      stations.push({ key: o.k, group: g, box: wbox, loops: s.loops, labels: labels, sign: sign });
    });

    var all = new THREE.Box3();
    stations.forEach(function (s) { all.union(s.box); });

    // Plant floor and grid under the whole line.
    var len = all.max.x - all.min.x + 30, dep = Math.max(all.max.z - all.min.z, 10) + 30;
    var cx = (all.min.x + all.max.x) / 2, cz = (all.min.z + all.max.z) / 2;
    var ground = new THREE.Mesh(new THREE.PlaneGeometry(len, dep), new THREE.ShadowMaterial({ opacity: 0.22 }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(cx, 0.003, cz); ground.receiveShadow = true;
    scene.add(ground);
    var grid = new THREE.GridHelper(Math.ceil(len / 2) * 2, Math.ceil(len / 2), 0xb4bec4, 0xb4bec4);
    grid.scale.z = dep / len;
    grid.position.set(cx, 0.005, cz);
    grid.material.transparent = true; grid.material.opacity = 0.5;
    scene.add(grid);

    // Yellow arrows walk the gap between each station and the next.
    var arrowMat = new THREE.MeshBasicMaterial({ color: 0xf2b01e });
    var arrowGeo = new THREE.ConeGeometry(0.32, 0.9, 3);
    arrowGeo.rotateZ(-Math.PI / 2);
    var arrows = [];
    for (var i = 0; i + 1 < stations.length; i++) {
      var x0 = stations[i].box.max.x + 0.3, x1 = stations[i + 1].box.min.x - 0.3;
      for (var j = 0; j < 3; j++) {
        var m = new THREE.Mesh(arrowGeo, arrowMat);
        m.position.set(x0, 0.35, 0);
        scene.add(m);
        arrows.push({ m: m, x0: x0, x1: x1, t: j / 3 });
      }
    }
    // A painted walkway under the arrows, so the line reads as one.
    var walk = new THREE.Mesh(new THREE.PlaneGeometry(all.max.x - all.min.x, 1.6),
      new THREE.MeshBasicMaterial({ color: 0xf2b01e, transparent: true, opacity: 0.28, depthWrite: false }));
    walk.rotation.x = -Math.PI / 2; walk.position.set(cx, 0.01, 0);
    scene.add(walk);

    // Camera moves.
    var tween = null, active = true;
    // Steps the camera back along a fixed direction until every corner of the box is on screen.
    function poseFor(box, overview) {
      var c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
      c.y = overview ? 0 : Math.min(c.y, 1.6);
      // On a tall phone screen the whole line is seen lengthwise from its start, so it fills the height.
      var dir = (overview ? (camera.aspect < 1 ? new THREE.Vector3(-1, 0.75, 0.55) : new THREE.Vector3(-0.35, 0.75, 1))
        : new THREE.Vector3(0.4, 0.95, 1)).normalize();
      var keepP = camera.position.clone(), keepQ = camera.quaternion.clone();
      var corners = [], v = new THREE.Vector3(), d = Math.max(s.length() * 0.3, 4);
      for (var i = 0; i < 8; i++) corners.push(new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z));
      for (var n = 0; n < 80; n++, d *= 1.06) {
        camera.position.copy(c).addScaledVector(dir, d);
        camera.lookAt(c);
        camera.updateMatrixWorld();
        var fits = corners.every(function (k) {
          v.copy(k).project(camera);
          return v.z < 1 && Math.abs(v.x) < (overview ? 0.88 : 0.9) && Math.abs(v.y) < 0.8;
        });
        if (fits) break;
      }
      var p = camera.position.clone();
      camera.position.copy(keepP); camera.quaternion.copy(keepQ);
      return { p: p, t: c };
    }
    function fly(pose) {
      if (reduce) { camera.position.copy(pose.p); controls.target.copy(pose.t); return; }
      tween = { t0: performance.now(), fp: camera.position.clone(), tp: pose.p, ft: controls.target.clone(), tt: pose.t };
    }
    // keys: null for the whole line, else a list of 'station' or 'station:part' names.
    function focus(keys) {
      var on = {}, b = new THREE.Box3();
      (keys || []).forEach(function (k) {
        var bits = k.split(':');
        stations.forEach(function (s) {
          if (s.key !== bits[0]) return;
          on[s.key] = true;
          var part = bits[1] && s.group.getObjectByName(bits[1]);
          b.union(part ? meshBox(part) : s.box);
        });
      });
      stations.forEach(function (s) { s.labels.visible = !!on[s.key]; });
      fly(keys && !b.isEmpty() ? poseFor(b, false) : poseFor(all, true));
    }

    function resize() {
      var w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w / h < 1 ? 52 : 34;
      camera.updateProjectionMatrix();
    }
    new ResizeObserver(resize).observe(host);
    resize();
    var p0 = poseFor(all, true);
    camera.position.copy(p0.p); controls.target.copy(p0.t); controls.update();

    var last = performance.now(), frame = 0, shadowAt = new THREE.Vector3(1e9, 0, 0);
    function loop(now) {
      if (!active) { last = now; requestAnimationFrame(loop); return; }
      var dt = Math.min((now - last) / 1000, 0.05); last = now;
      stations.forEach(function (s) { s.loops.slice().forEach(function (f) { f(now); }); });
      if (!reduce) arrows.forEach(function (a) {
        a.t = (a.t + dt * 0.35) % 1;
        a.m.position.x = a.x0 + (a.x1 - a.x0) * a.t;
      });
      if (tween) {
        var t = Math.min(Math.max((now - tween.t0) / 1200, 0), 1), e = t * t * (3 - 2 * t);
        camera.position.lerpVectors(tween.fp, tween.tp, e);
        controls.target.lerpVectors(tween.ft, tween.tt, e);
        if (t >= 1) tween = null;
      }
      controls.update();
      // Shadows follow what the camera looks at.
      sun.target.position.copy(controls.target);
      sun.position.copy(controls.target).add(new THREE.Vector3(34, 46, 26));
      if (++frame % 30 === 0 || controls.target.distanceToSquared(shadowAt) > 0.25) {
        renderer.shadowMap.needsUpdate = true;
        shadowAt.copy(controls.target);
      }
      renderer.render(scene, camera);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    var api = { focus: focus, controls: controls, setActive: function (v) { active = v; } };
    if (onReady) onReady(api);
    return api;
  }

  window.Plant = { start: start };
})();
