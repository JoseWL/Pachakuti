/**
 * Mundo 2 · Los Caminos de Vitcos (Sayri Túpac) — Qhapaq Ñan, chasquis, apachetas,
 * puentes de q'eswa, valles y plazas. Cada zona tiene su propio paisaje, hora del día y portales.
 */
const cols = (zs, xs) => zs.flatMap((z, i) => [[-xs[i], z], [xs[i], z]]);
const zig = (zs, x = 2.8) => zs.map((z, i) => [i % 2 ? x : -x, z]);
const base = (K, top = 'grass', side = 'dirt', w = 26, d = 31, cz = -3) => { K.cutaway(cz === -3 ? 0 : 0, cz, w + 0.6, d + 0.6); K.terrace(0, cz, w, d, { top, side }); };
const treesAround = (K, kind, pts, s = 1, o = {}) => pts.forEach(([x, z], i) => K.tree(kind, x, z, s * (0.9 + (i % 3) * 0.15), o));
const EDGE = [[-11.5, 10], [11.5, 10], [-11.8, 1], [11.8, 1], [-11.5, -8], [11.5, -8], [-11, -15], [11, -15]];

export const WORLD2_ZONES = {
  1: {
    name: 'Inicio del Qhapaq Ñan',
    puzzle: { type: 'bridge', z: -7 },
    spawn: [0, 11], slots: zig([9.5, 7.5, 5.5, 3.5, 1.5, -0.5, -2.5, -4.0, -10.5, -13.5]),
    npcs: [{ id: 'w2z1_chasqui', entityId: 'npc_chasqui', name: 'Chasqui del Camino Real', x: -6.5, z: 6, dialog: 'El Qhapaq Ñan une todo el Tahuantinsuyo. ¡Cada hito marca una distancia y cada distancia sigue un patrón!' }],
    build(K) {
      K.atmosphere({ sky: ['#2b3a7a', '#d98aa0', '#ffd2a0'], sun: { dir: [-0.5, 0.18, -1], color: '#ffd9a8', r: 0.06 }, ridge: { color: '#7a6a9a', snow: '#ffe9f0', n: 3, amp: 30 }, fog: ['#e8b9a5', 0.004], light: { sun: ['#ffd2a8', 2.0, [-14, 12, 10]], hemi: ['#ffe2d0', '#4a4460', 0.95] } });
      base(K, 'meadow', 'dirt');
      K.terrace(0, -3, 7, 31, { y: 0.05, h: 0.25, top: 'cobble', id: 'road' });
      for (let i = 0; i < 7; i++) {
        const z = 11 - i * 4.5;
        for (const sx of [-1, 1]) { K.box(sx * 4.6, 0, z, 0.7, 1.4, 0.7, 'stone', { round: true }); K.tocapuPanel(sx * 4.6 - sx * 0.0, 0.8, z + 0.37, { size: 0.45, color: '#ffd27a' }); K.block(sx * 4.6, z, 0.9, 0.9); }
      }
      K.gate(0, -17.6, 7, 5);
      K.cairn(-9, 3); K.cairn(9, -6, { n: 6, s: 1.1 });
      K.llama(-8.5, 8, 0.6); K.llama(9, 5, -0.7); K.llama(-9.5, -10, 0.3);
      treesAround(K, 'quenua', EDGE, 1.1);
      K.grass(90, [-12.5, 12.5, -18, 12], '#8fb34e'); K.flowers(40, [-12.5, 12.5, -18, 12]);
      K.torches([[-5, -16.5], [5, -16.5]]);
    }
  },
  2: {
    name: 'Tambo de los Chasquis',
    puzzle: { type: 'gate', z: -8.3 },
    spawn: [0, 11], slots: cols([9.5, 5, 0.5, -4.5, -11.5], [4.5, 5.2, 5.2, 5.2, 3.5]),
    npcs: [{ id: 'w2z2_a', entityId: 'npc_chasqui', name: 'Jefe del Tambo', x: -2, z: 6.5, dialog: 'Los chasquis corren de tambo en tambo llevando quipus. ¡Cada relevo repite un patrón de pasos!' }],
    build(K) {
      K.atmosphere({ sky: ['#3b82c4', '#8cc4ee', '#dbeeff'], sun: { dir: [0.3, 0.7, -1], color: '#fff6d8', r: 0.04 }, ridge: { color: '#5d7f9a', snow: '#ffffff', n: 3, amp: 28 }, fog: ['#cfe3f2', 0.003], light: { sun: ['#fff3c4', 2.3, [14, 22, 16]], hemi: ['#fffbeb', '#4b5a6a', 1.0] } });
      base(K, 'dirt', 'mud');
      K.terrace(0, -1, 12, 12, { y: 0.04, h: 0.2, top: 'cobble', id: 'court' });
      K.kancha(-10.5, 4, 6, 3.4, { rotY: Math.PI / 2 }); K.kancha(-10.5, -4, 6, 3.4, { rotY: Math.PI / 2 });
      K.kancha(10.5, 4, 6, 3.4, { rotY: -Math.PI / 2 }); K.kancha(10.5, -4, 6, 3.4, { rotY: -Math.PI / 2 });
      K.kancha(0, -15.5, 11, 3.6, { h: 2.8 });
      K.fire(0, -1);
      K.banner(-7, -12.5, { color: '#2563eb' }); K.banner(7, -12.5, { color: '#dc2626' });
      for (const sx of [-1, 1]) { K.box(sx * 8, 0, 9, 1.6, 0.6, 0.9, 'wood'); K.box(sx * 8, 0, 10.4, 1.6, 0.4, 0.5, 'wood'); K.block(sx * 8, 9.7, 2, 1.8); }
      K.quipuPost(-8.5, -9.5, { rotY: 0.5 });
      K.llama(9.5, 10.5, -2.2); K.llama(-9.5, 10.5, 2.2);
      treesAround(K, 'quenua', [[-12, 11], [12, 11], [-12, -12], [12, -12]], 1.2);
      K.grass(70, [-12.5, 12.5, -18, 12], '#9ab85a');
    }
  },
  3: {
    name: 'Garganta del Q\'eswachaka',
    puzzle: { type: 'gate', z: -11.3 },
    spawn: [0, 11],
    slots: [[-5, 9.5], [5, 9.5], [0, 4.8], [-4.5, -8.8], [4.5, -8.8], [-8, -14.5], [8, -14.5], [-4, -17.3], [4, -17.3], [0, -14.8]],
    npcs: [{ id: 'w2z3_a', entityId: 'npc_amauta', name: 'Maestro del Puente', x: -8, z: 6.5, dialog: 'Cada año el pueblo renueva el puente tejiendo sogas de ichu. ¡Tres cuerdas hacen una soga, tres sogas un cable!' }],
    build(K) {
      K.atmosphere({ sky: ['#3a5a8c', '#9ec1e0', '#eaf3ff'], sun: { dir: [0.3, 0.55, -1], color: '#fff3d2' }, ridge: { color: '#5a7388', snow: '#ffffff', n: 3, amp: 34 }, fog: ['#cfe0ef', 0.008], light: { sun: ['#fff0c8', 2.1, [10, 20, 12]], hemi: ['#e8f2ff', '#3a4a5a', 1.0] } });
      K.terrace(0, 6.5, 26, 13, { top: 'meadow', side: 'rock', h: 16, id: 'cliffA' });
      K.terrace(0, -12.5, 26, 13, { top: 'meadow', side: 'rock', h: 16, id: 'cliffB' });
      K.water(0, -3, 70, 70, { y: -13.5, color: '#1f6f8f', flow: 0.08 });
      K.cloudSea(-6, '#ffffff', 0.45);
      K.b._buildSuspensionBridge(0, 0, 0.5, -6.5, 3.4);
      for (const z of [1.4, -7.4]) for (const sx of [-1, 1]) { K.box(sx * 2.4, 0, z, 1.6, 1.3, 1.6, 'stone', { round: true }); K.block(sx * 2.4, z, 1.8, 1.8); }
      for (const sx of [-1, 1]) K.box(sx * 17, -14, -3, 8, 26, 44, 'rock', { cast: false });
      K.grass(110, [-12.5, 12.5, -19, 13], '#a5bb55'); K.cairn(-10, 2); K.cairn(10, -16);
      K.boulder(-11, 9.5, 1.3); K.boulder(11, -11, 1.5);
      K.hut(10.5, 10, { r: 1.4 });
      K.torches([[-9.5, -17.5], [9.5, -17.5]]);
    }
  },
  4: {
    name: 'Yurak Rumi, la Piedra Blanca',
    puzzle: { type: 'gate', z: -7.0 },
    spawn: [0, 11], slots: cols([9, 4.5, 0, -4.5, -9.5], [5.5, 6.5, 7, 6.5, 4.5]),
    npcs: [{ id: 'w2z4_a', entityId: 'npc_amauta', name: 'Sacerdote de la Ñusta', x: -2.8, z: 4, dialog: 'Esta roca blanca fue el santuario de la Ñusta. Sus gradas siguen un patrón: cada una es un poco más alta.' }],
    build(K) {
      K.atmosphere({ sky: ['#1b1b4d', '#6a4a9a', '#f0a6a0'], sun: { dir: [0.6, 0.1, -1], color: '#ffc0b0', r: 0.05 }, ridge: { color: '#3b3a6b', snow: '#e7d9ff', n: 3, amp: 30 }, stars: 0.5, fog: ['#6a5a9a', 0.006], light: { sun: ['#c9b6ff', 1.5, [-12, 16, 10]], hemi: ['#a99cff', '#2a2450', 0.9] } });
      base(K, 'grass', 'dirt');
      K.boulder(0, -13.5, 4.6, { kind: 'white', flat: 0.95, y: 0 });
      for (let i = 0; i < 4; i++) { K.box(0, 0, -9.2 - i * 0.9, 4.6 - i * 0.8, 0.35 + i * 0.35, 1.0, 'white', { round: true }); }
      K.block(0, -11.5, 5, 4);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const x = Math.cos(a) * 11.8, z = -3 + Math.sin(a) * 12.5; if (z < 11 && Math.abs(x) < 12.6) { K.box(x, 0, z, 1.0, 2.6 + (i % 3) * 0.4, 0.9, 'stone', { round: true, rotY: a }); K.block(x, z, 1.4, 1.4); } }
      K.water(0, -2.2, 4.2, 2.6, { y: 0.06, color: '#7aa6e0', flow: 0.02 });
      K.torches([[-5, -11], [5, -11], [-9, 1], [9, 1]]);
      K.glow(0, 2, -13.5, '#d8c8ff', 9, 0.35);
      K.grass(80, [-12.5, 12.5, -18, 12], '#6aa04a'); K.flowers(50, [-12.5, 12.5, -18, 12], ['#e9d5ff', '#f5f3ff', '#c4b5fd']);
      K.particles({ color: '#e9d5ff', count: 90, mode: 'float', additive: true, size: 0.2, area: [24, 6, 28], cy: 0.5 });
    }
  },
  5: {
    name: 'Terrazas de las Llamas',
    puzzle: { type: 'gate', z: -5.2, span: [-11, 11] },
    spawn: [0, 10.5], slots: [[-5.5, 9], [5.5, 9], [-6, 4.5], [6, 4.5], [-6, -2.3], [6, -2.3], [-5, -10.5], [5, -10.5], [-3, -16.5], [3, -16.5]],
    npcs: [{ id: 'w2z5_a', entityId: 'npc_chasqui', name: 'Pastor de Llamas', x: 0, z: 8.2, dialog: 'En estas terrazas las llamas forman filas: 2, 4, 6, 8... ¡Sigue el patrón para subir al mirador!' }],
    build(K) {
      K.atmosphere({ sky: ['#2f6db0', '#a8d0f0', '#ffffff'], sun: { dir: [0.2, 0.5, -1], color: '#fffbe0' }, ridge: { color: '#4e6f7a', snow: '#ffffff', n: 3, amp: 32 }, fog: ['#e6f0fa', 0.005], light: { sun: ['#fff3c4', 2.2, [14, 22, 16]], hemi: ['#fffbeb', '#40576a', 1.0] } });
      K.cutaway(0, 6.5, 26.6, 13.6);
      K.terrace(0, 6.5, 26, 13, { top: 'meadow', side: 'white', id: 'p0' });
      K.terrace(0, -3.5, 22, 7, { y: 1.2, h: 2.2, top: 'meadow', side: 'white', id: 'p1' });
      K.terrace(0, -10.5, 18, 7, { y: 2.4, h: 3.4, top: 'meadow', side: 'white', id: 'p2' });
      K.terrace(0, -16.5, 12, 5, { y: 3.6, h: 4.6, top: 'meadow', side: 'white', id: 'p3' });
      K.stairs(0, 0.9, -0.9, 0, 1.2, 4, 4); K.stairs(0, -6.1, -7.9, 1.2, 2.4, 4, 4); K.stairs(0, -13.1, -14.9, 2.4, 3.6, 4, 4);
      K.cloudSea(-4, '#ffffff', 0.7);
      [[-9.5, 3, 0.3], [9.5, 3, -0.3], [-8.5, -3.5, 0.5], [8.5, -3.5, -0.5], [-7.5, -10.5, 0.2], [7.5, -10.5, -0.2]].forEach(([x, z, r]) => { K.llama(x, z, r); });
      K.banner(-4.6, -17.2, { color: '#facc15', trim: '#dc2626' }); K.banner(4.6, -17.2, { color: '#facc15', trim: '#dc2626' });
      treesAround(K, 'quenua', [[-11.5, 10], [11.5, 10], [-9.8, -3.5], [9.8, -3.5]], 1.1);
      K.grass(100, [-12.5, 12.5, -19, 12.5], '#8ec24f'); K.flowers(40, [-12.5, 12.5, -19, 12.5]);
    }
  },
  6: {
    name: 'Paso de Warmiwañusqa',
    puzzle: { type: 'bridge', z: -7, water: '#a9d6f0' },
    spawn: [0, 11], slots: [9.5, 7.5, 5.5, 3.5, 1.5, -0.5, -2.3, -4.0, -10.5, -13.5].map((z, i) => [[0, 4.5, -3.5, 4.5, -4.5, 3, -3.5, 4.5, -4.5, 3.5][i], z]),
    npcs: [{ id: 'w2z6_a', entityId: 'npc_chasqui', name: 'Viajero del Paso', x: -7, z: 7.5, dialog: 'Aquí el aire es frío y delgado. Los viajeros dejan una piedra en cada apacheta. ¡Piedra tras piedra se forma un patrón!' }],
    build(K) {
      K.atmosphere({ sky: ['#6d7fa5', '#b8c6dd', '#eef3fa'], sun: { dir: [-0.3, 0.4, -1], color: '#ffffff' }, ridge: { color: '#8795ad', snow: '#ffffff', n: 4, amp: 38 }, fog: ['#dde6f2', 0.009], light: { sun: ['#e6eeff', 1.9, [-10, 20, 12]], hemi: ['#e0ecff', '#6d7f9a', 1.1] } });
      base(K, 'snow', 'rock');
      [[-9, 8], [9, 5], [-10, 1], [10, -3], [-9, -8], [9, -10], [-10, -15], [10, -16]].forEach(([x, z]) => K.free(x, z, 2.4) && K.cairn(x, z, { n: 7, s: 1.1 }));
      [[-11, 11, 1.6], [11, 10, 1.4], [-11.5, -4, 1.8], [11.5, -14, 1.6], [-7, -16, 1.3], [7, 9, 1.0]].forEach(([x, z, s]) => K.boulder(x, z, s, { kind: 'slate' }));
      treesAround(K, 'pine', [[-12, 6], [12, 7], [-12, -12], [12, -6]], 1.0, { color: '#dfeaf5' });
      K.mist(0.3, '#ffffff', 0.18);
      K.particles({ color: '#ffffff', count: 220, area: [30, 12, 34], size: 0.16, speed: 1.4, cy: 0 });
      K.torches([[-4, -18], [4, -18]]);
    }
  },
  7: {
    name: 'Ushnu de los Apus',
    puzzle: { type: 'gate', z: -6.8 },
    spawn: [0, 11], slots: cols([9, 4.5, 0, -4.5, -9], [7, 7.5, 8, 7.5, 5.5]),
    npcs: [{ id: 'w2z7_a', entityId: 'npc_amauta', name: 'Sacerdote del Ushnu', x: 0, z: 6.5, dialog: 'El ushnu es el altar donde se ofrece chicha a los Apus. Sus gradas crecen de dos en dos: ¡un patrón perfecto!' }],
    build(K) {
      K.atmosphere({ sky: ['#3b1d5a', '#e0604a', '#ffc070'], sun: { dir: [0, 0.12, -1], color: '#ffcf80', r: 0.075 }, ridge: { color: '#5a3a5a', snow: '#ffd2b0', n: 3, amp: 30 }, fog: ['#e89a6a', 0.005], light: { sun: ['#ff9a5a', 2.2, [-16, 9, -8]], hemi: ['#ffb07a', '#4a2a4a', 0.9] } });
      base(K, 'stone', 'stone');
      K.terrace(0, -2, 13, 13, { y: 0.04, h: 0.25, top: 'sun', id: 'plaza' });
      K.ushnu(0, -14, 4, 8.5, { th: 0.9 });
      K.sunDisc(0, 6.4, -17.6, 1.9);
      for (let i = 0; i < 6; i++) { const a = -0.6 + i * 0.24; K.box(Math.sin(a * 2.2) * 0.1 + (i - 2.5) * 2.1, 0, -6.4, 0.5, 0.8, 0.5, 'gold', { round: true }); }
      K.torches([[-3, -9], [3, -9], [-9, 3], [9, 3]]);
      K.banner(-10.5, -10, { color: '#7c2d12' }); K.banner(10.5, -10, { color: '#7c2d12' });
      K.banner(-10.5, 8, { color: '#b45309' }); K.banner(10.5, 8, { color: '#b45309' });
      K.grass(40, [-12.5, 12.5, -18, 12], '#b08a4a'); K.cairn(-11.5, -2); K.cairn(11.5, -2);
      K.particles({ color: '#ffb36a', count: 80, mode: 'rise', additive: true, size: 0.18, area: [26, 9, 30], speed: 0.6 });
    }
  },
  8: {
    name: 'Palacio de Yucay',
    puzzle: { type: 'gate', z: -7.0 },
    spawn: [0, 11], slots: cols([9, 4.5, 0, -4.5, -9.5], [4.5, 5, 5, 5, 3.5]),
    npcs: [{ id: 'w2z8_a', entityId: 'npc_amauta', name: 'Embajador de Yucay', x: -7.5, z: 4, dialog: 'En Yucay se firmó la paz de 1558. Los jardines se plantan en filas iguales: ¡cada fila tiene la misma cantidad que la anterior más dos!' }],
    build(K) {
      K.atmosphere({ sky: ['#4a8fd0', '#9ccff0', '#f5f0d8'], sun: { dir: [0.4, 0.5, -1], color: '#fff2c8' }, ridge: { color: '#4f7a52', snow: '#e8f0e0', n: 3, amp: 28, base: 8 }, fog: ['#dfeadf', 0.004], light: { sun: ['#fff0c0', 2.2, [14, 20, 14]], hemi: ['#fff8e0', '#44603a', 1.0] } });
      base(K, 'meadow', 'dirt');
      K.terrace(0, -2, 5.6, 26, { y: 0.04, h: 0.25, top: 'cobble', id: 'path' });
      K.fountain(0, -2, { r: 1.9 });
      K.kancha(0, -15.8, 14, 4, { h: 3.2, wall: 'white', door: true }); K.kancha(-10.8, -9, 7, 3.6, { rotY: Math.PI / 2, wall: 'white' }); K.kancha(10.8, -9, 7, 3.6, { rotY: -Math.PI / 2, wall: 'white' });
      for (const sx of [-1, 1]) for (const z of [7.5, 1.2]) K.crops(sx * 9.6, z, 5.4, 4.2, { rows: 5, color: '#5eaa3c', h: 0.75 });
      K.hut(-11, 10.5, { r: 1.2 }); K.hut(11, 10.5, { r: 1.2 });
      treesAround(K, 'blossom', [[-12, -2], [12, -2], [-12, 12], [12, 12]], 1.1, { color: '#f9a8d4' });
      K.flowers(60, [-12.5, 12.5, -12, 12], ['#fb7185', '#fde047', '#f9a8d4']);
    }
  },
  9: {
    name: 'Ollantaytambo y sus Monolitos',
    puzzle: { type: 'gate', z: -5.2, span: [-10, 10] },
    spawn: [0, 10.5], slots: [[-5.5, 9], [5.5, 9], [-6, 4.5], [6, 4.5], [-5, -2.3], [5, -2.3], [-5, -10.5], [5, -10.5], [-3, -16], [3, -16]],
    npcs: [{ id: 'w2z9_a', entityId: 'npc_chasqui', name: 'Guardián de Ollantay', x: 0, z: 7.5, dialog: 'Seis monolitos de granito rosado guardan el templo. ¡Cuenta los escalones: cada tramo suma el mismo número!' }],
    build(K) {
      K.atmosphere({ sky: ['#31265a', '#d4684a', '#ffbd78'], sun: { dir: [-0.6, 0.15, -1], color: '#ffd290', r: 0.06 }, ridge: { color: '#6a4a52', snow: '#ffe0c8', n: 4, amp: 40 }, fog: ['#e0955f', 0.006], light: { sun: ['#ffb270', 2.1, [-14, 10, 6]], hemi: ['#ffc08a', '#42304a', 0.95] } });
      K.cutaway(0, 6.5, 26.6, 13.6);
      K.terrace(0, 6.5, 26, 13, { top: 'dirt', side: 'granite', id: 'p0' });
      K.terrace(0, -3.5, 20, 7, { y: 1.2, h: 2.2, top: 'grass', side: 'granite', id: 'p1' });
      K.terrace(0, -10.5, 16, 7, { y: 2.4, h: 3.4, top: 'grass', side: 'granite', id: 'p2' });
      K.terrace(0, -16.5, 14, 5, { y: 3.6, h: 4.6, top: 'stone', side: 'granite', id: 'p3' });
      K.stairs(0, 0.9, -0.9, 0, 1.2, 4, 4); K.stairs(0, -6.1, -7.9, 1.2, 2.4, 4, 4); K.stairs(0, -13.1, -14.9, 2.4, 3.6, 4, 4);
      for (let i = 0; i < 6; i++) K.box(-5.5 + i * 2.2, 3.6, -18.4, 1.7, 5.2, 1.1, 'granite', { round: true });
      K.box(0, 3.6, -18.4, 13, 0.6, 1.4, 'stone');
      K.block(0, -18.4, 14, 1.6);
      for (const sx of [-1, 1]) { K.crops(sx * 10.5, -3.5, 3.2, 4.5, { y: 1.2, rows: 4, color: '#6db04a' }); K.crops(sx * 8, 6.5, 3, 6, { rows: 5, color: '#82b845' }); }
      K.banner(-6.2, -15.5, { color: '#7f1d1d', y: 3.6 }); K.banner(6.2, -15.5, { color: '#7f1d1d', y: 3.6 });
      K.cloudSea(-5, '#ffd9b8', 0.45);
      K.grass(60, [-12.5, 12.5, -19, 12.5], '#9fb64a'); K.torches([[-11, 9], [11, 9]]);
    }
  },
  10: {
    name: 'Plaza del Haukaypata',
    puzzle: { type: 'bridge', z: -7.3 },
    spawn: [0, 11], slots: cols([9.5, 5.5, 1.5, -3, -11.2], [6, 6.5, 7, 6.5, 5]),
    npcs: [{ id: 'w2z10_a', entityId: 'npc_amauta', name: 'Curaca de Cusco', x: 0, z: 7, dialog: 'Esta es la gran plaza de Cusco, ombligo del mundo. Hoy se reúne el consejo: ¡demuestra que dominas los patrones!' }],
    build(K) {
      K.atmosphere({ sky: ['#2a2a6a', '#e89a50', '#ffe0a0'], sun: { dir: [0.2, 0.2, -1], color: '#ffe6a0', r: 0.06 }, ridge: { color: '#7a6a4a', snow: '#fff0d0', n: 3, amp: 26 }, fog: ['#f0c890', 0.004], light: { sun: ['#ffd68a', 2.4, [-12, 14, 14]], hemi: ['#ffe8b8', '#4a3a2a', 1.0] } });
      base(K, 'stone', 'stone');
      K.terrace(0, -2, 16, 17, { y: 0.04, h: 0.25, top: 'sun', id: 'plaza' });
      K.wall(0, -16, 20, { h: 3.6, thick: 1.6 });
      K.box(0, 3.0, -16, 20.2, 0.55, 1.75, 'gold', { round: true });
      K.sunDisc(0, 5.6, -16.9, 2.0);
      K.kancha(-11, 0.5, 7, 3.6, { rotY: Math.PI / 2, wall: 'stone' }); K.kancha(11, 0.5, 7, 3.6, { rotY: -Math.PI / 2, wall: 'stone' });
      K.ushnu(0, 0.5, 2, 3.2, { th: 0.5, collide: true });
      [['#dc2626', -10.5, 9], ['#2563eb', 10.5, 9], ['#16a34a', -10.5, 2], ['#f59e0b', 10.5, 2]].forEach(([c, x, z]) => K.banner(x, z, { color: c }));
      K.torches([[-3, -13.5], [3, -13.5]]);
      K.llama(-11, 11, 0.8); K.llama(11, 11, -0.8);
      K.particles({ color: '#ffd68a', count: 70, mode: 'float', additive: true, size: 0.2, area: [26, 7, 30], cy: 0.5 });
    }
  }
};
