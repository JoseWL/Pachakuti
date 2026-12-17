import * as THREE from 'three';
import { dressHero, getHeroEquipment } from './equipment.js';

const CHARACTER_3D_STYLES = {
  inca_manco: {
    skin: 0xc68652, tunic: 0xb91c1c, trim: 0xfacc15, crown: 0xdc2626,
    weapon: 'champi', role: 'hero', attack: 'mazazo'
  },
  inca_sayri_tupac: {
    skin: 0xc68652, tunic: 0x1d4ed8, trim: 0xfde047, crown: 0xeab308,
    weapon: 'quipu', role: 'hero', attack: 'latigo'
  },
  inca_titu_cusi: {
    skin: 0xbe7c48, tunic: 0x15803d, trim: 0xfef08a, crown: 0xf59e0b,
    weapon: 'staff', role: 'hero', attack: 'estocada'
  },
  inca_tupac_amaru_i: {
    skin: 0xc68652, tunic: 0x7e22ce, trim: 0xfde047, crown: 0xfacc15,
    weapon: 'sun_scepter', role: 'hero', attack: 'sol'
  },
  npc_chasqui: {
    skin: 0xc68652, tunic: 0xd97706, trim: 0xfef3c7, crown: 0x92400e,
    weapon: 'pututo', role: 'npc'
  },
  npc_amauta: {
    skin: 0xb87a4b, tunic: 0x4338ca, trim: 0xe0e7ff, crown: 0xcbd5e1,
    weapon: 'quipu', role: 'npc'
  },
  enemy_conquistador: {
    skin: 0xe2b49a, tunic: 0x475569, trim: 0xcbd5e1, crown: 0x94a3b8,
    weapon: 'sword', role: 'enemy', attack: 'tajo'
  },
  enemy_guardian_piedra: {
    skin: 0x57534e, tunic: 0x292524, trim: 0x38bdf8, crown: 0x1c1917,
    weapon: 'club', role: 'enemy', attack: 'aplastar'
  }
};

// Ataques: duración (s) y pose según el avance p (0..1). swing = 0→1→0; wind = preparación; hit = golpe
const ATTACKS = {
  // Manco: levanta el champi con las dos manos y lo descarga saltando
  mazazo: { time: 0.7, pose: ({ wind, hit, swing }) => ({ armR: [-2.8 * wind - 0.7 * hit, 0, 0], armL: [-2.4 * wind - 0.6 * hit, 0, 0], torsoX: -0.3 * wind + 0.6 * hit, jump: 0.4 * swing, lunge: 0.25 * hit, fx: hit }) },
  // Sayri Túpac: gira sobre sí mismo haciendo silbar el quipu
  latigo: { time: 0.75, pose: ({ p, swing }) => ({ armR: [-1.5 * swing, 0, 1.2 * swing], armL: [0, 0, -1.2 * swing], spin: Math.PI * 2 * p, reach: 1 + swing, fx: swing }) },
  // Titu Cusi: recoge el bastón y estoca al frente
  estocada: { time: 0.6, pose: ({ wind, hit }) => ({ armR: [0.8 * wind - 1.5 * hit, 0, 0], armL: [-0.9 * hit, 0, -0.3 * hit], torsoY: 0.6 * wind - 0.5 * hit, torsoX: 0.3 * hit, lunge: -0.15 * wind + 0.55 * hit, fx: hit }) },
  // Túpac Amaru I: alza el cetro al sol y libera un halo
  sol: { time: 0.85, pose: ({ p, swing }) => ({ armR: [-2.9 * swing, 0, -0.3 * swing], armL: [-2.9 * swing, 0, 0.3 * swing], torsoX: -0.25 * swing, jump: 0.3 * swing, fx: Math.max(0, (p - 0.3) / 0.7) }) },
  tajo: { time: 0.55, pose: ({ wind, hit }) => ({ armR: [-2.2 * wind - 0.9 * hit, 0, 0.6 * wind - 0.9 * hit], torsoY: 0.45 * wind - 0.6 * hit, lunge: 0.3 * hit }) },
  aplastar: { time: 0.75, pose: ({ wind, hit }) => ({ armR: [-2.6 * wind - 0.7 * hit, 0, 0], armL: [-2.6 * wind - 0.7 * hit, 0, 0], torsoX: -0.2 * wind + 0.5 * hit, jump: 0.25 * wind, fx: hit }) }
};

