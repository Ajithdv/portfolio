import * as THREE from 'three';

export function initFullPage3DWorld(canvas) {
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05050a, 0.042);

  const camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / Math.max(window.innerHeight, 1),
    0.1,
    120
  );
  camera.position.set(0, 0, 14);

  // Studio lights
  const ambient = new THREE.AmbientLight(0xffffff, 0.75);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
  keyLight.position.set(6, 8, 10);
  scene.add(keyLight);

  const violetLight = new THREE.PointLight(0x8b5cf6, 26, 35);
  violetLight.position.set(-8, 4, 6);
  scene.add(violetLight);

  const roseLight = new THREE.PointLight(0xf43f5e, 22, 35);
  roseLight.position.set(8, -4, 4);
  scene.add(roseLight);

  const cyanLight = new THREE.PointLight(0x38bdf8, 18, 35);
  cyanLight.position.set(0, -10, -4);
  scene.add(cyanLight);

  // World group that moves smoothly as user scrolls
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const glassDarkMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e1b4b,
    metalness: 0.35,
    roughness: 0.2,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.42,
  });

  const wireVioletMat = new THREE.MeshBasicMaterial({
    color: 0x8b5cf6,
    wireframe: true,
    transparent: true,
    opacity: 0.14,
  });

  const wireCyanMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.12,
  });

  const glowRoseMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.45,
    metalness: 0.4,
    roughness: 0.3,
    transparent: true,
    opacity: 0.5,
  });

  // Floating 3D creative studio artifacts kept in deep peripheral space away from text
  const floaters = [];
  const addFloater = (mesh, basePos, speed) => {
    mesh.position.set(basePos[0], basePos[1], basePos[2]);
    worldGroup.add(mesh);
    floaters.push({ mesh, baseY: basePos[1], speed, phase: Math.random() * Math.PI * 2 });
  };

  // Large orbital cinema rings pushed deep & wide
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.025, 14, 96), wireVioletMat);
  ring1.rotation.set(0.7, 0.3, 0);
  addFloater(ring1, [-13.5, 4.5, -14], 0.3);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.02, 14, 84), wireCyanMat);
  ring2.rotation.set(-0.5, 0.8, 0.2);
  addFloater(ring2, [13.5, -4.5, -15], 0.35);

  // Blender-style wireframe + faceted polyhedra in far corners
  const ico1 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 1), wireVioletMat);
  addFloater(ico1, [12.5, 5.5, -13], 0.4);

  const ico2 = new THREE.Mesh(new THREE.OctahedronGeometry(1.5, 0), glassDarkMat);
  addFloater(ico2, [-13.0, -5.5, -14], 0.38);

  // Floating 3D video frames / aspect ratio slates in deep outer edges
  const frameGeo = new THREE.BoxGeometry(2.8, 1.6, 0.08);
  for (let i = 0; i < 4; i++) {
    const frame = new THREE.Mesh(frameGeo, i % 2 === 0 ? glassDarkMat : wireCyanMat);
    frame.rotation.set(0.2 * (i + 1), -0.35 * (i % 2 === 0 ? 1 : -1), 0.1 * i);
    addFloater(
      frame,
      [i % 2 === 0 ? -13.5 : 13.5, 6.5 - i * 4.5, -16 - i * 2],
      0.24 + i * 0.05
    );
  }

  // Keyframe diamonds kept in outer peripheral ring (never center text zone)
  const diamondGeo = new THREE.OctahedronGeometry(0.24, 0);
  for (let i = 0; i < 8; i++) {
    const diamond = new THREE.Mesh(diamondGeo, glowRoseMat);
    const side = i % 2 === 0 ? -1 : 1;
    addFloater(
      diamond,
      [side * (10 + Math.random() * 5), (Math.random() - 0.5) * 14, -12 - Math.random() * 10],
      0.55 + Math.random() * 0.35
    );
  }

  // 3D Starfield / Studio Bokeh Particles
  const count = 280;
  const pos = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const palette = [
    new THREE.Color(0x8b5cf6),
    new THREE.Color(0xf43f5e),
    new THREE.Color(0x38bdf8),
  ];

  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 32;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 26;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 24 - 4;
    const c = palette[i % palette.length];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const pMat = new THREE.PointsMaterial({
    size: 0.055,
    vertexColors: true,
    transparent: true,
    opacity: 0.42,
  });
  const particleField = new THREE.Points(pGeo, pMat);
  worldGroup.add(particleField);

  // Scroll + pointer tracking
  const pointer = { x: 0, y: 0 };
  const handlePointer = (e) => {
    pointer.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    pointer.y = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
  };
  window.addEventListener('pointermove', handlePointer, { passive: true });

  let scrollProgress = 0;
  const handleScroll = () => {
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    scrollProgress = window.scrollY / maxScroll;
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // Theme sync
  const syncTheme = () => {
    const isDark = document.documentElement.classList.contains('dark');
    scene.fog.color.setHex(isDark ? 0x05050a : 0xf8fafc);
    wireVioletMat.opacity = isDark ? 0.14 : 0.09;
    wireCyanMat.opacity = isDark ? 0.12 : 0.08;
    glowRoseMat.opacity = isDark ? 0.48 : 0.25;
    pMat.opacity = isDark ? 0.42 : 0.24;
    ambient.intensity = isDark ? 0.75 : 1.15;
  };
  syncTheme();
  const themeObserver = new MutationObserver(syncTheme);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });

  // Resize
  const handleResize = () => {
    const w = window.innerWidth;
    const h = Math.max(window.innerHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  handleResize();
  window.addEventListener('resize', handleResize);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timer = new THREE.Timer();
  timer.connect(document);

  const animate = () => {
    timer.update();
    const delta = timer.getDelta();
    const elapsed = timer.getElapsed();

    // Smooth camera travel through 3D space on scroll + pointer tilt
    const targetCamY = -scrollProgress * 6.5 + pointer.y * 0.6;
    const targetCamX = pointer.x * 0.85;
    const targetCamZ = 12 - scrollProgress * 4.5;

    camera.position.x += (targetCamX - camera.position.x) * 0.05;
    camera.position.y += (targetCamY - camera.position.y) * 0.05;
    camera.position.z += (targetCamZ - camera.position.z) * 0.05;
    camera.lookAt(0, camera.position.y * 0.35, -4);

    if (!reducedMotion) {
      floaters.forEach((item) => {
        item.mesh.rotation.x += delta * item.speed * 0.35;
        item.mesh.rotation.y += delta * item.speed * 0.5;
        item.mesh.position.y = item.baseY + Math.sin(elapsed * item.speed + item.phase) * 0.45;
      });
      particleField.rotation.y += delta * 0.025;
      worldGroup.rotation.z = Math.sin(scrollProgress * Math.PI) * 0.08;
    }

    renderer.render(scene, camera);
  };

  renderer.setAnimationLoop(animate);

  return {
    destroy: () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener('pointermove', handlePointer);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      themeObserver.disconnect();
      renderer.dispose();
    },
  };
}
