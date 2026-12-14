/* ============================================================
   PICASSO — Scène 3D du hero (Three.js)
   Formes abstraites flottantes, réactives à la souris.
   Désactivée proprement si WebGL indisponible.
   ============================================================ */
(function () {
  var canvas = document.getElementById("hero3d");
  if (!canvas || typeof THREE === "undefined") return;

  var isMobile = window.matchMedia("(max-width: 768px)").matches;
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  try {
    var renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: !isMobile,
      alpha: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  } catch (e) {
    canvas.style.display = "none";
    return;
  }

  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a0d18, 0.055);

  var camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0, 13);

  /* ---------- Lumières ---------- */
  scene.add(new THREE.AmbientLight(0x2a2f55, 0.9));
  var blueLight = new THREE.PointLight(0x2e5bff, 2.4, 40);
  blueLight.position.set(-6, 4, 8);
  scene.add(blueLight);
  var goldLight = new THREE.PointLight(0xe8b84b, 1.8, 40);
  goldLight.position.set(7, -3, 6);
  scene.add(goldLight);
  var topLight = new THREE.PointLight(0xf2ede4, 0.7, 50);
  topLight.position.set(0, 10, 4);
  scene.add(topLight);

  /* ---------- Groupe central : nœud torique "pinceau" ---------- */
  var group = new THREE.Group();
  scene.add(group);

  var torusMat = new THREE.MeshStandardMaterial({
    color: 0x1e3fa8,
    metalness: 0.85,
    roughness: 0.25,
    emissive: 0x0d1c4d,
    emissiveIntensity: 0.6,
  });
  var torus = new THREE.Mesh(new THREE.TorusKnotGeometry(2.1, 0.55, isMobile ? 100 : 180, 24), torusMat);
  group.add(torus);

  /* ---------- Icosaèdre doré en fil de fer ---------- */
  var icoMat = new THREE.MeshBasicMaterial({ color: 0xe8b84b, wireframe: true, transparent: true, opacity: 0.5 });
  var ico = new THREE.Mesh(new THREE.IcosahedronGeometry(3.4, 1), icoMat);
  group.add(ico);

  /* ---------- Toiles flottantes (plans crème) ---------- */
  var canvasMat = new THREE.MeshStandardMaterial({
    color: 0xf2ede4,
    metalness: 0.1,
    roughness: 0.7,
    side: THREE.DoubleSide,
  });
  var toiles = [];
  var toileSpecs = [
    { w: 1.5, h: 2.0, x: -5.4, y: 2.2, z: -2.5, r: 0.5 },
    { w: 1.2, h: 1.6, x: 5.6, y: -1.8, z: -3.0, r: -0.4 },
    { w: 0.9, h: 1.3, x: 4.6, y: 3.0, z: -1.0, r: 0.25 },
    { w: 1.0, h: 1.4, x: -4.8, y: -2.6, z: -0.5, r: -0.3 },
  ];
  toileSpecs.forEach(function (s) {
    var t = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h, 1, 1), canvasMat);
    t.position.set(s.x, s.y, s.z);
    t.rotation.z = s.r;
    t.userData.baseY = s.y;
    t.userData.speed = 0.4 + Math.random() * 0.5;
    group.add(t);
    toiles.push(t);
  });

  /* ---------- Sphères orbitales ---------- */
  var spheres = [];
  var sphereColors = [0x2e5bff, 0xe8b84b, 0xd8402a, 0xf2ede4];
  for (var i = 0; i < 14; i++) {
    var mat = new THREE.MeshStandardMaterial({
      color: sphereColors[i % sphereColors.length],
      metalness: 0.7,
      roughness: 0.3,
      emissive: sphereColors[i % sphereColors.length],
      emissiveIntensity: 0.25,
    });
    var sp = new THREE.Mesh(new THREE.SphereGeometry(0.09 + Math.random() * 0.16, 16, 16), mat);
    var angle = (i / 14) * Math.PI * 2;
    var radius = 4.2 + Math.random() * 2.6;
    sp.position.set(Math.cos(angle) * radius, (Math.random() - 0.5) * 6, Math.sin(angle) * radius - 1);
    sp.userData.orbit = { angle: angle, radius: radius, speed: 0.12 + Math.random() * 0.2, y: sp.position.y };
    spheres.push(sp);
    group.add(sp);
  }

  /* ---------- Interaction souris ---------- */
  var mouse = { x: 0, y: 0 };
  var target = { x: 0, y: 0 };
  window.addEventListener("mousemove", function (e) {
    target.x = (e.clientX / window.innerWidth) * 2 - 1;
    target.y = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  /* ---------- Redimensionnement ---------- */
  function resize() {
    var hero = canvas.parentElement;
    var w = hero.clientWidth;
    var h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  /* ---------- Pause quand le hero sort de l'écran ---------- */
  var running = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      function (entries) {
        running = entries[0].isIntersecting;
      },
      { threshold: 0.02 }
    ).observe(canvas.parentElement);
  }

  /* ---------- Boucle de rendu ---------- */
  var clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    if (!running) return;
    var t = clock.getElapsedTime();

    mouse.x += (target.x - mouse.x) * 0.04;
    mouse.y += (target.y - mouse.y) * 0.04;

    camera.position.x = mouse.x * 1.6;
    camera.position.y = mouse.y * 1.1;
    camera.lookAt(0, 0, 0);

    torus.rotation.x = t * 0.25;
    torus.rotation.y = t * 0.35;
    ico.rotation.x = -t * 0.12;
    ico.rotation.y = t * 0.18;
    ico.scale.setScalar(1 + Math.sin(t * 0.8) * 0.05);

    toiles.forEach(function (tl, idx) {
      tl.position.y = tl.userData.baseY + Math.sin(t * tl.userData.speed + idx) * 0.35;
      tl.rotation.z += 0.0012;
    });

    spheres.forEach(function (sp) {
      var o = sp.userData.orbit;
      o.angle += o.speed * 0.01;
      sp.position.x = Math.cos(o.angle) * o.radius;
      sp.position.z = Math.sin(o.angle) * o.radius - 1;
      sp.position.y = o.y + Math.sin(t * 0.7 + o.angle * 3) * 0.3;
    });

    group.rotation.y = mouse.x * 0.12;
    group.rotation.x = mouse.y * 0.06;

    renderer.render(scene, camera);
  }
  if (prefersReduced) {
    renderer.render(scene, camera);
  } else {
    animate();
  }
})();
