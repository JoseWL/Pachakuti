/** Piezas visibles del equipo: cada objeto de la tienda (item_code) dibuja algo sobre el héroe. */
import * as THREE from 'three';

let equipped = [];
export const setHeroEquipment = (codes) => { equipped = [...codes]; };
export const getHeroEquipment = () => equipped;
export const equippedCodes = (inventory) => inventory.filter((i) => i.is_equipped).map((i) => i.item_code);

const mat = (color, metalness = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness: metalness ? 0.3 : 0.85, ...extra });
const gold = () => mat(0xfbbf24, 0.75, { emissive: 0x7a4a00, emissiveIntensity: 0.35 });
const wood = () => mat(0x78350f);
const leather = () => mat(0x5b3416);

function add(parent, geo, material, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0], scale) {
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  if (scale) mesh.scale.set(...scale);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}
const cyl = (top, bottom, h, n = 16, open = false) => new THREE.CylinderGeometry(top, bottom, h, n, 1, open);
const ball = (r) => new THREE.SphereGeometry(r, 16, 12);
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const ring = (r, t) => new THREE.TorusGeometry(r, t, 8, 24).rotateX(Math.PI / 2);
const dome = (r) => new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);
const Q = Math.PI / 2;

// Cada pieza recibe las partes del héroe (parts) y un grupo nuevo por parte (g)
const PIECES = {
  // Armas: reemplazan a la de la mano derecha (mano en y = -0.38)
  WPN_HUARACA: ({ weapon: g }) => {
    add(g, cyl(0.016, 0.016, 0.5, 6), mat(0xe7d3a7), [0, -0.6, 0.05]);
    add(g, ball(0.1), mat(0x9ca3af), [0, -0.86, 0.05]);
    add(g, ring(0.11, 0.022), mat(0xb91c1c), [0, -0.86, 0.05]);
  },
  WPN_LANZA_VITCOS: ({ weapon: g }) => {
    add(g, cyl(0.035, 0.035, 1.7, 8), wood(), [0, -0.05, 0.14]);
    add(g, new THREE.ConeGeometry(0.11, 0.36, 4), mat(0xd08b45, 0.8), [0, 0.98, 0.14]);
    add(g, ring(0.07, 0.035), mat(0xdc2626), [0, 0.76, 0.14]);
  },
  WPN_CHAMPI_SOLAR: ({ weapon: g }) => {
    add(g, cyl(0.04, 0.04, 1.15, 8), wood(), [0, -0.38, 0.26], [Q, 0, 0]);
    add(g, ball(0.17), gold(), [0, -0.38, 0.84]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      add(g, new THREE.ConeGeometry(0.06, 0.22, 6), gold(), [Math.cos(a) * 0.22, -0.38 + Math.sin(a) * 0.22, 0.84], [0, 0, a - Q]);
    }
  },
  // Armaduras: sobre el unku
  ARM_UNKU_CARMESI: () => {},
  ARM_PECHERA_ALGODON: ({ torso: g }) => {
    const cotton = mat(0xf1e4c3);
    add(g, cyl(0.29, 0.34, 0.46), cotton, [0, 0.06, 0], [0, 0, 0], [1, 1, 0.76]);
    for (const y of [-0.08, 0.06, 0.2]) add(g, ring(0.318, 0.014), leather(), [0, y, 0], [0, 0, 0], [1, 1, 0.76]);
  },
  ARM_UNKU_TOCAPU: ({ torso: g }) => {
    add(g, cyl(0.29, 0.38, 0.66), gold(), [0, -0.02, 0], [0, 0, 0], [1, 1, 0.73]);
    const colors = [0xb91c1c, 0x1d4ed8, 0x15803d];
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const r = 0.335 + row * 0.022;
        add(g, box(0.1, 0.1, 0.02), mat(colors[(i + row) % 3]), [Math.sin(a) * r, -0.08 - row * 0.14, Math.cos(a) * r * 0.73], [0, a, 0]);
      }
    }
  },
  // Cabeza (pivote en el cuello; la coronilla queda hacia y = 0.45)
  HEAD_CHULLO: ({ head: g }) => {
    add(g, new THREE.ConeGeometry(0.27, 0.36, 18), mat(0xb45309), [0, 0.57, -0.02]);
    add(g, ring(0.255, 0.04), mat(0x0f766e), [0, 0.42, -0.02]);
    add(g, ball(0.07), mat(0xfef3c7), [0, 0.77, -0.02]);
    for (const s of [-1, 1]) add(g, new THREE.ConeGeometry(0.1, 0.28, 8), mat(0xb45309), [0.25 * s, 0.25, 0], [Math.PI, 0, 0]);
  },
  HEAD_CASCO_BRONCE: ({ head: g }) => {
    const bronze = mat(0xc27c3a, 0.8);
    add(g, dome(0.29), bronze, [0, 0.33, -0.02]);
    add(g, ring(0.29, 0.035), wood(), [0, 0.34, -0.02]);
    add(g, box(0.06, 0.2, 0.42), mat(0xdc2626), [0, 0.67, -0.04]);
  },
  HEAD_MASCAIPACHA: ({ head: g }) => {
    add(g, cyl(0.29, 0.25, 0.14, 20, true), mat(0xfbbf24, 0.7, { side: THREE.DoubleSide }), [0, 0.47, 0]);
    for (let i = -4; i <= 4; i++) add(g, box(0.035, 0.13, 0.03), mat(0xdc2626), [i * 0.044, 0.37, 0.27 - Math.abs(i) * 0.012]);
    for (const [x, c] of [[-0.13, 0x22c55e], [0, 0xf8fafc], [0.13, 0x22c55e]]) {
      add(g, new THREE.CapsuleGeometry(0.045, 0.3, 4, 8), mat(c), [x, 0.74, 0], [0, 0, -x * 1.6], [1, 1, 0.4]);
    }
  },
  // Escudos (brazo izquierdo)
  SHD_MADERA: ({ armL: g }) => {
    add(g, box(0.08, 0.5, 0.44), wood(), [-0.17, -0.3, 0.06]);
    add(g, box(0.09, 0.1, 0.45), mat(0xdc2626), [-0.17, -0.3, 0.06]);
    add(g, box(0.095, 0.51, 0.08), mat(0xfacc15), [-0.17, -0.3, 0.06]);
  },
  SHD_SOLAR: ({ armL: g }) => {
    add(g, cyl(0.34, 0.34, 0.07, 24), gold(), [-0.18, -0.28, 0.06], [0, 0, Q]);
    add(g, ball(0.11), mat(0xb91c1c), [-0.22, -0.28, 0.06], [0, 0, 0], [0.5, 1, 1]);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      add(g, new THREE.ConeGeometry(0.045, 0.14, 4), gold(), [-0.18, -0.28 + Math.cos(a) * 0.39, 0.06 + Math.sin(a) * 0.39], [a, 0, 0]);
    }
  },
  // Mantos (sustituyen la capa)
  CAPE_ALPACA: ({ torso: g }) => {
    const cloth = mat(0xf5e9d0, 0, { side: THREE.DoubleSide });
    add(g, new THREE.CylinderGeometry(0.29, 0.56, 1.08, 20, 1, true, Math.PI * 0.55, Math.PI * 0.9), cloth, [0, -0.2, -0.06]);
    for (const [y, r] of [[-0.4, 0.487], [-0.62, 0.545]]) {
      add(g, new THREE.CylinderGeometry(r - 0.015, r + 0.01, 0.09, 20, 1, true, Math.PI * 0.55, Math.PI * 0.9),
        mat(0x92400e, 0, { side: THREE.DoubleSide }), [0, y, -0.065]);
    }
  },
  CAPE_PLUMAS: ({ torso: g }) => {
    const colors = [0xdc2626, 0xfacc15, 0x16a34a, 0x2563eb];
    colors.forEach((color, row) => {
      const r = 0.31 + row * 0.08;
      for (let i = 0; i <= 8; i++) {
        const a = Math.PI * 0.62 + (i / 8) * Math.PI * 0.76;
        add(g, new THREE.ConeGeometry(0.085, 0.36, 4), mat(color), [Math.sin(a) * r, 0.14 - row * 0.24, Math.cos(a) * r - 0.04], [Math.PI, a, 0], [1, 1, 0.4]);
      }
    });
  },
  // Ojotas
  FEET_CUERO: ({ legs }) => legs.forEach((g) => {
    add(g, box(0.24, 0.06, 0.34), leather(), [0, -0.5, 0.06]);
    for (const y of [-0.4, -0.3]) add(g, ring(0.105, 0.022), leather(), [0, y, 0]);
  }),
  FEET_ORO: ({ legs }) => legs.forEach((g) => {
    add(g, box(0.25, 0.07, 0.35), gold(), [0, -0.5, 0.06]);
    add(g, cyl(0.12, 0.115, 0.17, 16, true), mat(0xfbbf24, 0.75, { side: THREE.DoubleSide }), [0, -0.33, 0]);
    add(g, ball(0.045), mat(0x22c55e), [0, -0.33, 0.125]);
  }),
  // Reliquias
  REL_QUIPU_INICIADO: ({ torso: g }) => {
    add(g, cyl(0.016, 0.016, 0.24, 6), mat(0xfef3c7), [-0.17, -0.16, 0.27], [0, 0, Q]);
    [0xef4444, 0x3b82f6, 0x22c55e].forEach((c, i) => add(g, cyl(0.014, 0.014, 0.24, 6), mat(c), [-0.25 + i * 0.08, -0.29, 0.28]));
  },
  REL_DISCO_INTI: ({ torso: g }) => {
    add(g, cyl(0.13, 0.13, 0.04, 24), gold(), [0, 0.08, 0.34], [Q, 0, 0]);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      add(g, new THREE.ConeGeometry(0.03, 0.11, 4), gold(), [Math.sin(a) * 0.18, 0.08 + Math.cos(a) * 0.18, 0.34], [0, 0, -a]);
    }
  }
};

