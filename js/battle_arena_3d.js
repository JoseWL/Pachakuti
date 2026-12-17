import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/**
 * battle_arena_3d.js
 * Arenas de combate 3D de alta calidad, una por mundo, a las que el héroe es
 * transportado al cruzar un portal de etapa:
 *   Mundo 1 · Fortaleza megalítica al atardecer (Manco Inca)
 *   Mundo 2 · Camino Real de Vitcos bajo la luna (Sayri Túpac)
 *   Mundo 3 · Selva nocturna bioluminiscente (Titu Cusi)
 *   Mundo 4 · Templo del Sol / Punchao al crepúsculo (Túpac Amaru I)
 *
 * Todo se genera por código (sin assets externos): cielo con shader, cordilleras
 * por capas con bruma, plataforma de piedra con runas emisivas, megalitos de
 * bordes suaves, braseros con luz parpadeante, rayos de luz volumétricos,
 * partículas atmosféricas en GPU y piezas de escenografía propias de cada mundo.
 */

export const PLATFORM_RADIUS = 7.6;

export const ARENA_ANCHORS = {
  hero: new THREE.Vector3(-2.2, 0, 0.5),
  enemy: new THREE.Vector3(2.4, 0, -0.3),
  gate: new THREE.Vector3(-6.3, 1.9, -2.6),
  camFight: new THREE.Vector3(0, 2.9, 9.4),
  lookFight: new THREE.Vector3(0, 1.5, 0)
};

const THEMES = {
  1: {
    id: 'fortaleza',
    label: 'Fortaleza de Vilcabamba · Atardecer',
    stone: '#8d8378', stoneDark: '#4e463e', accent: '#ffc94a', ground: '#4a4034', floorGlow: 0.8,
    sky: { top: '#1c2a66', mid: '#cc5f48', horizon: '#ffc36e' },
    sun: { color: '#ffd68c', dir: [-0.42, 0.13, -1], radius: 0.05 }, stars: 0,
    fog: { color: '#e5a066', density: 0.0082 },
    key: { color: '#ffc27c', intensity: 2.45, pos: [-13, 12, 9] },
    rim: { color: '#ff8f5a', intensity: 1.58 },
    hemi: { sky: '#ffd9ad', ground: '#4b3a33', intensity: 0.76 },
    mountains: { color: '#6b4859', snow: '#ffe2c7', layers: 4 },
    particles: { color: '#ffd68f', count: 280, speed: 0.22, range: 15, sway: 0.7, size: 0.11 },
    grade: { tint: [1.06, 1.0, 0.93], sat: 1.14, contrast: 1.07, vignette: 0.55 },
    brazier: '#ff9a3c', mist: { color: '#ffcf9a', opacity: 0.1 }
  },
  2: {
    id: 'vitcos',
    label: 'Camino Real de Vitcos · Noche de luna',
    stone: '#7d8794', stoneDark: '#3b4452', accent: '#62e8e2', ground: '#222e3b', floorGlow: 0.8,
    sky: { top: '#050c28', mid: '#27498a', horizon: '#9bd0ea' },
    sun: { color: '#e4f6ff', dir: [0.5, 0.36, -1], radius: 0.034 }, stars: 1,
    fog: { color: '#46709c', density: 0.0105 },
    key: { color: '#9fc8ff', intensity: 1.80, pos: [10, 14, 6] },
    rim: { color: '#62e8e2', intensity: 1.44 },
    hemi: { sky: '#a8d0ff', ground: '#1f2c3d', intensity: 0.68 },
    mountains: { color: '#26385e', snow: '#d7e9ff', layers: 4 },
    particles: { color: '#bdeeff', count: 220, speed: 0.12, range: 14, sway: 0.9, size: 0.1 },
    grade: { tint: [0.94, 1.0, 1.09], sat: 1.1, contrast: 1.06, vignette: 0.6 },
    brazier: '#6fd8ff', mist: { color: '#b6dcff', opacity: 0.1 }
  },
  3: {
    id: 'selva',
    label: 'Selva de Espíritu Pampa · Noche viva',
    stone: '#6c7a64', stoneDark: '#2c3a2c', accent: '#a6ff7e', ground: '#0f2418', floorGlow: 0.8,
    sky: { top: '#03100f', mid: '#0c382f', horizon: '#3f9078' },
    sun: { color: '#dfffe9', dir: [-0.3, 0.52, -1], radius: 0.03 }, stars: 0.7,
    fog: { color: '#0e3a2d', density: 0.026 },
    key: { color: '#b4ffe0', intensity: 1.66, pos: [-8, 15, 6] },
    rim: { color: '#6dffc4', intensity: 1.30 },
    hemi: { sky: '#8ff0c8', ground: '#0b1a12', intensity: 0.68 },
    mountains: { color: '#10382d', snow: '#9fe9c8', layers: 3 },
    particles: { color: '#dcff7a', count: 300, speed: 0.07, range: 11, sway: 1.5, size: 0.14 },
    grade: { tint: [0.92, 1.06, 0.98], sat: 1.18, contrast: 1.08, vignette: 0.65 },
    brazier: '#9dffb0', mist: { color: '#7fe8bd', opacity: 0.1 }
  },
  4: {
    id: 'sol',
    label: 'Templo del Sol · Crepúsculo del Punchao',
    stone: '#8b7b73', stoneDark: '#3f3036', accent: '#ffd24a', ground: '#2a1b2e', floorGlow: 0.8,
    sky: { top: '#180d3b', mid: '#8a3a7c', horizon: '#ffb26e' },
    sun: { color: '#fff1b8', dir: [0, 0.2, -1], radius: 0.07 }, stars: 0.35,
    fog: { color: '#b2557b', density: 0.009 },
    key: { color: '#ffb070', intensity: 2.16, pos: [10, 11, 10] },
    rim: { color: '#ff7ab4', intensity: 1.73 },
    hemi: { sky: '#ffc59a', ground: '#3a2440', intensity: 0.72 },
    mountains: { color: '#4b2a58', snow: '#ffd2c2', layers: 4 },
    particles: { color: '#ff9d3a', count: 300, speed: 0.55, range: 13, sway: 0.5, size: 0.12 },
    grade: { tint: [1.08, 0.98, 0.98], sat: 1.2, contrast: 1.1, vignette: 0.6 },
    brazier: '#ffb347', mist: { color: '#ffb4a2', opacity: 0.1 }
  }
};

