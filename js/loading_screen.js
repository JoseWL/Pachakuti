/**
 * loading_screen.js
 * Pantalla de carga interactiva HD-2D con vinculación explícita Personaje -> Mundo:
 * - Personaje 1 (inca_manco) -> Mundo 1
 * - Personaje 2 (inca_sayri_tupac) -> Mundo 2
 * - Personaje 3 (inca_titu_cusi) -> Mundo 3
 * - Personaje 4 (inca_tupac_amaru_i) -> Mundo 4
 */

import { renderHeroSheet } from './hero_sheet.js';

export const HERO_WORLD_BINDINGS = {
  1: {
    worldId: 1,
    id: 'inca_manco',
    name: 'Manco Inca',
    worldTitle: 'Mundo 1 · Cantidad',
    skin: '#c68652',
    tunic: '#b91c1c',
    trim: '#facc15',
    crown: '#dc2626',
    weapon: 'champi'
  },
  2: {
    worldId: 2,
    id: 'inca_sayri_tupac',
    name: 'Sayri Túpac',
    worldTitle: 'Mundo 2 · Regularidad',
    skin: '#c68652',
    tunic: '#1d4ed8',
    trim: '#fde047',
    crown: '#eab308',
    weapon: 'quipu'
  },
  3: {
    worldId: 3,
    id: 'inca_titu_cusi',
    name: 'Titu Cusi Yupanqui',
    worldTitle: 'Mundo 3 · Gestión de Datos',
    skin: '#be7c48',
    tunic: '#15803d',
    trim: '#fef08a',
    crown: '#f59e0b',
    weapon: 'staff'
  },
  4: {
    worldId: 4,
    id: 'inca_tupac_amaru_i',
    name: 'Túpac Amaru I',
    worldTitle: 'Mundo 4 · Forma y Geometría',
    skin: '#c68652',
    tunic: '#7e22ce',
    trim: '#fde047',
    crown: '#facc15',
    weapon: 'sun_scepter'
  }
};

function buildHeroSpritesheetCanvas(worldId) {
  const cfg = HERO_WORLD_BINDINGS[worldId] || HERO_WORLD_BINDINGS[1];
  const frameSize = 64;
  const cols = 6;
  const rows = 2;

  const canvas = document.createElement('canvas');
  canvas.width = frameSize * cols;
  canvas.height = frameSize * rows;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const drawPixelBlock = (ox, oy, px, py, pw, ph, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(ox + px * 2, oy + py * 2, pw * 2, ph * 2);
  };

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const ox = col * frameSize;
      const oy = row * frameSize;
      const bobY = row === 0 ? (col % 4 >= 2 ? 1 : 0) : (col % 2 === 1 ? -1 : 0);
      const stepOffset = row === 1 ? Math.round(Math.sin((col / cols) * Math.PI * 2) * 2) : 0;

      // Piernas y ojotas
      drawPixelBlock(ox, oy, 11 - stepOffset, 24, 3, 5, cfg.skin);
      drawPixelBlock(ox, oy, 18 + stepOffset, 24, 3, 5, cfg.skin);
      drawPixelBlock(ox, oy, 10 - stepOffset, 28, 4, 1, '#451a03');
      drawPixelBlock(ox, oy, 18 + stepOffset, 28, 4, 1, '#451a03');

      // Unku (túnica inca) y tocado geométrico
      drawPixelBlock(ox, oy, 10, 14 + bobY, 12, 11, cfg.tunic);
      drawPixelBlock(ox, oy, 10, 20 + bobY, 12, 2, cfg.trim);
      drawPixelBlock(ox, oy, 12, 20 + bobY, 2, 2, '#1e293b');
      drawPixelBlock(ox, oy, 18, 20 + bobY, 2, 2, '#1e293b');

      // Rostro y ojos
      drawPixelBlock(ox, oy, 11, 6 + bobY, 10, 8, cfg.skin);
      drawPixelBlock(ox, oy, 13, 9 + bobY, 1, 2, '#0f172a');
      drawPixelBlock(ox, oy, 18, 9 + bobY, 1, 2, '#0f172a');

      // Mascaipacha y plumas de corequenque
      drawPixelBlock(ox, oy, 10, 4 + bobY, 12, 3, cfg.crown);
      drawPixelBlock(ox, oy, 14, 1 + bobY, 1, 3, '#f8fafc');
      drawPixelBlock(ox, oy, 17, 1 + bobY, 1, 3, '#f8fafc');
      drawPixelBlock(ox, oy, 14, 3 + bobY, 4, 1, cfg.trim);

      // Brazos
      drawPixelBlock(ox, oy, 7, 15 + bobY, 3, 6, cfg.skin);
      drawPixelBlock(ox, oy, 22, 15 + bobY, 3, 6, cfg.skin);

      // Arma o emblema del capítulo
      if (cfg.weapon === 'champi' || cfg.weapon === 'sun_scepter') {
        drawPixelBlock(ox, oy, 24, 8 + bobY, 1, 16, '#78350f');
        drawPixelBlock(ox, oy, 22, 6 + bobY, 5, 4, '#facc15');
      } else if (cfg.weapon === 'quipu') {
        drawPixelBlock(ox, oy, 23, 14 + bobY, 4, 1, '#fef08a');
        drawPixelBlock(ox, oy, 23, 15 + bobY, 1, 5, '#ef4444');
        drawPixelBlock(ox, oy, 25, 15 + bobY, 1, 6, '#3b82f6');
        drawPixelBlock(ox, oy, 27, 15 + bobY, 1, 4, '#22c55e');
      } else {
        drawPixelBlock(ox, oy, 24, 10 + bobY, 1, 14, '#92400e');
      }
    }
  }

  return canvas;
}

