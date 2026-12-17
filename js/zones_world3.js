/**
 * Mundo 3 · La Crónica de la Selva (Titu Cusi Yupanqui) — Antisuyo, ceja de selva,
 * Espíritu Pampa, Puquiura. Cada zona es un lugar distinto de la selva y los valles de Vilcabamba.
 */
const cols = (zs, xs) => zs.flatMap((z, i) => [[-xs[i], z], [xs[i], z]]);
const zig = (zs, x = 2.8) => zs.map((z, i) => [i % 2 ? x : -x, z]);
const base = (K, top = 'jungle', side = 'mud', w = 26, d = 31, cz = -3) => { K.cutaway(0, cz, w + 0.6, d + 0.6); K.terrace(0, cz, w, d, { top, side }); };
const arcIn = (cx, cz, rx, rz, pairs) => pairs.flatMap(([a, b]) => [a, b].map((deg) => { const r = (deg * Math.PI) / 180; return [Math.round((cx + rx * Math.cos(r)) * 10) / 10, Math.round((cz - rz * Math.sin(r)) * 10) / 10]; }));
const EDGE = [[-11.8, 10], [11.8, 10], [-12, 1], [12, 1], [-12, -8], [12, -8], [-11.5, -15.5], [11.5, -15.5]];
const jungleEdge = (K, pts = EDGE, s = 1.0, o = {}) => pts.forEach(([x, z], i) => K.tree('jungle', x, z, s * (0.85 + (i % 3) * 0.12), o));

