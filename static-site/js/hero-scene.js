/* FlowlyCof — 3D hero scene: a coffee "planet" with a ring of grounds and an orbiting bean belt.
   Adapted from the Lunar Gravity card concept, rebuilt in vanilla Three.js for this static site.
   Progressive enhancement: if WebGL or the module fails to load, the photo hero stays in place. */
(() => {
  'use strict';

  const host = document.querySelector('[data-hero-scene]');
  if (!host) return;
  const visual = host.closest('.hero__visual');

  // Bail out early (keeping the photo hero) when WebGL is unavailable or data-saver is on.
  const probe = document.createElement('canvas');
  const probeCtx = probe.getContext('webgl2') || probe.getContext('webgl');
  const saveData = navigator.connection && navigator.connection.saveData;
  if (!probeCtx || saveData) return;
  const lose = probeCtx.getExtension('WEBGL_lose_context');
  if (lose) lose.loseContext();

  visual.classList.add('has-scene');

  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js')
    .then((THREE) => init(THREE))
    .catch((err) => {
      console.warn('[FlowlyCof] 3D hero unavailable, using photo fallback.', err);
      visual.classList.remove('has-scene');
    });

  /* ---------- Helpers ---------- */
  function mulberry32(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Procedural "latte planet" surface: marbled bands of espresso, caramel and cream.
  function makeCoffeeTexture(THREE) {
    const W = 1024, H = 512;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    const rnd = mulberry32(11);

    const base = g.createLinearGradient(0, 0, 0, H);
    base.addColorStop(0, '#24100A');
    base.addColorStop(0.28, '#4A2015');
    base.addColorStop(0.5, '#6B3220');
    base.addColorStop(0.72, '#4A2015');
    base.addColorStop(1, '#24100A');
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);

    const darks = ['#35170F', '#2A110A', '#5A2A1D', '#7A3A24'];
    const lights = ['#C9824B', '#B94A24', '#E8D8C5', '#D9A36F'];

    const band = (y0, color, alpha, width, blur) => {
      const k1 = 1 + Math.floor(rnd() * 3);
      const k2 = 2 + Math.floor(rnd() * 5);
      const a1 = 3 + rnd() * 20;
      const a2 = rnd() * 7;
      const p1 = rnd() * Math.PI * 2;
      const p2 = rnd() * Math.PI * 2;
      g.filter = `blur(${blur}px)`;
      g.strokeStyle = color;
      g.globalAlpha = alpha;
      g.lineWidth = width;
      g.beginPath();
      for (let x = -12; x <= W + 12; x += 6) {
        const t = (x / W) * Math.PI * 2;
        const y = y0 + Math.sin(t * k1 + p1) * a1 + Math.sin(t * k2 + p2) * a2;
        if (x === -12) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    };

    for (let i = 0; i < 120; i++) band(rnd() * H, darks[i % darks.length], 0.12 + rnd() * 0.3, 2 + rnd() * rnd() * 30, 2);
    for (let i = 0; i < 90; i++) {
      const y = H * 0.5 + (rnd() - 0.5) * H * 0.78; // crema streaks cluster toward the equator
      band(y, lights[i % lights.length], 0.05 + rnd() * 0.22, 1 + rnd() * rnd() * 14, 1.2);
    }

    // A few crema "storms"
    g.filter = 'blur(2px)';
    for (let s = 0; s < 5; s++) {
      const cx = 140 + rnd() * (W - 280);
      const cy = H * 0.3 + rnd() * H * 0.4;
      const r = 14 + rnd() * 26;
      for (let k = 0; k < 6; k++) {
        g.globalAlpha = 0.1 + rnd() * 0.16;
        g.strokeStyle = k % 2 ? '#E8D8C5' : '#C9824B';
        g.lineWidth = 2 + rnd() * 3;
        g.beginPath();
        g.ellipse(cx, cy, r * (1 - k * 0.14) * 1.9, r * (1 - k * 0.14), 0, 0, Math.PI * 2);
        g.stroke();
      }
    }

    // Fine grain
    g.filter = 'none';
    for (let i = 0; i < 9000; i++) {
      g.globalAlpha = 0.05 + rnd() * 0.08;
      g.fillStyle = rnd() > 0.5 ? '#1A0904' : '#E8D8C5';
      g.fillRect(rnd() * W, rnd() * H, 1, 1);
    }
    g.globalAlpha = 1;

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    return tex;
  }

  // A coffee bean: a flattened ellipsoid with an S-shaped crease on its flat face.
  function makeBeanGeometry(THREE) {
    const geo = new THREE.SphereGeometry(1, 48, 32);
    const p = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      v.x *= 0.64; v.y *= 0.44; v.z *= 0.92;
      if (v.y > 0) {
        const xc = 0.1 * Math.sin(v.z * 3.4);
        const crease = Math.exp(-((v.x - xc) ** 2) / 0.008);
        v.y = Math.max(0.03, v.y - crease * 0.24);
      }
      p.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }

  /* ---------- Scene ---------- */
  function init(THREE) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.matchMedia('(max-width: 600px)').matches;

    const PLANET_R = 1.9;
    const PARTICLES = small ? 18000 : 44000;
    const BEANS = small ? 26 : 40;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);

    scene.add(new THREE.HemisphereLight(0xfff4e6, 0x5a2a1d, 1.1));
    const key = new THREE.DirectionalLight(0xfff0dc, 2.8);
    key.position.set(6, 5, 7);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xc9824b, 3.2);
    rim.position.set(-7, 3, -6);
    scene.add(rim);

    // Tilted system so the ring reads as an ellipse; `spin` takes the user's drag.
    const tilt = new THREE.Group();
    tilt.rotation.set(0.36, 0, -0.3);
    scene.add(tilt);
    const spin = new THREE.Group();
    tilt.add(spin);

    /* Planet */
    const tex = makeCoffeeTexture(THREE);
    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(PLANET_R, 96, 64),
      new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 2.5, roughness: 0.5, metalness: 0.05 })
    );
    spin.add(planet);

    /* Particle ring of coffee grounds */
    const rnd = mulberry32(42);
    const pos = new Float32Array(PARTICLES * 3);
    const col = new Float32Array(PARTICLES * 3);
    const rnds = new Float32Array(PARTICLES);
    const fade = new Float32Array(PARTICLES);
    const palette = [
      [0.21, 0.09, 0.06], // espresso
      [0.35, 0.16, 0.11], // coffee
      [0.79, 0.51, 0.29], // caramel
      [0.73, 0.29, 0.14], // burnt orange
    ];
    for (let i = 0; i < PARTICLES; i++) {
      const a = rnd() * Math.PI * 2;
      const d = Math.pow(rnd(), 1.5);
      const r = 2.45 + d * 1.95;
      const thick = 0.22 - d * 0.12;
      const y = (rnd() + rnd() + rnd() - 1.5) * thick;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(a) * r;

      const t = rnd();
      const c = t < 0.55 ? palette[1] : t < 0.75 ? palette[0] : t < 0.92 ? palette[2] : palette[3];
      const j = (rnd() - 0.5) * 0.06;
      col[i * 3] = c[0] + j; col[i * 3 + 1] = c[1] + j; col[i * 3 + 2] = c[2] + j;
      rnds[i] = rnd();
      fade[i] = 0.35 + (1 - d) * 0.65;
    }
    const ringGeo = new THREE.BufferGeometry();
    ringGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    ringGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    ringGeo.setAttribute('aRandom', new THREE.BufferAttribute(rnds, 1));
    ringGeo.setAttribute('aFade', new THREE.BufferAttribute(fade, 1));

    const uniforms = {
      uProgress: { value: 0 },
      uBeans: { value: new Float32Array(BEANS * 4) },
      uTime: { value: 0 },
    };

    const ringMat = new THREE.PointsMaterial({
      size: small ? 0.04 : 0.032,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      sizeAttenuation: true,
    });
    ringMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = `
        uniform float uProgress;
        uniform vec4 uBeans[${BEANS}];
        uniform float uTime;
        attribute float aRandom;
        attribute float aFade;
        varying float vProgress;
        varying float vFade;
        ${shader.vertexShader}
      `.replace('#include <begin_vertex>', `
        vec3 transformed = vec3(position);
        float ang = atan(transformed.x, transformed.z);
        float spawn = 1.0 - abs(ang) / 3.14159265;
        float p = smoothstep(0.0, 0.4, uProgress * 1.4 - spawn);
        vProgress = p;
        vFade = aFade;

        transformed.y += sin(ang * 10.0 + uTime) * 0.035 * aRandom;

        if (uProgress > 0.5) {
          for (int i = 0; i < ${BEANS}; i++) {
            vec4 b = uBeans[i];
            vec3 dlt = transformed - b.xyz;
            float dist = length(dlt);
            float rad = b.w * 2.0 + 0.15;
            if (dist < rad) {
              float force = pow((rad - dist) / rad, 2.0);
              transformed += normalize(dlt) * force * 0.35;
              transformed.y += force * 0.18 * (aRandom - 0.5);
            }
          }
        }

        float sw = (1.0 - p) * 4.0;
        float s = sin(sw), c = cos(sw);
        transformed.xz = mat2(c, -s, s, c) * transformed.xz;
        transformed.y += (1.0 - p) * (transformed.y >= 0.0 ? 1.0 : -1.0);
        vec3 surf = normalize(transformed) * ${(PLANET_R * 1.02).toFixed(3)};
        transformed = mix(surf, transformed, p);
      `);
      shader.fragmentShader = `
        varying float vProgress;
        varying float vFade;
        ${shader.fragmentShader}
      `.replace('#include <color_fragment>', `
        #include <color_fragment>
        vec2 pc = gl_PointCoord - 0.5;
        if (dot(pc, pc) > 0.25) discard;
        diffuseColor.a *= vProgress * vFade;
      `);
    };
    const ring = new THREE.Points(ringGeo, ringMat);
    spin.add(ring);

    /* Bean belt */
    const beanMesh = new THREE.InstancedMesh(
      makeBeanGeometry(THREE),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.36, metalness: 0.05 }),
      BEANS
    );
    beanMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const beanTint = new THREE.Color();
    const beans = [];
    for (let i = 0; i < BEANS; i++) {
      beans.push({
        angle: rnd() * Math.PI * 2,
        base: 2.9 + rnd() * 1.7,
        amp: 0.2 + rnd() * 0.7,
        rSpeed: 0.15 + rnd() * 0.25,
        phase: rnd() * Math.PI * 2,
        y: (rnd() - 0.5) * 0.5,
        speed: (0.05 + rnd() * 0.08) * (rnd() > 0.35 ? 1 : -1),
        rx: rnd() * Math.PI, ry: rnd() * Math.PI, rz: rnd() * Math.PI,
        rsx: (rnd() - 0.5) * 0.9, rsy: (rnd() - 0.5) * 0.9, rsz: (rnd() - 0.5) * 0.9,
        scale: 0.07 + Math.pow(rnd(), 3) * 0.2,
      });
      beanTint.setRGB(0.29 + rnd() * 0.12, 0.12 + rnd() * 0.05, 0.07 + rnd() * 0.03, THREE.SRGBColorSpace);
      beanMesh.setColorAt(i, beanTint);
    }
    spin.add(beanMesh);
    const dummy = new THREE.Object3D();
    let beanScale = 0;

    /* ---------- Sizing ---------- */
    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const k = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const dist = Math.max(5.7 / (k * camera.aspect), 3.9 / k);
      camera.position.set(0, dist * 0.1, dist);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      if (!running) render(0);
    };
    new ResizeObserver(resize).observe(host);

    /* ---------- Interaction: drag to spin, tap the planet to re-brew ---------- */
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const canvas = renderer.domElement;
    let dragging = false, moved = 0, lastX = 0, lastY = 0;
    let velY = reduceMotion ? 0 : 0.12, targetTiltX = 0;
    let state = 'hidden';
    let progress = 0;

    const hitsPlanet = (e) => {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      return raycaster.intersectObject(planet).length > 0;
    };

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
      if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
      host.classList.add('is-dragging');
    });
    canvas.addEventListener('pointermove', (e) => {
      if (dragging) {
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        moved += Math.abs(dx) + Math.abs(dy);
        lastX = e.clientX; lastY = e.clientY;
        velY = dx * 0.5;
        if (e.pointerType === 'mouse') targetTiltX = THREE.MathUtils.clamp(targetTiltX + dy * 0.004, -0.35, 0.35);
        if (!running) render(0.016);
      } else if (e.pointerType === 'mouse') {
        canvas.style.cursor = hitsPlanet(e) ? 'pointer' : 'grab';
      }
    });
    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      host.classList.remove('is-dragging');
      if (moved < 6 && hitsPlanet(e)) brew();
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', () => { dragging = false; host.classList.remove('is-dragging'); });

    function brew() {
      if (reduceMotion) { progress = 1; state = 'visible'; render(0); return; }
      progress = 0;
      state = 'animating';
    }

    /* ---------- Loop ---------- */
    const clock = new THREE.Clock();
    let running = false, inView = true, raf = 0, elapsed = 0;

    function render(dt) {
      elapsed += dt;
      uniforms.uTime.value = elapsed;

      if (state === 'animating') {
        progress = Math.min(1, progress + dt * 0.38);
        if (progress >= 1) state = 'visible';
      }
      uniforms.uProgress.value = progress;

      // Spin: user velocity decays back to a slow idle drift
      const idle = reduceMotion ? 0 : 0.12;
      velY += (idle - velY) * Math.min(1, dt * 2.2);
      spin.rotation.y += THREE.MathUtils.degToRad(velY) * (dt * 60) * 0.25;
      spin.rotation.x += (targetTiltX - spin.rotation.x) * Math.min(1, dt * 4);
      if (!dragging) targetTiltX *= 1 - Math.min(1, dt * 1.2);
      planet.rotation.y += dt * 0.05;
      ring.rotation.y -= dt * 0.03;

      // Beans
      const target = progress > 0.35 ? 1 : 0;
      beanScale += (target - beanScale) * Math.min(1, dt * (target ? 2 : 6));
      beanMesh.visible = beanScale > 0.01;
      const cosR = Math.cos(-ring.rotation.y), sinR = Math.sin(-ring.rotation.y);
      const arr = uniforms.uBeans.value;
      for (let i = 0; i < BEANS; i++) {
        const b = beans[i];
        b.angle += b.speed * dt;
        b.phase += b.rSpeed * dt;
        let r = b.base + Math.sin(b.phase) * b.amp;
        if (r < PLANET_R + 0.35) r = PLANET_R + 0.35;
        const x = Math.cos(b.angle) * r;
        const z = Math.sin(b.angle) * r;
        // position in the ring's local frame for the particle push
        arr[i * 4] = x * cosR + z * sinR;
        arr[i * 4 + 1] = b.y;
        arr[i * 4 + 2] = -x * sinR + z * cosR;
        arr[i * 4 + 3] = b.scale * beanScale;

        b.rx += b.rsx * dt; b.ry += b.rsy * dt; b.rz += b.rsz * dt;
        dummy.position.set(x, b.y, z);
        dummy.rotation.set(b.rx, b.ry, b.rz);
        dummy.scale.setScalar(b.scale * beanScale);
        dummy.updateMatrix();
        beanMesh.setMatrixAt(i, dummy.matrix);
      }
      beanMesh.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    }

    const tick = () => {
      raf = requestAnimationFrame(tick);
      render(Math.min(clock.getDelta(), 0.05));
    };
    const start = () => {
      if (running || reduceMotion) return;
      running = true; clock.getDelta(); raf = requestAnimationFrame(tick);
    };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    const sync = () => (inView && !document.hidden ? start() : stop());

    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }).observe(host);
    document.addEventListener('visibilitychange', sync);

    resize();
    render(0);
    host.classList.add('is-ready');

    // Brew the ring in shortly after the hero appears
    setTimeout(brew, reduceMotion ? 0 : 700);
    sync();
  }
})();
