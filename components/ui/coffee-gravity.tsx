"use client";

/**
 * CoffeeGravity: a 3D coffee "planet" with a ring of grounds and an orbiting bean belt.
 * Adapted from the 21st.dev "Lunar Gravity" card for the FlowlyCof palette:
 * the moon becomes a marbled latte planet, the particle ring becomes coffee grounds,
 * and the asteroids become coffee beans that push the grounds aside as they pass.
 *
 * Interaction: drag to spin (vertical page scroll still works on touch), tap the planet to re-brew the ring.
 */

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils";

const PLANET_R = 1.9;

/** Drag/tap state shared between the DOM wrapper and the render loop. */
class SceneControls {
  dragging = false;
  velY = 0.12;
  tiltTarget = 0;
  brewAt = -1;
  private lastX = 0;
  private lastY = 0;

  start(x: number, y: number) {
    this.dragging = true;
    this.lastX = x;
    this.lastY = y;
  }
  move(x: number, y: number, isMouse: boolean) {
    if (!this.dragging) return;
    const dx = x - this.lastX;
    const dy = y - this.lastY;
    this.lastX = x;
    this.lastY = y;
    this.velY = dx * 0.5;
    if (isMouse) this.tiltTarget = THREE.MathUtils.clamp(this.tiltTarget + dy * 0.004, -0.35, 0.35);
  }
  end() {
    this.dragging = false;
  }
  brew() {
    this.brewAt = performance.now();
  }
}

/* ---------- Procedural assets ---------- */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCoffeeTexture() {
  const W = 1024;
  const H = 512;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const rnd = mulberry32(11);

  const base = g.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, "#24100A");
  base.addColorStop(0.28, "#4A2015");
  base.addColorStop(0.5, "#6B3220");
  base.addColorStop(0.72, "#4A2015");
  base.addColorStop(1, "#24100A");
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);

  const darks = ["#35170F", "#2A110A", "#5A2A1D", "#7A3A24"];
  const lights = ["#C9824B", "#B94A24", "#E8D8C5", "#D9A36F"];

  const band = (y0: number, color: string, alpha: number, width: number, blur: number) => {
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
      if (x === -12) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  };

  for (let i = 0; i < 120; i++) band(rnd() * H, darks[i % darks.length], 0.12 + rnd() * 0.3, 2 + rnd() * rnd() * 30, 2);
  for (let i = 0; i < 90; i++) {
    const y = H * 0.5 + (rnd() - 0.5) * H * 0.78;
    band(y, lights[i % lights.length], 0.05 + rnd() * 0.22, 1 + rnd() * rnd() * 14, 1.2);
  }

  g.filter = "blur(2px)";
  for (let s = 0; s < 5; s++) {
    const cx = 140 + rnd() * (W - 280);
    const cy = H * 0.3 + rnd() * H * 0.4;
    const r = 14 + rnd() * 26;
    for (let k = 0; k < 6; k++) {
      g.globalAlpha = 0.1 + rnd() * 0.16;
      g.strokeStyle = k % 2 ? "#E8D8C5" : "#C9824B";
      g.lineWidth = 2 + rnd() * 3;
      g.beginPath();
      g.ellipse(cx, cy, r * (1 - k * 0.14) * 1.9, r * (1 - k * 0.14), 0, 0, Math.PI * 2);
      g.stroke();
    }
  }

  g.filter = "none";
  for (let i = 0; i < 9000; i++) {
    g.globalAlpha = 0.05 + rnd() * 0.08;
    g.fillStyle = rnd() > 0.5 ? "#1A0904" : "#E8D8C5";
    g.fillRect(rnd() * W, rnd() * H, 1, 1);
  }
  g.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