/* ------------------------------------------------------------------ utilidades */

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shade(hex, f) {
  const c = new THREE.Color(hex);
  const hsl = {};
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, hsl.l * f)));
  return `#${c.getHexString()}`;
}

function mk(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

function toTex(canvas, { srgb = true, repeat = null } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

function stoneNoiseCanvas(base, seed, size = 256) {
  const r = rng(seed);
  const [c, g] = mk(size);
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  for (let i = 0; i < size * 14; i++) {
    g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.10)';
    const s = 1 + r() * 3;
    g.fillRect(r() * size, r() * size, s, s);
  }
  g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 1;
  for (let i = 0; i < 10; i++) {
    g.beginPath();
    let x = r() * size, y = r() * size;
    g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 40; y += (r() - 0.5) * 40; g.lineTo(x, y); }
    g.stroke();
  }
  return c;
}

function stoneMaterial(base, seed, repeat = [1, 1], extra = {}) {
  const t = toTex(stoneNoiseCanvas(base, seed), { repeat });
  return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.6, roughness: 0.93, metalness: 0.02, ...extra });
}

function arcBlock(ctx, cx, cy, r0, r1, a0, a1) {
  ctx.beginPath();
  ctx.arc(cx, cy, r1, a0, a1);
  ctx.arc(cx, cy, r0, a1, a0, true);
  ctx.closePath();
}

function makeFloorTextures(T, rand) {
  const S = 1024, C = S / 2;
  const [mapC, g] = mk(S), [bumpC, b] = mk(S), [emiC, e] = mk(S);
  g.fillStyle = T.stoneDark; g.fillRect(0, 0, S, S);
  b.fillStyle = '#000'; b.fillRect(0, 0, S, S);
  e.fillStyle = '#000'; e.fillRect(0, 0, S, S);

  const rings = [0, 0.16, 0.31, 0.47, 0.64, 0.82, 1.0];
  for (let i = 0; i < rings.length - 1; i++) {
    const r0 = rings[i] * C + 2, r1 = rings[i + 1] * C - 2;
    const mid = (r0 + r1) / 2;
    const n = Math.max(6, Math.round((2 * Math.PI * mid) / (58 + i * 5)));
    const off = rand() * Math.PI * 2;
    for (let k = 0; k < n; k++) {
      const a0 = off + (k / n) * Math.PI * 2 + 0.008;
      const a1 = off + ((k + 1) / n) * Math.PI * 2 - 0.008;
      g.fillStyle = shade(T.stone, 0.8 + rand() * 0.38);
      arcBlock(g, C, C, r0, r1, a0, a1); g.fill();
      const gray = Math.floor(95 + rand() * 120);
      b.fillStyle = `rgb(${gray},${gray},${gray})`;
      arcBlock(b, C, C, r0, r1, a0, a1); b.fill();
    }
  }
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.09)';
    g.fillRect(rand() * S, rand() * S, 1 + rand() * 3, 1 + rand() * 3);
  }

  // Runas emisivas: anillos, marcas radiales y chakana central
  e.strokeStyle = T.accent; e.fillStyle = T.accent;
  e.shadowColor = T.accent; e.shadowBlur = 12;
  for (const rr of [0.16, 0.47, 0.82, 0.97]) {
    e.lineWidth = rr > 0.9 ? 6 : 3;
    e.beginPath(); e.arc(C, C, rr * C, 0, Math.PI * 2); e.stroke();
  }
  e.lineWidth = 3;
  for (let k = 0; k < 48; k++) {
    const a = (k / 48) * Math.PI * 2;
    const ra = (k % 2 ? 0.86 : 0.83) * C, rb = 0.94 * C;
    e.beginPath(); e.moveTo(C + Math.cos(a) * ra, C + Math.sin(a) * ra);
    e.lineTo(C + Math.cos(a) * rb, C + Math.sin(a) * rb); e.stroke();
  }
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    e.save(); e.translate(C + Math.cos(a) * C * 0.64, C + Math.sin(a) * C * 0.64); e.rotate(a + Math.PI / 4);
    e.fillRect(-9, -9, 18, 18);
    e.restore();
  }
  const u = C * 0.05;
  for (const [x, y, w, h] of [[-3, -1, 6, 2], [-1, -3, 2, 6], [-2, -2, 4, 4]]) e.fillRect(C + x * u, C + y * u, w * u, h * u);
  e.shadowBlur = 0; e.fillStyle = '#000';
  e.beginPath(); e.arc(C, C, u * 0.9, 0, Math.PI * 2); e.fill();

  return { map: toTex(mapC), bump: toTex(bumpC, { srgb: false }), emi: toTex(emiC) };
}

let _glowTex = null;
function glowTexture() {
  if (_glowTex) return _glowTex;
  const [c, g] = mk(128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  _glowTex = toTex(c);
  return _glowTex;
}

let _flameTex = null;
function flameTexture() {
  if (_flameTex) return _flameTex;
  const [c, g] = mk(64, 128);
  g.save(); g.translate(32, 100); g.scale(1, 2.1);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30);
  gr.addColorStop(0, 'rgba(255,255,230,1)');
  gr.addColorStop(0.3, 'rgba(255,200,90,0.95)');
  gr.addColorStop(0.7, 'rgba(255,100,20,0.45)');
  gr.addColorStop(1, 'rgba(255,60,0,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 30, 0, Math.PI * 2); g.fill();
  g.restore();
  _flameTex = toTex(c);
  return _flameTex;
}

function runeRingTexture(color) {
  const [c, g] = mk(512), C = 256;
  g.strokeStyle = color; g.fillStyle = color; g.shadowColor = color; g.shadowBlur = 10;
  g.lineWidth = 5; g.beginPath(); g.arc(C, C, 238, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 2; g.beginPath(); g.arc(C, C, 196, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 3;
  for (let k = 0; k < 36; k++) {
    const a = (k / 36) * Math.PI * 2;
    g.beginPath();
    g.moveTo(C + Math.cos(a) * 200, C + Math.sin(a) * 200);
    g.lineTo(C + Math.cos(a) * (k % 3 === 0 ? 232 : 220), C + Math.sin(a) * (k % 3 === 0 ? 232 : 220));
    g.stroke();
  }
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    g.save(); g.translate(C + Math.cos(a) * 150, C + Math.sin(a) * 150); g.rotate(a);
    g.beginPath(); g.moveTo(0, -28); g.lineTo(22, 0); g.lineTo(0, 28); g.lineTo(-22, 0); g.closePath(); g.stroke();
    g.restore();
  }
  return toTex(c);
}

function tocapuTexture(bg, fg) {
  const [c, g] = mk(128);
  g.fillStyle = bg; g.fillRect(0, 0, 128, 128);
  g.fillStyle = fg;
  const cells = 6, s = 128 / cells;
  for (let y = 0; y < cells; y++) for (let x = 0; x < cells; x++) {
    if ((x + y) % 2 === 0) g.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
    else { g.beginPath(); g.moveTo(x * s + s / 2, y * s + 3); g.lineTo(x * s + s - 3, y * s + s / 2); g.lineTo(x * s + s / 2, y * s + s - 3); g.lineTo(x * s + 3, y * s + s / 2); g.closePath(); g.fill(); }
  }
  return toTex(c);
}

function trapezoidShape(wB, wT, h) {
  const s = new THREE.Shape();
  s.moveTo(-wB / 2, 0); s.lineTo(wB / 2, 0); s.lineTo(wT / 2, h); s.lineTo(-wT / 2, h); s.closePath();
  return s;
}

function trapezoidFrame(wB, wT, h, t, depth, mat) {
  const shape = trapezoidShape(wB, wT, h);
  const hole = new THREE.Path();
  const iwB = wB - t * 2.3, iwT = wT - t * 2, ih = h - t * 1.1, y0 = 0.1;
  hole.moveTo(-iwB / 2, y0); hole.lineTo(iwB / 2, y0); hole.lineTo(iwT / 2, y0 + ih); hole.lineTo(-iwT / 2, y0 + ih); hole.closePath();
  shape.holes.push(hole);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2 }), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

function mega(w, h, d, mat) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * 0.13), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

