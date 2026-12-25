import * as THREE from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';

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

  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.2, 24), chromeMat);
  bar.rotation.z = Math.PI / 2;
  group.add(bar);

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.85, 24), gripMat);
  grip.rotation.z = Math.PI / 2;
  group.add(grip);

  [-1, 1].forEach((side) => {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 20), accentMat);
    collar.rotation.z = Math.PI / 2;
    collar.position.x = side * 0.52;
    group.add(collar);

    const plateLarge = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.24, 8), plateMat);
    plateLarge.rotation.z = Math.PI / 2;
    plateLarge.position.x = side * 0.72;
    group.add(plateLarge);

    const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.026, 14, 36), accentMat);
    midRing.rotation.y = Math.PI / 2;
    midRing.position.x = side * 0.85;
    group.add(midRing);

    const plateMed = new THREE.Mesh(new THREE.CylinderGeometry(0.61, 0.61, 0.2, 8), plateMat);
    plateMed.rotation.z = Math.PI / 2;
    plateMed.position.x = side * 0.97;
    group.add(plateMed);

    const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.39, 0.11, 8), chromeMat);
    endCap.rotation.z = Math.PI / 2;
    endCap.position.x = side * 1.1;
    group.add(endCap);

    const endRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.022, 12, 28), secondaryMat);
    endRing.rotation.y = Math.PI / 2;
    endRing.position.x = side * 1.16;
    group.add(endRing);
  });

  group.scale.setScalar(scale);
  group.userData = { plateMat, accentMat };
  return group;
}

/**
 * 1. Hero Interactive Multi-Dumbbell 3D Scene
 *    - Instant touch/click physics burst: tapping ANYWHERE on the 3D dumbbells/stage
 *      launches chaotic scatter, high-speed multi-axis spinning, bounce & glowing shockwave!
 *    - Repeated taps stack energy for wilder spins & motion, then spring smoothly back.
 */
export class Hero3DScene {
  constructor(canvas, container, fallbackEl) {
    this.canvas = canvas;
    this.container = container;
    this.fallbackEl = fallbackEl;
    this.isVisible = true;
    this.isDragging = false;
    this.dragRotX = 0;
    this.dragRotY = 0;
    this.mouseX = 0;
    this.mouseY = 0;
    this.scrollProgress = 0;
    this.clock = new THREE.Clock();

    this.burstEnergy = 0;
    this.shockwaveProgress = 0;
    this.lastTapTime = 0;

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
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.82);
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

    const configs = [
      {
        scale: 0.86,
        accentHex: 0x10b981,
        secondaryHex: 0xf59e0b,
        basePos: new THREE.Vector3(0, 0.1, 0.25),
        baseRot: new THREE.Vector3(0.18, -0.35, -0.2),
        phase: 0
      },
      {
        scale: 0.62,
        accentHex: 0xf59e0b,
        secondaryHex: 0x34d399,
        basePos: new THREE.Vector3(-1.3, -0.66, -0.32),
        baseRot: new THREE.Vector3(-0.25, 0.55, 0.42),
        phase: 1.8
      },
      {
        scale: 0.62,
        accentHex: 0x38bdf8,
        secondaryHex: 0x10b981,
        basePos: new THREE.Vector3(1.3, 0.68, -0.32),
        baseRot: new THREE.Vector3(0.3, -0.6, -0.38),
        phase: 3.4
      }
    ];

    this.dbStates = configs.map((cfg) => {
      const mesh = createDumbbellMesh(cfg);
      mesh.position.copy(cfg.basePos);
      mesh.rotation.set(cfg.baseRot.x, cfg.baseRot.y, cfg.baseRot.z);
      this.rig.add(mesh);
      return {
        mesh,
        basePos: cfg.basePos,
        baseRot: cfg.baseRot,
        phase: cfg.phase,
        offset: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        rotOffset: new THREE.Vector3(),
        angVel: new THREE.Vector3()
      };
    });