function makeBeanGeometry() {
  const geo = new THREE.SphereGeometry(1, 48, 32);
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    v.x *= 0.64;
    v.y *= 0.44;
    v.z *= 0.92;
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

/* ---------- The coffee system (all Three.js objects + per-frame simulation) ---------- */
class CoffeeSystem {
  readonly root = new THREE.Group();
  readonly planet: THREE.Mesh;
  private readonly spin = new THREE.Group();
  private readonly ring: THREE.Points;
  private readonly uniforms: { uProgress: { value: number }; uBeans: { value: Float32Array }; uTime: { value: number } };
  private readonly belt: THREE.InstancedMesh;
  private readonly beans: {
    angle: number; base: number; amp: number; rSpeed: number; phase: number; y: number; speed: number;
    rx: number; ry: number; rz: number; rsx: number; rsy: number; rsz: number; scale: number;
  }[];
  private readonly dummy = new THREE.Object3D();
  private readonly texture: THREE.CanvasTexture;
  private progress: number;
  private beanScale: number;
  private lastBrew = -1;

  constructor(particles: number, private readonly beanCount: number, private readonly reduceMotion: boolean) {
    this.progress = reduceMotion ? 1 : 0;
    this.beanScale = reduceMotion ? 1 : 0;

    // Tilted system so the ring reads as an ellipse; `spin` takes the user's drag.
    const tilt = new THREE.Group();
    tilt.rotation.set(0.36, 0, -0.3);
    tilt.add(this.spin);
    this.root.add(tilt);

    /* Planet */
    this.texture = makeCoffeeTexture();
    this.planet = new THREE.Mesh(
      new THREE.SphereGeometry(PLANET_R, 96, 64),
      new THREE.MeshStandardMaterial({ map: this.texture, bumpMap: this.texture, bumpScale: 2.5, roughness: 0.5, metalness: 0.05 })
    );
    this.spin.add(this.planet);

    /* Ring of grounds with the spawn/swirl shader and bean collision push */
    const rnd = mulberry32(42);
    const pos = new Float32Array(particles * 3);
    const col = new Float32Array(particles * 3);
    const rnds = new Float32Array(particles);
    const fade = new Float32Array(particles);
    const palette = [
      [0.21, 0.09, 0.06],
      [0.35, 0.16, 0.11],
      [0.79, 0.51, 0.29],
      [0.73, 0.29, 0.14],
    ];
    for (let i = 0; i < particles; i++) {
      const a = rnd() * Math.PI * 2;
      const d = Math.pow(rnd(), 1.5);
      const r = 2.45 + d * 1.95;
      const thick = 0.22 - d * 0.12;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (rnd() + rnd() + rnd() - 1.5) * thick;
      pos[i * 3 + 2] = Math.sin(a) * r;
      const t = rnd();
      const c = t < 0.55 ? palette[1] : t < 0.75 ? palette[0] : t < 0.92 ? palette[2] : palette[3];
      const j = (rnd() - 0.5) * 0.06;
      col[i * 3] = c[0] + j;
      col[i * 3 + 1] = c[1] + j;
      col[i * 3 + 2] = c[2] + j;
      rnds[i] = rnd();
      fade[i] = 0.35 + (1 - d) * 0.65;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    geo.setAttribute("aRandom", new THREE.BufferAttribute(rnds, 1));
    geo.setAttribute("aFade", new THREE.BufferAttribute(fade, 1));

    const uniforms = {
      uProgress: { value: this.progress },
      uBeans: { value: new Float32Array(beanCount * 4) },
      uTime: { value: 0 },
    };
    this.uniforms = uniforms;
    const mat = new THREE.PointsMaterial({
      size: particles < 30000 ? 0.04 : 0.032,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      sizeAttenuation: true,
    });
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = `
        uniform float uProgress;
        uniform vec4 uBeans[${beanCount}];
        uniform float uTime;
        attribute float aRandom;
        attribute float aFade;
        varying float vProgress;
        varying float vFade;
        ${shader.vertexShader}
      `.replace(
        "#include <begin_vertex>",
        `
        vec3 transformed = vec3(position);
        float ang = atan(transformed.x, transformed.z);
        float spawn = 1.0 - abs(ang) / 3.14159265;
        float p = smoothstep(0.0, 0.4, uProgress * 1.4 - spawn);
        vProgress = p;
        vFade = aFade;
        transformed.y += sin(ang * 10.0 + uTime) * 0.035 * aRandom;
        if (uProgress > 0.5) {
          for (int i = 0; i < ${beanCount}; i++) {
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
        `
      );
      shader.fragmentShader = `
        varying float vProgress;
        varying float vFade;
        ${shader.fragmentShader}
      `.replace(
        "#include <color_fragment>",
        `
        #include <color_fragment>
        vec2 pc = gl_PointCoord - 0.5;
        if (dot(pc, pc) > 0.25) discard;
        diffuseColor.a *= vProgress * vFade;
        `
      );
    };
    this.ring = new THREE.Points(geo, mat);
    this.ring.raycast = () => {}; // only the planet is clickable
    this.spin.add(this.ring);

    /* Bean belt */
    const brnd = mulberry32(7);
    this.belt = new THREE.InstancedMesh(
      makeBeanGeometry(),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.36, metalness: 0.05 }),
      beanCount
    );
    this.belt.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.belt.raycast = () => {};
    const tint = new THREE.Color();
    this.beans = Array.from({ length: beanCount }, (_, i) => {
      tint.setRGB(0.29 + brnd() * 0.12, 0.12 + brnd() * 0.05, 0.07 + brnd() * 0.03, THREE.SRGBColorSpace);
      this.belt.setColorAt(i, tint);
      return {
        angle: brnd() * Math.PI * 2,
        base: 2.9 + brnd() * 1.7,
        amp: 0.2 + brnd() * 0.7,
        rSpeed: 0.15 + brnd() * 0.25,
        phase: brnd() * Math.PI * 2,
        y: (brnd() - 0.5) * 0.5,
        speed: (0.05 + brnd() * 0.08) * (brnd() > 0.35 ? 1 : -1),
        rx: brnd() * Math.PI,
        ry: brnd() * Math.PI,
        rz: brnd() * Math.PI,
        rsx: (brnd() - 0.5) * 0.9,
        rsy: (brnd() - 0.5) * 0.9,
        rsz: (brnd() - 0.5) * 0.9,
        scale: 0.07 + Math.pow(brnd(), 3) * 0.2,
      };
    });
    this.spin.add(this.belt);
  }

  update(rawDelta: number, elapsed: number, ctl: SceneControls) {
    const dt = Math.min(rawDelta, 0.05);
    const still = this.reduceMotion;

    if (ctl.brewAt !== this.lastBrew) {
      this.lastBrew = ctl.brewAt;
      this.progress = still ? 1 : 0;
    }
    if (this.lastBrew >= 0 && this.progress < 1) this.progress = Math.min(1, this.progress + dt * 0.38);
    this.uniforms.uProgress.value = this.progress;
    this.uniforms.uTime.value = elapsed;

    // Spin: drag velocity decays back to a slow idle drift
    ctl.velY += ((still ? 0 : 0.12) - ctl.velY) * Math.min(1, dt * 2.2);
    this.spin.rotation.y += THREE.MathUtils.degToRad(ctl.velY) * (dt * 60) * 0.25;
    this.spin.rotation.x += (ctl.tiltTarget - this.spin.rotation.x) * Math.min(1, dt * 4);
    if (!ctl.dragging) ctl.tiltTarget *= 1 - Math.min(1, dt * 1.2);
    if (!still) {
      this.planet.rotation.y += dt * 0.05;
      this.ring.rotation.y -= dt * 0.03;
    }

    // Bean belt; bean positions also feed the particle push (in the ring's local frame)
    const target = this.progress > 0.35 ? 1 : 0;
    this.beanScale += (target - this.beanScale) * Math.min(1, dt * (target ? 2 : 6));
    this.belt.visible = this.beanScale > 0.01;
    const cosR = Math.cos(-this.ring.rotation.y);
    const sinR = Math.sin(-this.ring.rotation.y);
    const arr = this.uniforms.uBeans.value;
    for (let i = 0; i < this.beanCount; i++) {
      const b = this.beans[i];
      if (!still) {
        b.angle += b.speed * dt;
        b.phase += b.rSpeed * dt;
        b.rx += b.rsx * dt;
        b.ry += b.rsy * dt;
        b.rz += b.rsz * dt;
      }
      const r = Math.max(PLANET_R + 0.35, b.base + Math.sin(b.phase) * b.amp);
      const x = Math.cos(b.angle) * r;
      const z = Math.sin(b.angle) * r;
      arr[i * 4] = x * cosR + z * sinR;
      arr[i * 4 + 1] = b.y;
      arr[i * 4 + 2] = -x * sinR + z * cosR;
      arr[i * 4 + 3] = b.scale * this.beanScale;
      this.dummy.position.set(x, b.y, z);
      this.dummy.rotation.set(b.rx, b.ry, b.rz);
      this.dummy.scale.setScalar(b.scale * this.beanScale);
      this.dummy.updateMatrix();
      this.belt.setMatrixAt(i, this.dummy.matrix);
    }
    this.belt.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    this.texture.dispose();
    for (const obj of [this.planet, this.ring, this.belt] as (THREE.Mesh | THREE.Points | THREE.InstancedMesh)[]) {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    }
  }
}