function ridgeRing(radius, base, amp, colorHex, snowHex, seed, segs = 220) {
  const r = rng(seed);
  const phases = Array.from({ length: 6 }, () => r() * 6.28);
  const pos = [], col = [], idx = [];
  const cBase = new THREE.Color(colorHex), cSnow = new THREE.Color(snowHex), cLow = new THREE.Color(colorHex).multiplyScalar(0.55);
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    let n = 0;
    for (let k = 0; k < 6; k++) n += (1 - Math.abs(Math.sin((k + 1.7) * a * 1.3 + phases[k]))) / (k + 1);
    const h = base + amp * n * 0.9;
    const x = Math.cos(a) * radius, z = Math.sin(a) * radius;
    pos.push(x, h, z, x, -40, z);
    const snowT = THREE.MathUtils.smoothstep(h, base + amp * 0.75, base + amp * 1.1);
    const top = cBase.clone().lerp(cSnow, snowT * 0.85);
    col.push(top.r, top.g, top.b, cLow.r, cLow.g, cLow.b);
    if (i < segs) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
}

/* ------------------------------------------------------------------ shaders */

function makeSky(T) {
  const sd = new THREE.Vector3(...T.sun.dir).normalize();
  return new THREE.Mesh(
    new THREE.SphereGeometry(380, 48, 28),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new THREE.Color(T.sky.top) }, mid: { value: new THREE.Color(T.sky.mid) },
        horizon: { value: new THREE.Color(T.sky.horizon) }, sunColor: { value: new THREE.Color(T.sun.color) },
        sunDir: { value: sd }, cosR: { value: Math.cos(T.sun.radius) }, starAmt: { value: T.stars }, time: { value: 0 }
      },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        uniform vec3 top, mid, horizon, sunColor, sunDir; uniform float cosR, starAmt, time; varying vec3 vDir;
        float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        void main(){
          vec3 d = normalize(vDir); float h = d.y;
          vec3 col = mix(horizon, mid, smoothstep(0.0, 0.28, h));
          col = mix(col, top, smoothstep(0.2, 0.95, h));
          if (h < 0.0) col = horizon * 0.55;
          float s = max(dot(d, sunDir), 0.0);
          float disc = smoothstep(cosR - 0.0012, cosR, s);
          col += sunColor * (disc * 3.2 + pow(s, 48.0) * 0.55 + pow(s, 7.0) * 0.28);
          vec3 sp = floor(d * 230.0); float st = step(0.9968, hash(sp));
          col += vec3(st) * starAmt * smoothstep(0.02, 0.4, h) * (0.55 + 0.45 * sin(time * 2.0 + hash(sp) * 40.0));
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    })
  );
}

function makeParticles(P, quality) {
  const count = Math.round(P.count * (quality === 'low' ? 0.35 : quality === 'medium' ? 0.7 : 1));
  const r = rng(4242);
  const pos = new Float32Array(count * 3), phase = new Float32Array(count), size = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2, rad = 2 + Math.sqrt(r()) * 20;
    pos[i * 3] = Math.cos(a) * rad; pos[i * 3 + 1] = r() * P.range; pos[i * 3 + 2] = Math.sin(a) * rad - 2;
    phase[i] = r(); size[i] = P.size * (0.5 + r());
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { time: { value: 0 }, speed: { value: P.speed }, range: { value: P.range }, sway: { value: P.sway }, pxScale: { value: 900 }, color: { value: new THREE.Color(P.color) } },
    vertexShader: `
      attribute float aPhase; attribute float aSize; uniform float time, speed, range, sway, pxScale; varying float vA;
      void main(){
        vec3 p = position;
        p.y = mod(position.y + time * speed, range);
        p.x += sin(time * 0.6 + aPhase * 20.0) * sway; p.z += cos(time * 0.5 + aPhase * 17.0) * sway;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(aSize * pxScale / max(0.1, -mv.z), 1.0, 40.0);
        vA = sin(3.14159 * p.y / range) * (0.55 + 0.45 * sin(time * (1.0 + aPhase * 3.0) + aPhase * 40.0));
      }`,
    fragmentShader: `
      uniform vec3 color; varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(color * 1.6, a * vA); }`
  });
  return new THREE.Points(geo, mat);
}

