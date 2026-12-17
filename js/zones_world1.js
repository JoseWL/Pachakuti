/**
 * Mundo 1 · El Asedio de los Andes (Manco Inca) — lugares emblemáticos del Tahuantinsuyo:
 * Vilcabamba, tambos y colcas, puente del Apurímac, quipucamayocs, Moray, Maras,
 * Cachiccata, Tipón, Sacsayhuamán e Intihuatana. Competencia: Cantidad (números, operaciones, fracciones).
 */
const cols = (zs, xs) => zs.flatMap((z, i) => [[-xs[i], z], [xs[i], z]]);
const base = (K, top = 'stone', side = 'stone', w = 26, d = 31, cz = -3) => { K.cutaway(0, cz, w + 0.6, d + 0.6); K.terrace(0, cz, w, d, { top, side }); };
const around = (K, kind, pts, s = 1, o = {}) => pts.forEach(([x, z], i) => K.tree(kind, x, z, s * (0.9 + (i % 3) * 0.15), o));

const ATMOS = {
  1: { sky: ['#2a4a8a', '#8ab8e8', '#ffe2b0'], sun: { dir: [0.4, 0.35, -1], color: '#fff0c0' }, ridge: { color: '#5a6a8a', snow: '#ffffff', n: 3, amp: 30 }, fog: ['#dce8f0', 0.004], light: { sun: ['#fff0c8', 2.2, [14, 22, 16]], hemi: ['#fffbeb', '#44566a', 1.0] } },
  2: { sky: ['#3a6aaa', '#a8cce8', '#f6e8c8'], sun: { dir: [0.5, 0.3, -1], color: '#ffe6b0', r: 0.055 }, ridge: { color: '#6a7a6a', snow: '#f4f0e0', n: 3, amp: 26 }, fog: ['#eadcc0', 0.004], light: { sun: ['#ffe6b0', 2.3, [16, 18, 12]], hemi: ['#fff6e0', '#4a5a50', 1.0] } },
  3: { sky: ['#46607a', '#9ab0c4', '#dfe8ee'], sun: { dir: [0.3, 0.5, -1], color: '#f4f8ff' }, ridge: { color: '#4a5a6a', snow: '#e8f0f8', n: 4, amp: 38 }, fog: ['#cdd9e2', 0.009], light: { sun: ['#e8f0ff', 1.9, [10, 22, 12]], hemi: ['#e8f0ff', '#44566a', 1.05] } },
  4: { sky: ['#2a2250', '#9a5a7a', '#f0b080'], sun: { dir: [-0.4, 0.15, -1], color: '#ffc890', r: 0.06 }, ridge: { color: '#5a3a5a', snow: '#ffd8c0', n: 3, amp: 28 }, fog: ['#d09a80', 0.006], light: { sun: ['#ffb87a', 1.9, [-12, 12, 10]], hemi: ['#ffd0a8', '#4a3a48', 1.1] } },
  5: { sky: ['#2a70c0', '#80c0f0', '#e8f4ff'], sun: { dir: [0.1, 0.8, -1], color: '#ffffff', r: 0.04 }, ridge: { color: '#4a7a52', snow: '#ffffff', n: 3, amp: 30 }, fog: ['#e0eef8', 0.003], light: { sun: ['#fff8d8', 2.4, [8, 26, 14]], hemi: ['#f4fbff', '#456a50', 1.05] } },
  6: { sky: ['#4a86c8', '#b8d8f0', '#fff8e8'], sun: { dir: [0.2, 0.7, -1], color: '#ffffff' }, ridge: { color: '#9a8a7a', snow: '#ffffff', n: 3, amp: 26 }, fog: ['#f4f0e0', 0.005], light: { sun: ['#fffbe8', 2.6, [10, 24, 12]], hemi: ['#ffffff', '#7a7a70', 1.1] } },
  7: { sky: ['#5a7aa0', '#c8c0b0', '#f0d8b0'], sun: { dir: [-0.3, 0.4, -1], color: '#ffe8c0' }, ridge: { color: '#7a6a5a', snow: '#f0e0d0', n: 3, amp: 30 }, fog: ['#e0cfb0', 0.007], light: { sun: ['#ffe0b0', 2.1, [-12, 18, 14]], hemi: ['#fff0d8', '#5a5048', 1.0] } },
  8: { sky: ['#2a7a8a', '#90d0c0', '#f0fff0'], sun: { dir: [0.3, 0.55, -1], color: '#f8ffe8' }, ridge: { color: '#3a7a52', snow: '#d8f0e0', n: 4, amp: 34 }, fog: ['#d8f0e0', 0.006], light: { sun: ['#f4ffe0', 2.0, [12, 22, 12]], hemi: ['#e8fff4', '#3a5a48', 1.05] } },
  9: { sky: ['#2a1a5a', '#d4584a', '#ffb868'], sun: { dir: [-0.5, 0.12, -1], color: '#ffc080', r: 0.07 }, ridge: { color: '#5a3a4a', snow: '#ffd8c0', n: 4, amp: 36 }, fog: ['#e0905a', 0.006], light: { sun: ['#ff9a5a', 2.2, [-14, 9, 8]], hemi: ['#ffb890', '#403048', 1.0] } },
  10: { sky: ['#1a1a5a', '#a0507a', '#ffc080'], sun: { dir: [0.1, 0.18, -1], color: '#ffd8a0', r: 0.075 }, ridge: { color: '#4a2a5a', snow: '#ffd2c2', n: 4, amp: 38 }, stars: 0.3, fog: ['#c07a7a', 0.006], light: { sun: ['#ffc080', 2.2, [-10, 14, 12]], hemi: ['#ffd0b0', '#3a2a48', 1.0] } }
};

