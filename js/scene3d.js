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
 * 1. Hero Interactive 3D Dumbbell + Orbital Rings + Scroll-Driven Motion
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

    this.renderer = createRenderer(canvas);
    if (!this.renderer) {
      if (fallbackEl) fallbackEl.hidden = false;
      return;
    }

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    this.camera.position.set(0, 0.25, 6.2);

    this.setupLights();
    this.buildDumbbell();
    this.buildOrbitalRings();
    this.buildParticles();
    this.bindEvents();
    this.resize();
    this.observeVisibility();
    this.animate();
  }

  setupLights() {
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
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

  buildDumbbell() {
    this.dumbbell = new THREE.Group();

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
      roughness: 0.35
    });

    const emeraldMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.65,
      metalness: 0.4,
      roughness: 0.25
    });

    const amberMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.55,
      metalness: 0.4,
      roughness: 0.25
    });

    this.plateMat = plateMat;
    this.chromeMat = chromeMat;

    // Central bar (compact & athletic proportion)
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.55, 28), chromeMat);
    bar.rotation.z = Math.PI / 2;
    this.dumbbell.add(bar);

    // Knurled center grip sleeve
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.96, 28), gripMat);
    grip.rotation.z = Math.PI / 2;
    this.dumbbell.add(grip);

    // Weight plates on both sides (shortened compact spacing)
    [-1, 1].forEach((side) => {
      // Inner collar ring (glowing emerald)
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 24), emeraldMat);
      collar.rotation.z = Math.PI / 2;
      collar.position.x = side * 0.62;
      this.dumbbell.add(collar);

      // Large inner hex-style plate
      const plateLarge = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.28, 8), plateMat);
      plateLarge.rotation.z = Math.PI / 2;
      plateLarge.position.x = side * 0.85;
      this.dumbbell.add(plateLarge);

      // Accent ring between plates
      const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.03, 16, 40), emeraldMat);
      midRing.rotation.y = Math.PI / 2;
      midRing.position.x = side * 1.0;
      this.dumbbell.add(midRing);

      // Medium outer plate
      const plateMed = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.22, 8), plateMat);
      plateMed.rotation.z = Math.PI / 2;
      plateMed.position.x = side * 1.13;
      this.dumbbell.add(plateMed);

      // Small end cap + amber glow ring
      const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.46, 0.13, 8), chromeMat);
      endCap.rotation.z = Math.PI / 2;
      endCap.position.x = side * 1.29;
      this.dumbbell.add(endCap);

      const endRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.026, 14, 32), amberMat);
      endRing.rotation.y = Math.PI / 2;
      endRing.position.x = side * 1.36;
      this.dumbbell.add(endRing);
    });

    this.dumbbell.rotation.set(0.22, -0.45, -0.25);
    this.scene.add(this.dumbbell);
  }

  buildOrbitalRings() {
    this.ringGroup = new THREE.Group();

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.72, 0.016, 16, 90),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.45 })
    );
    ring1.rotation.x = Math.PI / 2.6;
    ring1.rotation.y = 0.3;

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.0, 0.013, 16, 90),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.35 })
    );
    ring2.rotation.x = Math.PI / 1.7;
    ring2.rotation.y = -0.4;

    this.ringGroup.add(ring1, ring2);
    this.scene.add(this.ringGroup);
  }

  buildParticles() {
    const count = 65;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.75 + Math.random() * 1.75;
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

  setTheme(theme) {
    if (!this.renderer) return;
    if (theme === 'light') {
      this.ambientLight.intensity = 1.15;
      this.plateMat.color.setHex(0x1e293b);
      this.particles.material.color.setHex(0x059669);
    } else {
      this.ambientLight.intensity = 0.75;
      this.plateMat.color.setHex(0x162032);
      this.particles.material.color.setHex(0x34d399);
    }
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

    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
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

    // Synchronize scale & camera distance for every mobile/desktop screen
    const isMobile = width < 480;
    const responsiveScale = isMobile ? Math.max(0.72, Math.min(0.9, width / 440)) : 1;
    this.dumbbell.scale.setScalar(responsiveScale);
    this.ringGroup.scale.setScalar(responsiveScale);
    this.baseCameraZ = aspect < 1.15 ? 6.4 : 5.7;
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

    if (!reduced) {
      const targetY = -0.45 + elapsed * 0.45 + this.mouseX * 0.45 + this.dragRotY + this.scrollProgress * 1.4;
      const targetX = 0.22 + this.mouseY * 0.3 + this.dragRotX + this.scrollProgress * 0.35;

      this.dumbbell.rotation.y += (targetY - this.dumbbell.rotation.y) * 0.08;
      this.dumbbell.rotation.x += (targetX - this.dumbbell.rotation.x) * 0.08;
      this.dumbbell.position.y = Math.sin(elapsed * 1.5) * 0.1 - this.scrollProgress * 0.2;

      this.ringGroup.rotation.z = elapsed * 0.22 + this.scrollProgress * 0.8;
      this.ringGroup.rotation.y = -elapsed * 0.16;
      this.particles.rotation.y = elapsed * 0.08;

      const baseZ = this.baseCameraZ || 5.8;
      this.camera.position.z = baseZ - Math.min(0.65, this.scrollProgress * 0.5);
    }

    this.renderer.render(this.scene, this.camera);
  }
}