function makeGodRay(color, length, radius, intensity) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { color: { value: new THREE.Color(color) }, intensity: { value: intensity }, time: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ vUv = uv; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 color; uniform float intensity, time; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), 1.6); float along = pow(1.0 - vUv.y, 1.3);
        float shimmer = 0.85 + 0.15 * sin(time * 0.8 + vUv.x * 12.0); gl_FragColor = vec4(color, f * along * intensity * shimmer); }`
  });
  return new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.12, radius, length, 28, 1, true), mat);
}

function makeSwirl(color) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { time: { value: 0 }, color: { value: new THREE.Color(color) }, power: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vUv; uniform float time, power; uniform vec3 color;
      void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0; float a = atan(p.y, p.x);
        float s = sin(a * 5.0 + log(r + 0.001) * 6.0 - time * 3.0) * 0.5 + 0.5;
        float s2 = sin(a * 3.0 - r * 10.0 + time * 2.0) * 0.5 + 0.5;
        float v = s * 0.6 + s2 * 0.4; float edge = smoothstep(1.0, 0.82, r); float core = exp(-r * 2.6);
        gl_FragColor = vec4(color * (v * 1.5 + core * 2.4), edge * (0.5 + 0.5 * v + core) * power); }`
  });
}

function mistTexture() {
  const r = rng(99);
  const [c, g] = mk(256);
  for (let i = 0; i < 70; i++) {
    const x = r() * 256, y = r() * 256, rad = 30 + r() * 60;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(255,255,255,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  }
  const edge = g.createRadialGradient(128, 128, 40, 128, 128, 128);
  edge.addColorStop(0, 'rgba(0,0,0,0)'); edge.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = edge; g.fillRect(0, 0, 256, 256);
  return toTex(c);
}

/* ------------------------------------------------------------------ clase principal */

export class BattleArena3D {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.root = new THREE.Group();
    this.root.name = 'battle_arenas_root';
    this.scene.add(this.root);
    this.arenas = {};
    this.current = null;
    this.elapsed = 0;
    this.gateEnergy = 1;
    this.quality = 'high';
  }

  has(worldId) { return Boolean(this.arenas[worldId]); }

  prepare(worldId, quality = 'high') {
    const wid = THEMES[worldId] ? worldId : 1;
    if (!this.arenas[wid]) {
      this.quality = quality;
      this.arenas[wid] = this._build(wid);
      this.root.add(this.arenas[wid].group);
    }
    return this.arenas[wid];
  }

  enter(worldId, { isBoss = false } = {}) {
    const wid = THEMES[worldId] ? worldId : 1;
    const arena = this.prepare(wid, this.quality);
    for (const a of Object.values(this.arenas)) a.group.visible = false;
    arena.group.visible = true;
    arena.boss.visible = Boolean(isBoss);
    arena.enemyRune.scale.setScalar(isBoss ? 1.45 : 1);
    arena.enemyRune.material.color.set(isBoss ? '#ff4d5e' : arena.theme.accent);
    this.current = arena;
    this.scene.background = new THREE.Color(arena.theme.fog.color);
    this.scene.fog = new THREE.FogExp2(arena.theme.fog.color, arena.theme.fog.density);
    this.gateEnergy = 1;
    return arena;
  }

  exit() {
    if (this.current) this.current.group.visible = false;
    this.current = null;
  }

  getGrade() { return this.current?.theme.grade || null; }

  update(delta) {
    this.elapsed += delta;
    const a = this.current;
    if (!a) return;
    const t = this.elapsed;
    a.sky.position.copy(this.camera.position);
    a.sky.material.uniforms.time.value = t;
    a.particles.material.uniforms.time.value = t;
    a.particles.material.uniforms.pxScale.value = window.innerHeight * 1.3;
    a.swirl.uniforms.time.value = t;
    a.swirl.uniforms.power.value = this.gateEnergy * 0.75;
    a.gateLight.intensity = 12 * this.gateEnergy;
    a.heroRune.rotation.z = -t * 0.35;
    a.enemyRune.rotation.z = t * 0.28;
    a.enemyRune.material.opacity = 0.75 + Math.sin(t * 2.2) * 0.2;
    for (const fn of a.anims) fn(t, delta);
  }

  /* -------------------------------------------------------------- construcción */

  _build(worldId) {
    const T = THEMES[worldId];
    const R = rng(worldId * 7919 + 13);
    const group = new THREE.Group();
    group.name = `arena_mundo_${worldId}`;
    group.visible = false;
    const anims = [];
    const flames = [];
    const q = this.quality;

    const stoneMat = stoneMaterial(T.stone, worldId * 31);
    const darkStoneMat = stoneMaterial(shade(T.stone, 0.7), worldId * 37);
    const goldMat = new THREE.MeshStandardMaterial({ color: T.accent, metalness: 0.9, roughness: 0.28, emissive: T.accent, emissiveIntensity: 0.35 });

    // Cielo, cordilleras y suelo lejano
    const sky = makeSky(T);
    group.add(sky);
    const ml = T.mountains.layers;
    for (let i = 0; i < ml; i++) {
      const f = i / Math.max(1, ml - 1);
      const base = shade(T.mountains.color, 1.35 - f * 0.55);
      group.add(ridgeRing(115 + i * 48, 8 + i * 5, 34 + i * 10, base, T.mountains.snow, worldId * 100 + i));
    }
    const ground = new THREE.Mesh(new THREE.CircleGeometry(300, 64), new THREE.MeshStandardMaterial({ color: T.ground, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -1.6; ground.receiveShadow = true;
    group.add(ground);

    // Iluminación
    group.add(new THREE.HemisphereLight(T.hemi.sky, T.hemi.ground, T.hemi.intensity));
    const key = new THREE.DirectionalLight(T.key.color, T.key.intensity);
    key.position.set(...T.key.pos); key.castShadow = true;
    key.shadow.mapSize.set(q === 'low' ? 1024 : 2048, q === 'low' ? 1024 : 2048);
    Object.assign(key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 70 });
    key.shadow.bias = -0.0004; key.shadow.normalBias = 0.035;
    group.add(key, key.target);
    const rim = new THREE.DirectionalLight(T.rim.color, T.rim.intensity);
    rim.position.set(9, 6, -15);
    group.add(rim);

    // Plataforma de combate
    const fl = makeFloorTextures(T, R);
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(PLATFORM_RADIUS, 96),
      new THREE.MeshStandardMaterial({ map: fl.map, bumpMap: fl.bump, bumpScale: 3, emissive: 0xffffff, emissiveMap: fl.emi, emissiveIntensity: T.floorGlow, roughness: 0.8, metalness: 0.08 })
    );
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    const sideMat = stoneMaterial(T.stone, worldId * 41, [14, 1]);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(PLATFORM_RADIUS + 0.25, PLATFORM_RADIUS + 0.7, 1.6, 72), sideMat);
    body.position.y = -0.81; body.receiveShadow = true; body.castShadow = true;
    const step = new THREE.Mesh(new THREE.CylinderGeometry(PLATFORM_RADIUS + 1.3, PLATFORM_RADIUS + 1.55, 0.5, 72), sideMat);
    step.position.y = -1.3; step.receiveShadow = true;
    const rimGlow = new THREE.Mesh(new THREE.TorusGeometry(PLATFORM_RADIUS - 0.05, 0.07, 12, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(T.accent).multiplyScalar(1.5) }));
    rimGlow.rotation.x = Math.PI / 2; rimGlow.position.y = 0.04;
    group.add(floor, body, step, rimGlow);

    // Anillos rúnicos bajo héroe y enemigo
    const runeMat = (color) => new THREE.MeshBasicMaterial({ map: runeRingTexture(color), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, color: 0xffffff });
    const heroRune = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), runeMat('#ffe08a'));
    heroRune.rotation.x = -Math.PI / 2; heroRune.position.set(ARENA_ANCHORS.hero.x, 0.06, ARENA_ANCHORS.hero.z);
    const enemyRune = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), runeMat('#ffffff'));
    enemyRune.material.color.set(T.accent);
    enemyRune.rotation.x = -Math.PI / 2; enemyRune.position.set(ARENA_ANCHORS.enemy.x, 0.06, ARENA_ANCHORS.enemy.z);
    group.add(heroRune, enemyRune);

    // Portal de origen del héroe
    const gate = new THREE.Group();
    gate.position.copy(ARENA_ANCHORS.gate);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.15, 18, 72), goldMat);
    ring.castShadow = true;
    const swirlMat = makeSwirl(T.accent);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.66, 56), swirlMat);
    for (const sx of [-1, 1]) {
      const p = mega(0.5, 3.2, 0.5, stoneMat); p.position.set(sx * 2.15, -0.3, 0); gate.add(p);
    }
    const gateLight = new THREE.PointLight(T.accent, 12, 12, 2);
    gateLight.position.set(0.6, 0, 0.8);
    gate.add(ring, disc, gateLight);
    gate.lookAt(0, ARENA_ANCHORS.gate.y, 0);
    gate.position.y = ARENA_ANCHORS.gate.y;
    const gatePost = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 1.6, 12), stoneMat);
    gatePost.position.set(ARENA_ANCHORS.gate.x, -0.4, ARENA_ANCHORS.gate.z);
    group.add(gate, gatePost);

    // Braseros con llamas y luz parpadeante
    const brazierSpots = [[-5.6, -3.4], [5.6, -3.4], [-5.2, 3.6], [5.2, 3.6]];
    const lightsAllowed = worldId === 3 ? 2 : 4;
    brazierSpots.forEach(([bx, bz], i) => {
      const base = mega(0.62, 1.15, 0.62, stoneMat); base.position.set(bx, 0.57, bz);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.3, 0.3, 18), goldMat);
      bowl.position.set(bx, 1.28, bz); bowl.castShadow = true;
      const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTexture(), color: T.brazier, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
      flame.center.set(0.5, 0.05); flame.position.set(bx, 1.4, bz); flame.scale.set(1.1, 1.9, 1);
      group.add(base, bowl, flame);
      let light = null;
      if (i < lightsAllowed) {
        light = new THREE.PointLight(T.brazier, 30, 15, 2);
        light.position.set(bx, 2.0, bz);
        group.add(light);
      }
      flames.push({ flame, light, seed: R() * 10 });
    });
    anims.push((t) => {
      for (const f of flames) {
        const n = 0.82 + Math.sin(t * 11 + f.seed) * 0.08 + Math.sin(t * 17.3 + f.seed * 2) * 0.07;
        f.flame.scale.set(1.0 * n, 1.9 * (0.9 + n * 0.15), 1);
        if (f.light) f.light.intensity = 30 * (0.78 + n * 0.28);
      }
    });

    // Rayos de luz y bruma de suelo
    const rays = [];
    const rayCount = worldId === 3 ? 5 : 3;
    for (let i = 0; i < rayCount; i++) {
      const ray = makeGodRay(worldId === 1 || worldId === 4 ? T.key.color : T.rim.color, 46, 3.4 + R() * 2, worldId === 3 ? 0.17 : 0.13);
      const a = -0.9 + i * (1.8 / Math.max(1, rayCount - 1));
      ray.position.set(Math.sin(a) * 11, 21, -Math.cos(a) * 11 - 2);
      ray.lookAt(Math.sin(a) * 3, 0, -Math.cos(a) * 3);
      ray.rotateX(Math.PI / 2);
      rays.push(ray); group.add(ray);
    }
    anims.push((t) => rays.forEach((r) => { r.material.uniforms.time.value = t; }));

    const mistT = mistTexture();
    const mists = [];
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshBasicMaterial({ map: mistT, color: T.mist.color, transparent: true, opacity: T.mist.opacity, depthWrite: false, fog: false }));
      m.rotation.x = -Math.PI / 2; m.position.y = 0.35 + i * 0.55; mists.push(m); group.add(m);
    }
    anims.push((t) => mists.forEach((m, i) => { m.rotation.z = t * (0.012 + i * 0.006) * (i % 2 ? -1 : 1); }));

    // Escenografía propia de cada mundo
    const ctx = { group, anims, R, stoneMat, darkStoneMat, goldMat, T, worldId, q };
    if (worldId === 1) this._dressFortress(ctx);
    else if (worldId === 2) this._dressVitcos(ctx);
    else if (worldId === 3) this._dressJungle(ctx);
    else this._dressSunTemple(ctx);

    // Partículas atmosféricas
    const particles = makeParticles(T.particles, q);
    particles.frustumCulled = false;
    group.add(particles);

    // Extras de jefe
    const boss = new THREE.Group();
    const bossRing = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.09, 12, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff3b4e').multiplyScalar(2.2), fog: false }));
    bossRing.rotation.x = Math.PI / 2; bossRing.position.set(ARENA_ANCHORS.enemy.x, 0.1, ARENA_ANCHORS.enemy.z);
    const bossBeam = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.9, 22, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#ff2f48', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    bossBeam.position.set(ARENA_ANCHORS.enemy.x, 11, ARENA_ANCHORS.enemy.z);
    const bossLight = new THREE.PointLight('#ff3b4e', 60, 16, 2);
    bossLight.position.set(ARENA_ANCHORS.enemy.x, 2.4, ARENA_ANCHORS.enemy.z);
    boss.add(bossRing, bossBeam, bossLight);
    group.add(boss);
    anims.push((t) => {
      const p = 0.85 + Math.sin(t * 3) * 0.15;
      bossRing.scale.setScalar(p); bossBeam.material.opacity = 0.05 + Math.sin(t * 2.4) * 0.025;
      bossLight.intensity = 55 + Math.sin(t * 5) * 12;
    });

    return { theme: T, group, sky, particles, swirl: swirlMat, gateLight, heroRune, enemyRune, boss, anims };
  }

  /* ---------------------------------------------------- Mundo 1: Fortaleza */
  _dressFortress({ group, anims, R, stoneMat, darkStoneMat, goldMat, T }) {
    const courses = [{ h: 1.55, y: 0 }, { h: 1.35, y: 1.55 }, { h: 1.15, y: 2.9 }];
    const doorways = [-0.62, 0, 0.62];
    courses.forEach((cs, ci) => {
      const Rw = 12.8 - ci * 0.3;
      let th = -1.25 + (ci % 2) * 0.06;
      while (th < 1.25) {
        const w = 2.0 + R() * 1.5;
        const dth = w / Rw;
        const mid = th + dth / 2;
        const inDoor = ci < 2 && doorways.some((d) => Math.abs(mid - d) < 0.13);
        if (!inDoor) {
          const b = mega(w * 0.97, cs.h * (0.96 + R() * 0.06), 1.7, ci % 2 ? stoneMat : darkStoneMat);
          b.position.set(Math.sin(mid) * Rw, cs.y + cs.h / 2, -Math.cos(mid) * Rw);
          b.rotation.set((R() - 0.5) * 0.03, -mid, (R() - 0.5) * 0.03);
          group.add(b);
        }
        th += dth;
      }
    });
    doorways.forEach((d) => {
      const Rw = 12.8;
      const holder = new THREE.Group();
      holder.position.set(Math.sin(d) * (Rw + 0.4), 0, -Math.cos(d) * (Rw + 0.4));
      holder.rotation.y = -d;
      const dark = new THREE.Mesh(trapezoidShapeGeometry(2.0, 1.4, 3.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(T.accent).multiplyScalar(0.28), fog: true }));
      holder.add(dark);
      group.add(holder);
    });

    // Terrazas y casas de ichu al fondo
    for (let i = 0; i < 4; i++) {
      const rOut = 17 + i * 5;
      const mat = new THREE.MeshStandardMaterial({ color: shade('#6a7a3c', 0.7 - i * 0.07), roughness: 1 });
      const terr = new THREE.Mesh(new THREE.CylinderGeometry(rOut, rOut + 0.8, 2.4, 64, 1, false, Math.PI - 1.25, 2.5), mat);
      terr.position.y = 3.5 + i * 2.6; terr.receiveShadow = true;
      group.add(terr);
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(rOut + 0.8, rOut + 0.85, 2.7, 64, 1, true, Math.PI - 1.25, 2.5), darkStoneMat);
      wall.position.y = 3.4 + i * 2.6 - 1.2; group.add(wall);
      if (i > 0) for (let k = 0; k < 3; k++) {
        const a = Math.PI + (R() - 0.5) * 2.0;
        const hut = new THREE.Group();
        const bodyH = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1, 1.1, 10), darkStoneMat);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(1.35, 1.3, 10), new THREE.MeshStandardMaterial({ color: '#b79b55', roughness: 1 }));
        roof.position.y = 1.15; hut.add(bodyH, roof);
        hut.position.set(Math.sin(a) * (rOut - 2), 4.9 + i * 2.6, Math.cos(a) * (rOut - 2));
        group.add(hut);
      }
    }

    // Estandartes ondeantes
    const banTex = tocapuTexture('#7e1414', '#ffcf5a');
    [-7.2, 7.2].forEach((bx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 5, 8), goldMat);
      pole.position.set(bx, 2.5, -6.2); pole.castShadow = true;
      const geo = new THREE.PlaneGeometry(1.5, 2.6, 6, 12);
      const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: banTex, side: THREE.DoubleSide, roughness: 0.8 }));
      cloth.position.set(bx + (bx < 0 ? 0.8 : -0.8), 3.4, -6.2); cloth.castShadow = true;
      group.add(pole, cloth);
      const p = geo.attributes.position;
      anims.push((t) => {
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i), y = p.getY(i);
          const k = (1.3 - y) / 2.6;
          p.setZ(i, Math.sin(x * 3 + t * 3.2 + y * 1.4) * 0.2 * k * (0.4 + x * 0.6 + 0.6));
        }
        p.needsUpdate = true; geo.computeVertexNormals();
      });
    });

    // Rocas dispersas
    for (let i = 0; i < 16; i++) {
      const a = R() * Math.PI * 2, rad = 10 + R() * 9;
      const rock = mega(1 + R() * 2.2, 0.8 + R() * 1.6, 1 + R() * 2, darkStoneMat);
      rock.position.set(Math.cos(a) * rad, -1.0 + R() * 0.3, Math.sin(a) * rad - 2);
      rock.rotation.y = R() * 3; group.add(rock);
    }
  }

  /* ----------------------------------------------------- Mundo 2: Vitcos */
  _dressVitcos({ group, anims, R, stoneMat, darkStoneMat, goldMat, T }) {
    // Camino Real empedrado
    const roadCanvas = (() => {
      const [c, g] = mk(256);
      g.fillStyle = shade(T.stone, 0.75); g.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
        g.fillStyle = shade(T.stone, 0.85 + R() * 0.3);
        g.fillRect(x * 64 + 3 + (y % 2) * 14, y * 64 + 3, 58, 58);
      }
      return c;
    })();
    const rt = toTex(roadCanvas, { repeat: [3, 30] });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 100), new THREE.MeshStandardMaterial({ map: rt, bumpMap: rt, bumpScale: 1.5, roughness: 0.9 }));
    road.rotation.x = -Math.PI / 2; road.position.set(0, -0.05, -58); road.receiveShadow = true;
    group.add(road);

    // Hitos con tocapus luminosos
    const gTex = tocapuTexture('#04121a', T.accent);
    for (let i = 0; i < 9; i++) {
      for (const sx of [-1, 1]) {
        const z = -10 - i * 8;
        const m = mega(0.75, 2.4, 0.75, stoneMat); m.position.set(sx * 3.8, 1.2, z);
        const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: gTex, color: new THREE.Color(1.6, 1.6, 1.6) }));
        panel.position.set(sx * 3.8 - sx * 0.0, 1.55, z + 0.39);
        group.add(m, panel);
      }
    }

    // Arco trapezoidal lejano
    const arch = trapezoidFrame(9, 6.5, 11, 1.3, 1.6, stoneMat);
    arch.position.set(0, -0.05, -84);
    const archGlow = new THREE.Mesh(trapezoidShapeGeometry(6.3, 4.4, 9.6), new THREE.MeshBasicMaterial({ color: new THREE.Color(T.accent).multiplyScalar(1.4), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, fog: false }));
    archGlow.position.set(0, 0.2, -83.2);
    group.add(arch, archGlow);

    // Laderas escalonadas
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
      const w = 26, h = 4 + i * 4;
      const step = mega(w, h, 70, i % 2 ? darkStoneMat : stoneMat);
      step.position.set(sx * (19 + i * 12), h / 2 - 1.6, -45);
      step.castShadow = false;
      group.add(step);
    }

    // Faroles flotantes
    const lanterns = [];
    for (let i = 0; i < 14; i++) {
      const a = R() * Math.PI * 2, rad = 8.5 + R() * 6;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: T.accent, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
      s.scale.setScalar(1.1 + R() * 0.8);
      s.position.set(Math.cos(a) * rad, 2 + R() * 4.5, Math.sin(a) * rad - 3);
      lanterns.push({ s, y0: s.position.y, p: R() * 6 }); group.add(s);
    }
    anims.push((t) => lanterns.forEach((l) => { l.s.position.y = l.y0 + Math.sin(t * 0.8 + l.p) * 0.45; l.s.material.opacity = 0.7 + Math.sin(t * 2 + l.p) * 0.25; }));

    // Luna con halo
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#bfe4ff', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, opacity: 0.55 }));
    halo.scale.setScalar(120); halo.position.set(0.5 * 300, 0.36 * 300, -300);
    group.add(halo);
    const sdir = new THREE.Vector3(...T.sun.dir).normalize().multiplyScalar(300);
    halo.position.copy(sdir);
  }

  /* ------------------------------------------------------ Mundo 3: Selva */
  _dressJungle({ group, anims, R, stoneMat, darkStoneMat, T }) {
    const barkC = (() => { const [c, g] = mk(128); g.fillStyle = '#3b2a1c'; g.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${R() > 0.5 ? '0,0,0' : '120,90,60'},0.25)`; g.fillRect(R() * 128, 0, 1 + R() * 3, 128); } return c; })();
    const barkMat = new THREE.MeshStandardMaterial({ map: toTex(barkC, { repeat: [2, 3] }), roughness: 1 });
    const leafMats = [new THREE.MeshStandardMaterial({ color: '#0f3d27', roughness: 0.85, flatShading: true, emissive: '#04301f', emissiveIntensity: 0.5 }),
      new THREE.MeshStandardMaterial({ color: '#16573a', roughness: 0.85, flatShading: true, emissive: '#0a3a28', emissiveIntensity: 0.5 })];

    for (let i = 0; i < 18; i++) {
      let a = R() * Math.PI * 2, rad = 12 + R() * 9;
      let x = Math.cos(a) * rad, z = Math.sin(a) * rad;
      if (z > -4 && Math.abs(x) < 15) x = (x < 0 ? -1 : 1) * (15 + R() * 6);
      const H = 9 + R() * 6;
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.2, H, 10), barkMat);
      trunk.position.y = H / 2; trunk.castShadow = true;
      tree.add(trunk);
      for (let k = 0; k < 4; k++) {
        const root = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.4, 6), barkMat);
        const ra = (k / 4) * Math.PI * 2 + R();
        root.position.set(Math.cos(ra) * 0.9, 0.9, Math.sin(ra) * 0.9);
        root.rotation.set(Math.sin(ra) * 0.5, 0, -Math.cos(ra) * 0.5);
        tree.add(root);
      }
      for (let k = 0; k < 5; k++) {
        const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(2.8 + R() * 1.8, 1), leafMats[k % 2]);
        leaf.position.set((R() - 0.5) * 5, H + (R() - 0.3) * 2.2, (R() - 0.5) * 5);
        tree.add(leaf);
      }
      tree.position.set(x, -1.0, z);
      group.add(tree);
    }

    // Lianas
    const vineMat = new THREE.MeshStandardMaterial({ color: '#1c4a2a', roughness: 0.9 });
    for (let i = 0; i < 26; i++) {
      const a = R() * Math.PI * 2, rad = 8.8 + R() * 6;
      let x = Math.cos(a) * rad; const z = Math.min(3.5, Math.sin(a) * rad);
      if (z > -3 && Math.abs(x) < 9.5) x = (x < 0 ? -1 : 1) * (9.5 + R() * 3);
      const top = 9 + R() * 3, bottom = 1.2 + R() * 3;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x, top, z), new THREE.Vector3(x + (R() - 0.5), top * 0.65, z + (R() - 0.5)),
        new THREE.Vector3(x + (R() - 0.5) * 1.4, (top + bottom) / 2 - 0.5, z + (R() - 0.5)), new THREE.Vector3(x + (R() - 0.5), bottom, z)
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.05 + R() * 0.04, 5, false), vineMat));
    }

    // Helechos
    const fernMat = new THREE.MeshStandardMaterial({ color: '#1f7a43', side: THREE.DoubleSide, roughness: 0.8, emissive: '#0a4a30', emissiveIntensity: 0.45 });
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2 + R() * 0.2;
      const rad = PLATFORM_RADIUS + 0.9 + R() * 1.6;
      if (Math.sin(a) * rad > 2.5) continue;
      const cluster = new THREE.Group();
      for (let k = 0; k < 7; k++) {
        const g = new THREE.PlaneGeometry(0.55, 2.4, 1, 6);
        const p = g.attributes.position;
        for (let v = 0; v < p.count; v++) { const y = (p.getY(v) + 1.2) / 2.4; p.setZ(v, y * y * 0.9); p.setX(v, p.getX(v) * (1 - y * 0.6)); }
        g.translate(0, 1.2, 0);
        const f = new THREE.Mesh(g, fernMat);
        f.rotation.y = (k / 7) * Math.PI * 2; f.rotation.x = -0.15; cluster.add(f);
      }
      cluster.position.set(Math.cos(a) * rad, -0.9, Math.sin(a) * rad);
      cluster.scale.setScalar(0.8 + R() * 0.8);
      group.add(cluster);
    }

    // Ruinas cubiertas de musgo
    const mossMat = new THREE.MeshStandardMaterial({ color: '#3f7a3a', roughness: 1 });
    [[-9, -9, 0.5], [10, -11, -0.4], [0, -16, 0]].forEach(([x, z, ry], i) => {
      const arch = trapezoidFrame(5.2, 3.8, 6.2, 0.9, 1.3, i % 2 ? stoneMat : darkStoneMat);
      arch.position.set(x, -1, z); arch.rotation.y = ry; group.add(arch);
      const moss = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8), mossMat);
      moss.scale.set(1.6, 0.35, 0.9); moss.position.set(x, 5.2, z + 0.6); group.add(moss);
    });

    // Hongos bioluminiscentes
    const capMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(T.accent).multiplyScalar(1.7) });
    const glowers = [];
    for (let i = 0; i < 14; i++) {
      const a = R() * Math.PI * 2, rad = PLATFORM_RADIUS + 0.4 + R() * 3.5;
      if (Math.sin(a) * rad > 3.5) continue;
      const m = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.4, 6), new THREE.MeshStandardMaterial({ color: '#cfe8d8' }));
      stem.position.y = 0.2;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), capMat);
      cap.position.y = 0.4; cap.scale.set(1, 0.8 + R() * 0.5, 1);
      m.add(stem, cap); m.position.set(Math.cos(a) * rad, -0.85, Math.sin(a) * rad);
      m.scale.setScalar(0.8 + R() * 1.6);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: T.accent, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
      halo.scale.setScalar(1.6); halo.position.y = 0.5; m.add(halo);
      group.add(m); glowers.push({ halo, p: R() * 6 });
    }
    anims.push((t) => glowers.forEach((g) => { g.halo.material.opacity = 0.55 + Math.sin(t * 1.6 + g.p) * 0.3; }));
  }

  /* ------------------------------------------------- Mundo 4: Templo del Sol */
  _dressSunTemple({ group, anims, R, stoneMat, darkStoneMat, goldMat, T }) {
    // Dais escalonado
    [[18, 1.2, 9, -11], [13, 1.2, 6.5, -11.2], [8.5, 1.2, 4, -11.4]].forEach(([w, h, d, z], i) => {
      const tier = mega(w, h, d, i % 2 ? darkStoneMat : stoneMat);
      tier.position.set(0, h / 2 + i * 1.1 - 0.3, z - i * 0.6); group.add(tier);
      const trim = mega(w + 0.1, 0.16, d + 0.1, goldMat);
      trim.position.set(0, h + i * 1.1 - 0.25, z - i * 0.6); group.add(trim);
    });

    // Disco solar monumental (Punchao)
    const sun = new THREE.Group();
    sun.position.set(0, 6.6, -17);
    const face = new THREE.Mesh(new THREE.CircleGeometry(4.3, 64), new THREE.MeshStandardMaterial({ color: '#ffcf4a', metalness: 1, roughness: 0.22, emissive: '#ffb02e', emissiveIntensity: 0.9 }));
    const inner = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.13, 12, 64), goldMat); inner.position.z = 0.1;
    const eyeL = new THREE.Mesh(new THREE.CircleGeometry(0.34, 20), new THREE.MeshBasicMaterial({ color: '#5a2a00' })); eyeL.position.set(-0.95, 0.5, 0.12);
    const eyeR = eyeL.clone(); eyeR.position.x = 0.95;
    const mouth = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.88, 24, 1, Math.PI * 1.1, Math.PI * 0.8), new THREE.MeshBasicMaterial({ color: '#5a2a00', side: THREE.DoubleSide })); mouth.position.set(0, -0.2, 0.12);
    const raysG = new THREE.Group();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const ray = new THREE.Mesh(new THREE.ConeGeometry(i % 2 ? 0.3 : 0.42, i % 2 ? 2.2 : 3.4, 4), goldMat);
      ray.position.set(Math.cos(a) * (4.9 + (i % 2 ? 0 : 0.5)), Math.sin(a) * (4.9 + (i % 2 ? 0 : 0.5)), 0);
      ray.rotation.z = a - Math.PI / 2; raysG.add(ray);
    }
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#ffc24d', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, opacity: 0.8 }));
    halo.scale.setScalar(30); halo.position.z = -0.6;
    sun.add(halo, face, inner, eyeL, eyeR, mouth, raysG);
    group.add(sun);
    anims.push((t) => { raysG.rotation.z = t * 0.12; halo.material.opacity = 0.7 + Math.sin(t * 1.3) * 0.12; });

    // Pilares dorados y muros en V
    for (const sx of [-1, 1]) {
      const pil = mega(2.2, 13, 2.2, stoneMat); pil.position.set(sx * 9.5, 6.5, -9);
      group.add(pil);
      for (let k = 0; k < 4; k++) { const band = mega(2.4, 0.28, 2.4, goldMat); band.position.set(sx * 9.5, 2 + k * 3, -9); group.add(band); }
      const wall = mega(16, 9, 2, darkStoneMat); wall.position.set(sx * 19, 4.2, -14); wall.rotation.y = sx * -0.45; group.add(wall);
      const frame = trapezoidFrame(6.5, 4.6, 7.2, 1.0, 1.2, stoneMat);
      frame.position.set(sx * 17.5, -0.6, -12.2); frame.rotation.y = sx * -0.45; group.add(frame);
    }

    // Placas de tocapus en órbita
    const tTex = tocapuTexture('#2a1500', '#ffd24a');
    const panels = [];
    for (let i = 0; i < 9; i++) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ map: tTex, color: new THREE.Color(1.5, 1.5, 1.5), side: THREE.DoubleSide }));
      panels.push({ p, a: (i / 9) * Math.PI * 2, y: 3.6 + (i % 3) * 0.9 }); group.add(p);
    }
    anims.push((t) => panels.forEach((o, i) => {
      const a = o.a + t * 0.18;
      o.p.position.set(Math.cos(a) * 10.5, o.y + Math.sin(t * 0.9 + i) * 0.35, Math.sin(a) * 10.5 - 3);
      o.p.lookAt(0, o.p.position.y, -3);
    }));

    // Antorchas de piedra al fondo
    for (let i = 0; i < 6; i++) {
      const a = -1.2 + i * 0.48;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: T.accent, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
      s.scale.setScalar(3.4); s.position.set(Math.sin(a) * 15, 2.4, -Math.cos(a) * 15); group.add(s);
    }
  }
}

function trapezoidShapeGeometry(wB, wT, h) {
  return new THREE.ShapeGeometry(trapezoidShape(wB, wT, h));
}
