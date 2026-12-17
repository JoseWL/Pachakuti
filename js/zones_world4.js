/**
 * Mundo 4 · El Último Bastión (Túpac Amaru I) — fortalezas, calles de piedra, templos y altares:
 * Rosaspata, Chuquichaka, Pisac, el Torreón del Sol, Hatun Rumiyoc, Coricancha, Pumamarca.
 */
const cols = (zs, xs) => zs.flatMap((z, i) => [[-xs[i], z], [xs[i], z]]);
const zig = (zs, x = 2.8) => zs.map((z, i) => [i % 2 ? x : -x, z]);
const base = (K, top = 'stone', side = 'stone', w = 26, d = 31, cz = -3) => { K.cutaway(0, cz, w + 0.6, d + 0.6); K.terrace(0, cz, w, d, { top, side }); };
const arcIn = (cx, cz, rx, rz, pairs) => pairs.flatMap(([a, b]) => [a, b].map((deg) => { const r = (deg * Math.PI) / 180; return [Math.round((cx + rx * Math.cos(r)) * 10) / 10, Math.round((cz - rz * Math.sin(r)) * 10) / 10]; }));

export const WORLD4_ZONES = {
  1: {
    name: 'Fortaleza de Rosaspata',
    puzzle: { type: 'gate', z: -7.5, span: [-11.7, 11.7], wh: 2.0 },
    spawn: [0, 11], slots: cols([9.5, 5, 0.5, -4, -11], [5, 6, 6, 6, 4]),
    npcs: [{ id: 'w4z1_a', entityId: 'npc_chasqui', name: 'Capitán de Vitcos', x: 0, z: 6.5, dialog: 'Esta fortaleza vigila el camino. Sus muros forman rectángulos y trapecios: ¡mide su perímetro y su área!' }],
    build(K) {
      K.atmosphere({ sky: ['#1a1040', '#c0483a', '#ffa860'], sun: { dir: [-0.4, 0.12, -1], color: '#ffb070', r: 0.07 }, ridge: { color: '#5a2a3a', snow: '#ffd0b0', n: 4, amp: 36 }, fog: ['#d87a50', 0.006], light: { sun: ['#ff8a50', 2.2, [-14, 9, 8]], hemi: ['#ffb090', '#3a2038', 1.2] } });
      base(K, 'stone', 'stone');
      K.terrace(0, -3, 14, 31, { y: 0.04, h: 0.25, top: 'cobble', id: 'court' });
      K.wall(-12.4, -3, 26, { axis: 'z', h: 3.0, thick: 1.4 }); K.wall(12.4, -3, 26, { axis: 'z', h: 3.0, thick: 1.4 });
      K.wall(-8, -17.2, 10, { h: 3.4, thick: 1.4 }); K.wall(8, -17.2, 10, { h: 3.4, thick: 1.4 });
      K.gate(0, -17.2, 6.4, 4.8);
      K.chullpa(-11, -16, { h: 5.6, r: 1.5, kind: 'stone' }); K.chullpa(11, -16, { h: 5.6, r: 1.5, kind: 'stone' });
      [[-9, 8], [9, 8], [-9.5, -2], [9.5, -2]].forEach(([x, z]) => K.banner(x, z, { color: '#991b1b', trim: '#fbbf24' }));
      K.torches([[-3.2, -15], [3.2, -15], [-8.5, 3], [8.5, 3]]);
      K.fire(0, -1.5); K.llama(-9, 10, 0.5);
      K.particles({ color: '#ffb36a', count: 60, mode: 'rise', additive: true, size: 0.16, area: [24, 7, 30], speed: 0.5 });
    }
  },
  2: {
    name: 'Kancha de los Armeros',
    puzzle: { type: 'bridge', z: -8.3, water: '#6b7a8f' },
    spawn: [0, 11], slots: cols([9.5, 5, 0.5, -4, -12], [4.5, 5.2, 5.2, 5.2, 3.5]),
    npcs: [{ id: 'w4z2_a', entityId: 'npc_chasqui', name: 'Maestro Armero', x: -2, z: 6.5, dialog: 'Aquí se fabrican champis, hondas y escudos. Cada escudo es un círculo: ¡calcula cuánta piel lo cubre!' }],
    build(K) {
      K.atmosphere({ sky: ['#4a5568', '#8a94a6', '#c8cfd8'], sun: { dir: [0.2, 0.5, -1], color: '#f0f4ff' }, ridge: { color: '#4a5260', snow: '#d8e0ea', n: 3, amp: 28 }, fog: ['#aab4c0', 0.008], light: { sun: ['#dfe6f0', 1.6, [12, 22, 14]], hemi: ['#d8e0ee', '#3a4452', 1.0] } });
      base(K, 'dirt', 'stone');
      K.terrace(0, -3, 13, 14, { y: 0.04, h: 0.25, top: 'slate', id: 'court' });
      K.kancha(0, -15.8, 14, 3.8, { h: 2.8 });
      [4.5, -3.5].forEach((z) => { K.kancha(-10.8, z, 6.5, 3.4, { rotY: Math.PI / 2 }); K.kancha(10.8, z, 6.5, 3.4, { rotY: -Math.PI / 2 }); });
      K.fire(0, -1.6);
      for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) { K.box(sx * 8.2, 0, 9.5 - i * 0.55, 0.12, 2.0 + (i % 2) * 0.4, 0.12, 'wood', { cast: true }); }
      K.boulder(-8.5, 9.5, 0.8, { kind: 'slate' }); K.boulder(8.5, -12.5, 0.9, { kind: 'slate' });
      K.box(-1.2, 0, -13.6, 1.6, 0.9, 1.0, 'slate', { round: true }); K.block(-1.2, -13.6, 1.8, 1.2);
      K.box(1.2, 0, -13.6, 1.6, 0.9, 1.0, 'slate', { round: true }); K.block(1.2, -13.6, 1.8, 1.2);
      K.banner(-8, -13.5, { color: '#475569' }); K.banner(8, -13.5, { color: '#475569' });
      K.torches([[-3, 9], [3, 9]]);
      K.particles({ color: '#ffcf8a', count: 50, mode: 'rise', additive: true, size: 0.14, area: [10, 5, 10], speed: 0.8, cz: -1.6 });
    }
  },
  3: {
    name: 'Puente de Chuquichaka',
    puzzle: { type: 'gate', z: -12.4 },
    spawn: [0, 11], slots: [[-5, 9.5], [5, 9.5], [0, 4.8], [0, -3.5], [-5, -9.4], [5, -9.4], [-7.5, -15], [7.5, -15], [-4, -17.5], [4, -17.5]],
    npcs: [{ id: 'w4z3_a', entityId: 'npc_chasqui', name: 'Vigía del Puente', x: -8, z: 6.5, dialog: 'Este puente cruza el río hacia la selva. Su largo es de 20 pasos y su ancho de 3: ¡calcula su perímetro y su área!' }],
    build(K) {
      K.atmosphere({ sky: ['#0a0c28', '#3a2a58', '#d0705a'], sun: { dir: [-0.5, 0.12, -1], color: '#ff9a70', r: 0.05 }, ridge: { color: '#2a1f40', snow: '#a888b8', n: 3, amp: 34 }, stars: 0.5, fog: ['#4a3a58', 0.009], light: { sun: ['#ff9070', 1.7, [-12, 10, 8]], hemi: ['#9a8ab8', '#20182a', 1.15] } });
      K.terrace(0, 7.5, 26, 11, { top: 'meadow', side: 'rock', h: 18, id: 'cliffA' });
      K.terrace(0, -13.5, 26, 11, { top: 'meadow', side: 'rock', h: 18, id: 'cliffB' });
      K.terrace(0, -3.5, 7, 4.6, { top: 'stone', side: 'rock', h: 18, id: 'pier' });
      K.water(0, -3, 70, 70, { y: -15, color: '#16405a', flow: 0.12 });
      K.cloudSea(-6, '#b8a8d0', 0.4);
      K.b._buildSuspensionBridge(0, 0, 2.6, -2.2, 3.4); K.b._buildSuspensionBridge(0, 0, -4.8, -8.8, 3.4);
      for (const sx of [-1, 1]) K.box(sx * 17.5, -15, -3, 8, 28, 44, 'rock', { cast: false });
      K.chullpa(-10.5, -17, { h: 6, r: 1.6, kind: 'stone' }); K.chullpa(10.5, -17, { h: 6, r: 1.6, kind: 'stone' });
      K.banner(-10.5, 9, { color: '#991b1b' }); K.banner(10.5, 9, { color: '#991b1b' });
      K.torches([[-3, 12], [3, 12], [-3, -9.5], [3, -9.5]]);
      [[-11.5, 3.5], [11.5, 3.5], [-11.5, -9.5], [11.5, -9.5]].forEach(([x, z]) => K.tree('jungle', x, z, 0.9, { color: '#1c4a3a', color2: '#265a44' }));
      K.mist(0.5, '#c8b8e0', 0.2);
    }
  },
  4: {
    name: 'Andenería de Pisac',
    puzzle: { type: 'gate', z: -5.2, span: [-8, 12] },
    spawn: [0, 10.5], slots: [[-5.5, 9], [5.5, 9], [-6, 4.5], [6, 4.5], [-4, -2.3], [8, -2.3], [-8, -10.5], [4, -10.5], [-1, -16.5], [5, -16.5]],
    npcs: [{ id: 'w4z4_a', entityId: 'npc_amauta', name: 'Agrimensor de Pisac', x: 0, z: 7.5, dialog: 'Cada andén es un rectángulo. Si mide 12 por 5 metros, ¿cuánto mide su perímetro y su área?' }],
    build(K) {
      K.atmosphere({ sky: ['#2a6ab0', '#8cc4ec', '#f2f6e8'], sun: { dir: [0.4, 0.6, -1], color: '#fffbe0' }, ridge: { color: '#3d7a4a', snow: '#e8f4e0', n: 4, amp: 34 }, fog: ['#dcecf0', 0.005], light: { sun: ['#fff6d0', 2.3, [12, 22, 14]], hemi: ['#f4fbff', '#3a5a40', 1.05] } });
      K.cutaway(0, 6.5, 26.6, 13.6);
      K.terrace(0, 6.5, 26, 13, { top: 'meadow', side: 'stone', id: 'p0' });
      K.terrace(2, -3.5, 20, 7, { y: 1.2, h: 2.2, top: 'grass', side: 'stone', id: 'p1' });
      K.terrace(-2, -10.5, 20, 7, { y: 2.4, h: 3.4, top: 'meadow', side: 'stone', id: 'p2' });
      K.terrace(2, -16.5, 12, 5, { y: 3.6, h: 4.6, top: 'grass', side: 'stone', id: 'p3' });
      K.stairs(0, 0.9, -0.9, 0, 1.2, 4, 4); K.stairs(0, -6.1, -7.9, 1.2, 2.4, 4, 4); K.stairs(2, -13.1, -14.9, 2.4, 3.6, 4, 4);
      K.crops(8.5, 6.5, 3.6, 8, { rows: 6, color: '#7cc04a' }); K.crops(-9, 6.5, 3.4, 8, { rows: 6, color: '#65b040' });
      K.crops(9, -3.5, 3, 4.5, { y: 1.2, rows: 4, color: '#8cc84e' }); K.crops(-7, -10.5, 3, 4.5, { y: 2.4, rows: 4, color: '#7cc04a' });
      K.hut(10.5, 11, { r: 1.2 }); K.hut(-10.5, 11, { r: 1.2 });
      K.tree('quenua', -11.5, -3.5, 1.1, { y: -1 }); K.tree('quenua', 11.5, -10.5, 1.1, { y: -1 });
      K.banner(6.4, -15.5, { color: '#b91c1c', y: 3.6 });
      K.cloudSea(-5, '#ffffff', 0.55); K.flowers(40, [-12.5, 12.5, -3, 12.5]);
    }
  },
  5: {
    name: 'Torreón del Sol',
    puzzle: { type: 'gate', z: -11.0 },
    spawn: [0, 11], slots: [[-7, 7.5], [7, 7.5], [-8, 2.5], [8, 2.5], [-8.5, -2.5], [8.5, -2.5], [-8, -7.5], [8, -7.5], [-3, -14.8], [3, -14.8]],
    npcs: [{ id: 'w4z5_a', entityId: 'npc_amauta', name: 'Astrónomo del Torreón', x: 0, z: 5.5, dialog: 'Este torreón es un semicírculo perfecto: el sol del solsticio entra por su ventana. ¡Los círculos esconden mucha geometría!' }],
    build(K) {
      K.atmosphere({ sky: ['#2a3a7a', '#f0a060', '#ffe0a0'], sun: { dir: [0.1, 0.15, -1], color: '#ffe0a0', r: 0.08 }, ridge: { color: '#6a5a6a', snow: '#fff0d0', n: 4, amp: 34 }, fog: ['#f0c890', 0.005], light: { sun: ['#ffd090', 2.3, [-10, 12, 14]], hemi: ['#ffe8c0', '#4a3a40', 1.0] } });
      base(K, 'stone', 'stone');
      K.terrace(0, -12, 12, 12, { y: 0.04, h: 0.25, top: 'sun', id: 'altarfloor' });
      K.torreon(0, -12.5, 6.2, 5, Math.PI - 1.45, 2.9, 'stone');
      K.boulder(0, -15.6, 1.4, { kind: 'white', y: 0 });
      K.box(0, 0, -17.8, 3, 2.4, 0.8, 'granite', { round: true });
      K.torches([[-5.5, -9.3], [5.5, -9.3], [-9, 4], [9, 4]]);
      K.banner(-11, 9, { color: '#92400e' }); K.banner(11, 9, { color: '#92400e' });
      K.cairn(-11.5, -2); K.cairn(11.5, -2); K.llama(-9.5, 10, 0.7);
      K.grass(40, [-12.5, 12.5, -18, 12], '#b0a05a');
      K.particles({ color: '#ffe0a0', count: 70, mode: 'float', additive: true, size: 0.2, area: [24, 6, 28], cy: 0.5 });
    }
  },
  6: {
    name: 'Calle de los Doce Ángulos',
    puzzle: { type: 'gate', z: -8.4, span: [-8.5, 8.5] },
    spawn: [0, 11], slots: zig([9.5, 7.4, 5.3, 3.2, 1.1, -1, -3, -4.9, -11.8, -14.6], 3.2),
    npcs: [{ id: 'w4z6_a', entityId: 'npc_amauta', name: 'Cantero Mayor', x: -6, z: 6.5, dialog: 'La piedra de los doce ángulos encaja sin dejar un solo hueco. ¡Cada ángulo y cada lado cuentan!' }],
    build(K) {
      K.atmosphere({ sky: ['#0c1030', '#3a4a8a', '#e0905a'], sun: { dir: [-0.5, 0.1, -1], color: '#ffa070', r: 0.05 }, ridge: { color: '#2a2a50', snow: '#9a98c8', n: 3, amp: 30 }, stars: 0.5, fog: ['#5a5a8a', 0.008], light: { sun: ['#ffa070', 1.6, [-10, 12, 10]], hemi: ['#8a98d8', '#2a2038', 1.2] } });
      K.cutaway(0, -3, 17.6, 32); K.terrace(0, -3, 17, 31, { top: 'cobble', side: 'stone' });
      K.wall(-9.8, -3, 32, { axis: 'z', h: 5.8, thick: 1.6, courses: 5, collide: false }); K.wall(9.8, -3, 32, { axis: 'z', h: 5.8, thick: 1.6, courses: 5, collide: false });
      K.polyStone(-8.95, 2.2, -2, { rotY: Math.PI / 2, size: 1.45 }); K.polyStone(8.95, 2.6, -9, { rotY: -Math.PI / 2, size: 1.2 });
      K.gate(0, -17.6, 6.4, 5);
      K.torches([[-7.6, 6], [7.6, -2], [-7.6, -9.5], [7.6, 9.5]]);
      K.banner(-7.5, -16.5, { color: '#7f1d1d' }); K.banner(7.5, -16.5, { color: '#7f1d1d' });
      K.particles({ color: '#ffd68a', count: 50, mode: 'float', additive: true, size: 0.16, area: [14, 6, 30], cy: 0.5 });
    }
  },
  7: {
    name: 'Coricancha, Templo del Sol',
    puzzle: { type: 'bridge', z: -7, water: '#c9a24a' },
    spawn: [0, 11], slots: cols([9.5, 5, 1.5, -3.5, -11], [5.5, 6.5, 7, 6.5, 5]),
    npcs: [{ id: 'w4z7_a', entityId: 'npc_amauta', name: 'Sacerdote del Sol', x: 0, z: 6.5, dialog: 'En el Coricancha las paredes se cubrían de láminas de oro. Cada lámina es un rectángulo perfecto: ¡calcula su área!' }],
    build(K) {
      K.atmosphere({ sky: ['#3a2a6a', '#f0a050', '#fff0b0'], sun: { dir: [0, 0.3, -1], color: '#fff0b0', r: 0.07 }, ridge: { color: '#8a6a4a', snow: '#fff0c0', n: 3, amp: 26 }, fog: ['#f4d890', 0.004], light: { sun: ['#ffe08a', 2.5, [-10, 18, 14]], hemi: ['#fff0c0', '#6a4a2a', 1.05] } });
      K.cutaway(0, -3, 26.6, 31.6); K.terrace(0, -3, 26, 31, { top: 'sun', side: 'gold' });
      K.wall(0, -16.4, 24, { h: 4.2, thick: 1.8, kind: 'stone' });
      K.box(0, 3.6, -16.4, 24.2, 0.7, 2.0, 'gold', { round: true }); K.box(0, 0.0, -15.4, 24, 0.5, 0.3, 'gold');
      K.sunDisc(0, 6.6, -17.4, 2.6);
      K.wall(-12.4, 3.5, 7, { axis: 'z', h: 3.2, thick: 1.4, kind: 'stone' }); K.wall(12.4, 3.5, 7, { axis: 'z', h: 3.2, thick: 1.4, kind: 'stone' });
      K.box(-12.4, 3.0, 3.5, 1.5, 0.4, 7.1, 'gold'); K.box(12.4, 3.0, 3.5, 1.5, 0.4, 7.1, 'gold');
      K.crops(-10.4, 2, 3.2, 5, { rows: 4, color: '#f5c542', h: 0.9 }); K.crops(10.4, 2, 3.2, 5, { rows: 4, color: '#f5c542', h: 0.9 });
      K.pillars(0, -14.2, 6, 3.4, { h: 3.2, kind: 'gold' });
      K.torches([[-3, 9], [3, 9]]); K.banner(-10.5, 9, { color: '#b45309' }); K.banner(10.5, 9, { color: '#b45309' });
      K.particles({ color: '#ffe08a', count: 90, mode: 'float', additive: true, size: 0.22, area: [26, 7, 30], cy: 0.5 });
    }
  },
  8: {
    name: 'Fuentes de Wiñay Wayna',
    puzzle: { type: 'bridge', z: -6.8, water: '#5ac0e0' },
    spawn: [0, 11], slots: cols([9.5, 5, 0.5, -3.5, -11.5], [4.5, 4.5, 4.5, 4.5, 3.5]),
    npcs: [{ id: 'w4z8_a', entityId: 'npc_amauta', name: 'Guardián de las Fuentes', x: -2.8, z: 6.8, dialog: 'Las fuentes de Wiñay Wayna descienden una tras otra. Cada pila es un prisma: ¡mide su largo, ancho y alto!' }],
    build(K) {
      K.atmosphere({ sky: ['#2a5a6a', '#a0d0d0', '#f0fbf0'], sun: { dir: [0.3, 0.55, -1], color: '#f4ffe0' }, ridge: { color: '#2a5a4a', snow: '#d0f0e0', n: 4, amp: 36 }, fog: ['#d0ece6', 0.012], light: { sun: ['#f4ffe8', 1.8, [10, 20, 12]], hemi: ['#e8fff4', '#2a4a40', 1.0] } });
      base(K, 'moss', 'stone');
      K.water(0, -3, 1.3, 31, { y: 0.07, color: '#5ac0e0', flow: 0.2 });
      [7.5, 2.5, -2.5, -11, -15.5].forEach((z, i) => K.fountain(0, z, { r: 1.5 - i * 0.05, kind: 'stone' }));
      for (const sx of [-1, 1]) for (const z of [8.5, 0, -8.5]) K.boulder(sx * 11, z, 1.2, { kind: 'moss' });
      [[-12, 11], [12, 11], [-12.2, -13], [12.2, -13]].forEach(([x, z]) => K.tree('jungle', x, z, 1.0));
      [[-8, 10], [8, 10], [-8.5, -6], [8.5, -6]].forEach(([x, z]) => K.fern(x, z, 1.2));
      K.flowers(80, [-12.5, 12.5, -18, 12], ['#f472b6', '#c084fc', '#fb923c']); K.cloudSea(-4, '#ffffff', 0.6);
      K.mist(0.4, '#ffffff', 0.22); K.particles({ color: '#ffffff', count: 60, mode: 'rise', additive: true, size: 0.2, area: [3, 3, 30], speed: 0.5, cy: 0 });
    }
  },
  9: {
    name: 'Pucará de Pumamarca',
    puzzle: { type: 'gate', z: -4.5, gx: -8, span: [-13, -3] },
    spawn: [0, 11], slots: [[-5, 9.5], [5, 9.5], [0, 6], [8, -0.9], [-4, -0.9], [-8, -8.1], [3, -8.1], [8, -15.5], [-1, -15.5], [-9, -15.5]],
    npcs: [{ id: 'w4z9_a', entityId: 'npc_chasqui', name: 'Centinela del Pucará', x: -2.5, z: 7.5, dialog: 'Tres murallas protegen el pucará. Para pasar debes rodearlas: ¡sigue el recorrido y mide cuánto caminas!' }],
    build(K) {
      K.atmosphere({ sky: ['#04061c', '#1a2050', '#4a4a80'], sun: { dir: [0.4, 0.5, -1], color: '#dfe8ff', r: 0.04 }, ridge: { color: '#1a1a38', snow: '#8a90c0', n: 4, amp: 36 }, stars: 1, fog: ['#2a2a50', 0.009], light: { sun: ['#8aa0ff', 1.9, [-8, 16, 10]], hemi: ['#7a88e0', '#141828', 1.3] } });
      base(K, 'rock', 'stone');
      K.wall(-5, 3, 16, { h: 3.0, thick: 1.4 }); K.wall(5, -4.5, 16, { h: 3.0, thick: 1.4 }); K.wall(-5, -12, 16, { h: 3.0, thick: 1.4 });
      K.chullpa(3.9, 3, { h: 4.4, r: 1.1, kind: 'stone' }); K.chullpa(-3.9, -4.5, { h: 4.4, r: 1.1, kind: 'stone' }); K.chullpa(3.9, -12, { h: 4.4, r: 1.1, kind: 'stone' });
      K.torches([[2.2, 6.2], [-2.2, -1.2], [2.2, -8.4], [-6.5, -15.5]]);
      K.banner(-10.5, 9.5, { color: '#312e81' }); K.banner(10.5, 9.5, { color: '#312e81' });
      K.boulder(11.5, -16, 1.3, { kind: 'slate' }); K.boulder(-11.8, -17, 1.2, { kind: 'slate' });
      K.particles({ color: '#c0d0ff', count: 60, mode: 'float', additive: true, size: 0.18, area: [24, 6, 30], cy: 0.5 });
    }
  },
  10: {
    name: 'Altar del Sol, el Último Bastión',
    puzzle: { type: 'gate', z: -8.6 },
    spawn: [0, 11], slots: cols([7.5, 3, -1.5, -6, -12.5], [7, 7.5, 7.5, 7, 7]),
    npcs: [{ id: 'w4z10_a', entityId: 'npc_amauta', name: 'Último Amauta', x: 0, z: 6.5, dialog: 'Este es el último bastión del Inca. Aquí todo se une: formas, medidas y ubicaciones. ¡Que el Sol te guíe, valiente!' }],
    build(K) {
      K.atmosphere({ sky: ['#1b0f3d', '#8a3a7c', '#ffb26e'], sun: { dir: [0, 0.2, -1], color: '#fff1b8', r: 0.085 }, ridge: { color: '#4b2a58', snow: '#ffd2c2', n: 4, amp: 38 }, stars: 0.35, fog: ['#b2557b', 0.006], light: { sun: ['#ffb070', 2.4, [-10, 12, 12]], hemi: ['#ffc59a', '#3a2440', 1.0] } });
      base(K, 'sun', 'stone');
      K.terrace(0, -2, 15, 16, { y: 0.05, h: 0.3, top: 'stone', id: 'ring' });
      K.ushnu(0, -14.5, 4, 9.5, { th: 0.9, kind: 'stone', trim: 'gold' });
      K.b._buildIntihuatanaAltar(0, 3.8, -14.5);
      K.sunDisc(0, 8.2, -17.6, 3.0);
      K.pillars(0, -17.8, 2, 15, { h: 4.2, kind: 'gold', w: 1.2 });
      K.torches([[-4, 7], [4, 7], [-10, -1], [10, -1]]);
      [[-11, 9, '#b45309'], [11, 9, '#b45309'], [-11.5, -8, '#7f1d1d'], [11.5, -8, '#7f1d1d']].forEach(([x, z, c]) => K.banner(x, z, { color: c, trim: '#fbbf24' }));
      K.cairn(-11.5, 3); K.cairn(11.5, 3);
      K.cloudSea(-5, '#ffb4c8', 0.45);
      K.particles({ color: '#ff9d3a', count: 100, mode: 'rise', additive: true, size: 0.18, area: [26, 9, 30], speed: 0.6 });
    }
  }
};
