import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PUZZLE_BANK } from './puzzle_bank.js';
import { PUZZLE_VARIANTS } from './puzzle_variants.js';

/**
 * zone_kit.js
 * Caja de herramientas para construir zonas 3D de los mundos 2, 3 y 4:
 * texturas procedurales, terrazas caminables, escaleras, colisiones, agua,
 * arquitectura inca (kanchas, chullpas, ushnus, torreones, muros poligonales),
 * vegetación andina y amazónica, cielo con shader y cordilleras de fondo.
 */

/* ------------------------------------------------------------ utilidades */

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

function shade(hex, f) {
  const c = new THREE.Color(hex); const hsl = {}; c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, hsl.l * f)));
  return `#${c.getHexString()}`;
}

const KINDS = {
  grass: { mode: 'noise', base: '#5b9a3f', a: '#86c35a', b: '#3d7a2b', tile: 3 },
  meadow: { mode: 'noise', base: '#86a548', a: '#b0c966', b: '#647f33', tile: 3 },
  dirt: { mode: 'noise', base: '#8d6b44', a: '#ad8a5c', b: '#684b2d', tile: 3 },
  mud: { mode: 'noise', base: '#5d4a33', a: '#7a634a', b: '#3e3021', tile: 3 },
  sand: { mode: 'noise', base: '#d9c28c', a: '#efdcab', b: '#bba26c', tile: 3 },
  snow: { mode: 'noise', base: '#eef3fa', a: '#ffffff', b: '#c3d3e8', tile: 3 },
  jungle: { mode: 'noise', base: '#24602e', a: '#3f9144', b: '#14461f', tile: 3 },
  rock: { mode: 'noise', base: '#6f6a64', a: '#8e8880', b: '#46423d', tile: 3 },
  wood: { mode: 'planks', base: '#8b5a2b', tile: 2 },
  reed: { mode: 'planks', base: '#c9b45a', tile: 1.6 },
  stone: { mode: 'blocks', base: '#8b8479', tile: 2.4 },
  cobble: { mode: 'cobble', base: '#847d72', tile: 2.4 },
  white: { mode: 'blocks', base: '#e9e4d7', tile: 2.4 },
  slate: { mode: 'blocks', base: '#56626f', tile: 2.4 },
  moss: { mode: 'blocks', base: '#66795a', tile: 2.4 },
  adobe: { mode: 'blocks', base: '#b98d5d', tile: 2.4 },
  clay: { mode: 'blocks', base: '#b4593b', tile: 2.4 },
  granite: { mode: 'blocks', base: '#b08a86', tile: 3 },
  gold: { mode: 'blocks', base: '#f0bd3e', tile: 1.8, metal: 0.65, rough: 0.35, emissive: '#7a4708', ei: 0.4 },
  sun: { mode: 'blocks', base: '#f6d06a', tile: 2.4, metal: 0.3, rough: 0.5, emissive: '#8a5a10', ei: 0.28 }
};

const texCache = new Map();
const matCache = new Map();

function paint(kind) {
  if (texCache.has(kind)) return texCache.get(kind);
  const K = KINDS[kind];
  const S = 256;
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  const r = rng(hashStr(kind));
  g.fillStyle = K.base; g.fillRect(0, 0, S, S);
  if (K.mode === 'noise') {
    for (let i = 0; i < 3200; i++) {
      g.globalAlpha = 0.4; g.fillStyle = r() > 0.5 ? K.a : K.b;
      const s = 1 + r() * 3; g.fillRect(r() * S, r() * S, s, s);
    }
  } else if (K.mode === 'blocks') {
    const rows = 4, cols = 4, cw = S / cols, ch = S / rows;
    for (let y = 0; y < rows; y++) for (let x = -1; x <= cols; x++) {
      const ox = (y % 2) * cw * 0.5;
      g.fillStyle = shade(K.base, 0.84 + r() * 0.3);
      g.fillRect(x * cw + ox + 2, y * ch + 2, cw - 4, ch - 4);
    }
    g.globalAlpha = 0.25;
    for (let i = 0; i < 1800; i++) { g.fillStyle = r() > 0.5 ? '#000' : '#fff'; g.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 2); }
  } else if (K.mode === 'planks') {
    const n = 8;
    for (let i = 0; i < n; i++) {
      g.fillStyle = shade(K.base, 0.85 + r() * 0.3); g.fillRect(i * (S / n) + 1, 0, S / n - 2, S);
      g.globalAlpha = 0.25; g.fillStyle = '#000';
      for (let k = 0; k < 6; k++) g.fillRect(i * (S / n) + r() * (S / n), r() * S, 1, 10 + r() * 30);
      g.globalAlpha = 1;
    }
  } else if (K.mode === 'cobble') {
    g.fillStyle = shade(K.base, 0.6); g.fillRect(0, 0, S, S);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = shade(K.base, 0.8 + r() * 0.4);
      g.beginPath(); g.ellipse(r() * S, r() * S, 12 + r() * 10, 9 + r() * 8, r() * 3, 0, Math.PI * 2); g.fill();
    }
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  texCache.set(kind, t);
  return t;
}

function matFor(kind) {
  if (matCache.has(kind)) return matCache.get(kind);
  const K = KINDS[kind] || KINDS.stone;
  const m = new THREE.MeshStandardMaterial({
    map: paint(kind in KINDS ? kind : 'stone'), roughness: K.rough ?? 0.92, metalness: K.metal ?? 0.03,
    emissive: K.emissive || '#000000', emissiveIntensity: K.ei || 0
  });
  matCache.set(kind, m);
  return m;
}

function scaleBoxUV(geo, w, h, d, tile) {
  const uv = geo.attributes.uv, nr = geo.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const nx = Math.abs(nr.getX(i)), ny = Math.abs(nr.getY(i));
    let du, dv;
    if (nx > 0.5) { du = d; dv = h; } else if (ny > 0.5) { du = w; dv = d; } else { du = w; dv = h; }
    uv.setXY(i, (uv.getX(i) * du) / tile, (uv.getY(i) * dv) / tile);
  }
  uv.needsUpdate = true;
}

let _glow = null;
function glowTex() {
  if (_glow) return _glow;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  _glow = new THREE.CanvasTexture(c); _glow.colorSpace = THREE.SRGBColorSpace;
  return _glow;
}