export const WORLD3_ZONES = {
  1: {
    name: 'Ceja de Selva del Antisuyo',
    puzzle: { type: 'bridge', z: -7, water: '#4f9a86' },
    spawn: [0, 11], slots: zig([9.5, 7.5, 5.5, 3.5, 1.5, -0.5, -2.5, -4.0, -10.5, -13.5], 2.7),
    npcs: [{ id: 'w3z1_a', entityId: 'npc_amauta', name: 'Guía del Antisuyo', x: -6.5, z: 6.5, dialog: 'Bienvenido a la ceja de selva. Aquí empieza el Antisuyo. ¡Cuenta y anota cada árbol y cada ave: así se forma una tabla de datos!' }],
    build(K) {
      K.atmosphere({ sky: ['#1d4a4a', '#79b8a0', '#dff5e0'], sun: { dir: [0.3, 0.4, -1], color: '#fff8d0' }, ridge: { color: '#2f5a45', snow: '#9fd0b8', n: 3, amp: 30 }, fog: ['#b9dcc8', 0.012], light: { sun: ['#e8ffd0', 1.7, [10, 20, 12]], hemi: ['#d8ffe8', '#1f3a2a', 1.0] } });
      base(K, 'jungle', 'mud');
      K.terrace(0, -3, 6.4, 31, { y: 0.05, h: 0.25, top: 'moss', id: 'path' });
      jungleEdge(K);
      EDGE.forEach(([x, z]) => K.vine(x * 0.8, 7.2, z + 1, 5));
      K.fern(-7, 9, 1.2); K.fern(7.5, 6, 1.1); K.fern(-8.5, -1, 1.2); K.fern(8.5, -5, 1.3); K.fern(-8, -11, 1.2); K.fern(8, -13, 1.1);
      K.boulder(-9, 3, 1.2, { kind: 'moss' }); K.boulder(9.5, -2, 1.4, { kind: 'moss' }); K.boulder(-9.5, -7, 1.1, { kind: 'moss' });
      K.grass(70, [-12.5, 12.5, -18, 12], '#2f8a3c');
      K.mist(0.5, '#d8fff0', 0.2); K.particles({ color: '#f0ffd0', count: 70, mode: 'float', additive: true, size: 0.18, area: [24, 6, 28], cy: 0.8 });
    }
  },
  2: {
    name: 'Maloca de las Plumas',
    puzzle: { type: 'bridge', z: -6.6, water: '#6a8f5a' },
    spawn: [0, 11], slots: cols([9.5, 5, 0.5, -3, -10.2], [4.5, 5.5, 5.5, 5.5, 4]),
    npcs: [{ id: 'w3z2_a', entityId: 'npc_chasqui', name: 'Artesano Antis', x: -2.5, z: 6.5, dialog: 'Los Antis tejen coronas con plumas de guacamayo. Anotamos cuántas plumas hay de cada color para repartirlas.' }],
    build(K) {
      K.atmosphere({ sky: ['#2c5a7a', '#f0b070', '#ffe2a8'], sun: { dir: [0.5, 0.3, -1], color: '#ffd08a', r: 0.055 }, ridge: { color: '#3a6a4a', snow: '#c8e8b8', n: 3, amp: 26 }, fog: ['#f0d49a', 0.006], light: { sun: ['#ffd08a', 2.2, [14, 14, 16]], hemi: ['#ffe8c0', '#3a4a2a', 1.0] } });
      base(K, 'dirt', 'mud');
      K.hut(0, -15.5, { r: 3.6, h: 3.2, wall: 'adobe', roof: '#b99a45' });
      K.hut(-10.5, -12, { r: 1.5 }); K.hut(10.5, -12, { r: 1.5 }); K.hut(-10.5, 3, { r: 1.5 }); K.hut(10.5, 3, { r: 1.5 });
      [[-7.5, 10], [7.5, 10], [-8, -2], [8, -2], [-8.5, -15.5], [8.5, -15.5]].forEach(([x, z]) => K.feather(x, z, { h: 4.2 }));
      K.fire(0, 0.5);
      [[-12, 11], [12, 11], [-12.2, -14], [12.2, -14]].forEach(([x, z]) => K.tree('palm', x, z, 1.4));
      K.grass(50, [-12.5, 12.5, -18, 12], '#8fa24a'); K.torches([[-3, -9], [3, -9]]);
    }
  },
  3: {
    name: 'Balsas del Río Vilcabamba',
    puzzle: { type: 'gate', z: -11.7 },
    spawn: [0, 11], slots: [[-5, 9.5], [5, 9.5], [0, 2.2], [-3, -1.6], [2.5, -5.2], [0, -8.4], [-6, -14.6], [6, -14.6], [-3, -17.2], [3, -17.2]],
    npcs: [{ id: 'w3z3_a', entityId: 'npc_chasqui', name: 'Balsero', x: -8, z: 7.5, dialog: 'Cada balsa de totora lleva a seis personas. Para cruzar el río hacen falta varias balsas: ¡cuenta con cuidado!' }],
    build(K) {
      K.atmosphere({ sky: ['#2d5a6a', '#9ccab8', '#e6f4e0'], sun: { dir: [0.35, 0.45, -1], color: '#fff3c8' }, ridge: { color: '#2f5a4a', snow: '#b8e0c8', n: 3, amp: 30 }, fog: ['#b8d4c0', 0.009], light: { sun: ['#fff0c8', 2.0, [10, 18, 12]], hemi: ['#e8fff0', '#2a4a3a', 1.0] } });
      K.cutaway(0, 8.5, 26.6, 9.6); K.cutaway(0, -14.5, 26.6, 9.6);
      K.terrace(0, 8.5, 26, 9, { top: 'jungle', side: 'mud', id: 'bankS' });
      K.terrace(0, -14.5, 26, 9, { top: 'jungle', side: 'mud', id: 'bankN' });
      K.water(0, -3, 70, 16.5, { y: -0.45, color: '#5d8a5a', flow: 0.1 });
      K.water(0, -3, 70, 70, { y: -2.5, color: '#2a4a3a', opacity: 1 });
      [[0, 2.2, 6, 4], [-3, -1.6, 6, 4.2], [2.5, -5.2, 6, 4.4], [0, -8.4, 6, 3.6]].forEach(([x, z, w, d], i) => { K.terrace(x, z, w, d, { y: 0.06, h: 0.5, top: 'reed', side: 'reed', id: `balsa${i}` }); for (const sz of [-1, 1]) K.box(x, 0.0, z + sz * (d / 2), w, 0.4, 0.5, 'reed', { round: true }); });
      K.reeds(-7, 3, 12); K.reeds(7.5, -1, 12); K.reeds(-8, -6, 10); K.reeds(8, 4, 10); K.reeds(-9, -9, 10);
      [[-11.5, 11], [11.5, 11], [-11.5, 5.5], [11.5, -12], [-11.5, -18], [11.5, -18]].forEach(([x, z]) => K.tree('palm', x, z, 1.5));
      K.boulder(-10, 7, 1.1, { kind: 'moss' }); K.boulder(10, -16, 1.2, { kind: 'moss' });
      K.mist(0.2, '#d8f0e0', 0.18); K.torches([[-8, -12], [8, -12]]);
    }
  },
  4: {
    name: 'Cocales y Cacaotales',
    puzzle: { type: 'gate', z: -5.2, span: [-12, 12] },
    spawn: [0, 10.5], slots: [[-5.5, 9], [5.5, 9], [-6, 4.5], [6, 4.5], [-6, -2.3], [6, -2.3], [-5, -10.5], [5, -10.5], [-3, -16.5], [3, -16.5]],
    npcs: [{ id: 'w3z4_a', entityId: 'npc_amauta', name: 'Cultivador', x: 0, z: 8, dialog: 'En cada andén sembramos hileras de coca y cacao. Si una hilera tiene 8 plantas, ¿cuántas hay en 5 hileras?' }],
    build(K) {
      K.atmosphere({ sky: ['#2d7fb0', '#9fdcc8', '#f3fbe0'], sun: { dir: [0.3, 0.6, -1], color: '#fffbd8' }, ridge: { color: '#3a7a4a', snow: '#d8f0c8', n: 3, amp: 28 }, fog: ['#d8f0d0', 0.005], light: { sun: ['#fff6cc', 2.3, [12, 22, 14]], hemi: ['#f4ffe8', '#3a5a30', 1.05] } });
      K.cutaway(0, 6.5, 26.6, 13.6);
      K.terrace(0, 6.5, 26, 13, { top: 'meadow', side: 'mud', id: 'p0' });
      K.terrace(0, -3.5, 24, 7, { y: 1.0, h: 2.0, top: 'jungle', side: 'mud', id: 'p1' });
      K.terrace(0, -10.5, 22, 7, { y: 2.0, h: 3.0, top: 'jungle', side: 'mud', id: 'p2' });
      K.terrace(0, -16.5, 20, 5, { y: 3.0, h: 4.0, top: 'jungle', side: 'mud', id: 'p3' });
      K.stairs(0, 0.9, -0.9, 0, 1.0, 4, 3); K.stairs(0, -6.1, -7.9, 1.0, 2.0, 4, 3); K.stairs(0, -13.1, -14.9, 2.0, 3.0, 4, 3);
      for (const sx of [-1, 1]) { K.crops(sx * 10.4, 6.5, 3.2, 8, { rows: 6, color: '#3f9a3a', h: 0.8 }); K.crops(sx * 10.4, -3.5, 3.2, 5, { y: 1.0, rows: 5, color: '#4fae44', h: 0.8 }); K.crops(sx * 10.4, -10.5, 3.2, 5, { y: 2.0, rows: 5, color: '#3f9a3a', h: 0.8 }); K.crops(sx * 8.2, -16.5, 2, 3.4, { y: 3.0, rows: 3, color: '#4fae44', h: 0.8 }); }
      [[-12, 11.5], [12, 11.5], [-12, -1], [12, -1]].forEach(([x, z]) => K.tree('blossom', x, z, 1.1, { color: '#f59e0b' }));
      K.hut(-11, -16.5, { r: 1.2 }); K.hut(11, -16.5, { r: 1.2 });
      K.cloudSea(-5, '#e8fff0', 0.5);
    }
  },
  5: {
    name: 'Catarata Sagrada de Yanama',
    puzzle: { type: 'gate', z: -6.3, gx: -9.5, span: [-13, -6] },
    spawn: [0, 11], slots: [[-5, 9.5], [5, 9.5], [-9.5, 5], [9.5, 5], [-9.5, -0.3], [-9.5, -3.4], [-11.2, -9.4], [-7.8, -9.4], [-11.2, -12.8], [-7.8, -12.8]],
    npcs: [{ id: 'w3z5_a', entityId: 'npc_amauta', name: 'Guardián de la Catarata', x: 0, z: 7.2, dialog: 'El agua cae 12 metros cada segundo, sin parar. ¡Mide, compara y descubre cuánta agua hay en la poza!' }],
    build(K) {
      K.atmosphere({ sky: ['#1a4a5a', '#7ac0c0', '#d8f6ee'], sun: { dir: [-0.3, 0.5, -1], color: '#fffbe0' }, ridge: { color: '#2a5a4a', snow: '#c8f0e0', n: 3, amp: 32 }, fog: ['#bfe4dc', 0.01], light: { sun: ['#f0ffe0', 1.9, [-10, 20, 12]], hemi: ['#e0fff0', '#24443a', 1.0] } });
      K.cutaway(0, -3, 27, 32);
      K.terrace(0, 7.5, 26, 11, { top: 'jungle', side: 'rock', id: 'front' });
      K.terrace(-9.5, -6.5, 7, 17, { top: 'jungle', side: 'rock', id: 'left' });
      K.water(3.5, -8.5, 19, 21, { y: -0.45, color: '#3aa0c8', flow: 0.12 });
      K.box(0, -9, -23, 30, 24, 7, 'rock', { cast: false });
      K.waterfall(0, -0.45, -19.4, 8, 15);
      K.waterfall(-4.6, -0.45, -19.3, 2.2, 15); K.waterfall(4.6, -0.45, -19.3, 2.2, 15);
      [[5.6, -8], [8.4, -4], [6.4, 0], [9.4, -12], [5.6, -14]].forEach(([x, z]) => K.boulder(x, z, 1.0, { kind: 'moss', y: -0.3, collide: false }));
      [[-12, 10], [12, 10], [-12.2, -14.5]].forEach(([x, z]) => K.tree('jungle', x, z, 1.1));
      [[-7, 11], [7, 11], [-12, 0], [12, 7.5], [-12, -8]].forEach(([x, z]) => K.fern(x, z, 1.3));
      K.mist(0.3, '#ffffff', 0.22); K.particles({ color: '#ffffff', count: 60, mode: 'rise', additive: true, size: 0.22, area: [10, 4, 12], cy: 0, cz: -16, speed: 0.4 });
    }
  },
  6: {
    name: 'Chullpas del Bosque de Nubes',
    puzzle: { type: 'gate', z: -4.8 },
    spawn: [0, 11], slots: arcIn(0, -1.5, 9.5, 11, [[200, -20], [175, 5], [150, 30], [125, 55], [105, 75]]),
    npcs: [{ id: 'w3z6_a', entityId: 'npc_amauta', name: 'Guardián de los Ancestros', x: 0, z: 6.5, dialog: 'En cada chullpa descansa un linaje. Los quipucamayocs registraron cuántos ancestros hay en cada torre: ¡leamos la tabla!' }],
    build(K) {
      K.atmosphere({ sky: ['#101a3a', '#3a5a7a', '#a6c6d6'], sun: { dir: [-0.4, 0.45, -1], color: '#dff0ff', r: 0.035 }, ridge: { color: '#223a4a', snow: '#9fc0d0', n: 3, amp: 34 }, stars: 0.4, fog: ['#7f9fb0', 0.014], light: { sun: ['#b8d0ff', 1.4, [-12, 16, 10]], hemi: ['#9fc0d8', '#1a2a2a', 0.95] } });
      base(K, 'moss', 'mud');
      [[-10.5, 5, 4.6], [10.5, 3, 4.0], [-11, -4, 5.0], [11, -7, 4.4], [-8, -14, 4.8], [8.5, -15, 5.2], [0, -17.5, 6]].forEach(([x, z, h]) => K.free(x, z, 1.8) && K.chullpa(x, z, { h, r: 1.15 }));
      [[-4.5, 8], [4.5, 8]].forEach(([x, z]) => K.torches([[x, z]]));
      jungleEdge(K, [[-12, 9], [12, 9], [-12.2, -9.5], [12.2, -11]], 1.0, { color: '#14503a', color2: '#1f6a4a' });
      K.fern(-6, 10, 1.1); K.fern(6, 10, 1.1);
      K.grass(40, [-12.5, 12.5, -18, 12], '#3f7a4a');
      K.mist(0.6, '#cfe6ff', 0.3); K.mist(1.4, '#cfe6ff', 0.2); K.particles({ color: '#9fe8ff', count: 60, mode: 'float', additive: true, size: 0.22, area: [24, 5, 28], cy: 0.6 });
    }
  },
  7: {
    name: 'Misión de Puquiura',
    puzzle: { type: 'bridge', z: -7.4, water: '#5aa0b8' },
    spawn: [0, 11], slots: cols([9.5, 5, 0.5, -3.5, -11.2], [5, 5.5, 4.5, 3.5, 3]),
    npcs: [
      { id: 'w3z7_a', entityId: 'npc_amauta', name: 'Fray Marcos García', x: -8, z: -2.5, dialog: 'Titu Cusi dictó aquí la crónica de su pueblo. Cada dato del relato se anota en una tabla: ¿cuántos hubo de cada cosa?' },
      { id: 'w3z7_b', entityId: 'npc_chasqui', name: 'Escribano', x: 3.8, z: 5.5, dialog: 'La crónica cuenta hechos, fechas y cantidades. Con los datos organizados es más fácil entender la historia.' }],
    build(K) {
      K.atmosphere({ sky: ['#2d6aa8', '#8cc8e8', '#f6f0d8'], sun: { dir: [0.4, 0.55, -1], color: '#fff4cc' }, ridge: { color: '#3d6a4a', snow: '#e8f0d8', n: 3, amp: 28 }, fog: ['#dbe9d8', 0.005], light: { sun: ['#fff1c4', 2.3, [14, 20, 14]], hemi: ['#fffbe8', '#3d5a40', 1.0] } });
      base(K, 'dirt', 'mud');
      K.terrace(0, -3, 5, 31, { y: 0.05, h: 0.25, top: 'cobble', id: 'path' });
      K.church(9.5, -14.8, { rotY: 0 });
      K.wall(-9.5, -17, 6, { h: 2.4, thick: 1.0, kind: 'stone' });
      K.box(-8, 0, -2.5, 2.6, 0.9, 1.3, 'wood', { round: true }); K.block(-8, -2.5, 3, 1.8);
      K.box(-8.4, 0.9, -2.4, 0.9, 0.12, 0.6, 'white'); K.quipuPost(-10, 2, { rotY: 0.4 });
      K.box(0, 0, -17, 0.35, 2.4, 0.35, 'wood'); K.box(0, 1.6, -17, 1.5, 0.35, 0.35, 'wood'); K.block(0, -17, 1.5, 0.8);
      [[-12, 11], [12, 11], [-12, 1], [12, 0], [-12, -9]].forEach(([x, z]) => K.tree('palm', x, z, 1.4));
      K.hut(-10.5, 8, { r: 1.3 }); K.grass(70, [-12.5, 12.5, -18, 12], '#7fa84a'); K.flowers(40, [-12.5, 12.5, -18, 12]);
      K.torches([[-3.2, -16], [3.2, -16]]);
    }
  },
  8: {
    name: 'Dosel de los Quipucamayocs',
    puzzle: { type: 'gate', z: -6.5, wall: 'wood' },
    spawn: [0, 11], slots: cols([9, 4.5, 0, -3.8, -10], [5, 6, 6, 6, 4]),
    npcs: [{ id: 'w3z8_a', entityId: 'npc_amauta', name: 'Quipucamayoc del Dosel', x: -2.5, z: 6.5, dialog: 'Desde las copas de los árboles contamos aves y monos. Cada nudo del quipu es un dato: ¡registrémoslos!' }],
    build(K) {
      K.atmosphere({ sky: ['#1a5a6a', '#8ad0b8', '#f0fbd8'], sun: { dir: [0.2, 0.7, -1], color: '#fffbd0' }, ridge: { color: '#2a6a4a', snow: '#c0f0d0', n: 2, amp: 20, base: -4 }, fog: ['#c8ecd0', 0.008], light: { sun: ['#fffbd0', 2.2, [10, 24, 12]], hemi: ['#e8fff0', '#2a5a3a', 1.1] } });
      K.cutaway(0, -3, 27, 32);
      K.terrace(0, -3, 26, 31, { top: 'wood', side: 'wood', h: 2.2, id: 'deck' });
      for (const sx of [-1, 1]) { K.box(sx * 12.7, 0, -3, 0.2, 0.9, 31, 'wood', { cast: false }); }
      [[-10.5, -14.5, 1.2], [10.5, -14.5, 1.2]].forEach(([x, z, s]) => K.tree('jungle', x, z, s, { y: -2 }));
      [[-15, 9], [15, 3], [-15, -4], [15, -9]].forEach(([x, z]) => K.tree('jungle', x, z, 1.25, { y: -2, noBlock: true }));
      K.quipuPost(-8.5, 5, { rotY: 0.3 }); K.quipuPost(8.5, -1.5, { rotY: -0.3 }); K.quipuPost(-8.5, -9.5, { rotY: 0.3 });
      for (let i = 0; i < 14; i++) { const a = i * 0.9; K.vine(Math.cos(a) * 10 + 0, 8, -3 + Math.sin(a) * 14, 4 + (i % 3)); }
      for (let i = 0; i < 16; i++) { const x = (i % 4 - 1.5) * 12, z = (Math.floor(i / 4) - 1.5) * 12 - 3; K.tree('blossom', x + (i % 3) * 2, z, 2.6, { y: -10 - (i % 3), color: '#1f7a3a', noBlock: true }); }
      K.cloudSea(-9, '#e0fff0', 0.55);
      K.particles({ color: '#fff7a8', count: 70, mode: 'float', additive: true, size: 0.22, area: [26, 7, 30], cy: 0.5 });
    }
  },
  9: {
    name: 'Laguna Espejo de Espíritu Pampa',
    puzzle: { type: 'gate', z: -4.6, gx: -9.5, span: [-13, -6] },
    spawn: [0, 11], slots: [[-5, 9.5], [5, 9.5], [0, 5.8], [-9.5, 1.2], [-9.5, -1.6], [-9.5, -7.4], [-6, -14], [0, -14], [6, -14], [10.5, -13]],
    npcs: [{ id: 'w3z9_a', entityId: 'npc_amauta', name: 'Espíritu de la Laguna', x: -2.5, z: 8.2, dialog: 'La laguna refleja la luna. En la ciudad perdida, cada noche se anotaba cuántas estrellas se veían: ¡datos para el cronista!' }],
    build(K) {
      K.atmosphere({ sky: ['#050a22', '#1d3a6a', '#6a9ad0'], sun: { dir: [0.4, 0.5, -1], color: '#e8f4ff', r: 0.045 }, ridge: { color: '#14302a', snow: '#8ab8c8', n: 3, amp: 30 }, stars: 1, fog: ['#25405a', 0.01], light: { sun: ['#a0c4ff', 1.8, [8, 18, 10]], hemi: ['#8ab4ff', '#101a2a', 1.15] } });
      K.cutaway(0, -3, 27, 32);
      K.terrace(0, 8.5, 26, 9, { top: 'moss', side: 'mud', id: 'front' });
      K.terrace(0, -14, 26, 9, { top: 'moss', side: 'mud', id: 'back' });
      K.terrace(-9.5, -3, 7, 16, { top: 'moss', side: 'mud', id: 'left' });
      K.water(3.5, -2.75, 19, 13.5, { y: -0.4, color: '#3a6aa8', opacity: 0.95, flow: 0.01 });
      K.glow(1, -0.2, -3, '#cfe4ff', 7, 0.35);
      K.lilies(18, -5.4, 12, -9, 3.5);
      K.gate(-9.5, -9.6, 4.6, 4.2);
      [[-12.2, 10], [12.2, 10], [-12.2, -15], [12.2, -15]].forEach(([x, z]) => K.tree('jungle', x, z, 1.1, { color: '#134a34', color2: '#1d6a46' }));
      K.torches([[-6.8, 5.5], [6.8, 5.5], [-6.8, -11], [6.8, -11]]);
      K.fern(-7, 12, 1.1); K.fern(7, 12, 1.1); K.reeds(-6.3, 0, 10, { y: -0.3 }); K.reeds(6.3, -7, 10, { y: -0.3 });
      K.particles({ color: '#d8ff7a', count: 110, mode: 'float', additive: true, size: 0.24, area: [26, 5, 30], cy: 0.4 });
      K.mist(0.2, '#9fc8ff', 0.2);
    }
  },
  10: {
    name: 'Palacio de Titu Cusi',
    puzzle: { type: 'gate', z: -7.0 },
    spawn: [0, 11], slots: cols([9.5, 5, 0.5, -4, -9.6], [6.2, 6.8, 7, 6.8, 5.5]),
    npcs: [{ id: 'w3z10_a', entityId: 'npc_amauta', name: 'Consejero del Inca', x: 0, z: 7, dialog: 'Este es el palacio de Titu Cusi en Vilcabamba la Vieja. Aquí se guardan las crónicas: ¡demuestra que sabes leer datos e incertidumbre!' }],
    build(K) {
      K.atmosphere({ sky: ['#23425a', '#f0a860', '#ffe6a8'], sun: { dir: [-0.3, 0.25, -1], color: '#ffd890', r: 0.06 }, ridge: { color: '#3a5a3a', snow: '#f0e0b8', n: 3, amp: 28 }, fog: ['#e8c890', 0.006], light: { sun: ['#ffc27a', 2.3, [-12, 13, 12]], hemi: ['#ffe0b0', '#2a4a30', 1.0] } });
      base(K, 'stone', 'stone');
      K.terrace(0, -2, 15, 17, { y: 0.04, h: 0.25, top: 'moss', id: 'plaza' });
      K.kancha(0, -15.8, 18, 4.5, { h: 3.4, wall: 'stone', roof: '#b99a45' });
      K.kancha(-11.2, -6, 7, 3.6, { rotY: Math.PI / 2 }); K.kancha(11.2, -6, 7, 3.6, { rotY: -Math.PI / 2 });
      K.ushnu(0, -3.5, 2, 3.4, { th: 0.5 });
      [['#7c2d12', -10.5, 9], ['#166534', 10.5, 9], ['#7c2d12', -10.5, 2.5], ['#166534', 10.5, 2.5]].forEach(([c, x, z]) => K.banner(x, z, { color: c }));
      jungleEdge(K, [[-12.2, 11], [12.2, 11], [-12.4, -12], [12.4, -12]], 1.0);
      K.fern(-12, 4, 1.2); K.fern(12, 4, 1.2); K.torches([[-3.2, -12.6], [3.2, -12.6]]);
      K.particles({ color: '#ffd68a', count: 70, mode: 'float', additive: true, size: 0.2, area: [26, 7, 30], cy: 0.5 });
    }
  }
};
