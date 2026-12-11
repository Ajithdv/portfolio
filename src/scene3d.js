import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function initStudioScene(container, onModeChange) {
  if (!container) return null;

  const canvas = document.createElement('canvas');
  canvas.className = 'h-full w-full block cursor-grab active:cursor-grabbing';
  canvas.setAttribute('aria-label', 'Interactive 3D video editing and motion studio scene');
  container.appendChild(canvas);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    container.innerHTML =
      '<div class="flex h-full items-center justify-center rounded-3xl border border-slate-200 bg-slate-100 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">3D preview requires WebGL.</div>';
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    42,
    container.clientWidth / Math.max(container.clientHeight, 1),
    0.1,
    100
  );
  camera.position.set(0, 0.7, 6.2);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.minPolarAngle = Math.PI * 0.25;
  controls.maxPolarAngle = Math.PI * 0.75;

  // Studio 3-point lighting + colorful rim lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
  keyLight.position.set(4, 5, 5);
  scene.add(keyLight);

  const violetRim = new THREE.PointLight(0x8b5cf6, 18, 18);
  violetRim.position.set(-3.5, 2.2, 2.5);
  scene.add(violetRim);

  const roseFill = new THREE.PointLight(0xf43f5e, 14, 18);
  roseFill.position.set(3.5, -1.8, 2.2);
  scene.add(roseFill);

  const cyanRim = new THREE.PointLight(0x38bdf8, 10, 18);
  cyanRim.position.set(0, 3.2, -3.2);
  scene.add(cyanRim);

  // Shared materials
  const bodyMetalMat = new THREE.MeshStandardMaterial({
    color: 0x18181f,
    metalness: 0.85,
    roughness: 0.28,
  });
  const brushedRingMat = new THREE.MeshStandardMaterial({
    color: 0x3b3b4f,
    metalness: 0.9,
    roughness: 0.2,
  });
  const violetGlowMat = new THREE.MeshStandardMaterial({
    color: 0x8b5cf6,
    emissive: 0x7c3aed,
    emissiveIntensity: 1.4,
    metalness: 0.3,
    roughness: 0.2,
  });
  const roseGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 1.3,
    metalness: 0.3,
    roughness: 0.25,
  });
  const cyanGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.2,
    metalness: 0.3,
    roughness: 0.25,
  });
  const lensGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x6d28d9,
    metalness: 0.1,
    roughness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    reflectivity: 1.0,
    iridescence: 0.9,
  });

  const studioGroup = new THREE.Group();
  scene.add(studioGroup);

  // ---------------------------------------------------------------------------
  // Mode 1: Cinema Camera Lens & Aperture Rig
  // ---------------------------------------------------------------------------
  const cinemaRig = new THREE.Group();
  studioGroup.add(cinemaRig);

  // Outer lens barrel
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(1.35, 1.42, 1.35, 48, 1, false),
    bodyMetalMat
  );
  barrel.rotation.x = Math.PI / 2;
  cinemaRig.add(barrel);

  // Focus & aperture grip rings
  const focusRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.4, 0.08, 18, 64),
    brushedRingMat
  );
  focusRing.position.z = 0.25;
  cinemaRig.add(focusRing);

  const glowRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.37, 0.025, 12, 64),
    violetGlowMat
  );
  glowRing.position.z = 0.56;
  cinemaRig.add(glowRing);

  // Inner optical glass dome
  const opticGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.45),
    lensGlassMat
  );
  opticGlass.rotation.x = Math.PI / 2;
  opticGlass.position.z = 0.25;
  cinemaRig.add(opticGlass);

  // Rotating aperture blades
  const apertureGroup = new THREE.Group();
  apertureGroup.position.z = 0.58;
  cinemaRig.add(apertureGroup);
  const bladeGeo = new THREE.BoxGeometry(0.62, 0.16, 0.03);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const blade = new THREE.Mesh(bladeGeo, brushedRingMat);
    blade.position.set(Math.cos(angle) * 0.72, Math.sin(angle) * 0.72, 0);
    blade.rotation.z = angle + 0.55;
    apertureGroup.add(blade);
  }

  // Orbiting motion rings (Premiere / After Effects bezier feel)
  const orbitRing1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.018, 12, 80),
    violetGlowMat
  );
  orbitRing1.rotation.set(0.55, 0.35, 0);
  cinemaRig.add(orbitRing1);

  const orbitRing2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.45, 0.014, 12, 80),
    cyanGlowMat
  );
  orbitRing2.rotation.set(-0.65, -0.4, 0.3);
  cinemaRig.add(orbitRing2);

  // REC indicator dot floating top-right of lens
  const recDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 20, 20),
    roseGlowMat
  );
  recDot.position.set(1.55, 1.35, 0.3);
  cinemaRig.add(recDot);

  // ---------------------------------------------------------------------------
  // Mode 2: 3D Video Editing Timeline & Playhead
  // ---------------------------------------------------------------------------
  const timelineRig = new THREE.Group();
  timelineRig.visible = false;
  studioGroup.add(timelineRig);

  const timelineBoard = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 2.3, 0.14),
    bodyMetalMat
  );
  timelineRig.add(timelineBoard);

  const trackConfigs = [
    { y: 0.65, w: 3.1, x: -0.25, mat: violetGlowMat },
    { y: 0.2, w: 2.2, x: 0.45, mat: roseGlowMat },
    { y: -0.25, w: 3.5, x: -0.05, mat: cyanGlowMat },
    { y: -0.7, w: 2.6, x: -0.45, mat: brushedRingMat },
  ];

  const trackBars = [];
  trackConfigs.forEach((cfg) => {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(cfg.w, 0.24, 0.16),
      cfg.mat
    );
    bar.position.set(cfg.x, cfg.y, 0.12);
    timelineRig.add(bar);
    trackBars.push(bar);
  });

  const playhead = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 2.45, 0.24),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xf43f5e,
      emissiveIntensity: 1.5,
    })
  );
  playhead.position.set(0, 0, 0.16);
  timelineRig.add(playhead);

  // ---------------------------------------------------------------------------
  // Mode 3: Blender 3D Wireframe Mesh + Keyframe Nodes
  // ---------------------------------------------------------------------------
  const blenderRig = new THREE.Group();
  blenderRig.visible = false;
  studioGroup.add(blenderRig);

  const coreIco = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.35, 1),
    new THREE.MeshStandardMaterial({
      color: 0x1e1b4b,
      metalness: 0.7,
      roughness: 0.25,
      flatShading: true,
    })
  );
  blenderRig.add(coreIco);

  const wireIco = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.39, 1),
    new THREE.MeshBasicMaterial({
      color: 0xa78bfa,
      wireframe: true,
    })
  );
  blenderRig.add(wireIco);

  const keyframeNodes = new THREE.Group();
  blenderRig.add(keyframeNodes);
  const nodeGeo = new THREE.OctahedronGeometry(0.14, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const node = new THREE.Mesh(nodeGeo, i % 2 === 0 ? roseGlowMat : cyanGlowMat);
    node.position.set(Math.cos(a) * 2.1, Math.sin(a * 2) * 0.65, Math.sin(a) * 2.1);
    keyframeNodes.add(node);
  }

  // Pointer parallax tracking
  const pointer = { x: 0, y: 0 };
  const handlePointerMove = (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
  };
  canvas.addEventListener('pointermove', handlePointerMove);

  // Mode switching
  let currentMode = 'cinema';
  const setMode = (mode) => {
    currentMode = mode;
    cinemaRig.visible = mode === 'cinema';
    timelineRig.visible = mode === 'timeline';
    blenderRig.visible = mode === 'wireframe';
    if (onModeChange) onModeChange(mode);
  };

  // Theme sync for ambient contrast
  const syncTheme = () => {
    const isDark = document.documentElement.classList.contains('dark');
    ambientLight.intensity = isDark ? 0.65 : 1.15;
  };
  syncTheme();
  const themeObserver = new MutationObserver(syncTheme);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });

  // Resize handling
  const resize = () => {
    const width = container.clientWidth;
    const height = Math.max(container.clientHeight, 1);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timer = new THREE.Timer();
  timer.connect(document);

  const animate = () => {
    timer.update();
    const delta = timer.getDelta();
    const elapsed = timer.getElapsed();

    if (!reducedMotion) {
      studioGroup.rotation.y += (pointer.x * 0.35 - studioGroup.rotation.y) * 0.05;
      studioGroup.rotation.x += (-pointer.y * 0.22 - studioGroup.rotation.x) * 0.05;
      studioGroup.position.y = Math.sin(elapsed * 1.4) * 0.09;

      if (currentMode === 'cinema') {
        apertureGroup.rotation.z += delta * 0.35;
        orbitRing1.rotation.z += delta * 0.45;
        orbitRing2.rotation.y -= delta * 0.35;
        const pulse = 0.9 + Math.sin(elapsed * 4) * 0.4;
        roseGlowMat.emissiveIntensity = pulse;
      } else if (currentMode === 'timeline') {
        playhead.position.x = Math.sin(elapsed * 1.1) * 1.65;
        trackBars.forEach((bar, idx) => {
          bar.position.z = 0.12 + Math.sin(elapsed * 2 + idx) * 0.03;
        });
      } else if (currentMode === 'wireframe') {
        coreIco.rotation.y += delta * 0.35;
        wireIco.rotation.y += delta * 0.35;
        wireIco.rotation.x += delta * 0.15;
        keyframeNodes.rotation.y -= delta * 0.5;
      }
    }

    controls.update();
    renderer.render(scene, camera);
  };

  renderer.setAnimationLoop(animate);

  return {
    setMode,
    destroy: () => {
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener('pointermove', handlePointerMove);
      controls.dispose();
      renderer.dispose();
    },
  };
}