function rippleTex(kind) {
  const key = `ripple_${kind}`;
  if (texCache.has(key)) return texCache.get(key);
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'); const r = rng(hashStr(key));
  g.fillStyle = kind === 'fall' ? '#cfe9ff' : '#d8ecf7'; g.fillRect(0, 0, S, S);
  g.lineCap = 'round';
  for (let i = 0; i < (kind === 'fall' ? 60 : 38); i++) {
    g.strokeStyle = r() > 0.5 ? 'rgba(255,255,255,0.8)' : 'rgba(90,140,190,0.45)';
    g.lineWidth = 1 + r() * 3;
    const x = r() * S, y = r() * S;
    g.beginPath();
    if (kind === 'fall') { g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y + 20 + r() * 70); }
    else { g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 8, x + 44, y); }
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, t);
  return t;
}

function ridgeRing(radius, base, amp, colorHex, snowHex, seed, segs = 200) {
  const r = rng(seed);
  const ph = Array.from({ length: 6 }, () => r() * 6.28);
  const pos = [], col = [], idx = [];
  const cB = new THREE.Color(colorHex), cS = new THREE.Color(snowHex), cL = new THREE.Color(colorHex).multiplyScalar(0.55);
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    let n = 0;
    for (let k = 0; k < 6; k++) n += (1 - Math.abs(Math.sin((k + 1.7) * a * 1.3 + ph[k]))) / (k + 1);
    const h = base + amp * n * 0.9;
    const x = Math.cos(a) * radius, z = Math.sin(a) * radius;
    pos.push(x, h, z, x, -30, z);
    const st = THREE.MathUtils.smoothstep(h, base + amp * 0.75, base + amp * 1.1);
    const top = cB.clone().lerp(cS, st * 0.85);
    col.push(top.r, top.g, top.b, cL.r, cL.g, cL.b);
    if (i < segs) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
}

function trapezoidFrameGeo(wB, wT, h, t, depth) {
  const s = new THREE.Shape();
  s.moveTo(-wB / 2, 0); s.lineTo(wB / 2, 0); s.lineTo(wT / 2, h); s.lineTo(-wT / 2, h); s.closePath();
  const hole = new THREE.Path(); const iB = wB - t * 2.3, iT = wT - t * 2, ih = h - t * 1.1, y0 = 0.02;
  hole.moveTo(-iB / 2, y0); hole.lineTo(iB / 2, y0); hole.lineTo(iT / 2, y0 + ih); hole.lineTo(-iT / 2, y0 + ih); hole.closePath();
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  g.translate(0, 0, -depth / 2);
  return g;
}

/** Mechón de hojas finas (una sola geometría para instanciar). */
function tuftGeo(scale = 1) {
  const pos = [];
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4;
    const h = (0.28 + (i % 3) * 0.11) * scale;
    const [dx, dz] = [Math.cos(a), Math.sin(a)];
    const [bx, bz] = [dx * 0.07, dz * 0.07];
    pos.push(bx - dz * 0.028, 0, bz + dx * 0.028, bx + dz * 0.028, 0, bz - dx * 0.028, bx + dx * 0.13 * scale, h, bz + dz * 0.13 * scale);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return geo;
}

/** Copa frondosa: esfera deformada; vértices iguales se mueven igual, sin grietas. */
function leafyGeo(radius) {
  const geo = new THREE.IcosahedronGeometry(radius, 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const k = 1 + 0.16 * Math.sin(x * 7 / radius + z * 3) * Math.sin(y * 8 / radius) + 0.08 * Math.sin(z * 13 / radius);
    p.setXYZ(i, x * k, y * k, z * k);
  }
  geo.computeVertexNormals();
  return geo;
}

let blotch = null;
function blotchTex() {
  if (blotch) return blotch;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); const r = rng(5);
  for (let i = 0; i < 70; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * 38, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, rad = 10 + r() * 14;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
  blotch = new THREE.CanvasTexture(c);
  return blotch;
}

/* ------------------------------------------------------------ el kit */