/**
 * 2. Interactive 3D Physique Visualizer (Morphs with BMI, Body Fat & Gender)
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

    this.targetProps = {
      shoulderScale: 1.08,
      chestScale: 1.0,
      waistScale: 0.84,
      hipScale: 0.94,
      limbScale: 1.0,
      accentColor: new THREE.Color(0x10b981)
    };

    this.renderer = createRenderer(canvas);
    if (!this.renderer) return;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    this.camera.position.set(0, 0.35, 5.2);

    this.setupLights();
    this.buildMannequin();
    this.bindEvents();
    this.resize();
    this.observeVisibility();
    this.animate();
  }

  setupLights() {
    this.ambient = new THREE.AmbientLight(0xffffff, 0.85);
    this.scene.add(this.ambient);

    const key = new THREE.DirectionalLight(0x34d399, 2.2);
    key.position.set(4, 5, 4);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x38bdf8, 1.8);
    rim.position.set(-4, 2, -3);
    this.scene.add(rim);
  }

  buildMannequin() {
    this.figure = new THREE.Group();
    this.figure.position.y = -0.1;

    this.bodyMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.45,
      roughness: 0.35
    });

    this.wireMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      wireframe: true,
      transparent: true,
      opacity: 0.22
    });

    // Head & Neck
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24), this.bodyMat);
    head.position.y = 1.38;
    this.figure.add(head);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.2, 18), this.bodyMat);
    neck.position.y = 1.12;
    this.figure.add(neck);

    // Chest / Upper Torso
    this.chest = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.62, 24), this.bodyMat);
    this.chest.position.y = 0.72;
    this.chest.scale.z = 0.68;
    const chestWire = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.33, 0.63, 12), this.wireMat);
    this.chest.add(chestWire);
    this.figure.add(this.chest);

    // Waist / Core
    this.waist = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.3, 0.44, 24), this.bodyMat);
    this.waist.position.y = 0.22;
    this.waist.scale.z = 0.68;
    this.figure.add(this.waist);

    // Hips / Pelvis
    this.hips = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.34, 24), this.bodyMat);
    this.hips.position.y = -0.14;
    this.hips.scale.z = 0.72;
    this.figure.add(this.hips);

    // Shoulders + Arms
    this.leftArmGroup = new THREE.Group();
    this.rightArmGroup = new THREE.Group();

    [-1, 1].forEach((side) => {
      const group = side === -1 ? this.leftArmGroup : this.rightArmGroup;
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 18), this.bodyMat);
      shoulder.position.set(0, 0, 0);
      group.add(shoulder);

      const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.42, 8, 16), this.bodyMat);
      upperArm.position.set(side * 0.05, -0.32, 0);
      upperArm.rotation.z = side * 0.1;
      group.add(upperArm);

      const foreArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.38, 8, 16), this.bodyMat);
      foreArm.position.set(side * 0.1, -0.78, 0.04);
      foreArm.rotation.z = side * 0.06;
      group.add(foreArm);

      group.position.set(side * 0.48, 0.92, 0);
      this.figure.add(group);
    });

    // Legs
    this.legsGroup = new THREE.Group();
    [-1, 1].forEach((side) => {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.56, 8, 18), this.bodyMat);
      thigh.position.set(side * 0.17, -0.62, 0);
      this.legsGroup.add(thigh);

      const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.52, 8, 18), this.bodyMat);
      calf.position.set(side * 0.17, -1.24, 0);
      this.legsGroup.add(calf);
    });
    this.figure.add(this.legsGroup);

    // Holographic Pedestal & Scan Ring
    const baseDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 0.94, 0.06, 40),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        metalness: 0.7,
        roughness: 0.3
      })
    );
    baseDisc.position.y = -1.62;
    this.figure.add(baseDisc);

    this.scanRingMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.75
    });
    this.scanRing = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.018, 12, 48), this.scanRingMat);
    this.scanRing.rotation.x = Math.PI / 2;
    this.scanRing.position.y = 0;
    this.figure.add(this.scanRing);

    this.scene.add(this.figure);
  }

  updateMetrics({ gender, bmi, bodyfat, statusTier }) {
    if (!this.renderer) return;
    const clampedBmi = Math.max(16, Math.min(36, bmi || 22));
    const bmiFactor = (clampedBmi - 22) / 14; // -0.43 to +1.0
    const bfNorm = Math.max(0, Math.min(1, ((bodyfat || 15) - 8) / 28));

    if (gender === 'female') {
      this.targetProps.shoulderScale = 0.9 + bmiFactor * 0.16;
      this.targetProps.chestScale = 0.92 + bmiFactor * 0.22;
      this.targetProps.waistScale = 0.74 + bfNorm * 0.45 + Math.max(0, bmiFactor * 0.2);
      this.targetProps.hipScale = 1.06 + bfNorm * 0.24 + bmiFactor * 0.16;
      this.targetProps.limbScale = 0.92 + bmiFactor * 0.2;
    } else {
      this.targetProps.shoulderScale = 1.12 + bmiFactor * 0.18 - bfNorm * 0.06;
      this.targetProps.chestScale = 1.05 + bmiFactor * 0.24;
      this.targetProps.waistScale = 0.84 + bfNorm * 0.52 + Math.max(0, bmiFactor * 0.22);
      this.targetProps.hipScale = 0.94 + bfNorm * 0.22 + bmiFactor * 0.15;
      this.targetProps.limbScale = 1.02 + bmiFactor * 0.22;
    }

    if (statusTier === 'danger') {
      this.targetProps.accentColor.setHex(0xf43f5e);
    } else if (statusTier === 'warning') {
      this.targetProps.accentColor.setHex(0xf59e0b);
    } else {
      this.targetProps.accentColor.setHex(0x10b981);
    }
  }

  setTheme(theme) {
    if (!this.renderer) return;
    if (theme === 'light') {
      this.bodyMat.color.setHex(0x475569);
      this.ambient.intensity = 1.2;
    } else {
      this.bodyMat.color.setHex(0x334155);
      this.ambient.intensity = 0.85;
    }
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
    const width = this.container.clientWidth || 320;
    const height = this.container.clientHeight || 220;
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

    // Smooth morph interpolation
    const lerp = 0.08;
    this.chest.scale.x += (this.targetProps.chestScale - this.chest.scale.x) * lerp;
    this.chest.scale.z += (this.targetProps.chestScale * 0.68 - this.chest.scale.z) * lerp;

    this.waist.scale.x += (this.targetProps.waistScale - this.waist.scale.x) * lerp;
    this.waist.scale.z += (this.targetProps.waistScale * 0.72 - this.waist.scale.z) * lerp;

    this.hips.scale.x += (this.targetProps.hipScale - this.hips.scale.x) * lerp;
    this.hips.scale.z += (this.targetProps.hipScale * 0.74 - this.hips.scale.z) * lerp;

    const armOffset = 0.45 * this.targetProps.shoulderScale;
    this.leftArmGroup.position.x += (-armOffset - this.leftArmGroup.position.x) * lerp;
    this.rightArmGroup.position.x += (armOffset - this.rightArmGroup.position.x) * lerp;
    this.leftArmGroup.scale.setScalar(
      this.leftArmGroup.scale.x + (this.targetProps.limbScale - this.leftArmGroup.scale.x) * lerp
    );
    this.rightArmGroup.scale.setScalar(
      this.rightArmGroup.scale.x + (this.targetProps.limbScale - this.rightArmGroup.scale.x) * lerp
    );

    this.wireMat.color.lerp(this.targetProps.accentColor, 0.08);
    this.scanRingMat.color.lerp(this.targetProps.accentColor, 0.08);

    if (!reduced) {
      if (!this.isDragging) {
        this.targetRotY += 0.008;
      }
      this.currentRotY += (this.targetRotY - this.currentRotY) * 0.1;
      this.figure.rotation.y = this.currentRotY;
      this.scanRing.position.y = Math.sin(elapsed * 1.8) * 1.1;
    }

    this.renderer.render(this.scene, this.camera);
  }
}