export class InteractiveLoadingScreen {
  constructor(containerId = 'hd2d-loading-screen') {
    this.container = document.getElementById(containerId);
    this.canvas = document.getElementById('loading-canvas');
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.progressBar = document.getElementById('loading-progress-fill');
    this.statusText = document.getElementById('loading-status-text');
    this.hintText = this.container ? this.container.querySelector('.loading-hint') : null;

    this.worldBackgrounds = {
      1: 'assets/loading/mundo_1_cantidad.jpg',
      2: 'assets/loading/mundo_2_regularidad.jpg',
      3: 'assets/loading/mundo_3_datos.jpg',
      4: 'assets/loading/mundo_4_forma.jpg'
    };

    this.worldGroundRatios = {
      1: 0.815,
      2: 0.815,
      3: 0.815,
      4: 0.855
    };

    this.currentWorldId = 1;
    this.groundRatioY = 0.815;

    this.player = {
      x: 160,
      yOffset: 0,
      size: 108,
      speed: 310,
      vx: 0,
      vy: 0,
      facing: 1,
      frame: 0,
      animRow: 0,
      animTimer: 0,
      targetX: null,
      targetYOffset: null
    };

    this.bgImage = new Image();
    this.bgLoaded = false;
    this.spriteSheet = null;
    this.keys = { left: false, right: false, up: false, down: false };
    this.isActive = false;
    this.lastTime = 0;
    this.elapsed = 0;
    this.rafId = null;

    this.isReadyToEnter = false;
    this.hasEnteredZone = false;
    this.portalX = 0;
    this.onEnterCallback = null;

    this.portalParticles = Array.from({ length: 22 }, (_, i) => ({
      offsetX: ((i * 37) % 90) - 45,
      progress: i / 22,
      speed: 0.35 + (i % 5) * 0.08,
      radius: 1.8 + (i % 3)
    }));

    this._bindControls();
  }

