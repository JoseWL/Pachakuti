/** Paisaje exterior de las zonas: valle, andenes lejanos y arboleda según el mundo. Solo decoración. */
import * as THREE from 'three';

const PALETTES = {
  1: { ground: '#4d6a38', wall: '#8d806a', tops: ['#7fa84a', '#c9a93c', '#5f9440'], tree: '#33602e', trees: 260, river: '#5aa6c8' },
  2: { ground: '#6f7c3c', wall: '#a08766', tops: ['#93b352', '#bd9448', '#7d9c42'], tree: '#547a33', trees: 200, river: '#62b0d0' },
  3: { ground: '#1d482b', wall: '#41603a', tops: ['#2f7a3a', '#43944a', '#24662f'], tree: '#1b5a30', trees: 700, river: '#3f9a8c' },
  4: { ground: '#80633f', wall: '#7c655a', tops: ['#b89d58', '#9a7b4b', '#a98a52'], tree: '#6b6d3a', trees: 120, river: '#7ab4d8' }
};
const BASE_Y = -12;

export function buildScenery(group, worldId, terraces, seeded) {
  const pal = PALETTES[worldId] || PALETTES[1];
  const R = seeded;
  // Huella jugable: el paisaje queda siempre fuera y por debajo de ella
  const box = { x0: -14, x1: 14, z0: -30, z1: 14 };
  for (const t of terraces) {
    box.x0 = Math.min(box.x0, t.x - t.width / 2);
    box.x1 = Math.max(box.x1, t.x + t.width / 2);
    box.z0 = Math.min(box.z0, t.z - t.depth / 2);
    box.z1 = Math.max(box.z1, t.z + t.depth / 2);
  }
  const cx = (box.x0 + box.x1) / 2;
  const cz = (box.z0 + box.z1) / 2;
  const outside = (x, z, margin) => x < box.x0 - margin || x > box.x1 + margin || z < box.z0 - margin || z > box.z1 + margin;

  const lambert = (color) => new THREE.MeshLambertMaterial({ color });
  const dummy = new THREE.Object3D();
  const instanced = (geo, items, material = lambert('#ffffff')) => {
    const mesh = new THREE.InstancedMesh(geo, material, items.length);
    items.forEach((it, i) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.rot || 0, 0);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, new THREE.Color(it.color));
    });
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  };

  // Fondo del valle con relieve suave y manchas de cultivo
  const floor = new THREE.PlaneGeometry(220, 220, 60, 60);
  floor.rotateX(-Math.PI / 2);
  const pos = floor.attributes.position;
  const colors = [];
  const base = new THREE.Color(pal.ground);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, Math.sin(x * 0.11) * Math.cos(z * 0.09) * 1.8);
    const c = base.clone().offsetHSL((R() - 0.5) * 0.04, 0, (R() - 0.5) * 0.12);
    colors.push(c.r, c.g, c.b);
  }
  floor.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  floor.computeVertexNormals();
  const ground = new THREE.Mesh(floor, new THREE.MeshLambertMaterial({ vertexColors: true }));
  ground.position.set(cx, BASE_Y, cz);
  group.add(ground);

  // Río serpenteante al lado izquierdo
  const riverX = box.x0 - 13;
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) =>
    new THREE.Vector3(riverX + Math.sin(i * 1.3) * 5, BASE_Y + 1.6, cz - 80 + i * 20)));
  const river = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 1.7, 6), lambert(pal.river));
  river.scale.y = 0.15;
  river.position.y = (BASE_Y + 1.9) * 0.85;
  group.add(river);

  // Cerros con andenes escalonados alrededor (nunca delante de la cámara)
  const walls = [];
  const tops = [];
  const trees = [];
  let placed = 0;
  for (let tries = 0; tries < 200 && placed < 20; tries++) {
    const radius = 4 + R() * 6;
    const x = cx + (R() - 0.5) * 110;
    const z = box.z1 - 4 - R() * 85;
    if (!outside(x, z, radius + 3) || Math.abs(x - riverX) < radius + 4) continue;
    placed++;
    const levels = 3 + Math.floor(R() * 3);
    const far = Math.min(1, Math.max(0, (cz - z) / 50));
    const step = 1.4 + far * 1.2;
    for (let i = 0; i < levels; i++) {
      const r = radius * (1 - i * 0.17);
      const y = BASE_Y + i * step + step / 2;
      walls.push({ x, y, z, sx: r, sy: step, sz: r * 0.8, color: pal.wall });
      tops.push({ x, y: y + step / 2 + 0.1, z, sx: r * 1.04, sy: 0.25, sz: r * 0.83, color: pal.tops[(placed + i) % 3] });
      for (let k = 0; k < 3; k++) {
        const a = R() * Math.PI * 2;
        const s = 0.35 + R() * 0.5;
        trees.push({ x: x + Math.cos(a) * r * 0.92, y: y + step / 2 + s * 0.8, z: z + Math.sin(a) * r * 0.74, sx: s, sy: s * 1.4, sz: s, color: pal.tree });
      }
    }
  }
  for (let i = 0; i < pal.trees; i++) {
    const x = cx + (R() - 0.5) * 130;
    const z = box.z1 + 6 - R() * 105;
    if (!outside(x, z, 2) || Math.abs(x - riverX) < 3) continue;
    const s = 0.5 + R() * 0.9;
    trees.push({ x, y: BASE_Y + s, z, sx: s, sy: s * 1.3, sz: s, color: pal.tree });
  }
  const tier = new THREE.CylinderGeometry(1, 1.06, 1, 18);
  instanced(tier, walls);
  instanced(tier.clone(), tops);
  instanced(new THREE.IcosahedronGeometry(1, 1), trees, new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }));
}
