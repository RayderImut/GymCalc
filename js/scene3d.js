import * as THREE from 'three';

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function createRenderer(canvas) {
  try {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    return renderer;
  } catch {
    return null;
  }
}

/**
 * Helper: build a single compact pro gym dumbbell mesh group
 */
function createDumbbellMesh({ scale = 1, accentHex = 0x10b981, secondaryHex = 0xf59e0b }) {
  const group = new THREE.Group();

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdbe4ee,
    metalness: 0.9,
    roughness: 0.18
  });

  const gripMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.75,
    roughness: 0.42
  });

  const plateMat = new THREE.MeshStandardMaterial({
    color: 0x162032,
    metalness: 0.55,
    roughness: 0.34
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.55,
    metalness: 0.35,
    roughness: 0.25
  });

  const secondaryMat = new THREE.MeshStandardMaterial({
    color: secondaryHex,
    emissive: secondaryHex,
    emissiveIntensity: 0.45,
    metalness: 0.35,
    roughness: 0.25
  });

  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.25, 24), chromeMat);
  bar.rotation.z = Math.PI / 2;
  group.add(bar);

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.88, 24), gripMat);
  grip.rotation.z = Math.PI / 2;
  group.add(grip);

  [-1, 1].forEach((side) => {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 20), accentMat);
    collar.rotation.z = Math.PI / 2;
    collar.position.x = side * 0.54;
    group.add(collar);

    const plateLarge = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.24, 8), plateMat);
    plateLarge.rotation.z = Math.PI / 2;
    plateLarge.position.x = side * 0.74;
    group.add(plateLarge);

    const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.026, 14, 36), accentMat);
    midRing.rotation.y = Math.PI / 2;
    midRing.position.x = side * 0.87;
    group.add(midRing);

    const plateMed = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.2, 8), plateMat);
    plateMed.rotation.z = Math.PI / 2;
    plateMed.position.x = side * 0.99;
    group.add(plateMed);

    const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.11, 8), chromeMat);
    endCap.rotation.z = Math.PI / 2;
    endCap.position.x = side * 1.13;
    group.add(endCap);

    const endRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.022, 12, 28), secondaryMat);
    endRing.rotation.y = Math.PI / 2;
    endRing.position.x = side * 1.19;
    group.add(endRing);
  });

  group.scale.setScalar(scale);
  group.userData = { plateMat, accentMat };
  return group;
}

/**
 * 1. Hero Interactive Multi-Dumbbell 3D Scene
 *    - 3 synchronized dumbbells in athletic formation
 *    - Click/tap raycasting triggers interactive clink, pump & spin bursts + energy shockwave
 *    - Scroll-driven camera & responsive mobile scaling
 */
export class Hero3DScene {
  constructor(canvas, container, fallbackEl) {
    this.canvas = canvas;
    this.container = container;
    this.fallbackEl = fallbackEl;
    this.isVisible = true;
    this.isDragging = false;
    this.pointerMoved = false;
    this.dragRotX = 0;
    this.dragRotY = 0;
    this.mouseX = 0;
    this.mouseY = 0;
    this.scrollProgress = 0;
    this.clock = new THREE.Clock();

    // Interactive click-burst state
    this.burstProgress = 0; // 1 -> 0 decay
    this.burstMode = 0; // 0: clink-bounce, 1: alternating curl pump, 2: power spin
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();

    this.renderer = createRenderer(canvas);
    if (!this.renderer) {
      if (fallbackEl) fallbackEl.hidden = false;
      return;
    }

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    this.camera.position.set(0, 0.2, 6.2);

    this.setupLights();
    this.buildMultiDumbbells();
    this.buildOrbitalRings();
    this.buildShockwave();
    this.buildParticles();
    this.bindEvents();
    this.resize();
    this.observeVisibility();
    this.animate();
  }

  setupLights() {
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.DirectionalLight(0x34d399, 2.6);
    this.keyLight.position.set(5, 6, 5);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xf59e0b, 2.2);
    this.rimLight.position.set(-5, -3, 4);
    this.scene.add(this.rimLight);