/** Coloca las piezas sobre un héroe y devuelve los grupos creados (para quitarlos al cambiar). */
export function dressHero(parts, codes) {
  const groups = [];
  const part = (parent) => {
    const g = new THREE.Group();
    g.userData.gear = true;
    parent.add(g);
    groups.push(g);
    return g;
  };
  const stock = parts.weapon.children.filter((c) => !c.userData.gear);
  const has = (prefix) => codes.some((c) => c.startsWith(prefix) && PIECES[c]);
  // Lo equipado sustituye a la pieza de serie
  stock.forEach((child) => { child.visible = !has('WPN_'); });
  if (parts.headdress) parts.headdress.visible = !has('HEAD_');
  // La capa de serie también se retira con una armadura nueva, para que se vea de espaldas
  const newArmor = codes.some((c) => c.startsWith('ARM_') && c !== 'ARM_UNKU_CARMESI');
  if (parts.cape) parts.cape.visible = !has('CAPE_') && !newArmor;

  for (const code of codes) {
    PIECES[code]?.({
      get weapon() { return part(parts.weapon); },
      get torso() { return part(parts.torso); },
      get head() { return part(parts.head); },
      get armL() { return part(parts.armL); },
      get legs() { return parts.legs.map(part); }
    });
  }
  return groups;
}

export const PIECE_CODES = Object.keys(PIECES);