/** Tres niveles escalonados con escaleras (plaza, santuario…). */
const tiers3 = (K, topKind, sideKind) => {
  K.cutaway(0, 5.2, 26.6, 15.8);
  K.terrace(0, 5.2, 26, 15.6, { top: topKind, side: sideKind, id: 'p0' });
  K.terrace(0, -6, 22, 7.4, { y: 1.2, h: 2.2, top: topKind, side: sideKind, id: 'p1' });
  K.terrace(0, -13.6, 18, 8.2, { y: 2.4, h: 3.4, top: topKind, side: sideKind, id: 'p2' });
  K.stairs(0, -1.6, -3.4, 0, 1.2, 4, 4); K.stairs(0, -8.6, -10.4, 1.2, 2.4, 4, 4);
};
const TIER_SLOTS = [[-5.5, 9], [5.5, 9], [-6, 3.5], [6, 3.5], [-6, -3.8], [6, -3.8], [-5.5, -12.2], [5.5, -12.2], [-3.8, -15.6], [3.8, -15.6]];

export const WORLD1_ZONES = {
  1: {
    name: 'Plaza Ceremonial de Vilcabamba',
    puzzle: { type: 'gate', z: -6.2, span: [-11, 11] },
    spawn: [0, 10.5], slots: TIER_SLOTS,
    npcs: [{ id: 'w1z1_a', entityId: 'npc_chasqui', name: 'Chasqui de Vilcabamba', x: 0, z: 7.4, dialog: '¡Bienvenido a Vilcabamba, la capital de la resistencia! Aquí contamos todo con quipus: cada nudo vale una cantidad.' }],
    build(K) {
      K.atmosphere(ATMOS[1]);
      tiers3(K, 'stone', 'stone');
      K.terrace(0, 5.2, 11, 15.6, { y: 0.04, h: 0.25, top: 'sun', id: 'alfombra' });
      K.gate(0, -17.3, 5.2, 4.6);
      K.b._buildIntihuatanaAltar(0, 2.4, -14.8);
      K.banner(-10, 9, { color: '#991b1b', trim: '#fbbf24' }); K.banner(10, 9, { color: '#991b1b', trim: '#fbbf24' });
      K.torches([[-3.2, -17], [3.2, -17], [-9, 3], [9, 3]]);
      K.llama(-9, 6.5, 0.5); K.llama(9, 8, -0.8);
      around(K, 'quenua', [[-12, 11], [12, 11], [-12, 2], [12, 2]], 1.1);
      K.grass(60, [-12.5, 12.5, -2.5, 13], '#86b04a'); K.flowers(40, [-12.5, 12.5, -2.5, 13]);
      K.decals(46, [-12.5, 12.5, -17.5, 13], ['#6d7a4a', '#5a5248', '#8a7e6c', '#4f5d3c'], { opacity: 0.5 });
      K.rubble(60, [-12.5, 12.5, -17.5, 13], 'stone');
    }
  },
  2: {
    name: 'Colcas del Tambo Real',
    puzzle: { type: 'bridge', z: -6.6, water: '#4aa0c8' },
    spawn: [0, 11], slots: cols([9.5, 5, 0.5, -3, -10.4], [4.5, 5, 5, 5, 4]),
    npcs: [{ id: 'w1z2_a', entityId: 'npc_chasqui', name: 'Administrador del Tambo', x: -2.2, z: 7.2, dialog: 'En las colcas se guarda el maíz del Inca. Cada colca guarda la misma cantidad: ¡multiplicar es contar más rápido!' }],
    build(K) {
      K.atmosphere(ATMOS[2]);
      base(K, 'dirt', 'mud');
      K.terrace(0, -3, 5.6, 31, { y: 0.05, h: 0.25, top: 'cobble', id: 'camino' });
      for (const sx of [-1, 1]) for (const z of [9, 3.5, -1.5]) K.hut(sx * 9.6, z, { r: 1.25, h: 1.9, wall: 'adobe', roof: '#c4a24a' });
      for (const sx of [-1, 1]) for (const z of [-12.5]) K.hut(sx * 9.6, z, { r: 1.25, h: 1.9, wall: 'adobe', roof: '#c4a24a' });
      K.kancha(0, -15.8, 12, 3.8, { h: 2.8, wall: 'adobe' });
      for (let i = 0; i < 6; i++) K.box(-3.8 + (i % 3) * 0.9, 0, -12.6 + Math.floor(i / 3) * 0.8, 0.7, 0.55, 0.6, 'adobe', { round: true });
      K.quipuPost(-7.2, 6.5, { rotY: 0.4 }); K.quipuPost(7.2, 6.5, { rotY: -0.4 });
      K.banner(-6.5, -13.5, { color: '#b45309' }); K.banner(6.5, -13.5, { color: '#b45309' });
      K.llama(11.4, 11, -2.2); K.llama(-11.4, 11, 2.2);
      around(K, 'quenua', [[-12.2, 11], [12.2, 11]], 1.1);
      K.grass(60, [-12.5, 12.5, -18, 12], '#a8a456'); K.torches([[-3, 11], [3, 11]]);
      K.decals(40, [-12.5, 12.5, -18, 12], ['#7a6a44', '#a08a58', '#6a5a3a'], { opacity: 0.5 });
    }
  },
  3: {
    name: 'Puente Colgante del Apurímac',
    puzzle: { type: 'gate', z: -14.0 },
    spawn: [0, 11], slots: [[-5, 9.5], [5, 9.5], [0, 5.4], [0, -3.5], [-5, -11], [5, -11], [-9, -17.2], [-3, -17.2], [3, -17.2], [9, -17.2]],
    npcs: [{ id: 'w1z3_a', entityId: 'npc_chasqui', name: 'Guardia del Puente', x: -6.5, z: 7, dialog: 'Este puente se renueva cada año con sogas de ichu. Para tejerlo se necesitan cientos de cuerdas: ¡a contar bien!' }],
    build(K) {
      K.atmosphere(ATMOS[3]);
      K.terrace(0, 7.75, 26, 10.5, { top: 'meadow', side: 'rock', h: 18, id: 'cliffA' });
      K.terrace(0, -14.25, 26, 9.5, { top: 'meadow', side: 'rock', h: 18, id: 'cliffB' });
      K.water(0, -3.5, 70, 70, { y: -16, color: '#2a6a88', flow: 0.1 });
      K.cloudSea(-8, '#ffffff', 0.5);
      K.b._buildSuspensionBridge(0, 0, 3.0, -10.0, 3.8);
      for (const z of [3.8, -10.8]) for (const sx of [-1, 1]) { K.box(sx * 2.6, 0, z, 1.8, 2.2, 1.8, 'stone', { round: true }); K.block(sx * 2.6, z, 2, 2); }
      for (const sx of [-1, 1]) K.box(sx * 17.5, -16, -3, 8, 28, 44, 'rock', { cast: false });
      K.cairn(-10.5, 8); K.cairn(10.5, -16.8); K.boulder(-11, 4.5, 1.2); K.boulder(11, 9.5, 1.3);
      K.banner(-10, 11, { color: '#991b1b' }); K.banner(10, 11, { color: '#991b1b' });
      K.torches([[-8, -12], [8, -12]]); K.grass(70, [-12.5, 12.5, -19, 12.5], '#9ab35a');
    }
  },
  4: {
    name: 'Sala de los Quipucamayocs',
    puzzle: { type: 'gate', z: -6.8, wall: 'adobe' },
    spawn: [0, 11], slots: cols([9.5, 5, 0.5, -4, -9.8], [5, 6, 6, 6, 5]),
    npcs: [{ id: 'w1z4_a', entityId: 'npc_amauta', name: 'Gran Quipucamayoc', x: -2.8, z: 6.8, dialog: 'Un nudo simple vale una unidad; un nudo largo, más. Según su lugar en la cuerda, cada nudo vale unidades, decenas o centenas.' }],
    build(K) {
      K.atmosphere(ATMOS[4]);
      base(K, 'wood', 'adobe');
      K.terrace(0, -2, 9, 26, { y: 0.04, h: 0.2, top: 'adobe', id: 'alfombra' });
      K.wall(-12.4, -3, 27, { axis: 'z', h: 3.6, thick: 1.4, kind: 'adobe' }); K.wall(12.4, -3, 27, { axis: 'z', h: 3.6, thick: 1.4, kind: 'adobe' });
      for (let i = 0; i < 4; i++) { K.quipuPost(-10.6, 8 - i * 6, { rotY: Math.PI / 2 }); K.quipuPost(10.6, 8 - i * 6, { rotY: -Math.PI / 2 }); }
      K.box(0, 0, 0.5, 2.6, 0.9, 6.0, 'wood', { round: true }); K.block(0, 0.5, 3, 6.4);
      K.wall(0, -16.8, 24, { h: 3.4, thick: 1.4, kind: 'adobe' });
      for (const sx of [-1, 1]) for (const z of [8, -12]) K.pillars(sx * 7.6, z, 1, 1, { h: 3.2, kind: 'stone', w: 0.9 });
      K.torches([[-3.2, 9], [3.2, 9], [-3.2, -14], [3.2, -14]]);
      K.banner(-8.5, -14, { color: '#7c2d12' }); K.banner(8.5, -14, { color: '#7c2d12' });
      K.decals(26, [-12.5, 12.5, -17.5, 12.5], ['#5a2a14', '#7a3a1c', '#4a2210'], { r: [1.2, 3], opacity: 0.35 });
    }
  },
  5: {
    name: 'Terrazas Circulares de Moray',
    puzzle: { type: 'bridge', z: -5.2, water: '#3aa0c8' },
    spawn: [0, 11], slots: [[-5, 9.5], [5, 9.5], [-6, 5], [6, 5], [-6.5, 0.8], [6.5, 0.8], [-8.5, -9.5], [8.5, -9.5], [-8.5, -13.5], [8.5, -13.5]],
    npcs: [{ id: 'w1z5_a', entityId: 'npc_amauta', name: 'Amauta de los Cultivos', x: 0, z: 6.8, dialog: 'Estas terrazas en círculo son un laboratorio de cultivos. Cada anillo se riega en partes iguales: ¡las fracciones nos ayudan a repartir!' }],
    build(K) {
      K.atmosphere(ATMOS[5]);
      base(K, 'meadow', 'dirt');
      for (let i = 0; i < 4; i++) K.mound(0, -14.8, 5.3 - i * 1.1, 0.55, i * 0.55, i);
      K.block(0, -14.8, 10.6, 10.6);
      K.sunDisc(0, 5.8, -19.4, 1.7);
      K.crops(-10.8, 4, 3, 7, { rows: 5, color: '#79b63f', h: 0.7 }); K.crops(10.8, 4, 3, 7, { rows: 5, color: '#79b63f', h: 0.7 });
      K.torches([[-9, -1], [9, -1]]); K.banner(-11, 10, { color: '#15803d' }); K.banner(11, 10, { color: '#15803d' });
      K.llama(-9.5, 8, 0.4); K.llama(9.5, 9, -0.4);
      around(K, 'quenua', [[-12, -6], [12, -6], [-12, 11], [12, 11]], 1.1);
      K.flowers(50, [-12.5, 12.5, -18, 12.5]);
    }
  },
  6: {
    name: 'Salineras de Maras',
    puzzle: { type: 'bridge', z: -6.8, water: '#f3d9d9' },
    spawn: [0, 11], slots: cols([9.5, 5, 0.5, -3.5, -10.6], [5, 5.5, 5.5, 5.5, 4.5]),
    npcs: [{ id: 'w1z6_a', entityId: 'npc_chasqui', name: 'Maestro Salinero', x: -2.8, z: 7, dialog: 'El agua salada se evapora y deja sal blanca. Cada poza da la misma cantidad: ¡suma y multiplica para saber cuánta sal hay!' }],
    build(K) {
      K.atmosphere(ATMOS[6]);
      base(K, 'white', 'rock');
      const cols6 = ['#e8c8c8', '#c4dde6', '#ead3b0', '#d4e2c8'];
      let k = 0;
      for (const sx of [-1, 1]) for (const z of [9, 5, 1, -3, -11.5, -15]) { K.water(sx * 10.6, z, 3.8, 3.2, { y: 0.07, color: cols6[k++ % 4], flow: 0.0, opacity: 0.95 }); K.box(sx * 10.6, 0, z, 4.3, 0.05, 3.7, 'stone', { cast: false }); }
      [[-3.2, -13.5], [3.2, -13.5], [0, 2.6]].forEach(([x, z]) => K.free(x, z, 2.2) && K.boulder(x, z, 1.0, { kind: 'white', y: 0 }));
      K.hut(-11.5, -17, { r: 1.2 }); K.hut(11.5, -17, { r: 1.2 });
      K.banner(-6.8, 11, { color: '#0f766e' }); K.banner(6.8, 11, { color: '#0f766e' });
      K.llama(-8.5, 9.8, 0.4); K.torches([[-3, -15], [3, -15]]);
      K.decals(40, [-12.5, 12.5, -18, 12], ['#e9dede', '#d9e6ea', '#f3ead8'], { opacity: 0.6 });
      K.rubble(60, [-12.5, 12.5, -18, 12], 'white', { scale: [0.6, 1.8] });
      K.particles({ color: '#ffffff', count: 40, mode: 'float', additive: true, size: 0.16, area: [24, 4, 28], cy: 0.4 });
    }
  },
  7: {
    name: 'Cantera de Cachiccata',
    puzzle: { type: 'gate', z: -8.6, span: [-12, 12], wall: 'granite' },
    spawn: [0, 10.5], slots: [[-5.5, 9], [5.5, 9], [-6, 3.5], [6, 3.5], [-6, -4.8], [6, -4.8], [-6, -12.3], [6, -12.3], [-6, -15.8], [6, -15.8]],
    npcs: [{ id: 'w1z7_a', entityId: 'npc_amauta', name: 'Maestro Cantero', x: 0, z: 7.4, dialog: 'De esta cantera salen los bloques de los templos. Un bloque grande pesa cientos de kilos: ¡hay que sumar y restar con cuidado!' }],
    build(K) {
      K.atmosphere(ATMOS[7]);
      K.cutaway(0, 5.2, 26.6, 15.8);
      K.terrace(0, 5.2, 26, 15.6, { top: 'rock', side: 'stone', id: 'p0' });
      K.terrace(0, -10, 24, 15.4, { y: 1.2, h: 2.2, top: 'rock', side: 'stone', id: 'p1' });
      K.stairs(0, -1.6, -3.4, 0, 1.2, 4, 4);
      [[-11, -3.5, 3.4, 1.8, 2.4], [11, -4, 3, 2, 2.6], [-10.5, -12.5, 3.6, 2, 2.2], [10.5, -13, 3.2, 1.8, 2.4], [0, -16.4, 5, 1.6, 2.2]].forEach(([x, z, w, h, d]) => { K.box(x, 1.2, z, w, h, d, 'granite', { round: true }); K.block(x, z, w + 0.2, d + 0.2); });
      for (const sx of [-1, 1]) { K.box(sx * 9, 0, 8, 0.3, 4.6, 0.3, 'wood'); K.box(sx * 9, 4.4, 8, 3.2, 0.25, 0.25, 'wood'); K.block(sx * 9, 8, 0.8, 0.8); }
      [[-11.5, 10], [11.5, 6], [-11.8, 1.5]].forEach(([x, z]) => K.boulder(x, z, 1.3, { kind: 'granite' }));
      K.banner(-4.4, -17, { color: '#92400e', y: 1.2 }); K.banner(4.4, -17, { color: '#92400e', y: 1.2 });
      K.torches([[-3, 11], [3, 11]]);
      // Paredes cortadas de la cantera, vetas y escombros
      K.box(0, -1, -19.7, 27, 3.6, 2.8, 'granite', { cast: false }); K.box(0, 2.6, -19.7, 27, 3.2, 2.6, 'rock', { cast: false }); K.box(0, 5.8, -19.8, 27, 2.6, 2.4, 'granite', { cast: false });
      for (const sx of [-1, 1]) { K.box(sx * 14.3, -1, -4, 3.2, 4.4, 30, 'rock', { cast: false }); K.box(sx * 14.6, 3.4, -4, 3.0, 4.6, 30, 'granite', { cast: false }); }
      K.decals(90, [-12.5, 12.5, -17.5, 13], ['#4a4036', '#6a5a48', '#8a7860', '#5a4a3a', '#a09078'], { r: [0.5, 1.7], opacity: 0.42 });
      K.rubble(170, [-12.5, 12.5, -17.5, 13], 'granite', { scale: [0.6, 2.2] });
      for (const [x, z, ry] of [[-9, -9.8, 0.3], [9.5, -6.4, -0.4]]) { const b = K.box(x, 1.2, z, 4.4, 0.7, 1.1, 'granite', { round: true, rotY: ry }); K.block(x, z, 4.4, 2.4); }
      for (let i = 0; i < 5; i++) K.box(-11 + i * 0.28, 1.2 + i * 0.22, -16.3, 0.7, 0.22, 3.8, 'wood', { rotY: 0.04 * i });
      K.particles({ color: '#d8c8a8', count: 70, mode: 'float', size: 0.2, area: [24, 4, 28], cy: 0.4 });
    }
  },
  8: {
    name: 'Templo del Agua de Tipón',
    puzzle: { type: 'gate', z: -5.2, span: [-11, 11] },
    spawn: [0, 10.5], slots: [[-5.5, 9], [5.5, 9], [-6, 4.5], [6, 4.5], [-6, -2.3], [6, -2.3], [-5, -10.5], [5, -10.5], [-3, -16.5], [3, -16.5]],
    npcs: [{ id: 'w1z8_a', entityId: 'npc_amauta', name: 'Ingeniero Hidráulico Inca', x: 0, z: 7.4, dialog: 'Los canales de Tipón reparten el agua en partes iguales. Si un canal se divide en cuatro, cada parte es 1/4: ¡las fracciones fluyen!' }],
    build(K) {
      K.atmosphere(ATMOS[8]);
      K.cutaway(0, 6.5, 26.6, 13.6);
      K.terrace(0, 6.5, 26, 13, { top: 'moss', side: 'stone', id: 'p0' });
      K.terrace(0, -3.5, 22, 7, { y: 1.0, h: 2.0, top: 'moss', side: 'stone', id: 'p1' });
      K.terrace(0, -10.5, 18, 7, { y: 2.0, h: 3.0, top: 'moss', side: 'stone', id: 'p2' });
      K.terrace(0, -16.5, 14, 5, { y: 3.0, h: 4.0, top: 'moss', side: 'stone', id: 'p3' });
      K.stairs(0, 0.9, -0.9, 0, 1.0, 4, 3); K.stairs(0, -6.1, -7.9, 1.0, 2.0, 4, 3); K.stairs(0, -13.1, -14.9, 2.0, 3.0, 4, 3);
      for (const sx of [-1, 1]) {
        K.water(sx * 3.4, 6.5, 0.9, 12, { y: 0.07, color: '#5ac0e0', flow: 0.18 });
        K.water(sx * 3.4, -3.5, 0.9, 6, { y: 1.07, color: '#5ac0e0', flow: 0.18 });
        K.water(sx * 3.4, -10.5, 0.9, 6, { y: 2.07, color: '#5ac0e0', flow: 0.18 });
        K.fountain(sx * 9.4, 6.5, { r: 1.3 }); K.fountain(sx * 8.6, -3.5, { r: 1.2 }); K.fountain(sx * 7.4, -10.5, { r: 1.1 });
      }
      K.fountain(0, -17.4, { r: 1.5 });
      around(K, 'blossom', [[-12, 11.5], [12, 11.5]], 1.1, { color: '#f9a8d4' });
      K.cloudSea(-5, '#e8fff4', 0.5); K.flowers(40, [-12.5, 12.5, -3, 12.5], ['#f472b6', '#c084fc', '#fde047']);
    }
  },
  9: {
    name: 'Fortaleza de Sacsayhuamán',
    puzzle: { type: 'gate', z: -7.0, wh: 2.0 },
    spawn: [0, 11], slots: cols([9.5, 5, 0.5, -4, -10.6], [5, 6, 6, 6, 5.5]),
    npcs: [{ id: 'w1z9_a', entityId: 'npc_chasqui', name: 'Guardián de la Fortaleza', x: 0, z: 7, dialog: 'Los tres muros zigzagueantes de Sacsayhuamán tienen piedras enormes. ¡Cuenta las piedras de cada muro y súmalas!' }],
    build(K) {
      K.atmosphere(ATMOS[9]);
      base(K, 'stone', 'stone');
      for (let i = 0; i < 6; i++) {
        const x0 = -13 + i * 4.33, z = i % 2 ? -14.6 : -17.2;
        K.wall(x0 + 2.17, z, 4.33, { axis: 'x', h: 4.2, thick: 1.6, kind: 'stone', y: 0 });
        if (i > 0) K.wall(x0, -15.9, 2.8, { axis: 'z', h: 4.2, thick: 1.6, kind: 'stone', y: 0 });
      }
      K.chullpa(-11.6, -2.5, { h: 6, r: 1.8, kind: 'stone' }); K.chullpa(11.6, -2.5, { h: 6, r: 1.8, kind: 'stone' });
      [[-10, 10], [10, 10]].forEach(([x, z]) => K.banner(x, z, { color: '#991b1b', trim: '#fbbf24' }));
      K.torches([[-3.2, -12.8], [3.2, -12.8], [-9, 3], [9, 3]]);
      K.llama(-9.5, 8, 0.5); K.llama(9.5, 8.5, -0.5); K.cairn(-11, -9); K.cairn(11, -9);
      K.decals(60, [-12.5, 12.5, -14, 13], ['#5a5048', '#7a6e60', '#4a4238', '#8a7a66'], { opacity: 0.5 });
      K.rubble(90, [-12.5, 12.5, -14, 13], 'stone');
      K.particles({ color: '#ffb36a', count: 60, mode: 'rise', additive: true, size: 0.16, area: [24, 7, 30], speed: 0.5 });
    }
  },
  10: {
    name: 'Santuario del Intihuatana',
    puzzle: { type: 'gate', z: -5.2, span: [-10, 10] },
    spawn: [0, 10.5], slots: [[-5.5, 9], [5.5, 9], [-6, 4.5], [6, 4.5], [-6, -2.3], [6, -2.3], [-5, -10.5], [5, -10.5], [-3, -16.5], [3, -16.5]],
    npcs: [{ id: 'w1z10_a', entityId: 'npc_amauta', name: 'Sumo Sacerdote del Inti', x: 0, z: 7.4, dialog: 'El Intihuatana "ata" al Sol. Este es el último santuario antes del gran desafío: ¡demuestra que dominas los números!' }],
    build(K) {
      K.atmosphere(ATMOS[10]);
      K.cutaway(0, 6.5, 26.6, 13.6);
      K.terrace(0, 6.5, 26, 13, { top: 'sun', side: 'stone', id: 'p0' });
      K.terrace(0, -3.5, 20, 7, { y: 1.2, h: 2.2, top: 'sun', side: 'stone', id: 'p1' });
      K.terrace(0, -10.5, 16, 7, { y: 2.4, h: 3.4, top: 'sun', side: 'stone', id: 'p2' });
      K.terrace(0, -16.5, 12, 5, { y: 3.6, h: 4.6, top: 'sun', side: 'gold', id: 'p3' });
      K.stairs(0, 0.9, -0.9, 0, 1.2, 4, 4); K.stairs(0, -6.1, -7.9, 1.2, 2.4, 4, 4); K.stairs(0, -13.1, -14.9, 2.4, 3.6, 4, 4);
      K.b._buildIntihuatanaAltar(0, 3.6, -17.6);
      K.sunDisc(0, 9, -19.6, 2.8);
      K.pillars(0, 9.5, 2, 20, { h: 3.6, kind: 'gold', w: 1.1 });
      K.torches([[-4, 11], [4, 11], [-8, -10.5], [8, -10.5]]);
      [[-10.5, 4], [10.5, 4]].forEach(([x, z]) => K.banner(x, z, { color: '#b45309', trim: '#fbbf24' }));
      K.decals(70, [-12.5, 12.5, -17.5, 13], ['#c9a43a', '#a8832a', '#e8c456', '#8a6a24'], { r: [0.8, 2.4], opacity: 0.45 });
      K.rubble(40, [-12.5, 12.5, -17.5, 13], 'gold', { scale: [0.5, 1.2] });
      K.cloudSea(-5, '#ffb4c8', 0.5);
      K.particles({ color: '#ffb36a', count: 80, mode: 'rise', additive: true, size: 0.18, area: [26, 9, 30], speed: 0.6 });
    }
  }
};