  _bindControls() {
    window.addEventListener('keydown', (e) => {
      if (!this.isActive || this.hasEnteredZone) return;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        this.keys.left = true;
        this.player.targetX = null;
      }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        this.keys.right = true;
        this.player.targetX = null;
      }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        this.keys.up = true;
        this.player.targetYOffset = null;
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        this.keys.down = true;
        this.player.targetYOffset = null;
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = false;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') this.keys.up = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.keys.down = false;
    });

    this.canvas?.addEventListener('pointerdown', (e) => {
      if (!this.isActive || this.hasEnteredZone) return;
      const rect = this.canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      const baseGroundY = this.canvas.height * this.groundRatioY;

      this.player.targetX = clickX;
      this.player.targetYOffset = Math.max(-20, Math.min(16, clickY - baseGroundY));
    });

    window.addEventListener('resize', () => {
      if (this.isActive) this._resizeCanvas();
    });
  }

  _resizeCanvas() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.portalX = this.currentWorldId === 4
      ? this.canvas.width * 0.83
      : this.canvas.width * 0.86;
  }

  show(worldId = 1, message = null) {
    if (!this.container || !this.canvas) return;

    const wId = HERO_WORLD_BINDINGS[Number(worldId)] ? Number(worldId) : 1;
    const binding = HERO_WORLD_BINDINGS[wId];

    this.currentWorldId = binding.worldId;
    this.groundRatioY = this.worldGroundRatios[wId] || 0.815;

    const src = this.worldBackgrounds[wId] || this.worldBackgrounds[1];
    // El mismo modelo 3D del juego; la figura plana queda como respaldo sin WebGL
    this.spriteSheet = renderHeroSheet(binding.id) || buildHeroSpritesheetCanvas(wId);

    const extImg = new Image();
    extImg.onload = () => {
      this.spriteSheet = extImg;
    };
    extImg.src = `assets/sprites/${binding.id}.png`;

    this.bgLoaded = false;
    this.bgImage.onload = () => {
      this.bgLoaded = true;
    };
    this.bgImage.src = src;

    this._resizeCanvas();
    this.player.x = Math.max(110, this.canvas.width * 0.16);
    this.player.yOffset = 0;
    this.player.facing = 1;
    this.player.targetX = null;
    this.player.targetYOffset = null;
    this.keys = { left: false, right: false, up: false, down: false };

    this.isReadyToEnter = false;
    this.hasEnteredZone = false;
    this.onEnterCallback = null;

    if (this.hintText) {
      this.hintText.textContent = 'Usa WASD, Flechas o haz clic en el camino para caminar mientras carga';
    }
    this.setProgress(0, message || `${binding.name} se prepara para ${binding.worldTitle}...`);

    this.container.classList.remove('hidden');
    this.isActive = true;
    this.lastTime = performance.now();
    this._loop(this.lastTime);
  }

  setProgress(percent, message) {
    if (this.progressBar) {
      this.progressBar.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    }
    if (message && this.statusText) {
      this.statusText.textContent = message;
    }
  }

  /**
   * Espera a que el personaje camine hasta el portal y devuelve los datos
   * del mundo asignado a ese personaje ({ worldId, heroId, heroName, worldTitle }).
   */
  waitForPlayerEntry(zoneLabel = null) {
    const binding = HERO_WORLD_BINDINGS[this.currentWorldId] || HERO_WORLD_BINDINGS[1];
    const targetLabel = zoneLabel || binding.worldTitle;

    this.isReadyToEnter = true;
    this.setProgress(100, `¡Portal abierto! Camina con ${binding.name} hacia el portal para entrar a ${targetLabel}`);
    if (this.hintText) {
      this.hintText.textContent = `▶ Mantén D / Flecha Derecha o haz clic en el portal de ${binding.worldTitle}`;
    }

    return new Promise((resolve) => {
      this.onEnterCallback = () => {
        const destination = {
          worldId: binding.worldId,
          heroId: binding.id,
          heroName: binding.name,
          worldTitle: binding.worldTitle
        };
        this.hide();
        resolve(destination);
      };
    });
  }

  hide() {
    this.isActive = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.container) this.container.classList.add('hidden');
  }

  _update(dt) {
    this.elapsed += dt;
    let isMoving = false;

    if (this.keys.left) {
      this.player.vx = -this.player.speed;
      this.player.facing = -1;
      isMoving = true;
    } else if (this.keys.right) {
      this.player.vx = this.player.speed;
      this.player.facing = 1;
      isMoving = true;
    } else if (this.player.targetX !== null) {
      const diffX = this.player.targetX - this.player.x;
      if (Math.abs(diffX) > 8) {
        this.player.vx = Math.sign(diffX) * this.player.speed;
        this.player.facing = Math.sign(diffX);
        isMoving = true;
      } else {
        this.player.targetX = null;
        this.player.vx = 0;
      }
    } else {
      this.player.vx = 0;
    }

    const depthSpeed = this.player.speed * 0.45;
    if (this.keys.up) {
      this.player.vy = -depthSpeed;
      isMoving = true;
    } else if (this.keys.down) {
      this.player.vy = depthSpeed;
      isMoving = true;
    } else if (this.player.targetYOffset !== null) {
      const diffY = this.player.targetYOffset - this.player.yOffset;
      if (Math.abs(diffY) > 3) {
        this.player.vy = Math.sign(diffY) * depthSpeed;
        isMoving = true;
      } else {
        this.player.targetYOffset = null;
        this.player.vy = 0;
      }
    } else {
      this.player.vy = 0;
    }

    if (isMoving) {
      this.player.x += this.player.vx * dt;
      this.player.yOffset += this.player.vy * dt;

      const minX = 75;
      const maxX = this.isReadyToEnter ? this.portalX : this.canvas.width * 0.75;
      this.player.x = Math.max(minX, Math.min(maxX, this.player.x));
      this.player.yOffset = Math.max(-20, Math.min(16, this.player.yOffset));
    }

    const targetRow = isMoving ? 1 : 0;
    if (this.player.animRow !== targetRow) {
      this.player.animRow = targetRow;
      this.player.frame = 0;
      this.player.animTimer = 0;
    }

    const fps = isMoving ? 11 : 7;
    this.player.animTimer += dt;
    if (this.player.animTimer >= 1 / fps) {
      this.player.frame = (this.player.frame + 1) % 6;
      this.player.animTimer = 0;
    }

    if (this.isReadyToEnter) {
      for (const p of this.portalParticles) {
        p.progress = (p.progress + p.speed * dt) % 1;
      }
    }

    if (this.isReadyToEnter && !this.hasEnteredZone && this.player.x >= this.portalX - 24) {
      this.hasEnteredZone = true;
      if (this.onEnterCallback) {
        this.onEnterCallback();
      }
    }
  }

  /** Bruma, aves y elementos en el aire propios de cada mundo, sobre el paisaje pintado. */
  _drawAtmosphere(ctx) {
    const { width: w, height: h } = this.canvas;
    const t = this.elapsed;
    const air = {
      1: { color: '255, 221, 120', fall: -14, size: 2.2 }, // polvo dorado de maíz
      2: { color: '190, 220, 110', fall: 34, size: 4 }, // hojas
      3: { color: '190, 255, 170', fall: -6, size: 2.6 }, // luciérnagas
      4: { color: '235, 244, 255', fall: 46, size: 2.4 } // nieve de altura
    }[this.currentWorldId] || { color: '255, 255, 255', fall: 10, size: 2 };
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const x = ((t * (9 + i * 5) + i * w * 0.4) % (w * 1.6)) - w * 0.3;
      const y = h * (0.42 + i * 0.11);
      const mist = ctx.createRadialGradient(x, y, 0, x, y, w * 0.22);
      mist.addColorStop(0, 'rgba(240, 246, 250, 0.16)');
      mist.addColorStop(1, 'rgba(240, 246, 250, 0)');
      ctx.fillStyle = mist;
      ctx.fillRect(x - w * 0.22, y - w * 0.22, w * 0.44, w * 0.44); // todo el degradado, sin bordes
    }
    ctx.strokeStyle = 'rgba(30, 28, 24, 0.75)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const x = ((t * 38 + i * 70 + w * 0.2) % (w * 1.3)) - w * 0.15;
      const y = h * 0.17 + Math.sin(t + i * 2) * 12 + i * 16;
      const flap = Math.sin(t * 6 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(x - 11, y - flap);
      ctx.quadraticCurveTo(x - 5, y - 4, x, y);
      ctx.quadraticCurveTo(x + 5, y - 4, x + 11, y - flap);
      ctx.stroke();
    }
    for (let i = 0; i < 45; i++) {
      const x = (((i * 137.5 + Math.sin(t * 0.7 + i) * 28) % w) + w) % w;
      const y = (((i * 89.3 + t * air.fall) % h) + h) % h;
      ctx.fillStyle = `rgba(${air.color}, ${0.35 + 0.45 * Math.abs(Math.sin(t * 2 + i))})`;
      ctx.beginPath();
      ctx.ellipse(x, y, air.size, air.size * (this.currentWorldId === 2 ? 0.5 : 1), t + i, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawEntryPortal(ctx, groundY) {
    if (!this.isReadyToEnter) return;

    const binding = HERO_WORLD_BINDINGS[this.currentWorldId] || HERO_WORLD_BINDINGS[1];
    const px = this.portalX;
    const portalW = 112;
    const portalH = 160;
    const topY = groundY - portalH;
    const centerY = groundY - portalH * 0.48;
    const pulse = 0.92 + Math.sin(this.elapsed * 4.5) * 0.08;

    ctx.save();

    // 1. Resplandor ambiental
    const aura = ctx.createRadialGradient(px, centerY, 10, px, centerY, 130 * pulse);
    aura.addColorStop(0, 'rgba(56, 189, 248, 0.42)');
    aura.addColorStop(0.55, 'rgba(250, 204, 21, 0.16)');
    aura.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(px, centerY, 130 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // 2. Sombra de contacto y pedestal asentado sobre la calzada
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.ellipse(px, groundY + 3, portalW * 0.66, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px - portalW * 0.6, groundY - 8, portalW * 1.2, 12, 4);
    ctx.fill();
    ctx.stroke();

    const floorGlow = ctx.createRadialGradient(px, groundY + 2, 4, px, groundY + 2, 64);
    floorGlow.addColorStop(0, 'rgba(125, 211, 252, 0.78)');
    floorGlow.addColorStop(0.6, 'rgba(250, 204, 21, 0.28)');
    floorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = floorGlow;
    ctx.beginPath();
    ctx.ellipse(px, groundY + 2, 64, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3. Vórtice dimensional dentro del vano trapezoidal inca
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(px - 35, groundY - 8);
    ctx.lineTo(px - 27, topY + 26);
    ctx.lineTo(px + 27, topY + 26);
    ctx.lineTo(px + 35, groundY - 8);
    ctx.closePath();
    ctx.clip();

    const vortexBg = ctx.createLinearGradient(px, topY + 26, px, groundY);
    vortexBg.addColorStop(0, '#0c4a6e');
    vortexBg.addColorStop(0.5, '#0284c7');
    vortexBg.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = vortexBg;
    ctx.fillRect(px - 45, topY + 22, 90, portalH);

    ctx.translate(px, centerY);
    for (let ring = 0; ring < 4; ring++) {
      const rx = (12 + ring * 8.5) * pulse;
      const ry = (22 + ring * 15) * pulse;
      const rot = this.elapsed * (ring % 2 === 0 ? 1.8 : -1.4) + ring;

      ctx.save();
      ctx.rotate(rot * 0.25);
      ctx.strokeStyle = ring === 0
        ? 'rgba(254, 240, 138, 0.95)'
        : `rgba(125, 211, 252, ${0.75 - ring * 0.14})`;
      ctx.lineWidth = ring === 0 ? 3.5 : 2.2;
      ctx.setLineDash([14, 8]);
      ctx.lineDashOffset = -this.elapsed * 32 * (ring + 1);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const coreGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 25 * pulse);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.45, 'rgba(186, 230, 253, 0.9)');
    coreGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 21 * pulse, 36 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 4. Estructura megalítica de piedra inca
    const stoneGrad = ctx.createLinearGradient(px - 52, topY, px + 52, groundY);
    stoneGrad.addColorStop(0, '#78716c');
    stoneGrad.addColorStop(0.5, '#57534e');
    stoneGrad.addColorStop(1, '#292524');

    ctx.fillStyle = stoneGrad;
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2.5;

    // Jamba izquierda
    ctx.beginPath();
    ctx.moveTo(px - 52, groundY - 8);
    ctx.lineTo(px - 42, topY + 24);
    ctx.lineTo(px - 27, topY + 24);
    ctx.lineTo(px - 35, groundY - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Jamba derecha
    ctx.beginPath();
    ctx.moveTo(px + 35, groundY - 8);
    ctx.lineTo(px + 27, topY + 24);
    ctx.lineTo(px + 42, topY + 24);
    ctx.lineTo(px + 52, groundY - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dintel superior
    ctx.beginPath();
    ctx.moveTo(px - 50, topY + 25);
    ctx.lineTo(px - 44, topY + 4);
    ctx.lineTo(px + 44, topY + 4);
    ctx.lineTo(px + 50, topY + 25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Emblema Solar (Inti)
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(px, topY + 14, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Runas cian en jambas
    ctx.fillStyle = '#38bdf8';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 8;
    for (let i = 0; i < 4; i++) {
      const ry = topY + 44 + i * 25;
      const offsetInward = i * 2;
      ctx.fillRect(px - 36 - offsetInward, ry, 5, 9);
      ctx.fillRect(px + 31 + offsetInward, ry, 5, 9);
    }
    ctx.shadowBlur = 0;

    // 5. Partículas ascendentes
    for (const p of this.portalParticles) {
      const py = groundY - 10 - p.progress * (portalH + 16);
      const alpha = Math.sin(p.progress * Math.PI);
      ctx.fillStyle = p.radius > 2.5
        ? `rgba(254, 240, 138, ${alpha})`
        : `rgba(125, 211, 252, ${alpha})`;
      ctx.beginPath();
      ctx.arc(px + p.offsetX, py, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Etiqueta del mundo destino encima del portal
    const labelBob = Math.sin(this.elapsed * 5) * 5;
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.lineWidth = 4;
    ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeText(`MUNDO ${binding.worldId} ▶`, px, topY - 10 + labelBob);
    ctx.fillText(`MUNDO ${binding.worldId} ▶`, px, topY - 10 + labelBob);

    ctx.restore();
  }

  _render() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (this.bgLoaded) {
      const scale = Math.max(
        canvas.width / this.bgImage.width,
        canvas.height / this.bgImage.height
      );
      const drawW = this.bgImage.width * scale;
      const drawH = this.bgImage.height * scale;
      const offsetX = (canvas.width - drawW) * 0.5;
      const offsetY = (canvas.height - drawH) * 0.5;

      ctx.drawImage(this.bgImage, offsetX, offsetY, drawW, drawH);
    }

    this._drawAtmosphere(ctx);

    const baseGroundY = canvas.height * this.groundRatioY;
    const playerGroundY = baseGroundY + this.player.yOffset;

    this._drawEntryPortal(ctx, baseGroundY);

    if (this.spriteSheet) {
      const frameW = this.spriteSheet.width / 6;
      const frameH = this.spriteSheet.height / 2;
      const sx = this.player.frame * frameW;
      const sy = this.player.animRow * frameH;
      const depthScale = 1 + (this.player.yOffset / 160);
      const s = Math.max(this.player.size, canvas.height * 0.21) * depthScale;

      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.ellipse(this.player.x, playerGroundY, s * 0.24, s * 0.065, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.imageSmoothingEnabled = Boolean(this.spriteSheet.smooth);
      ctx.translate(this.player.x, playerGroundY);
      ctx.scale(this.player.facing, 1);

      ctx.drawImage(
        this.spriteSheet,
        sx,
        sy,
        frameW,
        frameH,
        -s * 0.5,
        -s * (29 / 32),
        s,
        s
      );
      ctx.restore();
    }
  }

  _loop(timestamp) {
    if (!this.isActive) return;
    const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000);
    this.lastTime = timestamp;

    this._update(dt);
    this._render();

    this.rafId = requestAnimationFrame((t) => this._loop(t));
  }
}