export function makeKit(builder, spec, seed = 1) {
  const R = rng(seed);
  const G = builder.worldGroup;
  const slots = (spec.slots || []).map(([x, z]) => ({ x, z }));
  const spawn = { x: (spec.spawn || [0, 8])[0], z: (spec.spawn || [0, 8])[1] };
  const waterTextures = [];
  const fallTextures = [];
  const pz = spec.puzzle || null;
  const bridgeW = pz?.bw || 3.2;
  const cut = pz && pz.type === 'bridge' ? [pz.z - bridgeW / 2, pz.z + bridgeW / 2] : null;

  const K = {
    b: builder, R, G, slots, spawn, shade,
    mat: matFor,
    add(o) { G.add(o); return o; },
    at(x, z) { return builder.getGroundHeightAt(x, z); },
    /** ¿Está libre de portales y del punto de inicio en radio r? */
    free(x, z, r = 1.8) {
      if (Math.hypot(x - spawn.x, z - spawn.z) < r + 0.8) return false;
      return !slots.some((s) => Math.hypot(x - s.x, z - s.z) < r);
    },
    block(x, z, w, d) { builder.activeColliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 }); },

    /* --------------------------------------------------- terreno */
    terrace(x, z, w, d, o = {}) {
      // Si hay una quebrada (acertijo de puente), la terraza se parte en dos y deja el hueco
      if (cut && z - d / 2 < cut[1] - 0.01 && z + d / 2 > cut[0] + 0.01) {
        const zmin = z - d / 2, zmax = z + d / 2, out = [];
        if (zmax > cut[1] + 0.05) { const a = Math.max(zmin, cut[1]); out.push([(a + zmax) / 2, zmax - a, 'n']); }
        if (zmin < cut[0] - 0.05) { const b = Math.min(zmax, cut[0]); out.push([(zmin + b) / 2, b - zmin, 's']); }
        let last = null;
        out.forEach(([cz, dd, tag]) => { last = K.terrace(x, cz, w, dd, { ...o, id: `${o.id || 't'}_${tag}`, _noCut: true }); });
        return last;
      }
      const { y = 0, h = 1.0, top = 'stone', side = null, id = `t_${builder.activeTerraces.length}` } = o;
      const geo = new THREE.BoxGeometry(w, h, d);
      const tile = KINDS[top]?.tile || 2.4;
      scaleBoxUV(geo, w, h, d, tile);
      const mTop = matFor(top), mSide = matFor(side || top);
      const mesh = new THREE.Mesh(geo, side ? [mSide, mSide, mTop, mSide, mSide, mSide] : mTop);
      mesh.position.set(x, y - h / 2, z);
      mesh.receiveShadow = true; mesh.castShadow = true;
      mesh.userData = { type: 'terrace', surfaceY: y, id };
      G.add(mesh);
      builder.walkableMeshes.push(mesh);
      builder.activeTerraces.push({ id, material: 'inca_stone', x, y, z, width: w, height: h, depth: d });
      return mesh;
    },
    stairs(x, zStart, zEnd, yStart, yEnd, width = 4, steps = 4) {
      const st = { id: `s_${builder.activeStairs.length}`, x, zStart, zEnd, yStart, yEnd, width, steps };
      builder.activeStairs.push(st);
      builder._buildStairs([st]);
    },
    /** Base de dioramas con corte geológico bajo la plataforma */
    cutaway(cx, cz, w, d) { builder._buildDioramaCutawayBase(cx, cz, w, d, -1.0); },
    box(x, y, z, w, h, d, kind = 'stone', o = {}) {
      const { rotY = 0, round = false, cast = true } = o;
      const geo = round ? new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * 0.12) : new THREE.BoxGeometry(w, h, d);
      if (!round) scaleBoxUV(geo, w, h, d, KINDS[kind]?.tile || 2.4);
      const m = new THREE.Mesh(geo, matFor(kind));
      m.position.set(x, y + h / 2, z); m.rotation.y = rotY; m.castShadow = cast; m.receiveShadow = true;
      G.add(m); return m;
    },
    water(x, z, w, d, o = {}) {
      const { y = -0.45, color = '#2f86b8', opacity = 0.9, flow = 0.04 } = o;
      const tex = rippleTex('water').clone(); tex.needsUpdate = true; tex.repeat.set(w / 4, d / 4);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({
        map: tex, color, transparent: true, opacity, roughness: 0.22, metalness: 0.25, emissive: color, emissiveIntensity: 0.18
      }));
      m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true;
      G.add(m); waterTextures.push({ tex, flow }); return m;
    },
    waterfall(x, y, z, w, h, rotY = 0) {
      const tex = rippleTex('fall').clone(); tex.needsUpdate = true; tex.repeat.set(w / 3, h / 5);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({
        map: tex, color: '#bfe6ff', transparent: true, opacity: 0.85, emissive: '#6fb4e8', emissiveIntensity: 0.35, side: THREE.DoubleSide
      }));
      m.position.set(x, y + h / 2, z); m.rotation.y = rotY; G.add(m);
      fallTextures.push(tex);
      const foam = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false }));
      foam.scale.set(w * 1.4, 2.6, 1); foam.position.set(x, y + 0.6, z + Math.cos(rotY) * 0.6); G.add(foam);
      return m;
    },

    /* --------------------------------------------------- ambiente */
    atmosphere({ sky, sun, ridge, fog, light, stars = 0 }) {
      builder._applyAtmosphere({ skyColor: sky[2], fogColor: fog[0], fogDensity: fog[1] });
      builder._applyZoneLighting(light || null);
      const sd = new THREE.Vector3(...(sun?.dir || [0.4, 0.3, -1])).normalize();
      const dome = new THREE.Mesh(new THREE.SphereGeometry(150, 40, 24), new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false,
        uniforms: {
          top: { value: new THREE.Color(sky[0]) }, mid: { value: new THREE.Color(sky[1]) }, hor: { value: new THREE.Color(sky[2]) },
          sunDir: { value: sd }, sunColor: { value: new THREE.Color(sun?.color || '#ffffff') }, cosR: { value: Math.cos(sun?.r ?? 0.045) },
          stars: { value: stars }, time: { value: 0 }
        },
        vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform vec3 top, mid, hor, sunDir, sunColor; uniform float cosR, stars, time; varying vec3 vD;
          float hs(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
          void main(){ vec3 d = normalize(vD); float h = d.y;
            vec3 c = mix(hor, mid, smoothstep(0.0, 0.3, h)); c = mix(c, top, smoothstep(0.25, 0.95, h)); if (h < 0.0) c = hor * 0.6;
            float s = max(dot(d, sunDir), 0.0); c += sunColor * (smoothstep(cosR - 0.0015, cosR, s) * 3.0 + pow(s, 40.0) * 0.5 + pow(s, 6.0) * 0.22);
            vec3 sp = floor(d * 200.0); float st = step(0.9965, hs(sp)); c += vec3(st) * stars * smoothstep(0.03, 0.4, h) * (0.6 + 0.4 * sin(time * 2.0 + hs(sp) * 40.0));
            gl_FragColor = vec4(c, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`
      }));
      dome.renderOrder = -10; dome.frustumCulled = false;
      G.add(dome);
      builder.extraUpdaters.push((dt, t) => { dome.position.copy(builder.camera.position); dome.material.uniforms.time.value = t; });
      if (ridge) {
        const n = ridge.n || 3;
        for (let i = 0; i < n; i++) {
          const f = i / Math.max(1, n - 1);
          const m = ridgeRing(70 + i * 28, ridge.base ?? 4, (ridge.amp || 26) + i * 6, shade(ridge.color, 1.3 - f * 0.5), ridge.snow || ridge.color, seed * 17 + i);
          G.add(m);
        }
      }
    },
    /** Capa de nubes / bruma bajo el diorama (mar de nubes) */
    cloudSea(y = -3.5, color = '#ffffff', opacity = 0.7, size = 120) {
      const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const r = rng(77);
      for (let i = 0; i < 90; i++) { const x = r() * 256, yy = r() * 256, rad = 24 + r() * 50; const gr = g.createRadialGradient(x, yy, 0, x, yy, rad); gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4);
      for (let i = 0; i < 3; i++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: t, color, transparent: true, opacity: opacity * (1 - i * 0.25), depthWrite: false }));
        m.rotation.x = -Math.PI / 2; m.position.y = y + i * 0.9; G.add(m);
        builder.extraUpdaters.push((dt, tt) => { t.offset.x = tt * 0.004 * (i + 1); });
      }
    },
    particles({ color = '#ffffff', count = 160, area = [24, 10, 28], size = 0.14, mode = 'fall', speed = 1, additive = false, cy = 0, cz = -2 }) {
      const pos = new Float32Array(count * 3), ph = new Float32Array(count);
      for (let i = 0; i < count; i++) { pos[i * 3] = (R() - 0.5) * area[0]; pos[i * 3 + 1] = cy + R() * area[1]; pos[i * 3 + 2] = cz + (R() - 0.5) * area[2]; ph[i] = R() * 6.28; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({
        size, map: glowTex(), color, transparent: true, depthWrite: false, opacity: 0.85,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation: true
      }));
      pts.frustumCulled = false; G.add(pts);
      builder.extraUpdaters.push((dt, t) => {
        const p = geo.attributes.position;
        for (let i = 0; i < count; i++) {
          if (mode === 'fall') {
            let y = p.getY(i) - dt * speed; if (y < cy - 1) y = cy + area[1];
            p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t * 0.8 + ph[i]) * dt * 0.6);
          } else if (mode === 'rise') {
            let y = p.getY(i) + dt * speed; if (y > cy + area[1]) y = cy;
            p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t * 0.7 + ph[i]) * dt * 0.5);
          } else {
            p.setY(i, p.getY(i) + Math.sin(t * 0.9 + ph[i]) * dt * 0.4);
            p.setX(i, p.getX(i) + Math.cos(t * 0.6 + ph[i] * 2) * dt * 0.5);
          }
        }
        p.needsUpdate = true;
      });
    },
    glow(x, y, z, color = '#ffd27a', size = 3, opacity = 0.7) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
      s.scale.setScalar(size); s.position.set(x, y, z); G.add(s); return s;
    },
    torches(list) { builder._buildTorches(list.map(([x, z]) => ({ x, y: K.at(x, z) ?? 0, z }))); },
    npc(o) { builder._buildNPCs([{ ...o, y: o.y ?? (K.at(o.x, o.z) ?? 0) }]); K.block(o.x, o.z, 1.2, 1.2); },
    llama(x, z, rot = 0) { builder._buildLlamaProp(x, K.at(x, z) ?? 0, z, rot); },

    /* --------------------------------------------------- arquitectura */
    hut(x, z, o = {}) {
      const { r = 1.5, h = 2.0, wall = 'adobe', roof = '#c9a24a', y = K.at(x, z) ?? 0, collide = true } = o;
      const g = new THREE.Group(); g.position.set(x, y, z);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, h, 14), matFor(wall)); body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true;
      const rf = new THREE.Mesh(new THREE.ConeGeometry(r * 1.35, h * 0.8, 14), new THREE.MeshStandardMaterial({ color: roof, roughness: 1 })); rf.position.y = h + h * 0.34; rf.castShadow = true;
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.1, 0.2), new THREE.MeshStandardMaterial({ color: '#1c1917' })); door.position.set(0, 0.55, r * 1.02);
      g.add(body, rf, door); G.add(g);
      if (collide) K.block(x, z, r * 2.2, r * 2.2);
      return g;
    },
    /** Edificio rectangular inca con techo de paja a dos aguas y puerta trapezoidal */
    kancha(x, z, w = 5, d = 3.4, o = {}) {
      const { h = 2.3, rotY = 0, wall = 'stone', roof = '#c6a24a', y = K.at(x, z) ?? 0, collide = true, door = true } = o;
      const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY;
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matFor(wall)); scaleBoxUV(body.geometry, w, h, d, KINDS[wall]?.tile || 2.4);
      body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true;
      const rh = d * 0.5; const tri = new THREE.Shape();
      tri.moveTo(-d / 2 - 0.35, 0); tri.lineTo(d / 2 + 0.35, 0); tri.lineTo(0, rh); tri.closePath();
      const rg = new THREE.ExtrudeGeometry(tri, { depth: w + 0.7, bevelEnabled: false }); rg.translate(0, 0, -(w + 0.7) / 2);
      const prism = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ color: roof, roughness: 1 }));
      prism.rotation.y = Math.PI / 2; prism.position.y = h; prism.castShadow = true;
      g.add(body, prism);
      if (door) {
        const sh = new THREE.Shape(); sh.moveTo(-0.55, 0); sh.lineTo(0.55, 0); sh.lineTo(0.38, 1.5); sh.lineTo(-0.38, 1.5); sh.closePath();
        const dm = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: '#17120d' })); dm.position.set(0, 0, d / 2 + 0.02); g.add(dm);
      }
      G.add(g);
      if (collide) { const c = Math.abs(Math.cos(rotY)) > 0.5; K.block(x, z, (c ? w : d) + 0.4, (c ? d : w) + 0.4); }
      return g;
    },
    chullpa(x, z, o = {}) {
      const { h = 4.2, r = 1.1, kind = 'moss', y = K.at(x, z) ?? 0 } = o;
      const g = new THREE.Group(); g.position.set(x, y, z);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.88, r, h, 12), matFor(kind)); body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true;
      const cornice = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.2, r * 0.95, 0.35, 12), matFor('stone')); cornice.position.y = h + 0.1;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 1.1, 0.9, 12), new THREE.MeshStandardMaterial({ color: '#b9a463', roughness: 1 })); cap.position.y = h + 0.7;
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.8, 0.12), new THREE.MeshBasicMaterial({ color: '#0c0a09' })); slit.position.set(0, h * 0.55, r * 0.9);
      g.add(body, cornice, cap, slit); G.add(g); K.block(x, z, r * 2.3, r * 2.3); return g;
    },
    /** Pirámide escalonada (ushnu) decorativa */
    ushnu(x, z, tiers = 3, w = 6, o = {}) {
      const { kind = 'stone', trim = 'gold', y = K.at(x, z) ?? 0, th = 0.9, collide = true } = o;
      for (let i = 0; i < tiers; i++) {
        const s = w * (1 - i * 0.24);
        K.box(x, y + i * th, z, s, th, s * 0.82, kind, { round: true });
        K.box(x, y + (i + 1) * th - 0.08, z, s + 0.08, 0.1, s * 0.82 + 0.08, trim);
      }
      K.box(x, y + tiers * th, z, 1.1, 1.0, 1.1, trim, { round: true });
      if (collide) K.block(x, z, w + 0.4, w * 0.82 + 0.4);
    },
    gate(x, z, w = 5, h = 4.6, o = {}) {
      const { rotY = 0, kind = 'stone', y = K.at(x, z) ?? 0 } = o;
      const m = new THREE.Mesh(trapezoidFrameGeo(w, w * 0.72, h, 1.0, 1.4), matFor(kind));
      m.position.set(x, y, z); m.rotation.y = rotY; m.castShadow = true; m.receiveShadow = true; G.add(m); return m;
    },
    /** Muro megalítico poligonal (se alinea a x o z) */
    wall(x, z, len, o = {}) {
      const { h = 3.2, thick = 1.4, axis = 'x', kind = 'stone', courses = 0, y = K.at(x, z) ?? 0, collide = true, color = null } = o;
      const rows = courses || Math.max(2, Math.round(h / 1.1)); const rh = h / rows;
      const mat = color ? matFor(kind).clone() : matFor(kind);
      if (color) mat.color.set(color);
      for (let r = 0; r < rows; r++) {
        let pos = -len / 2 + (r % 2) * 0.9;
        while (pos < len / 2 - 0.2) {
          const bw = Math.min(1.5 + R() * 1.4, len / 2 - pos);
          const b = new THREE.Mesh(new RoundedBoxGeometry(bw * 0.97, rh * (0.96 + R() * 0.06), thick, 2, 0.1), mat);
          const c = pos + bw / 2;
          b.position.set(axis === 'x' ? x + c : x, y + rh * r + rh / 2, axis === 'x' ? z : z + c);
          b.rotation.set((R() - 0.5) * 0.03, 0, (R() - 0.5) * 0.03);
          b.castShadow = true; b.receiveShadow = true; G.add(b); pos += bw;
        }
      }
      if (collide) K.block(x, z, axis === 'x' ? len : thick + 0.3, axis === 'x' ? thick + 0.3 : len);
    },
    pillars(x, z, n, spacing, o = {}) {
      const { axis = 'x', h = 3.4, kind = 'stone', w = 0.9, y = K.at(x, z) ?? 0, collide = true } = o;
      for (let i = 0; i < n; i++) {
        const c = (i - (n - 1) / 2) * spacing; const px = axis === 'x' ? x + c : x, pz = axis === 'x' ? z : z + c;
        K.box(px, y, pz, w, h, w, kind, { round: true });
        if (collide) K.block(px, pz, w + 0.3, w + 0.3);
      }
    },
    /** Torreón circular de muro curvo (parcial) */
    torreon(x, z, r = 5, h = 4.5, start = Math.PI * 0.15, len = Math.PI * 0.7, kind = 'stone') {
      const y = K.at(x, z) ?? 0;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, h, 40, 1, true, start, len), matFor(kind));
      m.material = matFor(kind).clone(); m.material.side = THREE.DoubleSide;
      m.geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = v * (i % 2 === 0 ? 6 : 2); });
      m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; G.add(m);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.05, 0.4, 40, 1, false, start, len), matFor('stone')); top.position.set(x, y + h + 0.2, z); G.add(top);
      return m;
    },
    cairn(x, z, o = {}) {
      const { n = 7, s = 1, y = K.at(x, z) ?? 0, colors = ['#e11d48', '#facc15', '#2563eb', '#16a34a'] } = o;
      let cy = y;
      for (let i = 0; i < n; i++) {
        const w = (1.3 - i * 0.14) * s, hh = 0.28 * s;
        const m = new THREE.Mesh(new RoundedBoxGeometry(w, hh, w * 0.85, 2, 0.08), matFor('rock'));
        m.position.set(x + (R() - 0.5) * 0.1, cy + hh / 2, z + (R() - 0.5) * 0.1); m.rotation.y = R() * 3; m.castShadow = true; G.add(m); cy += hh * 0.92;
      }
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.6 * s, 0.35 * s), new THREE.MeshBasicMaterial({ color: colors[Math.floor(R() * colors.length)], side: THREE.DoubleSide }));
      cloth.position.set(x + 0.2, cy + 0.25, z); G.add(cloth); K.block(x, z, 1.5 * s, 1.5 * s);
    },
    banner(x, z, o = {}) {
      const { h = 4.2, color = '#b91c1c', trim = '#facc15', y = K.at(x, z) ?? 0 } = o;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, h, 8), new THREE.MeshStandardMaterial({ color: '#4b2e12' })); pole.position.set(x, y + h / 2, z); pole.castShadow = true;
      const geo = new THREE.PlaneGeometry(1.2, 2.0, 5, 8);
      const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.85 }));
      cloth.position.set(x + 0.65, y + h - 1.15, z); cloth.castShadow = true;
      const band = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.28), new THREE.MeshBasicMaterial({ color: trim, side: THREE.DoubleSide })); band.position.set(x + 0.65, y + h - 0.35, z + 0.01);
      G.add(pole, cloth, band);
      const p = geo.attributes.position, ph = R() * 6;
      builder.extraUpdaters.push((dt, t) => { for (let i = 0; i < p.count; i++) { const k = (1 - p.getY(i)) / 2; p.setZ(i, Math.sin(p.getX(i) * 3 + t * 3 + ph) * 0.16 * k * (p.getX(i) + 0.6)); } p.needsUpdate = true; });
      K.block(x, z, 0.5, 0.5);
    },
    fire(x, z, o = {}) {
      const { y = K.at(x, z) ?? 0, ring = true } = o;
      if (ring) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), matFor('rock')); s.position.set(x + Math.cos(a) * 0.55, y + 0.15, z + Math.sin(a) * 0.55); G.add(s); }
      builder._buildTorches([{ x, y, z }]);
      K.block(x, z, 1.4, 1.4);
    },
    fountain(x, z, o = {}) {
      const { r = 1.8, y = K.at(x, z) ?? 0, kind = 'stone', color = '#4aa3d6' } = o;
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, 0.7, 24), matFor(kind)); basin.position.set(x, y + 0.35, z); basin.castShadow = true; basin.receiveShadow = true;
      const w = new THREE.Mesh(new THREE.CircleGeometry(r * 0.88, 24), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.3, roughness: 0.2, metalness: 0.4 })); w.rotation.x = -Math.PI / 2; w.position.set(x, y + 0.62, z);
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 1.3, 10), matFor(kind)); spout.position.set(x, y + 1.2, z);
      const jet = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.9, 8), new THREE.MeshBasicMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.8 })); jet.position.set(x, y + 2.1, z);
      G.add(basin, w, spout, jet); K.block(x, z, r * 2.3, r * 2.3);
      builder.extraUpdaters.push((dt, t) => { jet.scale.y = 0.85 + Math.sin(t * 6) * 0.15; });
    },
    church(x, z, o = {}) {
      const { rotY = 0, y = K.at(x, z) ?? 0 } = o;
      const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY;
      const nave = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.4, 8), new THREE.MeshStandardMaterial({ color: '#f1ebdd', roughness: 0.95 })); nave.position.y = 1.7; nave.castShadow = true; nave.receiveShadow = true;
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 8.4, 3), new THREE.MeshStandardMaterial({ color: '#a8432c', roughness: 0.9 })); roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.scale.set(1, 1, 0.55); roof.position.y = 4.0; roof.castShadow = true;
      const tower = new THREE.Mesh(new THREE.BoxGeometry(1.8, 6.2, 1.8), new THREE.MeshStandardMaterial({ color: '#f1ebdd', roughness: 0.95 })); tower.position.set(0, 3.1, 4.6); tower.castShadow = true;
      const tr = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.4, 4), new THREE.MeshStandardMaterial({ color: '#a8432c' })); tr.position.set(0, 6.9, 4.6); tr.rotation.y = Math.PI / 4;
      const cr1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), new THREE.MeshStandardMaterial({ color: '#3b2a18' })); cr1.position.set(0, 8.0, 4.6);
      const cr2 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 0.1), new THREE.MeshStandardMaterial({ color: '#3b2a18' })); cr2.position.set(0, 8.15, 4.6);
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.2, 0.2), new THREE.MeshStandardMaterial({ color: '#3b2412' })); door.position.set(0, 1.1, 4.0);
      g.add(nave, roof, tower, tr, cr1, cr2, door); G.add(g);
      const c = Math.abs(Math.cos(rotY)) > 0.5; K.block(x, z, (c ? 6 : 9), (c ? 9 : 6));
    },
    /** Anillo escalonado circular (andén de Moray, plataformas ceremoniales) */
    mound(x, z, r, h, y, i = 0, o = {}) {
      const { top = 'grass', side = 'stone' } = o;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.03, h, 40), [matFor(side), matFor(top), matFor(side)]);
      m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; G.add(m);
      return m;
    },
    boulder(x, z, s = 1.5, o = {}) {
      const { kind = 'rock', y = K.at(x, z) ?? -0.2, collide = true, flat = 0.75 } = o;
      const g = new THREE.IcosahedronGeometry(s, 1); const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const k = 0.82 + R() * 0.36; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * flat, p.getZ(i) * k); }
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, matFor(kind)); m.position.set(x, y + s * 0.4, z); m.rotation.y = R() * 6; m.castShadow = true; m.receiveShadow = true; G.add(m);
      if (collide) K.block(x, z, s * 1.7, s * 1.7); return m;
    },
    sunDisc(x, y, z, r = 1.8) {
      const g = new THREE.Group(); g.position.set(x, y, z);
      const face = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({ color: '#ffd24a', metalness: 1, roughness: 0.25, emissive: '#ffb02e', emissiveIntensity: 0.85, side: THREE.DoubleSide }));
      const rays = new THREE.Group();
      for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; const ray = new THREE.Mesh(new THREE.ConeGeometry(r * 0.09, r * (i % 2 ? 0.45 : 0.7), 4), new THREE.MeshStandardMaterial({ color: '#ffd24a', metalness: 0.9, roughness: 0.3, emissive: '#ffb02e', emissiveIntensity: 0.6 })); ray.position.set(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25, 0); ray.rotation.z = a - Math.PI / 2; rays.add(ray); }
      g.add(face, rays, K.glow(0, 0, -0.3, '#ffc24d', r * 5, 0.5)); G.add(g);
      builder.extraUpdaters.push((dt) => { rays.rotation.z += dt * 0.15; });
      return g;
    },
    feather(x, z, o = {}) {
      const { h = 4, y = K.at(x, z) ?? 0 } = o; const cols = ['#ef4444', '#facc15', '#22c55e', '#06b6d4', '#f97316'];
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, h, 8), new THREE.MeshStandardMaterial({ color: '#5b3a1a' })); pole.position.set(x, y + h / 2, z); pole.castShadow = true; G.add(pole);
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI - Math.PI / 2; const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.1, 5), new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.7 })); f.position.set(x + Math.sin(a) * 0.55, y + h + 0.35, z); f.rotation.z = -a; G.add(f); }
      K.block(x, z, 0.5, 0.5);
    },
    quipuPost(x, z, o = {}) { builder._buildQuipuRack(x, o.y ?? (K.at(x, z) ?? 0), z, o.rotY || 0); K.block(x, z, 2.6, 1); },
    crops(x, z, w, d, o = {}) {
      const { y = K.at(x, z) ?? 0, color = '#4e9a3a', rows = 5, kind = 'cone', h = 0.55 } = o;
      const per = Math.floor(w / 0.8);
      const geo = kind === 'cone' ? new THREE.ConeGeometry(0.22, h, 5) : new THREE.IcosahedronGeometry(0.28, 0);
      geo.translate(0, h / 2, 0);
      const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.9 }), rows * per);
      const dm = new THREE.Object3D(); let i = 0;
      for (let r = 0; r < rows; r++) for (let c = 0; c < per; c++) { dm.position.set(x - w / 2 + (c + 0.5) * (w / per), y, z - d / 2 + (r + 0.5) * (d / rows)); dm.scale.setScalar(0.8 + R() * 0.5); dm.rotation.y = R() * 3; dm.updateMatrix(); im.setMatrixAt(i++, dm.matrix); }
      im.castShadow = true; G.add(im);
    },
    /** Dispersa instancias en un rectángulo, evitando portales y colisiones */
    scatter(geo, material, count, area, o = {}) {
      const { scale = [0.7, 1.2], avoid = 1.6, yOff = 0, onlyGround = true, minDist = 0 } = o;
      const im = new THREE.InstancedMesh(geo, material, count); const dm = new THREE.Object3D(); let n = 0;
      for (let t = 0; t < count * 6 && n < count; t++) {
        const x = area[0] + R() * (area[1] - area[0]), z = area[2] + R() * (area[3] - area[2]);
        const gy = K.at(x, z); if (onlyGround && gy === null) continue;
        if (!K.free(x, z, avoid)) continue;
        if (minDist && Math.hypot(x, z - 0) < minDist) continue;
        dm.position.set(x, (gy ?? 0) + yOff, z); dm.rotation.y = R() * 6; dm.scale.setScalar(scale[0] + R() * (scale[1] - scale[0])); dm.updateMatrix(); im.setMatrixAt(n++, dm.matrix);
      }
      im.count = n; im.instanceMatrix.needsUpdate = true; im.castShadow = false; G.add(im); return im;
    },
    grass(count, area, color = '#7fb84d', o = {}) {
      return K.scatter(tuftGeo(), new THREE.MeshStandardMaterial({ color, roughness: 0.95, side: THREE.DoubleSide }), count, area, o);
    },
    flowers(count, area, colors = ['#f472b6', '#facc15', '#fb7185', '#a78bfa']) {
      colors.forEach((c) => { const g = new THREE.CylinderGeometry(0.09, 0.015, 0.06, 5); g.translate(0, 0.24, 0); K.scatter(g, new THREE.MeshBasicMaterial({ color: c }), Math.ceil(count / colors.length), area, { scale: [0.8, 1.3] });
        K.scatter(tuftGeo(0.5), new THREE.MeshStandardMaterial({ color: '#5f9a3c', side: THREE.DoubleSide }), Math.ceil(count / colors.length), area, {}); });
    },

    /* --------------------------------------------------- vegetación */
    tree(kind, x, z, s = 1, o = {}) {
      const y = o.y ?? (K.at(x, z) ?? -0.2); const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s);
      const bark = new THREE.MeshStandardMaterial({ color: kind === 'pine' ? '#5b3a1e' : '#6b4423', roughness: 1 });
      const leaf = (c, e = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true, emissive: c, emissiveIntensity: e });
      if (kind === 'quenua') {
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 1.6, 6), bark); tr.position.y = 0.8; tr.rotation.z = 0.12; tr.castShadow = true; g.add(tr);
        for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(leafyGeo(0.85 - i * 0.12), leaf(o.color || '#6c8a3a')); c.position.set(Math.sin(i * 2) * 0.5, 1.8 + i * 0.35, Math.cos(i * 2) * 0.4); c.scale.y = 0.7; c.castShadow = true; g.add(c); }
      } else if (kind === 'pine') {
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 1.1, 6), bark); tr.position.y = 0.55; g.add(tr);
        for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.2 - i * 0.22, 1.3, 7), leaf(o.color || '#2d6a3e')); c.position.y = 1.5 + i * 0.75; c.castShadow = true; g.add(c); }
      } else if (kind === 'palm') {
        const pts = [0, 1, 2, 3].map((i) => new THREE.Vector3(i * 0.14, i * 1.05, 0));
        const tr = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.17, 6), bark); tr.castShadow = true; g.add(tr);
        for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const f = new THREE.Mesh(new THREE.ConeGeometry(0.22, 2.1, 4), leaf(o.color || '#2e8b3d', 0.1)); f.position.set(0.42 + Math.cos(a) * 0.9, 3.25, Math.sin(a) * 0.9); f.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1); f.castShadow = true; g.add(f); }
      } else if (kind === 'jungle') {
        const H = 5.5 + R() * 2.5;
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.8, H, 9), bark); tr.position.y = H / 2; tr.castShadow = true; g.add(tr);
        for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + R(); const rt = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.0, 5), bark); rt.position.set(Math.cos(a) * 0.7, 0.8, Math.sin(a) * 0.7); rt.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); g.add(rt); }
        for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(leafyGeo(1.7 + R() * 1.1), leaf(i % 2 ? (o.color || '#1f6b34') : (o.color2 || '#2c8a3e'), 0.12)); c.position.set((R() - 0.5) * 3.2, H + (R() - 0.3) * 1.3, (R() - 0.5) * 3.2); c.castShadow = true; g.add(c); }
      } else if (kind === 'blossom') {
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 1.5, 6), bark); tr.position.y = 0.75; g.add(tr);
        for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(leafyGeo(0.8), leaf(o.color || '#c084fc', 0.15)); c.position.set(Math.sin(i * 1.7) * 0.6, 1.8 + (i % 2) * 0.3, Math.cos(i * 1.7) * 0.5); c.castShadow = true; g.add(c); }
      }
      G.add(g);
      if (!o.noBlock) K.block(x, z, 0.8 * s, 0.8 * s);
      return g;
    },
    fern(x, z, s = 1, color = '#2f8f46') {
      const y = K.at(x, z) ?? -0.2; const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s);
      const m = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.85, emissive: color, emissiveIntensity: 0.12 });
      for (let k = 0; k < 6; k++) { const pg = new THREE.PlaneGeometry(0.5, 1.9, 1, 5); const p = pg.attributes.position; for (let v = 0; v < p.count; v++) { const t = (p.getY(v) + 0.95) / 1.9; p.setZ(v, t * t * 0.8); p.setX(v, p.getX(v) * (1 - t * 0.6)); } pg.translate(0, 0.95, 0); const f = new THREE.Mesh(pg, m); f.rotation.y = (k / 6) * Math.PI * 2; f.rotation.x = -0.1; g.add(f); }
      G.add(g);
    },
    reeds(x, z, n = 10, o = {}) {
      const { y = K.at(x, z) ?? -0.3, color = '#a3b34f', h = 1.6, spread = 1.4 } = o;
      for (let i = 0; i < n; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.06, h * (0.7 + R() * 0.6), 4), new THREE.MeshStandardMaterial({ color, roughness: 1 })); c.position.set(x + (R() - 0.5) * spread, y + h * 0.4, z + (R() - 0.5) * spread); c.rotation.set((R() - 0.5) * 0.3, 0, (R() - 0.5) * 0.3); G.add(c); }
    },
    vine(x, yTop, z, len = 4) {
      const c = new THREE.CatmullRomCurve3([new THREE.Vector3(x, yTop, z), new THREE.Vector3(x + 0.2, yTop - len * 0.35, z + 0.15), new THREE.Vector3(x - 0.15, yTop - len * 0.7, z - 0.1), new THREE.Vector3(x, yTop - len, z)]);
      G.add(new THREE.Mesh(new THREE.TubeGeometry(c, 10, 0.05, 5), new THREE.MeshStandardMaterial({ color: '#1f5b2d', roughness: 0.9 })));
    },
    /** Piedra de doce ángulos (Hatun Rumiyoc) incrustada en un muro */
    polyStone(x, y, z, o = {}) {
      const { rotY = Math.PI / 2, size = 1.5, glow = '#ffd27a' } = o;
      const sh = new THREE.Shape();
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r = size * (0.8 + 0.2 * R()); const px = Math.cos(a) * r, py = Math.sin(a) * r * 0.85; if (i === 0) sh.moveTo(px, py); else sh.lineTo(px, py); }
      sh.closePath();
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 1 }), new THREE.MeshStandardMaterial({ color: '#cfc7ba', roughness: 0.85, emissive: glow, emissiveIntensity: 0.12 }));
      m.position.set(x, y, z); m.rotation.y = rotY; m.castShadow = true; G.add(m);
      K.glow(x + (rotY > 0 ? 0.55 : -0.55), y, z, glow, size * 3.2, 0.35);
    },
    /** Manchas de suelo (tierra, musgo, hollín…): rompen la uniformidad de pisos grandes. */
    decals(count, area, colors, o = {}) {
      const { r = [0.8, 2.2], opacity = 0.55, lift = 0.035 } = o;
      const geo = new THREE.CircleGeometry(1, 22); geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: blotchTex(), roughness: 1, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      const im = new THREE.InstancedMesh(geo, mat, count); const dm = new THREE.Object3D(); let n = 0;
      for (let t = 0; t < count * 5 && n < count; t++) {
        const x = area[0] + R() * (area[1] - area[0]), z = area[2] + R() * (area[3] - area[2]);
        const gy = K.at(x, z); if (gy === null) continue;
        const sc = r[0] + R() * (r[1] - r[0]);
        dm.position.set(x, gy + lift, z); dm.rotation.set(0, R() * 6, 0); dm.scale.set(sc, 1, sc * (0.55 + R() * 0.5)); dm.updateMatrix();
        im.setMatrixAt(n, dm.matrix); im.setColorAt(n, new THREE.Color(colors[Math.floor(R() * colors.length)])); n++;
      }
      im.count = n; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.receiveShadow = true; G.add(im); return im;
    },
    /** Piedras sueltas pequeñas (escombros, gravilla); no estorban el paso. */
    rubble(count, area, kind = 'rock', o = {}) {
      const { scale = [0.5, 1.8], avoid = 1.3 } = o;
      const geo = new THREE.DodecahedronGeometry(0.14, 0); geo.translate(0, 0.08, 0);
      const im = new THREE.InstancedMesh(geo, matFor(kind), count); const dm = new THREE.Object3D(); let n = 0;
      for (let t = 0; t < count * 5 && n < count; t++) {
        const x = area[0] + R() * (area[1] - area[0]), z = area[2] + R() * (area[3] - area[2]);
        const gy = K.at(x, z); if (gy === null || !K.free(x, z, avoid)) continue;
        dm.position.set(x, gy, z); dm.rotation.set(R() * 3, R() * 6, R() * 3); const sc = scale[0] + R() * (scale[1] - scale[0]); dm.scale.set(sc, sc * (0.6 + R() * 0.6), sc); dm.updateMatrix(); im.setMatrixAt(n++, dm.matrix);
      }
      im.count = n; im.instanceMatrix.needsUpdate = true; im.castShadow = true; im.receiveShadow = true; G.add(im); return im;
    },
    lilies(n, x0, x1, z0, z1, y = -0.38) {
      const g = new THREE.CylinderGeometry(0.42, 0.42, 0.03, 12); const im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#3f9a4a', roughness: 0.8 }), n); const dm = new THREE.Object3D();
      for (let i = 0; i < n; i++) { dm.position.set(x0 + R() * (x1 - x0), y, z0 + R() * (z1 - z0)); dm.scale.setScalar(0.6 + R() * 0.9); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); }
      G.add(im);
    },
    /** Construye el acertijo de la zona (puerta de tocapus o puente) y lo registra en el builder. */
    buildPuzzle(cfg, worldId, zone) {
      const bank = PUZZLE_BANK[worldId]?.[zone];
      if (!cfg || !bank) return;
      const type = cfg.type === 'bridge' ? 'fraction_bridge' : 'tocapu_gate';
      const [span0, span1] = cfg.span || [-13, 13];
      const gx = cfg.gx ?? 0;
      let y = cfg.y;
      if (y === undefined) y = (K.at(gx, cfg.z + (cfg.type === 'bridge' ? bridgeW / 2 + 0.4 : 1.6)) ?? K.at(gx, cfg.z - 1.6) ?? 0);

      const def = { id: `w${worldId}z${zone}_${cfg.type}`, type, title: bank.title, prompt: bank.prompt, visualLabel: bank.visual, hint: bank.hint, x: gx, y, z: cfg.z, solved: false };
      // Un solo orden barajado para todos los niveles (no altera la secuencia del decorado)
      const order = bank.options.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      const shuffle = (labels) => order.map((i) => ({ label: labels[i], isCorrect: i === 0 }));
      def.options = shuffle(bank.options);
      def.variants = {};
      for (const level of ['intermedio', 'avanzado']) {
        const [visualLabel, prompt, hint, labels] = PUZZLE_VARIANTS[level][worldId][zone];
        def.variants[level] = { visualLabel, prompt, hint, options: shuffle(labels.split('|')) };
      }

      if (cfg.type === 'bridge') {
        Object.assign(def, { axis: 'z', width: bridgeW, depth: cfg.depth || 3.0 });
        const len = span1 - span0, cx = (span0 + span1) / 2;
        K.water(cx, cfg.z, len, bridgeW, { y: y - 0.62, color: cfg.water || '#3b8fc0', flow: 0.12 });
        for (const sz of [-1, 1]) K.box(cx, y - 1.0, cfg.z + sz * (bridgeW / 2 + 0.1), len, 0.9, 0.2, 'rock', { cast: false });
      } else {
        const gw = cfg.gw || 3.2;
        Object.assign(def, { width: gw, height: 2.6 });
        const wallKind = cfg.wall || 'stone';
        const wh = cfg.wh || 1.5;
        const L = gx - gw / 2 - 0.2, Rr = gx + gw / 2 + 0.2;
        if (L - span0 > 0.4) K.wall((span0 + L) / 2, cfg.z, L - span0, { axis: 'x', h: wh, thick: 1.1, kind: wallKind, y, courses: 2 });
        if (span1 - Rr > 0.4) K.wall((Rr + span1) / 2, cfg.z, span1 - Rr, { axis: 'x', h: wh, thick: 1.1, kind: wallKind, y, courses: 2 });
        for (const sx of [-1, 1]) K.box(gx + sx * (gw / 2 + 0.2), y, cfg.z, 0.7, 2.9, 0.9, wallKind, { round: true });
      }
      builder.zonePuzzleDefs = [def];
    },
    tocapuPanel(x, y, z, o = {}) {
      const { rotY = 0, size = 0.9, color = '#62e8e2' } = o;
      const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#06141a'; g.fillRect(0, 0, 64, 64); g.fillStyle = color;
      for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 4; xx++) if ((xx + yy) % 2 === 0) g.fillRect(xx * 16 + 2, yy * 16 + 2, 12, 12);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.5, 1.5, 1.5) }));
      m.position.set(x, y, z); m.rotation.y = rotY; G.add(m);
    },
    mist(y = 0.4, color = '#ffffff', opacity = 0.14, size = 50) {
      const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const r = rng(5);
      for (let i = 0; i < 60; i++) { const x = r() * 256, yy = r() * 256, rad = 30 + r() * 60; const gr = g.createRadialGradient(x, yy, 0, x, yy, rad); gr.addColorStop(0, 'rgba(255,255,255,0.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
      const e = g.createRadialGradient(128, 128, 40, 128, 128, 128); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = e; g.fillRect(0, 0, 256, 256);
      const t = new THREE.CanvasTexture(c);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: t, color, transparent: true, opacity: opacity * 0.45, depthWrite: false })); // bruma ligera
      m.rotation.x = -Math.PI / 2; m.position.y = y; G.add(m);
      builder.extraUpdaters.push((dt, tt) => { m.rotation.z = tt * 0.01; });
    },
    tickWater(dt) { for (const w of waterTextures) w.tex.offset.y += dt * w.flow; for (const f of fallTextures) f.offset.y += dt * 0.9; }
  };
  builder.extraUpdaters.push((dt) => K.tickWater(dt));
  return K;
}
