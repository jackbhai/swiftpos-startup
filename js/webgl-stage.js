/* ==========================================================================
   SwiftPOS 3D Acoustic Wave & Spatial Aurora Stage (Three.js r128)
   Vertex-animated 3D soundwave ribbon + particle constellation
   ========================================================================== */

(function (global) {
  'use strict';

  const THEMES = {
    hybrid: {
      primary: 0x4f46e5,
      secondary: 0x06b6d4,
      tertiary: 0x10b981,
      waveColor: 0x4f46e5,
      opacityParticles: 0.44,
      opacityWave: 0.14,
      blending: 'normal'
    },
    light: {
      primary: 0x4338ca,
      secondary: 0x0284c7,
      tertiary: 0x059669,
      waveColor: 0x4338ca,
      opacityParticles: 0.34,
      opacityWave: 0.11,
      blending: 'normal'
    },
    midnight: {
      primary: 0x818cf8,
      secondary: 0x38bdf8,
      tertiary: 0x34d399,
      waveColor: 0x38bdf8,
      opacityParticles: 0.72,
      opacityWave: 0.2,
      blending: 'additive'
    }
  };

  function initWebGLStage() {
    const canvas = document.getElementById('webgl-stage');
    if (!canvas || !global.THREE) return null;

    const prefersReduced = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      canvas.style.display = 'none';
      return null;
    }

    const THREE = global.THREE;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (e) {
      return null;
    }

    const isMobile = global.innerWidth < 768;
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(global.innerWidth, global.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, global.innerWidth / global.innerHeight, 0.1, 120);
    camera.position.set(0, 0.4, isMobile ? 16 : 12.5);

    // 1. Spatial Particle Field
    const count = isMobile ? 520 : 1150;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const colorSeeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const radius = 5.5 + Math.random() * 17;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.7;
      positions[i3 + 2] = radius * Math.cos(phi);
      colorSeeds[i] = Math.random();
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const colorAttr = new THREE.BufferAttribute(colors, 3);
    particleGeo.setAttribute('color', colorAttr);

    const particleMat = new THREE.PointsMaterial({
      size: isMobile ? 0.095 : 0.08,
      vertexColors: true,
      transparent: true,
      opacity: 0.44,
      depthWrite: false
    });

    const starField = new THREE.Points(particleGeo, particleMat);
    scene.add(starField);

    // 2. Vertex-Animated 3D Acoustic Wave Ribbon Plane
    const waveSegX = isMobile ? 28 : 48;
    const waveSegY = isMobile ? 14 : 22;
    const waveGeo = new THREE.PlaneGeometry(24, 10, waveSegX, waveSegY);
    const waveBasePos = waveGeo.attributes.position.array.slice();
    const waveMat = new THREE.MeshBasicMaterial({
      color: 0x4f46e5,
      wireframe: true,
      transparent: true,
      opacity: 0.14
    });
    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    waveMesh.rotation.x = -Math.PI * 0.34;
    waveMesh.position.set(0, -2.1, -3.5);
    scene.add(waveMesh);

    // 3. Morphing Geometric Core
    const coreGroup = new THREE.Group();
    coreGroup.position.set(isMobile ? 0 : 3.6, 0.25, -2.2);
    scene.add(coreGroup);

    const torusGeo = new THREE.TorusKnotGeometry(1.75, 0.42, 110, 16);
    const torusMat = new THREE.MeshBasicMaterial({
      color: 0x4f46e5,
      wireframe: true,
      transparent: true,
      opacity: 0.13
    });
    const torusMesh = new THREE.Mesh(torusGeo, torusMat);
    coreGroup.add(torusMesh);

    const ringGeo = new THREE.TorusGeometry(3.2, 0.018, 12, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.24
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI * 0.36;
    coreGroup.add(ringMesh);

    let waveAmplitudeBoost = 0;

    function applyTheme(themeKey) {
      const cfg = THEMES[themeKey] || THEMES.hybrid;
      const c1 = new THREE.Color(cfg.primary);
      const c2 = new THREE.Color(cfg.secondary);
      const c3 = new THREE.Color(cfg.tertiary);

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const seed = colorSeeds[i];
        const c = seed < 0.45 ? c1 : seed < 0.78 ? c2 : c3;
        colors[i3] = c.r;
        colors[i3 + 1] = c.g;
        colors[i3 + 2] = c.b;
      }
      colorAttr.needsUpdate = true;

      particleMat.opacity = cfg.opacityParticles;
      particleMat.blending = cfg.blending === 'additive' ? THREE.AdditiveBlending : THREE.NormalBlending;
      particleMat.needsUpdate = true;

      waveMat.color.setHex(cfg.waveColor);
      waveMat.opacity = cfg.opacityWave;
      torusMat.color.setHex(cfg.primary);
      ringMat.color.setHex(cfg.secondary);
    }

    applyTheme(document.documentElement.dataset.theme || 'hybrid');

    let pointerX = 0;
    let pointerY = 0;
    let scrollNorm = 0;
    let rafId = 0;
    let active = true;

    global.addEventListener(
      'pointermove',
      (e) => {
        pointerX = (e.clientX / global.innerWidth - 0.5) * 2;
        pointerY = (e.clientY / global.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );

    const updateScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
      scrollNorm = Math.min(1, Math.max(0, doc.scrollTop / max));
    };
    global.addEventListener('scroll', updateScroll, { passive: true });

    global.addEventListener(
      'resize',
      () => {
        const mobile = global.innerWidth < 768;
        camera.aspect = global.innerWidth / global.innerHeight;
        camera.position.z = mobile ? 16 : 12.5;
        camera.updateProjectionMatrix();
        renderer.setSize(global.innerWidth, global.innerHeight);
      },
      { passive: true }
    );

    document.addEventListener('visibilitychange', () => {
      active = !document.hidden;
      if (active && !rafId) loop();
    });

    const clock = new THREE.Clock();

    function loop() {
      if (!active) {
        rafId = 0;
        return;
      }
      rafId = global.requestAnimationFrame(loop);
      const t = clock.getElapsedTime();

      // Update wave vertex heights (acoustic ripple)
      const posAttr = waveGeo.attributes.position;
      const amp = 0.55 + waveAmplitudeBoost + scrollNorm * 0.45;
      waveAmplitudeBoost *= 0.94;

      for (let i = 0; i < posAttr.count; i++) {
        const bx = waveBasePos[i * 3];
        const by = waveBasePos[i * 3 + 1];
        const z =
          Math.sin(bx * 0.42 + t * 1.4) * amp * 0.7 +
          Math.cos(by * 0.55 + t * 1.1 + pointerX) * amp * 0.45;
        posAttr.setZ(i, z);
      }
      posAttr.needsUpdate = true;

      starField.rotation.y = t * 0.025 + scrollNorm * 1.1 + pointerX * 0.14;
      starField.rotation.x = t * 0.012 + pointerY * 0.09;

      const targetX = global.innerWidth < 768 ? 0 : Math.cos(scrollNorm * Math.PI * 1.8) * 3.5;
      const targetY = Math.sin(scrollNorm * Math.PI * 2.4) * 1.05;
      coreGroup.position.x += (targetX - coreGroup.position.x) * 0.04;
      coreGroup.position.y += (targetY - coreGroup.position.y) * 0.04;

      torusMesh.rotation.y = t * 0.18 + scrollNorm * 2.8;
      torusMesh.rotation.x = t * 0.11 + pointerY * 0.25;
      ringMesh.rotation.z = t * 0.22 + scrollNorm * 1.8;

      renderer.render(scene, camera);
    }

    updateScroll();
    loop();

    return {
      setTheme: applyTheme,
      pulseBurst() {
        waveAmplitudeBoost = 0.95;
        const prev = torusMat.opacity;
        torusMat.opacity = Math.min(0.42, prev * 2.3);
        setTimeout(() => {
          torusMat.opacity = prev;
        }, 420);
      }
    };
  }

  global.SwiftWebGL = { init: initWebGLStage };
})(window);