    this.fillLight = new THREE.PointLight(0x38bdf8, 1.4, 20);
    this.fillLight.position.set(0, 3, 3);
    this.scene.add(this.fillLight);
  }

  buildMultiDumbbells() {
    this.rig = new THREE.Group();

    // Center hero dumbbell
    this.centerDb = createDumbbellMesh({ scale: 0.88, accentHex: 0x10b981, secondaryHex: 0xf59e0b });
    this.centerDb.position.set(0, 0.12, 0.25);
    this.centerDb.rotation.set(0.18, -0.35, -0.2);

    // Left flanking dumbbell
    this.leftDb = createDumbbellMesh({ scale: 0.62, accentHex: 0xf59e0b, secondaryHex: 0x34d399 });
    this.leftDb.position.set(-1.32, -0.68, -0.35);
    this.leftDb.rotation.set(-0.25, 0.55, 0.42);

    // Right flanking dumbbell
    this.rightDb = createDumbbellMesh({ scale: 0.62, accentHex: 0x38bdf8, secondaryHex: 0x10b981 });
    this.rightDb.position.set(1.32, 0.72, -0.35);
    this.rightDb.rotation.set(0.3, -0.6, -0.38);

    this.dumbbells = [this.centerDb, this.leftDb, this.rightDb];
    this.rig.add(this.centerDb, this.leftDb, this.rightDb);
    this.scene.add(this.rig);
  }

  buildOrbitalRings() {
    this.ringGroup = new THREE.Group();

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.92, 0.015, 16, 90),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.4 })
    );
    ring1.rotation.x = Math.PI / 2.5;
    ring1.rotation.y = 0.25;

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.22, 0.012, 16, 90),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.3 })
    );
    ring2.rotation.x = Math.PI / 1.7;
    ring2.rotation.y = -0.35;

    this.ringGroup.add(ring1, ring2);
    this.scene.add(this.ringGroup);
  }

  buildShockwave() {
    this.shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide
    });
    this.shockwave = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.56, 48), this.shockwaveMat);
    this.scene.add(this.shockwave);
  }

  buildParticles() {
    const count = 65;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.85 + Math.random() * 1.85;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x34d399,
      size: 0.048,
      transparent: true,
      opacity: 0.65
    });
    this.particles = new THREE.Points(geo, mat);
    this.scene.add(this.particles);
  }

  triggerInteractiveBurst() {
    this.burstMode = (this.burstMode + 1) % 3;
    this.burstProgress = 1.0;
    this.shockwaveMat.color.setHex(
      this.burstMode === 0 ? 0x10b981 : this.burstMode === 1 ? 0xf59e0b : 0x38bdf8
    );
  }

  setTheme(theme) {
    if (!this.renderer) return;
    const plateHex = theme === 'light' ? 0x1e293b : 0x162032;
    this.ambientLight.intensity = theme === 'light' ? 1.15 : 0.8;
    this.dumbbells.forEach((db) => db.userData.plateMat.color.setHex(plateHex));
    this.particles.material.color.setHex(theme === 'light' ? 0x059669 : 0x34d399);
  }

  bindEvents() {
    let prevX = 0;
    let prevY = 0;
    let downX = 0;
    let downY = 0;

    this.container.addEventListener('pointermove', (e) => {
      const rect = this.container.getBoundingClientRect();
      this.mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      this.mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      if (this.isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) {
          this.pointerMoved = true;
        }
        this.dragRotY += dx * 0.01;
        this.dragRotX += dy * 0.01;
        prevX = e.clientX;
        prevY = e.clientY;
      }
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.pointerMoved = false;
      prevX = downX = e.clientX;
      prevY = downY = e.clientY;
    });

    this.canvas.addEventListener('pointerup', (e) => {
      const wasClick = !this.pointerMoved;
      this.isDragging = false;
      if (!wasClick) return;

      const rect = this.canvas.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      const hits = this.raycaster.intersectObjects(this.dumbbells, true);
      // Trigger synchronized animation on dumbbell tap or stage tap
      if (hits.length > 0 || true) {
        this.triggerInteractiveBurst();
      }
    });

    window.addEventListener('pointerup', () => {
      this.isDragging = false;
    });

    window.addEventListener(
      'scroll',
      () => {
        const heroH = Math.max(1, window.innerHeight);
        this.scrollProgress = Math.min(1.5, window.scrollY / heroH);
      },
      { passive: true }
    );

    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    if (!this.renderer) return;
    const width = Math.max(1, this.container.clientWidth || 320);
    const height = Math.max(1, this.container.clientHeight || 260);
    const aspect = width / height;

    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);

    const isMobile = width < 480;
    const responsiveScale = isMobile ? Math.max(0.72, Math.min(0.88, width / 430)) : 1;
    this.rig.scale.setScalar(responsiveScale);
    this.ringGroup.scale.setScalar(responsiveScale);
    this.baseCameraZ = aspect < 1.15 ? 6.8 : 6.1;
  }

  observeVisibility() {
    const observer = new IntersectionObserver(
      (entries) => {
        this.isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(this.container);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    if (!this.isVisible || !this.renderer) return;

    const delta = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;
    const reduced = prefersReducedMotion();

    if (!reduced) {
      if (this.burstProgress > 0) {
        this.burstProgress = Math.max(0, this.burstProgress - delta * 1.15);
      }

      const b = this.burstProgress;
      const pulse = Math.sin(b * Math.PI); // 0 -> 1 -> 0 smooth arc

      // Global rig gentle orbit + mouse parallax + scroll rotation
      const targetY = this.mouseX * 0.42 + this.dragRotY + this.scrollProgress * 1.2;
      const targetX = this.mouseY * 0.26 + this.dragRotX + this.scrollProgress * 0.25;
      this.rig.rotation.y += (targetY - this.rig.rotation.y) * 0.08;
      this.rig.rotation.x += (targetX - this.rig.rotation.x) * 0.08;

      // Base idle motion for all 3 dumbbells
      let cPos = [0, 0.12 + Math.sin(elapsed * 1.6) * 0.1, 0.25];
      let lPos = [-1.32, -0.66 + Math.sin(elapsed * 1.8 + 1.5) * 0.14, -0.32];
      let rPos = [1.32, 0.68 + Math.sin(elapsed * 1.8 + 3.2) * 0.14, -0.32];

      let spinBoost = 0;

      // Interactive synchronized burst choreography when user clicks/taps!
      if (b > 0) {
        if (this.burstMode === 0) {
          // Clink & Bounce: flanking dumbbells converge toward center then bounce out
          const pull = Math.sin(b * Math.PI * 2) * 0.55;
          lPos[0] += Math.max(0, pull);
          lPos[1] += Math.max(0, pull * 0.45);
          rPos[0] -= Math.max(0, pull);
          rPos[1] -= Math.max(0, pull * 0.45);
          cPos[2] += pulse * 0.35;
          spinBoost = pulse * 4.5;
        } else if (this.burstMode === 1) {
          // Alternating Curl Pump: left & right pump up/down vigorously
          const pump = Math.sin(b * Math.PI * 4) * 0.42;
          lPos[1] += pump;
          rPos[1] -= pump;
          cPos[1] += Math.abs(pump) * 0.4;
          spinBoost = pulse * 3.0;
        } else {
          // Synced Power Spin & Orbit Expand
          lPos[0] -= pulse * 0.3;
          rPos[0] += pulse * 0.3;
          spinBoost = pulse * 7.5;
        }
      }

      this.centerDb.position.set(cPos[0], cPos[1] - this.scrollProgress * 0.2, cPos[2]);
      this.leftDb.position.set(lPos[0], lPos[1], lPos[2]);
      this.rightDb.position.set(rPos[0], rPos[1], rPos[2]);

      this.centerDb.rotation.y = -0.35 + elapsed * 0.55 + spinBoost;
      this.centerDb.rotation.z = -0.2 + Math.sin(elapsed * 1.3) * 0.12;

      this.leftDb.rotation.y = 0.55 - elapsed * 0.7 - spinBoost;
      this.leftDb.rotation.x = -0.25 + Math.sin(elapsed * 1.5) * 0.22;

      this.rightDb.rotation.y = -0.6 + elapsed * 0.7 + spinBoost;
      this.rightDb.rotation.x = 0.3 + Math.cos(elapsed * 1.5) * 0.22;

      // Energy glow boost on click
      const glow = 0.55 + pulse * 1.4;
      this.dumbbells.forEach((db) => {
        db.userData.accentMat.emissiveIntensity = glow;
      });

      // Shockwave ring expansion
      const swScale = 1 + (1 - b) * 4.2;
      this.shockwave.scale.setScalar(b > 0 ? swScale : 0.01);
      this.shockwaveMat.opacity = b > 0 ? b * 0.65 : 0;

      this.ringGroup.rotation.z = elapsed * 0.24 + this.scrollProgress * 0.8 + pulse * 1.2;
      this.ringGroup.rotation.y = -elapsed * 0.18;
      this.particles.rotation.y = elapsed * 0.09 + pulse * 0.5;

      const baseZ = this.baseCameraZ || 6.2;
      this.camera.position.z = baseZ - Math.min(0.65, this.scrollProgress * 0.5);
    }

    this.renderer.render(this.scene, this.camera);
  }
}

/**
 * 2. Realistic Sculpted 3D Human Body Visualizer
 *    - Smooth anatomical human proportions (skin PBR material + athletic gym wear)
 *    - Real-time morphing across Underweight (skinny), Athletic/Fit (muscular/toned),
 *      Normal, and Overweight/Obese (visibly fuller belly, waist & limbs)
 *    - Distinct Male & Female anatomical contours + 360° drag rotation
 */
export class Physique3DScene {
  constructor(canvas, container) {
    this.canvas = canvas;
    this.container = container;
    this.isVisible = true;
    this.isDragging = false;
    this.targetRotY = 0;
    this.currentRotY = 0;
    this.clock = new THREE.Clock();

    this.targetMorph = {
      isFemale: false,
      shoulderX: 1.08,
      chestX: 1.05,
      chestZ: 1.0,
      pecScale: 1.0,
      waistX: 0.88,
      waistZ: 0.85,
      bellyScale: 0.05,
      absOpacity: 0.45,
      hipX: 0.96,
      hipZ: 0.95,
      armScale: 1.05,
      legScale: 1.05,
      accentColor: new THREE.Color(0x10b981)
    };

    this.renderer = createRenderer(canvas);
    if (!this.renderer) return;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    this.camera.position.set(0, 0.18, 5.15);

    this.setupLights();
    this.buildHumanBody();
    this.bindEvents();
    this.resize();
    this.observeVisibility();
    this.animate();
  }

  setupLights() {
    this.ambient = new THREE.AmbientLight(0xfff5eb, 0.85);
    this.scene.add(this.ambient);

    const key = new THREE.DirectionalLight(0xfff1e0, 1.9);
    key.position.set(3.5, 5, 4.5);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x34d399, 1.4);
    rim.position.set(-4, 2.5, -3);
    this.scene.add(rim);

    const fill = new THREE.DirectionalLight(0x38bdf8, 0.85);
    fill.position.set(0, -1, 3);
    this.scene.add(fill);
  }

  buildHumanBody() {
    this.figure = new THREE.Group();
    this.figure.position.y = -0.14;

    // Smooth anatomical human sculpture PBR material (like 3D InBody / DEXA body scanner)
    this.skinMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8a484,
      roughness: 0.44,
      metalness: 0.05,
      clearcoat: 0.14,
      clearcoatRoughness: 0.6
    });

    // Subtle darker accent for hair contour only
    const hairMat = new THREE.MeshStandardMaterial({
      color: 0x26211d,
      roughness: 0.72,
      metalness: 0.05
    });

    // === HEAD & NECK ===
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.4;
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.205, 28, 24), this.skinMat);
    cranium.scale.set(0.92, 1.08, 0.98);
    headGroup.add(cranium);

    const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.155, 20, 18), this.skinMat);
    jaw.position.set(0, -0.08, 0.04);
    jaw.scale.set(0.86, 0.92, 0.9);
    headGroup.add(jaw);

    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.212, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    hair.position.set(0, 0.02, -0.015);
    hair.scale.set(0.94, 1.06, 1.0);
    headGroup.add(hair);
    this.figure.add(headGroup);

    // Neck & Trapezius
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.105, 0.22, 24), this.skinMat);
    neck.position.y = 1.13;
    this.figure.add(neck);

    this.traps = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 18), this.skinMat);
    this.traps.position.set(0, 1.0, -0.02);
    this.traps.scale.set(1.55, 0.46, 0.72);
    this.figure.add(this.traps);

    // === SEAMLESS ANATOMICAL TORSO ===
    const chestPoints = [
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.31, 0.16),
      new THREE.Vector2(0.36, 0.36),
      new THREE.Vector2(0.37, 0.54),
      new THREE.Vector2(0.24, 0.64)
    ];
    this.chestMesh = new THREE.Mesh(new THREE.LatheGeometry(chestPoints, 36), this.skinMat);
    this.chestMesh.position.y = 0.42;
    this.chestMesh.scale.set(1, 1, 0.68);
    this.figure.add(this.chestMesh);

    // Sculpted Pectorals / Chest contour
    this.pecsGroup = new THREE.Group();
    this.pecsGroup.position.set(0, 0.82, 0.17);
    [-1, 1].forEach((side) => {
      const pec = new THREE.Mesh(new THREE.SphereGeometry(0.155, 24, 18), this.skinMat);
      pec.position.set(side * 0.145, 0, 0);
      pec.scale.set(1.14, 0.82, 0.62);
      this.pecsGroup.add(pec);
    });
    this.figure.add(this.pecsGroup);

    // Midsection / Waist (seamless skin anatomy)
    const waistPoints = [
      new THREE.Vector2(0.29, 0.0),
      new THREE.Vector2(0.275, 0.18),
      new THREE.Vector2(0.285, 0.36),
      new THREE.Vector2(0.30, 0.44)
    ];
    this.waistMesh = new THREE.Mesh(new THREE.LatheGeometry(waistPoints, 36), this.skinMat);
    this.waistMesh.position.y = 0.04;
    this.waistMesh.scale.set(1, 1, 0.7);
    this.figure.add(this.waistMesh);

    // Sculpted Abdominal relief (visible when lean/fit)
    this.absGroup = new THREE.Group();
    this.absGroup.position.set(0, 0.34, 0.185);
    for (let row = 0; row < 3; row++) {
      [-1, 1].forEach((side) => {
        const ab = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 12), this.skinMat);
        ab.position.set(side * 0.058, 0.11 - row * 0.11, 0);
        ab.scale.set(1.05, 0.85, 0.4);
        this.absGroup.add(ab);
      });
    }
    this.figure.add(this.absGroup);

    // Dynamic Belly / Abdominal fullness (scales smoothly for overweight/high body fat)
    this.bellyMesh = new THREE.Mesh(new THREE.SphereGeometry(0.27, 28, 22), this.skinMat);
    this.bellyMesh.position.set(0, 0.25, 0.11);
    this.bellyMesh.scale.set(0.95, 0.9, 0.1);
    this.figure.add(this.bellyMesh);

    // === PELVIS & GLUTES (Seamless anatomical sculpture, no clothing overlay) ===
    const hipPoints = [
      new THREE.Vector2(0.28, 0.0),
      new THREE.Vector2(0.34, 0.14),
      new THREE.Vector2(0.33, 0.28),
      new THREE.Vector2(0.295, 0.36)
    ];
    this.hipsMesh = new THREE.Mesh(new THREE.LatheGeometry(hipPoints, 36), this.skinMat);
    this.hipsMesh.position.y = -0.28;
    this.hipsMesh.scale.set(1, 1, 0.74);
    this.figure.add(this.hipsMesh);

    this.glutesGroup = new THREE.Group();
    this.glutesGroup.position.set(0, -0.14, -0.125);
    [-1, 1].forEach((side) => {
      const glute = new THREE.Mesh(new THREE.SphereGeometry(0.162, 22, 18), this.skinMat);
      glute.position.set(side * 0.128, 0, 0);
      glute.scale.set(1.0, 1.04, 0.84);
      this.glutesGroup.add(glute);
    });
    this.figure.add(this.glutesGroup);

    // === ARMS (Deltoids + Biceps/Triceps + Forearms + Hands) ===
    this.leftArm = new THREE.Group();
    this.rightArm = new THREE.Group();
    [-1, 1].forEach((side) => {
      const arm = side === -1 ? this.leftArm : this.rightArm;

      const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.135, 22, 18), this.skinMat);
      deltoid.scale.set(1.05, 1.12, 0.95);
      arm.add(deltoid);

      const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.36, 10, 20), this.skinMat);
      upperArm.position.set(side * 0.045, -0.28, 0);
      upperArm.rotation.z = side * 0.1;
      arm.add(upperArm);

      const foreArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.34, 10, 18), this.skinMat);
      foreArm.position.set(side * 0.095, -0.68, 0.04);
      foreArm.rotation.z = side * 0.06;
      arm.add(foreArm);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), this.skinMat);
      hand.position.set(side * 0.11, -0.92, 0.06);
      hand.scale.set(0.78, 1.15, 0.65);
      arm.add(hand);

      arm.position.set(side * 0.44, 0.92, 0);
      this.figure.add(arm);
    });

    // === LEGS (Thighs + Calves + Feet — continuous anatomical form) ===
    this.legsGroup = new THREE.Group();
    [-1, 1].forEach((side) => {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.54, 12, 22), this.skinMat);
      thigh.position.set(side * 0.16, -0.56, 0);
      this.legsGroup.add(thigh);

      const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.48, 10, 20), this.skinMat);
      calf.position.set(side * 0.16, -1.14, -0.02);
      this.legsGroup.add(calf);

      const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.13, 8, 14), this.skinMat);
      foot.rotation.x = Math.PI / 2;
      foot.position.set(side * 0.16, -1.48, 0.06);
      this.legsGroup.add(foot);
    });
    this.figure.add(this.legsGroup);

    // === HOLOGRAPHIC FITNESS SCANNER PEDESTAL ===
    const baseDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 0.9, 0.06, 40),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.3 })
    );
    baseDisc.position.y = -1.56;
    this.figure.add(baseDisc);

    this.scanRingMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.65
    });
    this.scanRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.014, 12, 48), this.scanRingMat);
    this.scanRing.rotation.x = Math.PI / 2;
    this.scanRing.position.y = 0;
    this.figure.add(this.scanRing);

    this.scene.add(this.figure);
  }

  /**
   * Morphs the human body organically according to BMI, Body Fat %, and Gender:
   * - Underweight: slender limbs, narrow torso & shoulders
   * - Fit / Athlete: broad muscular shoulders/pecs, toned abs, athletic V-taper
   * - Overweight / Obese / High BF: visibly fuller belly, wider waist, softer build
   */
  updateMetrics({ gender, bmi, bodyfat, statusTier }) {
    if (!this.renderer) return;

    const isFemale = gender === 'female';
    const clampedBmi = Math.max(15.5, Math.min(38, bmi || 22));
    const bf = Math.max(5, Math.min(48, bodyfat || 15));

    // Normalized body fat excess (0 = athletic/lean, 1 = very high body fat)
    const leanRef = isFemale ? 20 : 13;
    const fatExcess = Math.max(0, Math.min(1, (bf - leanRef) / 20));
    const leanness = Math.max(0, Math.min(1, 1 - (bf - (isFemale ? 17 : 10)) / 14));

    // Underweight slimness factor (0 = normal+, 1 = very underweight)
    const slimFactor = Math.max(0, Math.min(1, (19.5 - clampedBmi) / 4));
    // Muscular fullness when BMI is healthy/athletic AND body fat is low
    const muscleFactor = Math.max(0, Math.min(1, ((clampedBmi - 19) / 7) * leanness));

    this.targetMorph.isFemale = isFemale;

    if (isFemale) {
      this.targetMorph.shoulderX = 0.88 - slimFactor * 0.14 + muscleFactor * 0.1 + fatExcess * 0.12;
      this.targetMorph.chestX = 0.88 - slimFactor * 0.15 + muscleFactor * 0.12 + fatExcess * 0.24;
      this.targetMorph.chestZ = 0.64 - slimFactor * 0.1 + fatExcess * 0.24;
      this.targetMorph.pecScale = 1.05 - slimFactor * 0.2 + fatExcess * 0.22;
      this.targetMorph.waistX = 0.78 - slimFactor * 0.16 + fatExcess * 0.56;
      this.targetMorph.waistZ = 0.64 - slimFactor * 0.12 + fatExcess * 0.5;
      this.targetMorph.bellyScale = 0.08 + fatExcess * 1.15;
      this.targetMorph.absOpacity = leanness * (1 - slimFactor * 0.5);
      this.targetMorph.hipX = 1.04 - slimFactor * 0.16 + muscleFactor * 0.12 + fatExcess * 0.36;
      this.targetMorph.hipZ = 0.76 - slimFactor * 0.12 + fatExcess * 0.34;
      this.targetMorph.armScale = 0.86 - slimFactor * 0.18 + muscleFactor * 0.16 + fatExcess * 0.26;
      this.targetMorph.legScale = 0.94 - slimFactor * 0.18 + muscleFactor * 0.16 + fatExcess * 0.3;
    } else {
      this.targetMorph.shoulderX = 1.04 - slimFactor * 0.2 + muscleFactor * 0.22 + fatExcess * 0.14;
      this.targetMorph.chestX = 1.0 - slimFactor * 0.2 + muscleFactor * 0.22 + fatExcess * 0.28;
      this.targetMorph.chestZ = 0.68 - slimFactor * 0.14 + muscleFactor * 0.16 + fatExcess * 0.28;
      this.targetMorph.pecScale = 0.95 - slimFactor * 0.28 + muscleFactor * 0.38 + fatExcess * 0.2;
      this.targetMorph.waistX = 0.88 - slimFactor * 0.2 + fatExcess * 0.62;
      this.targetMorph.waistZ = 0.68 - slimFactor * 0.14 + fatExcess * 0.56;
      this.targetMorph.bellyScale = 0.08 + fatExcess * 1.3;
      this.targetMorph.absOpacity = leanness * (1 - slimFactor * 0.4);
      this.targetMorph.hipX = 0.94 - slimFactor * 0.16 + muscleFactor * 0.1 + fatExcess * 0.36;
      this.targetMorph.hipZ = 0.72 - slimFactor * 0.12 + fatExcess * 0.34;
      this.targetMorph.armScale = 0.96 - slimFactor * 0.22 + muscleFactor * 0.28 + fatExcess * 0.26;
      this.targetMorph.legScale = 0.98 - slimFactor * 0.2 + muscleFactor * 0.24 + fatExcess * 0.28;
    }

    if (statusTier === 'danger') {
      this.targetMorph.accentColor.setHex(0xf43f5e);
    } else if (statusTier === 'warning') {
      this.targetMorph.accentColor.setHex(0xf59e0b);
    } else {
      this.targetMorph.accentColor.setHex(0x10b981);
    }
  }

  setTheme(theme) {
    if (!this.renderer) return;
    this.ambient.intensity = theme === 'light' ? 1.15 : 0.85;
  }

  bindEvents() {
    let prevX = 0;

    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      prevX = e.clientX;
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      this.targetRotY += (e.clientX - prevX) * 0.014;
      prevX = e.clientX;
    });

    window.addEventListener('pointerup', () => {
      this.isDragging = false;
    });

    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    if (!this.renderer) return;
    const width = Math.max(1, this.container.clientWidth || 280);
    const height = Math.max(1, this.container.clientHeight || 200);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  observeVisibility() {
    const observer = new IntersectionObserver(
      (entries) => {
        this.isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(this.container);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    if (!this.isVisible || !this.renderer) return;

    const elapsed = this.clock.getElapsedTime();
    const reduced = prefersReducedMotion();
    const m = this.targetMorph;
    const lerp = 0.08;

    // Smooth anatomical morphing
    this.chestMesh.scale.x += (m.chestX - this.chestMesh.scale.x) * lerp;
    this.chestMesh.scale.z += (m.chestZ - this.chestMesh.scale.z) * lerp;
    this.traps.scale.x += (m.shoulderX * 1.45 - this.traps.scale.x) * lerp;

    this.pecsGroup.scale.x += (m.pecScale - this.pecsGroup.scale.x) * lerp;
    this.pecsGroup.scale.y += (m.pecScale - this.pecsGroup.scale.y) * lerp;
    this.pecsGroup.scale.z += (m.pecScale - this.pecsGroup.scale.z) * lerp;
    this.pecsGroup.position.z = 0.12 + this.chestMesh.scale.z * 0.14;

    this.waistMesh.scale.x += (m.waistX - this.waistMesh.scale.x) * lerp;
    this.waistMesh.scale.z += (m.waistZ - this.waistMesh.scale.z) * lerp;

    // Belly prominence when body fat is elevated
    const targetBellyZ = 0.12 + m.bellyScale * 0.85;
    const targetBellyX = 0.72 + m.bellyScale * 0.65;
    this.bellyMesh.scale.z += (targetBellyZ - this.bellyMesh.scale.z) * lerp;
    this.bellyMesh.scale.x += (targetBellyX - this.bellyMesh.scale.x) * lerp;
    this.bellyMesh.visible = this.bellyMesh.scale.z > 0.22;

    // Sculpted abs visible when lean/athletic
    this.absGroup.visible = m.absOpacity > 0.35 && !this.bellyMesh.visible;
    this.absGroup.position.z = 0.14 + this.waistMesh.scale.z * 0.12;

    this.hipsMesh.scale.x += (m.hipX - this.hipsMesh.scale.x) * lerp;
    this.hipsMesh.scale.z += (m.hipZ - this.hipsMesh.scale.z) * lerp;
    this.glutesGroup.scale.x += (m.hipX - this.glutesGroup.scale.x) * lerp;
    this.glutesGroup.scale.z += (m.hipZ * 1.2 - this.glutesGroup.scale.z) * lerp;

    const armX = 0.41 * m.shoulderX;
    this.leftArm.position.x += (-armX - this.leftArm.position.x) * lerp;
    this.rightArm.position.x += (armX - this.rightArm.position.x) * lerp;
    const nextArmScale = this.leftArm.scale.x + (m.armScale - this.leftArm.scale.x) * lerp;
    this.leftArm.scale.set(nextArmScale, 1, nextArmScale);
    this.rightArm.scale.set(nextArmScale, 1, nextArmScale);

    const nextLegScale = this.legsGroup.scale.x + (m.legScale - this.legsGroup.scale.x) * lerp;
    this.legsGroup.scale.set(nextLegScale, 1, nextLegScale);

    this.scanRingMat.color.lerp(m.accentColor, 0.08);

    if (!reduced) {
      if (!this.isDragging) {
        this.targetRotY += 0.007;
      }
      this.currentRotY += (this.targetRotY - this.currentRotY) * 0.1;
      this.figure.rotation.y = this.currentRotY;
      this.scanRing.position.y = Math.sin(elapsed * 1.7) * 1.05;
    }

    this.renderer.render(this.scene, this.camera);
  }
}
