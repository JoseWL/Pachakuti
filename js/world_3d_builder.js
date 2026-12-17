import * as THREE from 'three';
import { SpriteBillboard } from './sprite_billboard.js';
import { makeKit } from './zone_kit.js';
import { buildScenery } from './scenery.js';
import { rng } from './zone_kit.js';
import { getZoneSpec } from './zone_registry.js';

function createProceduralPBRMaterials() {
  const stoneCanvas = document.createElement('canvas');
  stoneCanvas.width = 256;
  stoneCanvas.height = 256;
  const ctx = stoneCanvas.getContext('2d');

  ctx.fillStyle = '#78716c';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 4;
  const cols = 4;
  const cellW = 256 / cols;
  const cellH = 256 / rows;

  for (let r = 0; r < rows; r++) {
    const offsetX = (r % 2) * (cellW * 0.45);
    for (let c = -1; c <= cols; c++) {
      const bx = c * cellW + offsetX;
      const by = r * cellH;
      const shade = 112 + ((r * 17 + c * 31) % 24);
      ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 10})`;
      ctx.fillRect(bx + 2, by + 2, cellW - 4, cellH - 4);

      ctx.strokeStyle = '#44403c';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx + 1, by + 1, cellW - 2, cellH - 2);
    }
  }

  const stoneTex = new THREE.CanvasTexture(stoneCanvas);
  stoneTex.wrapS = THREE.RepeatWrapping;
  stoneTex.wrapT = THREE.RepeatWrapping;
  stoneTex.repeat.set(4, 4);
  stoneTex.colorSpace = THREE.SRGBColorSpace;

  const incaStoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    bumpMap: stoneTex,
    bumpScale: 0.04,
    roughness: 0.85,
    metalness: 0.06
  });

  const goldStoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    color: 0xfef08a,
    emissive: 0x92400e,
    emissiveIntensity: 0.25,
    roughness: 0.4,
    metalness: 0.55
  });

  const earthCrustMat = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    roughness: 0.95,
    metalness: 0.02
  });

  const bedrockMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.92,
    metalness: 0.05
  });

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    roughness: 0.88,
    metalness: 0.04
  });

  return {
    incaStoneMat,
    goldStoneMat,
    earthCrustMat,
    bedrockMat,
    woodMat
  };
}

function createFloatingBadgeTexture(symbol, bgColor = '#1e293b', borderColor = '#facc15') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.arc(64, 64, 50, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 8;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(symbol, 64, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class World3DBuilder {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.worldGroup = new THREE.Group();
    this.worldGroup.name = 'vilcabamba_world_group';
    this.scene.add(this.worldGroup);

    this.stageGroup = new THREE.Group();
    this.stageGroup.name = 'vilcabamba_stage_nodes_group';
    this.scene.add(this.stageGroup);

    this.materials = createProceduralPBRMaterials();
    this.currentWorldId = 1;
    this.currentZoneNumber = 1;

    this.walkableMeshes = [];
    this.interactiveMarkers = [];
    this.npcMarkers = [];
    this.torchLights = [];
    this.npcEntities = [];
    this.stageNodes = [];
    this.floatingBadges = [];
    this.animatedProps = [];
    this.activeColliders = [];
    this.activeTerraces = [];
    this.activeStairs = [];
    this.extraUpdaters = [];
    this.zonePuzzleDefs = [];
  }



  /**
   * Construye el diorama 3D de la zona elegida a partir de su definición por datos
   * (zones_world1..4.js): terreno, piezas incas, cielo, luz, NPC y acertijo.
   */
  buildZoneGeometry(worldId = 1, zoneNumber = 1) {
    const w = Math.max(1, Math.min(4, Number(worldId) || 1));
    const z = Math.max(1, Math.min(10, Number(zoneNumber) || 1));
    const spec = getZoneSpec(w, z);
    if (!spec) throw new Error(`No existe la zona ${z} del mundo ${w}`);

    this.currentWorldId = w;
    this.currentZoneNumber = z;
    this.clearWorld();
    this.activeTerraces = [];
    this.activeStairs = [];
    this.activeColliders = [];
    this.zonePuzzleDefs = [];

    const K = makeKit(this, spec, w * 100 + z);
    spec.build(K);
    // Semilla propia: no altera la secuencia del decorado jugable
    buildScenery(this.worldGroup, w, this.activeTerraces, rng(9000 + w * 100 + z));
    if (spec.npcs) spec.npcs.forEach((n) => K.npc(n));
    if (spec.puzzle) K.buildPuzzle(spec.puzzle, w, z);
  }

  /** Ajusta la luz de sol y de hemisferio de la escena a la hora del día de la zona. */
  _applyZoneLighting(l) {
    const hemi = this.scene.children.find((c) => c.isHemisphereLight);
    const sun = this.scene.children.find((c) => c.isDirectionalLight);
    if (!hemi || !sun || !l) return;
    sun.color.set(l.sun[0]); sun.intensity = l.sun[1]; sun.position.set(...l.sun[2]);
    hemi.color.set(l.hemi[0]); hemi.groundColor.set(l.hemi[1]); hemi.intensity = l.hemi[2];
  }

  clearWorld() {
    this.worldGroup.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    while (this.worldGroup.children.length > 0) {
      this.worldGroup.remove(this.worldGroup.children[0]);
    }
    while (this.stageGroup.children.length > 0) {
      this.stageGroup.remove(this.stageGroup.children[0]);
    }
    this.walkableMeshes = [];
    this.interactiveMarkers = [];
    this.npcMarkers = [];
    this.torchLights = [];
    this.npcEntities = [];
    this.stageNodes = [];
    this.floatingBadges = [];
    this.animatedProps = [];
    this.extraUpdaters = [];
  }

  /**
   * Crea el bloque de corte geológico (tierra + roca madre) bajo el diorama
   * para que el paisaje 3D tenga volumen sólido y ningún vacío verde.
   */
  _buildDioramaCutawayBase(centerX, centerZ, width, depth, baseY = -1.0) {
    const soilGeo = new THREE.BoxGeometry(width, 1.4, depth);
    const soilMesh = new THREE.Mesh(soilGeo, this.materials.earthCrustMat);
    soilMesh.position.set(centerX, baseY - 0.7, centerZ);
    soilMesh.receiveShadow = true;
    this.worldGroup.add(soilMesh);

    const rockGeo = new THREE.BoxGeometry(width * 0.98, 1.2, depth * 0.98);
    const rockMesh = new THREE.Mesh(rockGeo, this.materials.bedrockMat);
    rockMesh.position.set(centerX, baseY - 2.0, centerZ);
    this.worldGroup.add(rockMesh);
  }

  /* ==================== ZONA 1: PLAZA CEREMONIAL DE VILCABAMBA ==================== */


  _buildIntihuatanaAltar(x, y, z) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.85, 0.35, 16), this.materials.incaStoneMat);
    base.position.y = 0.175;
    base.receiveShadow = true;

    const sunDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.25, 16), this.materials.goldStoneMat);
    sunDisc.position.y = 0.45;

    const gnomon = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.75, 0.42), this.materials.goldStoneMat);
    gnomon.position.y = 0.85;
    gnomon.castShadow = true;

    group.add(base, sunDisc, gnomon);
    this.worldGroup.add(group);
  }




  _buildSuspensionBridge(x, y, zStart, zEnd, width) {
    const length = Math.abs(zEnd - zStart);
    const centerZ = (zStart + zEnd) * 0.5;
    const planks = 18;

    const walkGeo = new THREE.BoxGeometry(width, 0.25, length + 1.6);
    const walkMat = new THREE.MeshBasicMaterial({ visible: false });
    const walkMesh = new THREE.Mesh(walkGeo, walkMat);
    walkMesh.position.set(x, y - 0.1, centerZ);
    walkMesh.userData = { type: 'bridge', surfaceY: y };
    this.worldGroup.add(walkMesh);
    this.walkableMeshes.push(walkMesh);

    this.activeTerraces.push({
      id: 'puente_colgante_walk',
      material: 'wood',
      x,
      y,
      z: centerZ,
      width,
      height: 0.3,
      depth: length + 1.6 // se solapa 0.8 con cada orilla para que no quede ningún hueco
    });

    for (let i = 0; i < planks; i++) {
      const t = (i + 0.5) / planks;
      const pz = THREE.MathUtils.lerp(zStart, zEnd, t);
      const sag = Math.sin(t * Math.PI) * 0.14;

      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.3, 0.12, (length / planks) * 0.78),
        this.materials.woodMat
      );
      plank.position.set(x, y - sag, pz);
      plank.castShadow = true;
      plank.receiveShadow = true;
      this.worldGroup.add(plank);
    }

    const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 });
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, length, 8), ropeMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(x + side * (width * 0.46), y + 0.95, centerZ);
      this.worldGroup.add(rail);
    }
  }


  _buildQuipuRack(x, y, z, rotY) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;

    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.6, 8), this.materials.woodMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.y = 2.4;
    group.add(bar);

    const cordColors = [0xef4444, 0xfacc15, 0x3b82f6, 0x22c55e, 0xf8fafc, 0xa855f7];
    for (let i = 0; i < 12; i++) {
      const cx = -1.5 + i * 0.27;
      const len = 0.9 + (i % 4) * 0.22;
      const cord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, len, 6),
        new THREE.MeshStandardMaterial({ color: cordColors[i % cordColors.length] })
      );
      cord.position.set(cx, 2.4 - len * 0.5, 0.05);
      group.add(cord);
    }

    this.worldGroup.add(group);
  }


  _buildLlamaProp(x, y, z, rotY = 0) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;

    const woolMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.95 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.95), woolMat);
    body.position.y = 0.72;
    body.castShadow = true;

    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.65, 0.24), woolMat);
    neck.position.set(0, 1.15, 0.35);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.38), woolMat);
    head.position.set(0, 1.48, 0.42);

    const legGeo = new THREE.BoxGeometry(0.12, 0.5, 0.12);
    for (const lx of [-0.18, 0.18]) {
      for (const lz of [-0.32, 0.32]) {
        const leg = new THREE.Mesh(legGeo, woolMat);
        leg.position.set(lx, 0.25, lz);
        group.add(leg);
      }
    }

    group.add(body, neck, head);
    this.worldGroup.add(group);
    this.animatedProps.push({ obj: neck, type: 'llama_head', phase: Math.random() * Math.PI * 2 });
  }



  _applyAtmosphere(lighting) {
    if (!lighting) return;
    this.scene.background = new THREE.Color(lighting.skyColor || '#0f172a');
    this.scene.fog = new THREE.FogExp2(
      lighting.fogColor || '#0f172a',
      // Tope para que la niebla no borre el paisaje ni lave los colores
      Math.min(lighting.fogDensity ?? 0.002, 0.008)
    );
  }



  _buildStairs(stairsList) {
    for (const st of stairsList) {
      const steps = st.steps || 6;
      const totalZ = st.zEnd - st.zStart;
      const totalY = st.yEnd - st.yStart;
      const stepDepth = Math.abs(totalZ) / steps;
      const stepHeight = totalY / steps;

      for (let i = 0; i < steps; i++) {
        const progress = (i + 0.5) / steps;
        const cz = st.zStart + totalZ * progress;
        const topY = st.yStart + stepHeight * (i + 1);

        const geo = new THREE.BoxGeometry(st.width, topY + 0.4, stepDepth * 1.15);
        const mesh = new THREE.Mesh(geo, this.materials.incaStoneMat);
        mesh.position.set(st.x, (topY - 0.4) / 2, cz);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { type: 'stair', surfaceY: topY };

        this.worldGroup.add(mesh);
        this.walkableMeshes.push(mesh);
      }
    }
  }

  _buildTorches(torches) {
    const postGeo = new THREE.CylinderGeometry(0.11, 0.15, 1.45, 8);
    const postMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
    const flameGeo = new THREE.OctahedronGeometry(0.2, 0);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    for (const pos of torches) {
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(pos.x, pos.y + 0.72, pos.z);
      post.castShadow = true;
      this.worldGroup.add(post);

      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(pos.x, pos.y + 1.55, pos.z);
      this.worldGroup.add(flame);

      const light = new THREE.PointLight(0xf59e0b, 2.4, 8, 1.8);
      light.position.set(pos.x, pos.y + 1.7, pos.z);
      this.worldGroup.add(light);

      this.torchLights.push({ light, flame, baseIntensity: 2.4, phase: Math.random() * Math.PI * 2 });
    }
  }


  _addFloatingBadge(targetGroup, symbol, x, y, z, bgColor, borderColor) {
    const tex = createFloatingBadgeTexture(symbol, bgColor, borderColor);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(x, y, z);
    sprite.scale.set(0.82, 0.82, 1);
    targetGroup.add(sprite);
    this.floatingBadges.push({ sprite, baseY: y, phase: Math.random() * Math.PI * 2 });
    return sprite;
  }

  _buildNPCs(npcs) {
    for (const npc of npcs) {
      const character3D = new SpriteBillboard({
        entityId: npc.entityId || 'npc_chasqui',
        scale: 1.7
      });
      character3D.mesh.position.set(npc.x, npc.y, npc.z);

      const hitBox = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.65, 2.0, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitBox.position.set(npc.x, npc.y + 1.0, npc.z);
      hitBox.userData = {
        interactiveType: 'npc',
        npcData: npc
      };

      this.worldGroup.add(character3D.mesh);
      this.worldGroup.add(hitBox);
      this.npcEntities.push(character3D);
      this.npcMarkers.push(hitBox);
      this.interactiveMarkers.push(hitBox);

      this._addFloatingBadge(this.worldGroup, '💬', npc.x, npc.y + 2.25, npc.z, '#1e3a8a', '#93c5fd');
    }
  }

  rebuildStageNodes(nodes) {
    while (this.stageGroup.children.length > 0) {
      this.stageGroup.remove(this.stageGroup.children[0]);
    }
    this.stageNodes = [];
    this.floatingBadges = this.floatingBadges.filter((b) => b.sprite.parent === this.worldGroup);
    // Se conservan los marcadores de acertijos (se crean antes que los portales)
    const puzzleMarkers = this.interactiveMarkers.filter((m) => m.userData?.interactiveType === 'env_puzzle');
    this.interactiveMarkers = [...this.npcMarkers, ...puzzleMarkers];

    const ringGeo = new THREE.RingGeometry(0.55, 0.92, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const beamGeo = new THREE.CylinderGeometry(0.52, 0.82, 2.5, 20, 1, true);

    for (const node of nodes) {
      const isCompleted = Boolean(node.completed);
      const isUnlocked = Boolean(node.unlocked);
      const isBoss = Boolean(node.isBoss);

      const groundY = this.getGroundHeightAt(node.x, node.z);
      const posY = groundY !== null ? groundY : node.y;

      const ringColor = isCompleted ? 0x10b981 : isUnlocked ? 0xfacc15 : 0x64748b;
      const ringMat = new THREE.MeshBasicMaterial({ color: ringColor, side: THREE.DoubleSide });

      const marker = new THREE.Mesh(ringGeo, ringMat);
      marker.position.set(node.x, posY + 0.04, node.z);
      marker.userData = {
        interactiveType: 'stage_node',
        stageData: { ...node, y: posY }
      };

      const beamMat = new THREE.MeshBasicMaterial({
        color: ringColor,
        transparent: true,
        opacity: isCompleted ? 0.16 : isUnlocked ? 0.28 : 0.07,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(node.x, posY + 1.25, node.z);

      this.stageGroup.add(marker);
      this.stageGroup.add(beam);

      const labelText = isCompleted ? `✅${node.stageOrder}` : isUnlocked ? `${isBoss ? '👑' : ''}${node.stageOrder}` : `🔒${node.stageOrder}`;
      const badge = this._addFloatingBadge(
        this.stageGroup,
        labelText,
        node.x,
        posY + 1.85,
        node.z,
        isCompleted ? '#065f46' : isUnlocked ? '#92400e' : '#1e293b',
        isCompleted ? '#34d399' : isUnlocked ? '#facc15' : '#64748b'
      );

      this.stageNodes.push({ mesh: marker, beam, badge, data: node });
      this.interactiveMarkers.push(marker);
    }
  }

  getGroundHeightAt(x, z) {
    for (const col of this.activeColliders) {
      if (x >= col.minX && x <= col.maxX && z >= col.minZ && z <= col.maxZ) {
        return null;
      }
    }

    for (const st of this.activeStairs) {
      const halfW = st.width / 2;
      const minZ = Math.min(st.zStart, st.zEnd);
      const maxZ = Math.max(st.zStart, st.zEnd);

      if (Math.abs(x - st.x) <= halfW && z >= minZ && z <= maxZ) {
        const t = (z - st.zStart) / (st.zEnd - st.zStart);
        return THREE.MathUtils.lerp(st.yStart, st.yEnd, THREE.MathUtils.clamp(t, 0, 1));
      }
    }

    let highestSurface = null;
    for (const t of this.activeTerraces) {
      if (t.material === 'sacred_water') continue;
      const halfW = t.width / 2;
      const halfD = t.depth / 2;
      if (
        x >= t.x - halfW &&
        x <= t.x + halfW &&
        z >= t.z - halfD &&
        z <= t.z + halfD
      ) {
        if (highestSurface === null || t.y > highestSurface) {
          highestSurface = t.y;
        }
      }
    }

    return highestSurface;
  }

  update(delta, elapsedTime) {
    for (const t of this.torchLights) {
      const flicker = Math.sin(elapsedTime * 11 + t.phase) * 0.35;
      t.light.intensity = t.baseIntensity + flicker;
      t.flame.scale.setScalar(1 + flicker * 0.2);
    }

    for (const badge of this.floatingBadges) {
      badge.sprite.position.y = badge.baseY + Math.sin(elapsedTime * 3.2 + badge.phase) * 0.12;
    }

    for (const prop of this.animatedProps) {
      if (prop.type === 'llama_head') prop.obj.rotation.x = Math.sin(elapsedTime * 2.2 + prop.phase) * 0.14;
    }

    for (const node of this.stageNodes) {
      if (node.data.unlocked && !node.data.completed) {
        const pulse = 1 + Math.sin(elapsedTime * 4) * 0.08;
        node.mesh.scale.set(pulse, pulse, 1);
      }
    }

    for (const npc of this.npcEntities) npc.update(delta);
    for (const fn of this.extraUpdaters) fn(delta, elapsedTime);
  }
}