const smooth = (x) => x * x * (3 - 2 * x);
const clamp01 = (x) => Math.min(1, Math.max(0, x));

export class SpriteBillboard {
  constructor({ entityId, scale = 1.6 }) {
    this.entityId = entityId;
    this.scaleFactor = scale / 1.65;
    this.animState = 'idle';
    this.speedRatio = 1;
    this.animTime = Math.random() * Math.PI * 2;
    this.targetYaw = 0;
    this.attackAnimTimer = 0;

    const cfg = CHARACTER_3D_STYLES[entityId] || CHARACTER_3D_STYLES.npc_chasqui;
    this.cfg = cfg;

    this.mesh = new THREE.Group();
    this.mesh.name = `character_3d_${entityId}`;

    // Sombra de contacto en el suelo
    const shadowGeo = new THREE.CircleGeometry(0.46 * this.scaleFactor, 24);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.38,
      depthWrite: false
    });
    this.groundShadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.groundShadow.position.y = 0.02;
    this.mesh.add(this.groundShadow);

    // Rig articulado 3D (geometría generada por código, sin modelos externos)
    this.rig = new THREE.Group();
    this.rig.scale.setScalar(this.scaleFactor);
    this.mesh.add(this.rig);

    // body: giros y saltos del ataque, sin tocar la orientación (rig) ni la posición del juego (mesh)
    this.body = new THREE.Group();
    this.rig.add(this.body);
    this._buildArticulatedCharacter(cfg);
    this.applyEquipment();
  }

  _buildArticulatedCharacter(cfg) {
    const skinMat = new THREE.MeshStandardMaterial({ color: cfg.skin, roughness: 0.72 });
    const tunicMat = new THREE.MeshStandardMaterial({ color: cfg.tunic, roughness: 0.68 });
    const trimMat = new THREE.MeshStandardMaterial({
      color: cfg.trim,
      roughness: 0.38,
      metalness: 0.45,
      emissive: cfg.role === 'enemy' && cfg.trim === 0x38bdf8 ? 0x0284c7 : 0x000000,
      emissiveIntensity: cfg.trim === 0x38bdf8 ? 0.5 : 0
    });
    const crownMat = new THREE.MeshStandardMaterial({
      color: cfg.crown,
      roughness: 0.4,
      metalness: cfg.role === 'enemy' ? 0.75 : 0.25
    });
    const sandalMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: cfg.trim === 0x38bdf8 ? 0x38bdf8 : 0x0f172a });

    const enemy = cfg.role === 'enemy';
    const stone = this.entityId === 'enemy_guardian_piedra';
    const hairMat = new THREE.MeshStandardMaterial({ color: stone ? 0x1c1917 : 0x140c06, roughness: 0.95 });
    const part = (geo, mat, [x, y, z] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1]) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.scale.set(sx, sy, sz);
      mesh.castShadow = true;
      return mesh;
    };
    const capsule = (r, len) => new THREE.CapsuleGeometry(r, len, 4, 10);
    // El guardián de piedra usa bloques tallados de pocas caras
    const ball = (r) => (stone ? new THREE.DodecahedronGeometry(r * 1.1, 0) : new THREE.SphereGeometry(r, 16, 12));
    const tube = (top, bottom, h) => new THREE.CylinderGeometry(top, bottom, h, stone ? 6 : 16);
    const ring = (r, t) => {
      const geo = new THREE.TorusGeometry(r, t, 8, 20);
      geo.rotateX(Math.PI / 2);
      return geo;
    };

    // Piernas (pivote en la cadera y = 0.52)
    const leg = (x) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.52, 0);
      pivot.add(
        part(capsule(0.095, 0.26), skinMat, [0, -0.22, 0]),
        part(ring(0.092, 0.022), trimMat, [0, -0.3, 0]),
        part(ball(0.11), sandalMat, [0, -0.46, 0.045], [1, 0.55, 1.4])
      );
      return pivot;
    };
    this.leftLegPivot = leg(-0.15);
    this.rightLegPivot = leg(0.15);

    // Torso: unku acampanado, faja, cuello y hombros
    this.torsoGroup = new THREE.Group();
    this.torsoGroup.position.set(0, 0.86, 0);
    this.torsoGroup.add(
      part(tube(0.25, 0.36, 0.7), tunicMat, [0, -0.02, 0], [1, 1, 0.7]),
      part(ball(0.27), tunicMat, [0, 0.24, 0], [1.2, 0.6, 0.75]),
      part(ring(0.31, 0.04), trimMat, [0, -0.14, 0], [1, 1.4, 0.72]),
      part(ring(0.355, 0.022), trimMat, [0, -0.36, 0], [1, 1, 0.7]),
      part(ring(0.13, 0.035), trimMat, [0, 0.36, 0]),
      part(ball(0.12), enemy ? crownMat : trimMat, [-0.31, 0.25, 0], [1, 0.7, 1]),
      part(ball(0.12), enemy ? crownMat : trimMat, [0.31, 0.25, 0], [1, 0.7, 1])
    );
    if (cfg.role === 'hero') {
      const capeGeo = new THREE.CylinderGeometry(0.27, 0.46, 0.9, 16, 1, true, Math.PI * 0.6, Math.PI * 0.8);
      const capeMat = new THREE.MeshStandardMaterial({ color: cfg.crown, roughness: 0.8, side: THREE.DoubleSide });
      this.cape = part(capeGeo, capeMat, [0, -0.1, -0.04]);
      this.torsoGroup.add(this.cape);
    }

    // Cabeza (pivote en el cuello y = 1.2)
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.2, 0);
    this.headGroup.add(
      part(ball(0.24), skinMat, [0, 0.22, 0], [1, 1.02, 0.95]),
      part(ball(0.033), eyeMat, [-0.09, 0.23, 0.215]),
      part(ball(0.033), eyeMat, [0.09, 0.23, 0.215])
    );
    if (!stone) {
      this.headGroup.add(
        part(ball(0.255), hairMat, [0, 0.27, -0.045], [1.02, 0.95, 0.95]),
        part(ball(0.04), skinMat, [0, 0.17, 0.23])
      );
    }
    if (this.entityId === 'enemy_conquistador') {
      // Morrión: casco, ala y cresta; barba
      this.headGroup.add(
        part(ball(0.27), crownMat, [0, 0.38, 0], [1, 0.7, 1]),
        part(ring(0.29, 0.035), crownMat, [0, 0.36, 0], [1, 1, 1.2]),
        part(ball(0.07), crownMat, [0, 0.54, 0], [0.4, 1.4, 3]),
        part(ball(0.13), hairMat, [0, 0.07, 0.13], [1, 0.9, 0.6])
      );
    } else {
      this.headGroup.add(part(ring(0.235, 0.05), crownMat, [0, 0.4, 0]));
    }
    if (cfg.role === 'hero') {
      this.headdress = new THREE.Group();
      this.headGroup.add(this.headdress);
      const featherMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
      for (const side of [-1, 1]) {
        const feather = part(capsule(0.035, 0.2), featherMat, [0.075 * side, 0.6, 0.02], [1, 1, 0.45]);
        feather.rotation.z = -0.16 * side;
        this.headdress.add(feather);
        this.headGroup.add(part(ball(0.055), trimMat, [0.255 * side, 0.2, 0], [0.5, 1, 1]));
      }
      const medallion = part(new THREE.CylinderGeometry(0.065, 0.065, 0.035, 16), trimMat, [0, 0.42, 0.275]);
      medallion.rotation.x = Math.PI / 2;
      this.headdress.add(medallion);
    }

    // Brazos con mano; el derecho sostiene el arma
    const arm = (x) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, 1.12, 0);
      pivot.add(
        part(capsule(0.08, 0.3), skinMat, [0, -0.19, 0]),
        part(ring(0.082, 0.025), trimMat, [0, -0.27, 0]),
        part(ball(0.09), skinMat, [0, -0.39, 0])
      );
      return pivot;
    };
    this.leftArmPivot = arm(-0.4);
    this.rightArmPivot = arm(0.4);
    this.weapon = new THREE.Group();
    this.rightArmPivot.add(this.weapon);
    this._attachWeapon3D(this.weapon, cfg.weapon);

    // Onda de luz del ataque
    this.fx = new THREE.Mesh(ring(0.6, 0.045), new THREE.MeshBasicMaterial({
      color: cfg.trim, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    this.fx.visible = false;

    this.body.add(this.leftLegPivot, this.rightLegPivot, this.torsoGroup, this.headGroup,
      this.leftArmPivot, this.rightArmPivot, this.fx);
  }

  _attachWeapon3D(armPivot, weaponType) {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.75 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.85 });

    if (weaponType === 'champi' || weaponType === 'sun_scepter') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.05, 8), woodMat);
      shaft.rotation.x = Math.PI / 2;
      shaft.position.set(0, -0.38, 0.22);
      const starHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), goldMat);
      starHead.position.set(0, -0.38, 0.74);
      armPivot.add(shaft, starHead);
    } else if (weaponType === 'sword') {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 0.92), steelMat);
      blade.position.set(0, -0.38, 0.52);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.06), goldMat);
      guard.position.set(0, -0.38, 0.1);
      armPivot.add(blade, guard);
    } else if (weaponType === 'club') {
      const club = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.06, 1.0, 8), woodMat);
      club.rotation.x = Math.PI / 2;
      club.position.set(0, -0.38, 0.45);
      armPivot.add(club);
    } else if (weaponType === 'quipu') {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 8), goldMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, -0.38, 0.16);
      armPivot.add(bar);
      const colors = [0xef4444, 0x3b82f6, 0x22c55e, 0xfacc15];
      for (let i = 0; i < 4; i++) {
        const cord = new THREE.Mesh(
          new THREE.CylinderGeometry(0.014, 0.014, 0.32, 6),
          new THREE.MeshBasicMaterial({ color: colors[i] })
        );
        cord.position.set(-0.12 + i * 0.08, -0.54, 0.16);
        armPivot.add(cord);
      }
    } else {
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.15, 8), woodMat);
      staff.position.set(0, -0.25, 0.12);
      armPivot.add(staff);
    }
  }

  /** Muestra sobre el héroe las piezas equipadas (solo los cuatro incas jugables). */
  applyEquipment(codes = getHeroEquipment()) {
    if (!this.entityId.startsWith('inca_')) return;
    for (const group of this.gear || []) {
      group.parent?.remove(group);
      group.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    }
    this.gear = dressHero({
      weapon: this.weapon, torso: this.torsoGroup, head: this.headGroup, headdress: this.headdress, cape: this.cape,
      armL: this.leftArmPivot, legs: [this.leftLegPivot, this.rightLegPivot]
    }, codes);
  }

  setAnimationState(state, speedRatio = 1) {
    this.animState = state;
    this.speedRatio = speedRatio;
  }

  setFacingAngle(yawRadians) {
    this.targetYaw = yawRadians;
  }

  setFlipX(flipX) {
    this.targetYaw = flipX ? -Math.PI / 2 : Math.PI / 2;
  }

  triggerAttackSwing() {
    this.attack = ATTACKS[this.cfg.attack] || ATTACKS.tajo;
    this.attackAnimTimer = this.attack.time;
  }

  /** Deja todas las articulaciones neutras antes de aplicar la pose del cuadro. */
  _resetPose() {
    this.body.position.set(0, 0, 0);
    this.body.rotation.y = 0;
    for (const p of [this.leftArmPivot, this.rightArmPivot, this.leftLegPivot, this.rightLegPivot]) p.rotation.set(0, 0, 0);
    this.torsoGroup.rotation.set(0, 0, 0);
    this.headGroup.rotation.set(0, 0, 0);
    this.weapon.scale.set(1, 1, 1);
    this.weapon.position.set(0, 0, 0);
    this.fx.visible = false;
  }

  _applyAttack() {
    const p = 1 - this.attackAnimTimer / this.attack.time;
    const pose = this.attack.pose({
      p,
      swing: Math.sin(p * Math.PI),
      wind: smooth(clamp01(p / 0.4)) * (1 - smooth(clamp01((p - 0.4) / 0.2))),
      hit: smooth(clamp01((p - 0.4) / 0.2)) * (1 - smooth(clamp01((p - 0.75) / 0.25)))
    });
    this.rightArmPivot.rotation.set(...(pose.armR || [0, 0, 0]));
    this.leftArmPivot.rotation.set(...(pose.armL || [0, 0, 0]));
    this.torsoGroup.rotation.set(pose.torsoX || 0, pose.torsoY || 0, 0);
    this.headGroup.rotation.x = (pose.torsoX || 0) * 0.5;
    this.body.position.set(0, pose.jump || 0, pose.lunge || 0);
    this.body.rotation.y = pose.spin || 0;
    if (pose.reach) {
      // Las cuerdas del quipu se alargan desde la mano
      this.weapon.scale.setScalar(pose.reach);
      this.weapon.position.set(0, 0.38 * (pose.reach - 1), -0.16 * (pose.reach - 1));
    }
    if (pose.fx > 0.02) {
      const halo = this.cfg.attack === 'sol';
      this.fx.visible = true;
      this.fx.position.set(0, halo ? 1.1 : 0.12, halo ? 0 : 0.5);
      this.fx.scale.setScalar(0.4 + pose.fx * (halo ? 1.8 : 1));
      this.fx.material.opacity = halo ? 1 - pose.fx * 0.8 : pose.fx;
    }
  }

  updateGroundShadow(groundY) {
    const heightAboveGround = Math.max(0, this.mesh.position.y - groundY);
    this.groundShadow.position.y = -heightAboveGround + 0.02;
    const shrink = Math.max(0.45, 1 - heightAboveGround * 0.25);
    this.groundShadow.scale.set(shrink, 1, shrink);
    this.groundShadow.material.opacity = 0.38 * shrink;
  }

  update(delta) {
    this.animTime += delta;

    // Giro suave del cuerpo 3D hacia la dirección de movimiento
    let diff = this.targetYaw - this.rig.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.rig.rotation.y += diff * Math.min(1, delta * 14);

    this._resetPose();
    if (this.cape) this.cape.rotation.x = 0.08 + Math.sin(this.animTime * 2.2) * 0.04 + (this.animState === 'walk' ? 0.2 : 0);

    if (this.attackAnimTimer > 0) {
      this.attackAnimTimer = Math.max(0, this.attackAnimTimer - delta);
      this._applyAttack();
      return;
    }

    if (this.animState === 'jump') {
      this.leftLegPivot.rotation.x = 0.45;
      this.rightLegPivot.rotation.x = -0.35;
      this.leftArmPivot.rotation.x = -0.75;
      this.rightArmPivot.rotation.x = -0.75;
      this.torsoGroup.position.y = 0.88;
      this.headGroup.position.y = 1.22;
    } else if (this.animState === 'walk') {
      const freq = 9.5 * this.speedRatio;
      const stride = Math.sin(this.animTime * freq);
      const maxAngle = Math.min(0.85, 0.58 * this.speedRatio);

      this.leftLegPivot.rotation.x = stride * maxAngle;
      this.rightLegPivot.rotation.x = -stride * maxAngle;
      this.leftArmPivot.rotation.x = -stride * maxAngle * 0.85;
      this.rightArmPivot.rotation.x = stride * maxAngle * 0.85;

      const bob = Math.abs(Math.cos(this.animTime * freq)) * 0.05;
      this.torsoGroup.position.y = 0.86 + bob;
      this.headGroup.position.y = 1.2 + bob;
      this.torsoGroup.rotation.z = stride * 0.04;
      this.torsoGroup.rotation.y = 0;
    } else {
      // Respiración natural en reposo
      const breath = Math.sin(this.animTime * 2.6);
      this.leftLegPivot.rotation.x = 0;
      this.rightLegPivot.rotation.x = 0;
      this.leftArmPivot.rotation.x = breath * 0.05;
      this.rightArmPivot.rotation.x = -breath * 0.05;
      this.torsoGroup.position.y = 0.86 + breath * 0.015;
      this.headGroup.position.y = 1.2 + breath * 0.015;
      this.torsoGroup.rotation.z = 0;
      this.torsoGroup.rotation.y = 0;
    }
  }

  dispose() {
    this.mesh.traverse((child) => {
      if (child.isMesh) {
        child.geometry?.dispose();
        child.material?.dispose();
      }
    });
  }
}