/* ---------- Scene ---------- */
function Scene({
  controls,
  particles,
  beanCount,
  reduceMotion,
  onReady,
}: {
  controls: SceneControls;
  particles: number;
  beanCount: number;
  reduceMotion: boolean;
  onReady?: () => void;
}) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const system = useMemo(() => new CoffeeSystem(particles, beanCount, reduceMotion), [particles, beanCount, reduceMotion]);
  const readySent = useRef(false);

  useEffect(() => () => system.dispose(), [system]);

  // Fit the camera so the whole ring and belt stay in frame at any aspect ratio.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const k = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const aspect = size.width / size.height;
    const dist = Math.max(5.7 / (k * aspect), 3.9 / k);
    cam.position.set(0, dist * 0.1, dist);
    cam.lookAt(0, 0, 0);
    cam.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);

  useFrame((state, delta) => {
    system.update(delta, state.clock.elapsedTime, controls);
    if (!readySent.current) {
      readySent.current = true;
      onReady?.();
    }
  });

  const setCursor = (e: ThreeEvent<PointerEvent>, cursor: string) => {
    (e.nativeEvent.target as HTMLElement).style.cursor = cursor;
  };

  return (
    <>
      <hemisphereLight args={[0xfff4e6, 0x5a2a1d, 1.1]} />
      <directionalLight position={[6, 5, 7]} intensity={2.8} color={0xfff0dc} />
      <directionalLight position={[-7, 3, -6]} intensity={3.2} color={0xc9824b} />
      <primitive
        object={system.root}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          if (e.delta > 6) return; // it was a drag, not a tap
          e.stopPropagation();
          controls.brew();
          invalidate();
        }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => setCursor(e, "pointer")}
        onPointerOut={(e: ThreeEvent<PointerEvent>) => setCursor(e, "")}
      />
    </>
  );
}