    this.scene.add(this.rig);
  }

  buildOrbitalRings() {
    this.ringGroup = new THREE.Group();

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.9, 0.016, 16, 90),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.42 })
    );
    ring1.rotation.x = Math.PI / 2.5;
    ring1.rotation.y = 0.25;

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.013, 16, 90),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.32 })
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
    this.shockwave = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.58, 48), this.shockwaveMat);
    this.scene.add(this.shockwave);
  }

  buildParticles() {
    const count = 70;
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
      size: 0.05,
      transparent: true,
      opacity: 0.65
    });
    this.particles = new THREE.Points(geo, mat);
    this.scene.add(this.particles);
  }

  /**
   * Chaotic energetic impulse when user taps/clicks the dumbbells!
   */
  triggerChaoticBurst() {
    const now = performance.now();
    if (now - this.lastTapTime < 90) return;
    this.lastTapTime = now;

    this.burstEnergy = Math.min(2.2, this.burstEnergy + 1.0);
    this.shockwaveProgress = 1.0;

    const palette = [0x10b981, 0xf59e0b, 0x38bdf8];
    this.shockwaveMat.color.setHex(palette[Math.floor(Math.random() * palette.length)]);

    this.dbStates.forEach((st, idx) => {
      // Random scatter velocity (up/down/outward/chaotic)
      const dirX = (Math.random() - 0.5) * 9.5 + (idx === 1 ? -2.2 : idx === 2 ? 2.2 : 0);
      const dirY = (Math.random() - 0.5) * 9.5 + (idx === 0 ? 3.2 : -1.5);
      const dirZ = (Math.random() - 0.5) * 6.0;
      st.vel.x += dirX;
      st.vel.y += dirY;
      st.vel.z += dirZ;

      // High-speed chaotic multi-axis spin
      st.angVel.x += (Math.random() - 0.5) * 18;
      st.angVel.y += (Math.random() > 0.5 ? 1 : -1) * (12 + Math.random() * 14);
      st.angVel.z += (Math.random() - 0.5) * 16;
    });
  }

  setTheme(theme) {
    if (!this.renderer) return;
    const plateHex = theme === 'light' ? 0x1e293b : 0x162032;
    this.ambientLight.intensity = theme === 'light' ? 1.15 : 0.82;
    this.dbStates.forEach((st) => st.mesh.userData.plateMat.color.setHex(plateHex));
    this.particles.material.color.setHex(theme === 'light' ? 0x059669 : 0x34d399);
  }

  bindEvents() {
    let prevX = 0;
    let prevY = 0;

    this.container.addEventListener('pointermove', (e) => {
      const rect = this.container.getBoundingClientRect();
      this.mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      this.mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      if (this.isDragging) {
        this.dragRotY += (e.clientX - prevX) * 0.01;
        this.dragRotX += (e.clientY - prevY) * 0.01;
        prevX = e.clientX;
        prevY = e.clientY;
      }
    });

    // Fire chaotic burst immediately on pointerdown anywhere on the 3D stage (100% reliable on mobile touch & desktop)
    this.container.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      this.triggerChaoticBurst();
    });

    // Also support accessibility / synthetic clicks
    this.container.addEventListener('click', () => {
      this.triggerChaoticBurst();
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

    const dt = Math.min(0.04, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;
    const reduced = prefersReducedMotion();

    if (!reduced) {
      this.burstEnergy = Math.max(0, this.burstEnergy - dt * 1.1);
      if (this.shockwaveProgress > 0) {
        this.shockwaveProgress = Math.max(0, this.shockwaveProgress - dt * 1.6);
      }

      const targetY = this.mouseX * 0.4 + this.dragRotY + this.scrollProgress * 1.15;
      const targetX = this.mouseY * 0.25 + this.dragRotX + this.scrollProgress * 0.25;
      this.rig.rotation.y += (targetY - this.rig.rotation.y) * 0.08;
      this.rig.rotation.x += (targetX - this.rig.rotation.x) * 0.08;

      // Spring-damper physics for chaotic scatter & high-speed spin
      const stiffness = 26;
      const damping = 4.6;
      const angDamping = 2.6;

      this.dbStates.forEach((st, idx) => {
        // Spring pull back toward 0 offset
        st.vel.x += (-st.offset.x * stiffness - st.vel.x * damping) * dt;
        st.vel.y += (-st.offset.y * stiffness - st.vel.y * damping) * dt;
        st.vel.z += (-st.offset.z * stiffness - st.vel.z * damping) * dt;

        st.offset.addScaledVector(st.vel, dt);
        // Clamp scatter so dumbbells stay dramatically visible inside frame
        st.offset.clampLength(0, 1.35);

        // Angular spin decay
        st.angVel.multiplyScalar(Math.max(0, 1 - angDamping * dt));
        st.rotOffset.addScaledVector(st.angVel, dt);

        const idleBob = Math.sin(elapsed * 1.7 + st.phase) * 0.11;
        const scrollDip = idx === 0 ? -this.scrollProgress * 0.18 : 0;

        st.mesh.position.set(
          st.basePos.x + st.offset.x,
          st.basePos.y + idleBob + scrollDip + st.offset.y,
          st.basePos.z + st.offset.z
        );

        st.mesh.rotation.set(
          st.baseRot.x + Math.sin(elapsed * 1.3 + st.phase) * 0.16 + st.rotOffset.x,
          st.baseRot.y + elapsed * (idx === 1 ? -0.65 : 0.65) + st.rotOffset.y,
          st.baseRot.z + Math.cos(elapsed * 1.2 + st.phase) * 0.12 + st.rotOffset.z
        );

        st.mesh.userData.accentMat.emissiveIntensity = 0.55 + this.burstEnergy * 1.2;
      });

      const sw = this.shockwaveProgress;
      this.shockwave.scale.setScalar(sw > 0 ? 1 + (1 - sw) * 4.5 : 0.01);
      this.shockwaveMat.opacity = sw > 0 ? sw * 0.7 : 0;

      this.ringGroup.rotation.z = elapsed * 0.25 + this.scrollProgress * 0.8 + this.burstEnergy * 1.8;
      this.ringGroup.rotation.y = -elapsed * 0.2 - this.burstEnergy * 0.9;
      this.particles.rotation.y = elapsed * 0.1 + this.burstEnergy * 0.8;

      const baseZ = this.baseCameraZ || 6.2;
      this.camera.position.z = baseZ - Math.min(0.65, this.scrollProgress * 0.5);
    }

    this.renderer.render(this.scene, this.camera);
  }
}

/**
 * 2. Organic Sculpted 3D Human Body Visualizer (SDF / MarchingCubes Isosurface)
 *    - Single continuous, seamless anatomical human sculpture (ZERO blocky Roblox joints!)
 *    - Dynamically grows/shrinks real anatomical muscle groups (deltoids, pecs, lats,
 *      biceps, quads, calves, glutes) and body fat (waist, belly, obliques, hips)
 *      directly from calculated BMI, Body Fat %, and Gender.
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
    this.rebuildTimer = null;
    this.accentTarget = new THREE.Color(0x10b981);

    this.currentMetrics = {
      gender: 'male',
      bmi: 22.9,
      bodyfat: 12.9,
      statusTier: 'fit'
    };

    this.renderer = createRenderer(canvas);
    if (!this.renderer) return;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    this.camera.position.set(0, 0.14, 4.95);

    this.setupLights();
    this.buildSculptedBody();
    this.sculptFromMetrics(this.currentMetrics);
    this.bindEvents();
    this.resize();
    this.observeVisibility();
    this.animate();
  }

  setupLights() {
    // Controlled studio lighting so the pure white sculpture shows crisp muscle shadows & never looks flat
    this.ambient = new THREE.AmbientLight(0xdbe4f0, 0.24);
    this.scene.add(this.ambient);

    // Cool slate ground bounce creates crisp underside shadows on white matte forms
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x1e293b, 0.42);
    this.scene.add(this.hemi);

    // Primary front-side studio key light for sculpted chest, waist, abs & hip shadows
    this.keyLight = new THREE.DirectionalLight(0xffffff, 2.25);
    this.keyLight.position.set(3.4, 4.4, 3.6);
    this.scene.add(this.keyLight);

    // Subtle cool side-fill to keep shadow side readable with depth
    this.fillLight = new THREE.DirectionalLight(0x94a3b8, 0.52);
    this.fillLight.position.set(-3.6, 1.4, 2.0);
    this.scene.add(this.fillLight);

    // Crisp Back Rim Light to outline the white sculpture sharply against both dark & light backgrounds
    this.rimLight = new THREE.DirectionalLight(0x34d399, 1.85);
    this.rimLight.position.set(-1.8, 3.0, -4.6);
    this.scene.add(this.rimLight);
  }

  /**
   * Generates subtle fine matte studio-plaster/porcelain micro-grain bump texture
   * for the clean white modern studio sculpture finish.
   */
  createAnatomicalTextures() {
    const size = 256;

    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cCtx = colorCanvas.getContext('2d');
    const grad = cCtx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#f8fafc');
    grad.addColorStop(0.5, '#f1f5f9');
    grad.addColorStop(1, '#e6ecf2');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bCtx = bumpCanvas.getContext('2d');
    const bImg = bCtx.createImageData(size, size);

    for (let i = 0; i < bImg.data.length; i += 4) {
      const grain = (Math.random() - 0.5) * 18;
      const bVal = Math.max(0, Math.min(255, 128 + grain));
      bImg.data[i] = bVal;
      bImg.data[i + 1] = bVal;
      bImg.data[i + 2] = bVal;
      bImg.data[i + 3] = 255;
    }
    bCtx.putImageData(bImg, 0, 0);

    const map = new THREE.CanvasTexture(colorCanvas);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(2, 2);
    map.colorSpace = THREE.SRGBColorSpace;

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(4, 4);

    return { map, bumpMap };
  }

  buildSculptedBody() {
    this.figure = new THREE.Group();

    const { map, bumpMap } = this.createAnatomicalTextures();

    // Clean off-white modern studio sculpture material (smooth satin-matte finish, clear shadow relief)
    this.skinMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f6f9,
      map,
      bumpMap,
      bumpScale: 0.01,
      roughness: 0.54,
      metalness: 0.02,
      clearcoat: 0.08,
      clearcoatRoughness: 0.72
    });

    // High-resolution seamless MarchingCubes (56^3) for smooth, crisp anatomical transitions
    this.isolationVal = 44;
    this.subtractVal = 12;
    this.bodyField = new MarchingCubes(56, this.skinMat, true, false, 96000);
    this.bodyField.isolation = this.isolationVal;
    this.bodyField.scale.set(1.64, 1.64, 1.64);
    this.bodyField.position.set(0, 0.04, 0);
    this.figure.add(this.bodyField);

    // Subtle Pedestal Base
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.84, 0.055, 40),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.45, roughness: 0.45 })
    );
    pedestal.position.y = -1.32;
    this.figure.add(pedestal);

    // Waist-centered circular indicator ring (tracks waist width & health status color)
    this.scanRingMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.84
    });
    this.scanRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.014, 12, 56), this.scanRingMat);
    this.scanRing.rotation.x = Math.PI / 2;
    this.scanRing.position.y = 0.24; // Waist level
    this.waistRingTargetScale = 1.0;
    this.figure.add(this.scanRing);

    this.scene.add(this.figure);
  }

  /**
   * Exact radius-to-strength helper for MarchingCubes:
   * Surface occurs where strength / R^2 - subtract = isolation => strength = R^2 * (isolation + subtract)
   */
  addRadius(x, y, z, radius) {
    const strength = radius * radius * (this.isolationVal + this.subtractVal);
    this.bodyField.addBall(x, y, z, strength, this.subtractVal);
  }

  /**
   * Dense overlapping organic segment guaranteed to stay 100% solid & seamless
   */
  addLimb(p0, p1, rStart, rEnd) {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dz = p1[2] - p0[2];
    const dist = Math.hypot(dx, dy, dz);
    const minR = Math.max(0.014, Math.min(rStart, rEnd));
    const steps = Math.max(4, Math.ceil(dist / (minR * 0.56)));

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = p0[0] + dx * t;
      const y = p0[1] + dy * t;
      const z = p0[2] + dz * t;
      const r = rStart + (rEnd - rStart) * t;
      this.addRadius(x, y, z, r);
    }
  }

  /**
   * Sculpt distinct Male & Female anatomical proportions dynamically driven by BMI & Body Fat %:
   * - Male: broader shoulders, wide sculpted chest/pecs, straight/V-taper waist, defined abs when lean
   * - Female: narrower graceful shoulders, fuller proportional bust, noticeably slimmer hourglass waist,
   *   dominant smooth hip/glute/thigh curves & natural lumbar back arch
   */
  sculptFromMetrics({ gender, bmi, bodyfat, statusTier }) {
    if (!this.renderer || !this.bodyField) return;

    const isFemale = gender === 'female';
    const clampedBmi = Math.max(15.5, Math.min(38, bmi || 22));
    const bf = Math.max(5, Math.min(48, bodyfat || 15));

    // Normalized physiological factors
    const leanRef = isFemale ? 20 : 13;
    const fatExcess = Math.max(0, Math.min(1, (bf - leanRef) / 20)); // 0=lean, 1=high fat
    const leanness = Math.max(0, Math.min(1, 1 - (bf - (isFemale ? 18 : 11)) / 15));
    const slim = Math.max(0, Math.min(1, (19.5 - clampedBmi) / 4)); // 1=very underweight
    const muscle = Math.max(0, Math.min(1, ((clampedBmi - 18.2) / 7.2) * (0.35 + leanness * 0.65)));

    // Clear Male vs Female anatomical dimensions
    const shoulderX = (isFemale ? 0.08 : 0.122) - slim * 0.011 + muscle * (isFemale ? 0.01 : 0.024) + fatExcess * 0.015;
    const chestCoreR = (isFemale ? 0.044 : 0.062) - slim * 0.008 + muscle * 0.011 + fatExcess * 0.021;
    const pecR = (isFemale ? 0.051 : 0.045) - slim * 0.006 + muscle * (isFemale ? 0.005 : 0.016) + fatExcess * 0.014;
    const waistCoreR = (isFemale ? 0.032 : 0.05) - slim * 0.006 + fatExcess * 0.036;
    const hipX = (isFemale ? 0.072 : 0.044) - slim * 0.006 + muscle * 0.009 + fatExcess * 0.019;
    const hipR = (isFemale ? 0.068 : 0.053) - slim * 0.008 + muscle * 0.011 + fatExcess * 0.026;
    const deltoidR = (isFemale ? 0.026 : 0.041) - slim * 0.005 + muscle * (isFemale ? 0.007 : 0.015) + fatExcess * 0.006;
    const armR = (isFemale ? 0.021 : 0.03) - slim * 0.004 + muscle * (isFemale ? 0.006 : 0.012) + fatExcess * 0.009;
    const thighR = (isFemale ? 0.049 : 0.044) - slim * 0.008 + muscle * 0.013 + fatExcess * 0.016;
    const calfR = (isFemale ? 0.025 : 0.031) - slim * 0.0045 + muscle * 0.008 + fatExcess * 0.007;

    // Sync waist indicator ring radius with actual waist/belly width
    this.waistRingTargetScale = 0.82 + (waistCoreR - 0.032) * 8.4 + fatExcess * 0.42;

    const field = this.bodyField;
    field.reset();

    // === 1. HEAD & DEFINED NECK ===
    this.addRadius(0.5, 0.88, 0.5, 0.048); // Cranium
    this.addRadius(0.5, 0.846, 0.514, 0.033); // Jaw & face
    this.addLimb([0.5, 0.832, 0.496], [0.5, 0.766, 0.495], isFemale ? 0.02 : 0.025, (isFemale ? 0.023 : 0.029) + muscle * 0.004);

    // Clavicle / Collarbone & Trapezius slope
    [-1, 1].forEach((s) => {
      this.addLimb(
        [0.5 + s * 0.015, 0.758, 0.489],
        [0.5 + s * (shoulderX * 0.86), 0.735, 0.492],
        (isFemale ? 0.018 : 0.027) + muscle * (isFemale ? 0.003 : 0.01),
        deltoidR * 0.82
      );
      this.addRadius(0.5 + s * (isFemale ? 0.04 : 0.056), 0.742, 0.52, 0.018);
    });

    // === 2. INNER SPINE & NATURAL BACK CURVE (Graceful Lumbar Arch for Female) ===
    const lumbarZ = isFemale ? 0.498 : 0.488; // Slight forward lumbar arch on female back
    this.addLimb([0.5, 0.745, 0.484], [0.5, 0.652, 0.486], chestCoreR * 0.92, chestCoreR * 0.78);
    this.addLimb([0.5, 0.652, 0.486], [0.5, 0.578, lumbarZ], chestCoreR * 0.74, waistCoreR);
    this.addLimb([0.5, 0.578, lumbarZ], [0.5, 0.488, isFemale ? 0.486 : 0.492], waistCoreR, hipR * 0.94);

    // === 3. CHEST (FULLER SCULPTED FEMALE BUST / MALE BROAD PECS) & BACK ===
    [-1, 1].forEach((s) => {
      if (isFemale) {
        // Fuller, rounded, realistic anatomical female chest/bust contour with smooth under-curve
        const bustX = 0.5 + s * (0.04 + fatExcess * 0.004);
        const bustY = 0.684;
        const bustZ = 0.548 + fatExcess * 0.012;
        this.addRadius(bustX, bustY, bustZ, pecR);
        // Smooth upper-chest transition into collarbone (avoids abrupt ledge)
        this.addRadius(bustX - s * 0.004, 0.708, bustZ - 0.018, pecR * 0.76);
        // Soft lower-outer fullness
        this.addRadius(bustX + s * 0.008, 0.668, bustZ - 0.006, pecR * 0.8);

        // Graceful upper back & subtle tapered ribcage
        this.addLimb(
          [0.5 + s * 0.042, 0.71, 0.472],
          [0.5 + s * (0.024 + fatExcess * 0.02), 0.59, 0.492],
          0.027 + muscle * 0.006 + fatExcess * 0.01,
          0.021 + fatExcess * 0.016
        );
        this.addRadius(0.5 + s * 0.032, 0.718, 0.456, 0.027 + muscle * 0.005);
      } else {
        // Male broad sculpted pectorals & V-taper lats
        const pecX = 0.5 + s * (0.048 + muscle * 0.005);
        const pecZ = 0.532 + muscle * 0.012 + fatExcess * 0.012;
        this.addRadius(pecX, 0.704, pecZ, pecR);
        this.addRadius(pecX + s * 0.015, 0.684, pecZ - 0.004, pecR * 0.84);

        this.addLimb(
          [0.5 + s * (0.064 + muscle * 0.02), 0.708, 0.474],
          [0.5 + s * (0.04 + fatExcess * 0.022), 0.59, 0.486],
          0.04 + muscle * 0.012 + fatExcess * 0.012,
          0.031 + fatExcess * 0.018
        );
        this.addRadius(0.5 + s * 0.044, 0.715, 0.456, 0.03 + muscle * 0.008);
      }
    });

    // === 4. SCULPTED WAIST / ABS vs DYNAMIC BELLY ===
    if (fatExcess > 0.28) {
      const bellyR = 0.046 + fatExcess * 0.052;
      this.addRadius(0.5, 0.578, 0.528 + fatExcess * 0.042, bellyR);
      this.addRadius(0.5, 0.532, 0.525 + fatExcess * 0.038, bellyR * 0.92);
      [-1, 1].forEach((s) => {
        this.addRadius(0.5 + s * (0.046 + fatExcess * 0.026), 0.558, 0.498, 0.035 + fatExcess * 0.028);
      });
    } else if (!isFemale) {
      // Male 6-pack abs relief & obliques
      const abDef = Math.max(0.45, leanness) * (1 - slim * 0.35);
      const abR = 0.023 + muscle * 0.008 * abDef;
      const abZ = 0.53 + muscle * 0.01 * abDef;

      [0.634, 0.591, 0.547].forEach((rowY, rowIdx) => {
        const rowSpread = rowIdx === 2 ? 0.019 : 0.023;
        [-1, 1].forEach((s) => {
          this.addRadius(0.5 + s * rowSpread, rowY, abZ - rowIdx * 0.002, abR * (rowIdx === 2 ? 0.9 : 1));
        });
      });

      [-1, 1].forEach((s) => {
        this.addLimb(
          [0.5 + s * (0.049 + muscle * 0.005), 0.624, 0.504],
          [0.5 + s * (0.043 + fatExcess * 0.015), 0.524, 0.508],
          0.022 + muscle * 0.004,
          0.024 + fatExcess * 0.012
        );
      });
    } else {
      // Female toned, smooth narrow hourglass abdomen (keeps waist clearly pinched & smooth)
      const abZ = 0.516 + muscle * 0.005;
      [-1, 1].forEach((s) => {
        this.addRadius(0.5 + s * 0.017, 0.618, abZ, 0.017 + muscle * 0.003);
        this.addRadius(0.5 + s * 0.016, 0.574, abZ, 0.016 + muscle * 0.003);
      });
    }

    // === 5. PELVIS, HIPS & SCULPTED GLUTES (Dominant Hourglass Hip & Glute Curve for Female) ===
    [-1, 1].forEach((s) => {
      if (isFemale) {
        // Smooth flared iliac hip crest -> outer hip -> upper thigh sweep
        this.addRadius(0.5 + s * (hipX * 0.86), 0.506, 0.495, hipR * 0.78);
        this.addRadius(0.5 + s * hipX, 0.476, 0.494, hipR * 0.92);
        this.addRadius(0.5 + s * (hipX * 0.98), 0.442, 0.496, hipR * 0.82);
        // Sculpted full glute projection complementing the lumbar back arch
        this.addRadius(
          0.5 + s * (hipX * 0.74),
          0.468,
          0.446 - fatExcess * 0.01,
          0.056 + muscle * 0.012 + fatExcess * 0.018
        );
      } else {
        this.addRadius(0.5 + s * hipX, 0.486, 0.495, hipR * 0.82);
        this.addRadius(
          0.5 + s * (hipX * 0.8),
          0.472,
          0.46 - fatExcess * 0.008,
          0.044 + muscle * 0.011 + fatExcess * 0.018
        );
      }
    });

    // === 6. ARMS (Clean torso clearance + Deltoids/Biceps/Triceps) ===
    [-1, 1].forEach((s) => {
      const shX = 0.5 + s * shoulderX;
      const elX = shX + s * ((isFemale ? 0.052 : 0.044) + fatExcess * 0.022);
      const wrX = elX + s * 0.03;

      this.addRadius(shX, 0.728, 0.496, deltoidR);
      this.addRadius(shX + s * 0.006, 0.718, 0.51, deltoidR * 0.76);

      this.addLimb([shX, 0.72, 0.495], [elX, 0.585, 0.492], armR * 1.02, armR * 0.82);
      this.addRadius(shX + s * 0.022, 0.652, 0.512, armR * (0.84 + muscle * (isFemale ? 0.2 : 0.42)));
      this.addRadius(shX + s * 0.024, 0.658, 0.476, armR * (0.8 + muscle * (isFemale ? 0.18 : 0.36)));

      this.addLimb([elX, 0.585, 0.492], [wrX, 0.455, 0.506], armR * 0.84, Math.max(0.016, armR * 0.56));
      this.addRadius(wrX + s * 0.004, 0.432, 0.51, 0.019);
    });

    // === 7. LEGS (Dominant Smooth Thigh Curve, Quads, Calves & Feet) ===
    [-1, 1].forEach((s) => {
      const topX = 0.5 + s * (hipX * (isFemale ? 0.86 : 0.88));
      const kneeX = 0.5 + s * (isFemale ? 0.052 : 0.058);
      const ankleX = 0.5 + s * (isFemale ? 0.052 : 0.06);

      this.addLimb([topX, 0.468, 0.495], [kneeX, 0.3, 0.502], thighR, thighR * 0.66);
      // Outer thigh & quad sweep
      this.addRadius(topX + s * (isFemale ? 0.014 : 0.012), 0.396, 0.514, thighR * (0.82 + muscle * 0.28));
      // Calf & slender ankle
      this.addLimb([kneeX, 0.3, 0.5], [ankleX, 0.145, 0.492], calfR * 0.94, Math.max(0.017, calfR * 0.6));
      this.addRadius(ankleX, 0.242, 0.478, calfR * (0.86 + muscle * 0.28));
      this.addLimb([ankleX, 0.135, 0.494], [ankleX, 0.128, 0.542], 0.021, 0.017);
    });

    field.update();

    if (statusTier === 'danger') {
      this.accentTarget.setHex(0xf43f5e);
    } else if (statusTier === 'warning') {
      this.accentTarget.setHex(0xf59e0b);
    } else {
      this.accentTarget.setHex(0x10b981);
    }
  }

  updateMetrics(metrics) {
    this.currentMetrics = metrics;
    if (!this.renderer) return;

    clearTimeout(this.rebuildTimer);
    this.rebuildTimer = setTimeout(() => {
      this.sculptFromMetrics(this.currentMetrics);
    }, 35);
  }

  setTheme(theme) {
    if (!this.renderer) return;
    // Keep crisp shadow contrast on the white sculpture in both Light and Dark themes
    this.ambient.intensity = theme === 'light' ? 0.28 : 0.24;
    this.keyLight.intensity = theme === 'light' ? 2.05 : 2.25;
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

    this.scanRingMat.color.lerp(this.accentTarget, 0.08);
    this.rimLight.color.lerp(this.accentTarget, 0.05);

    // Keep the circular indicator ring centered around the waist, gently pulsing
    const nextRingScale =
      this.scanRing.scale.x + (this.waistRingTargetScale - this.scanRing.scale.x) * 0.1;
    this.scanRing.scale.set(nextRingScale, nextRingScale, 1);

    if (!reduced) {
      if (!this.isDragging) {
        this.targetRotY += 0.008;
      }
      this.currentRotY += (this.targetRotY - this.currentRotY) * 0.1;
      this.figure.rotation.y = this.currentRotY;
      this.scanRing.position.y = 0.24 + Math.sin(elapsed * 2.0) * 0.05;
    }

    this.renderer.render(this.scene, this.camera);
  }
}