/* ---------- Public component ---------- */
export interface CoffeeGravityProps {
  className?: string;
  /** Called after the first frame renders, so the parent can fade the scene in. */
  onReady?: () => void;
  "aria-label"?: string;
}

export default function CoffeeGravity({ className, onReady, ...aria }: CoffeeGravityProps) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [controls] = useState(() => new SceneControls());
  const [inView, setInView] = useState(true);
  const [settings] = useState(() => {
    const small = window.matchMedia("(max-width: 600px)").matches;
    return {
      reduceMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      particles: small ? 18000 : 44000,
      beans: small ? 26 : 40,
    };
  });

  // Pause rendering while the hero is off screen.
  useEffect(() => {
    const el = wrapper.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Brew the ring in shortly after mount.
  useEffect(() => {
    const t = window.setTimeout(() => controls.brew(), 700);
    return () => window.clearTimeout(t);
  }, [controls]);

  const setDragging = (on: boolean) => wrapper.current?.classList.toggle("is-dragging", on);
  const frameloop = settings.reduceMotion ? "demand" : inView ? "always" : "never";

  return (
    <div
      ref={wrapper}
      role="img"
      {...aria}
      className={cn("coffee-gravity", className)}
      onPointerDown={(e) => {
        controls.start(e.clientX, e.clientY);
        setDragging(true);
      }}
      onPointerMove={(e) => controls.move(e.clientX, e.clientY, e.pointerType === "mouse")}
      onPointerUp={() => {
        controls.end();
        setDragging(false);
      }}
      onPointerLeave={() => {
        controls.end();
        setDragging(false);
      }}
    >
      <Canvas
        frameloop={frameloop}
        dpr={[1, 2]}
        camera={{ fov: 36, near: 0.1, far: 100, position: [0, 1.4, 14.5] }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          gl.toneMappingExposure = 1.1;
        }}
      >
        <Scene
          controls={controls}
          particles={settings.particles}
          beanCount={settings.beans}
          reduceMotion={settings.reduceMotion}
          onReady={onReady}
        />
      </Canvas>
    </div>
  );
}

export { CoffeeGravity };
