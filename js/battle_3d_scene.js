import { audio } from './audio.js';
import * as THREE from 'three';
import { renderBoard } from './math_board.js';
import { SpriteBillboard } from './sprite_billboard.js';
import { BattleArena3D, ARENA_ANCHORS } from './battle_arena_3d.js';

const ease = {
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  in: (t) => t * t * t
};
const clamp01 = (v) => Math.min(1, Math.max(0, v));

const WORLD_NAMES = {
  1: 'Mundo 1 · El Asedio de los Andes',
  2: 'Mundo 2 · Los Caminos de Vitcos',
  3: 'Mundo 3 · La Crónica de la Selva',
  4: 'Mundo 4 · El Último Bastión'
};

const T_PORTAL_IN = 1.5;     // héroe absorbido por el portal
const T_FLASH_AT = 0.95;     // instante en que empieza el destello
const T_SWAP_AT = 1.3;       // el destello cubre la pantalla: cambio a la arena
const T_INTRO = 3.0;         // cinemática de llegada a la arena
const T_OUTRO_WIN = 1.7;     // victoria
const T_OUTRO_LOSE = 1.3;    // derrota

export class Battle3DScene {
  constructor({ scene, camera, pipeline, apiClient, onBattleEnd }) {
    this.scene = scene;
    this.camera = camera;
    this.pipeline = pipeline;
    this.apiClient = apiClient;
    this.onBattleEnd = onBattleEnd;

    this.isActive = false;
    this.phase = 'idle';
    this.phaseTime = 0;
    this.stageData = null;
    this.heroSprite = null;
    this.enemySprite = null;
    this.currentQuestion = null;
    this.answering = false;

    this.enemyHp = 100;
    this.enemyMaxHp = 100;
    this.selectedAction = 'attack';
    this.solarTimer = 15.0;
    this.solarMaxTime = 15.0;
    this.questionStartTime = 0;

    this.battleCameraPos = ARENA_ANCHORS.camFight.clone();
    this.battleLookAt = ARENA_ANCHORS.lookFight.clone();
    this.saved = null;
    this.shake = 0;
    this.lunge = 0;
    this.outroVictory = true;
    this.outroResult = {};
    this._questionPromise = null;
    this._camPos = new THREE.Vector3();
    this._look = new THREE.Vector3();

    this.particles = [];
    this.floaters = [];
    this.battleGroup = new THREE.Group();
    this.battleGroup.name = 'battle_fx_group';
    this.scene.add(this.battleGroup);

    this.arena = new BattleArena3D(this.scene, this.camera);

    this.hitLight = new THREE.PointLight(0xffd27a, 0, 12, 2);
    this.battleGroup.add(this.hitLight);

    this.enemyBar = this._makeEnemyBar();
    this.battleGroup.add(this.enemyBar.sprite);
    this.enemyBar.sprite.visible = false;

    this._ensureDom();
    this._bindBattleUI();
  }

  /* ------------------------------------------------------------------ DOM */

  _ensureDom() {
    const host = document.getElementById('game-viewport') || document.body;
    if (!document.getElementById('portal-transition')) {
      const el = document.createElement('div');
      el.id = 'portal-transition';
      el.dataset.state = 'idle';
      el.innerHTML = '<div class="pt-swirl"></div><div class="pt-core"></div>';
      host.appendChild(el);
    }
    if (!document.getElementById('arena-banner')) {
      const el = document.createElement('div');
      el.id = 'arena-banner';
      el.className = 'hidden';
      el.innerHTML = '<small id="arena-banner-world"></small><strong id="arena-banner-title"></strong><span id="arena-banner-sub"></span>';
      host.appendChild(el);
    }
    this.fxEl = document.getElementById('portal-transition');
    this.bannerEl = document.getElementById('arena-banner');
  }

  _setTransition(state) {
    if (this.fxEl) this.fxEl.dataset.state = state;
  }

  _showBanner(isBoss) {
    if (!this.bannerEl) return;
    const sd = this.stageData;
    document.getElementById('arena-banner-world').textContent = WORLD_NAMES[sd.worldId] || 'Vilcabamba';
    document.getElementById('arena-banner-title').textContent = isBoss ? `👑 ${sd.enemyName || 'Jefe de Zona'}` : `⚔️ ${sd.enemyName || 'Centinela'}`;
    document.getElementById('arena-banner-sub').textContent = `Etapa ${sd.stageOrder}/100 · ${isBoss ? 'Duelo de Jefe' : 'Duelo de Sabiduría y Kallpa'}`;
    this.bannerEl.classList.toggle('boss', Boolean(isBoss));
    this.bannerEl.classList.remove('hidden');
    this.bannerEl.classList.remove('play');
    void this.bannerEl.offsetWidth;
    this.bannerEl.classList.add('play');
  }

  _bindBattleUI() {
    document.getElementById('btn-act-attack')?.addEventListener('click', () => {
      this.selectedAction = 'attack';
      this._highlightActionButton('btn-act-attack');
    });
    document.getElementById('btn-act-quipu')?.addEventListener('click', () => {
      this.selectedAction = 'quipu';
      this._highlightActionButton('btn-act-quipu');
      this._toggleHint(true);
    });
    document.getElementById('btn-act-defend')?.addEventListener('click', () => {
      this.selectedAction = 'defend';
      this._highlightActionButton('btn-act-defend');
    });
    document.getElementById('btn-act-bag')?.addEventListener('click', () => {
      if (this.phase === 'fight' && !this.answering) this.onOpenBag?.();
    });
  }

  _highlightActionButton(activeId) {
    ['btn-act-attack', 'btn-act-quipu', 'btn-act-bag', 'btn-act-defend'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.outline = id === activeId ? '3px solid #facc15' : 'none';
    });
  }

  /* ------------------------------------------------------------- elementos 3D */

  _makeEnemyBar() {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 40;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, fog: false }));
    sprite.scale.set(2.3, 0.36, 1);
    sprite.renderOrder = 20;
    const draw = (ratio) => {
      const g = canvas.getContext('2d');
      g.clearRect(0, 0, 256, 40);
      g.fillStyle = 'rgba(10,12,20,0.85)'; g.fillRect(2, 8, 252, 26);
      g.strokeStyle = '#facc15'; g.lineWidth = 3; g.strokeRect(2, 8, 252, 26);
      const grd = g.createLinearGradient(0, 0, 256, 0);
      grd.addColorStop(0, '#ef4444'); grd.addColorStop(1, '#f97316');
      g.fillStyle = grd; g.fillRect(6, 12, 244 * clamp01(ratio), 18);
      tex.needsUpdate = true;
    };
    draw(1);
    return { sprite, draw, shown: 1, target: 1 };
  }

  _spawnGoldenParticles(origin, colorHex = 0xfacc15, count = 24, up = 1) {
    const geo = new THREE.OctahedronGeometry(0.1, 0);
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(colorHex).multiplyScalar(1.8), fog: false });
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(
        origin.x + (Math.random() - 0.5) * 0.8,
        origin.y + 0.8 + Math.random() * 0.8,
        origin.z + (Math.random() - 0.5) * 0.8
      );
      const velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 4.5,
        (1.8 + Math.random() * 3.5) * up,
        (Math.random() - 0.5) * 4.5
      );
      this.battleGroup.add(mesh);
      this.particles.push({ mesh, velocity, life: 0.9 + Math.random() * 0.3 });
    }
  }

  _spawnDustRing(origin, color = 0xd9c7a1, count = 26) {
    const geo = new THREE.SphereGeometry(0.1, 6, 5);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, depthWrite: false });
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(origin.x + Math.cos(a) * 0.5, origin.y + 0.1, origin.z + Math.sin(a) * 0.5);
      const v = new THREE.Vector3(Math.cos(a) * 3.2, 0.7 + Math.random() * 0.8, Math.sin(a) * 3.2);
      this.battleGroup.add(mesh);
      this.particles.push({ mesh, velocity: v, life: 0.7, gravity: 1.5 });
    }
  }

  _spawnFloater(position, text, color = '#ffffff', big = false) {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 96;
    const g = canvas.getContext('2d');
    g.font = `900 ${big ? 64 : 52}px "Plus Jakarta Sans", system-ui, sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 10; g.strokeStyle = 'rgba(20,10,0,0.95)'; g.strokeText(text, 128, 48);
    g.fillStyle = color; g.fillText(text, 128, 48);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, fog: false }));
    sprite.scale.set(big ? 3.0 : 2.4, big ? 1.12 : 0.9, 1);
    sprite.position.copy(position);
    sprite.renderOrder = 30;
    this.battleGroup.add(sprite);
    this.floaters.push({ sprite, life: 1.3, max: 1.3 });
  }

  _flashLight(position, color, intensity = 160) {
    this.hitLight.color.set(color);
    this.hitLight.position.copy(position).add(new THREE.Vector3(0, 1.4, 0.8));
    this.hitLight.intensity = intensity;
  }

  /* ----------------------------------------------------------------- flujo */

  startBattle(heroSprite, stageData) {
    audio.battle();
    if (this.isActive) return;

    this.isActive = true;
    this.phase = 'portal_in';
    this.phaseTime = 0;
    this.heroSprite = heroSprite;
    this.stageData = stageData;
    this.answering = false;
    this.enemyMaxHp = stageData.enemyMaxHp || (stageData.isBoss ? 180 : 90);
    this.enemyHp = this.enemyMaxHp;
    this.selectedAction = 'attack';
    this.shake = 0;
    this.lunge = 0;
    this._introSwapped = false;
    this._flashStarted = false;

    this.saved = {
      camPos: this.camera.position.clone(),
      camQuat: this.camera.quaternion.clone(),
      far: this.camera.far,
      heroPos: heroSprite.mesh.position.clone(),
      heroYaw: heroSprite.rig.rotation.y,
      bg: this.scene.background,
      fog: this.scene.fog,
      hidden: []
    };

    this.portalPos = new THREE.Vector3(stageData.x, stageData.y, stageData.z);
    this.heroStartPos = heroSprite.mesh.position.clone();

    document.getElementById('dialog-box')?.classList.add('hidden');
    document.getElementById('battle-overlay')?.classList.add('hidden');
    this._highlightActionButton('btn-act-attack');

    // La pregunta se pide ya, mientras dura la cinemática
    this._questionPromise = this.apiClient.fetchBattleQuestion({
      worldId: stageData.worldId || 1,
      stageOrder: stageData.stageOrder || 1
    });

    // Haz de luz dorado alrededor del héroe
    this._beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 1.1, 14, 28, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffd36a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })
    );
    this._beam.position.set(this.portalPos.x, this.portalPos.y + 7, this.portalPos.z);
    this.battleGroup.add(this._beam);
    this._beamLight = new THREE.PointLight(0xffc857, 0, 14, 2);
    this._beamLight.position.set(this.portalPos.x, this.portalPos.y + 1.5, this.portalPos.z);
    this.battleGroup.add(this._beamLight);
  }

  /** Cambia del diorama de la zona a la arena 3D del mundo. */
  _swapToArena() {
    const sd = this.stageData;
    const isBoss = Boolean(sd.isBoss);
    const worldId = sd.worldId || 1;

    this.arena.quality = this.pipeline.quality || 'high';
    const arena = this.arena.enter(worldId, { isBoss });

    // Oculta el diorama y las luces de la zona
    this.saved.hidden = this.scene.children.filter(
      (c) => c.visible && c !== this.battleGroup && c !== this.arena.root && c !== this.heroSprite.mesh
    );
    this.saved.hidden.forEach((c) => { c.visible = false; });

    this.saved.fov = this.camera.fov;
    this.saved.exposure = this.pipeline.renderer.toneMappingExposure;
    this.saved.bloom = { s: this.pipeline.bloomPass.strength, t: this.pipeline.bloomPass.threshold };
    this.camera.far = 700;
    this.camera.fov = 52.8;
    this._applyLens();
    this.pipeline.renderer.toneMappingExposure = 0.82;
    this.pipeline.bloomPass.strength = Math.min(this.saved.bloom.s, 0.3);
    this.pipeline.bloomPass.threshold = 0.9;
    this.pipeline.setGrade(arena.theme.grade);

    // Héroe: sale del portal de la arena
    const h = this.heroSprite;
    h.mesh.position.copy(ARENA_ANCHORS.gate);
    h.mesh.position.y = ARENA_ANCHORS.gate.y;
    h.rig.rotation.set(0, 0, 0);
    h.setFacingAngle(Math.PI / 2);
    h.setAnimationState('jump');
    h.updateGroundShadow(0);

    // Enemigo: surge del suelo en el círculo rúnico
    const enemyEntity = isBoss ? 'enemy_guardian_piedra' : (sd.enemyId || 'enemy_conquistador');
    this.enemySprite = new SpriteBillboard({ entityId: enemyEntity, scale: isBoss ? 2.35 : 1.8 });
    this.enemySprite.mesh.position.set(ARENA_ANCHORS.enemy.x, -2.6, ARENA_ANCHORS.enemy.z);
    this.enemySprite.setFacingAngle(-Math.PI / 2);
    this.enemySprite.mesh.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    this.battleGroup.add(this.enemySprite.mesh);
    this.enemyBar.shown = 1; this.enemyBar.target = 1; this.enemyBar.draw(1);
    this.enemyBar.sprite.visible = false;

    const enemyLabel = document.getElementById('battle-enemy-label');
    if (enemyLabel) enemyLabel.textContent = `⚔️ Etapa ${sd.stageOrder}: ${sd.enemyName || 'Centinela'} (${this.enemyHp} PV)`;

    this._introHeroLanded = false;
    this._introEnemyRisen = false;
    this._bannerShown = false;
    this._introFrom = new THREE.Vector3(-10.5, 6.8, 11.5);
    this._beam.visible = false;
    this._beamLight.intensity = 0;
    this.camera.position.copy(this._introFrom);
    this.camera.lookAt(0, 1.8, 0);
  }

  _beginFight() {
    this.phase = 'fight';
    this.phaseTime = 0;
    this.shake = 0;
    this.heroSprite.setAnimationState('idle');
    this.heroSprite.setFacingAngle(Math.PI / 2);
    this.enemyBar.sprite.visible = true;
    document.getElementById('battle-overlay')?.classList.remove('hidden');
    this.bannerEl?.classList.add('hidden');
    this._loadNextQuestion();
  }

  async _loadNextQuestion() {
    this.solarTimer = this.solarMaxTime;
    this.questionStartTime = performance.now();
    this._toggleHint(false);
    this.answering = true; // bloquea clics hasta que haya pregunta

    const promise = this._questionPromise || this.apiClient.fetchBattleQuestion({
      worldId: this.stageData.worldId || 1,
      stageOrder: this.stageData.stageOrder || 1
    });
    this._questionPromise = null;
    const question = await promise;
    if (!this.isActive || this.phase !== 'fight') return;

    this.currentQuestion = question;
    this._renderQuestionBoard(question);
    this.solarTimer = this.solarMaxTime;
    this.questionStartTime = performance.now();
    this.answering = false;
  }

  _renderQuestionBoard(question) {
    const titleEl = document.getElementById('amauta-title');
    const promptEl = document.getElementById('math-prompt-text');
    const visualEl = document.getElementById('math-visual-aid');
    const optionsEl = document.getElementById('math-options-grid');
    const hintEl = document.getElementById('math-hint-box');

    if (titleEl) {
      titleEl.textContent = `Mundo ${this.stageData.worldId} · Etapa ${this.stageData.stageOrder}/100 (${question.difficulty.toUpperCase()})`;
    }
    if (promptEl) promptEl.textContent = question.prompt;
    if (hintEl) hintEl.textContent = `💡 Pista del Amauta: ${question.hint}`;

    if (visualEl) {
      renderBoard(visualEl, question.visual, question.capacity
        ? `📘 Competencia CNEB: ${question.capacity}`
        : '📘 Resuelve el reto para derrotar al guardián de esta etapa');
    }

    if (optionsEl) {
      optionsEl.innerHTML = '';
      (question.options || []).forEach((opt) => {
        const btn = document.createElement('button');
        btn.className = 'tactile-btn';
        btn.textContent = opt.label || opt;
        btn.addEventListener('click', () => this._handleAnswerSelection(opt));
        optionsEl.appendChild(btn);
      });
    }
  }

  _toggleHint(visible) {
    const hintEl = document.getElementById('math-hint-box');
    if (!hintEl) return;
    if (visible) hintEl.classList.remove('hidden');
    else hintEl.classList.add('hidden');
  }

  /** El reloj se detiene mientras la alforja está abierta: revisar ítems no quita el crítico. */
  pause() {
    if (this.isActive && !this.pausedAt) this.pausedAt = performance.now();
  }

  resume() {
    if (!this.pausedAt) return;
    this.questionStartTime += performance.now() - this.pausedAt;
    this.pausedAt = 0;
  }

  /** Efecto visual de un consumible ya descontado por el servidor. */
  showItemEffect(item) {
    if (!this.isActive || this.phase !== 'fight') return;
    const unit = item.stat_type === 'heal_hp' ? 'PV' : 'Kallpa';
    this._spawnGoldenParticles(this.heroSprite.mesh.position, 0x4ade80, 18);
    this._spawnFloater(this.heroSprite.mesh.position.clone().add(new THREE.Vector3(0, 2.6, 0)), `+${item.stat_value} ${unit}`, '#86efac');
  }

  async _handleAnswerSelection(option) {
    if (!this.isActive || this.phase !== 'fight' || !this.currentQuestion || this.answering) return;
    this.answering = true;

    const elapsedSec = (performance.now() - this.questionStartTime) / 1000;
    const isSolarCritical = this.solarTimer > 0;

    const result = await this.apiClient.submitAnswer({
      questionId: this.currentQuestion.id,
      selectedOption: option,
      responseTimeSec: Number(elapsedSec.toFixed(2)),
      worldId: this.stageData.worldId || 1,
      stageOrder: this.stageData.stageOrder || 1,
      action: this.selectedAction
    });

    const diffEl = document.getElementById('hud-difficulty');
    if (diffEl && result.new_difficulty) {
      const labels = { basico: 'Básico', intermedio: 'Intermedio', avanzado: 'Avanzado' };
      diffEl.textContent = labels[result.new_difficulty] || result.new_difficulty;
    }
    // PV, Kallpa y maíz vienen del servidor. Si hubo retirada se muestra 0 hasta salir del duelo.
    if (result.rpg) {
      this.onRpg?.(result.retreated ? { ...result.rpg, hp: 0 } : result.rpg);
    }

    const heroPos = this.heroSprite.mesh.position;
    const enemyPos = this.enemySprite.mesh.position;

    if (result.is_correct) {
      const backendDmg = result.damage_dealt || (isSolarCritical ? 120 : 85);
      const totalDamage = this.selectedAction === 'quipu' ? Math.round(backendDmg * 1.15) : backendDmg;
      this.enemyHp = Math.max(0, this.enemyHp - totalDamage);
      this.enemyBar.target = this.enemyHp / this.enemyMaxHp;

      this.heroSprite.triggerAttackSwing();
      this.lunge = 0.55;
      this.shake = result.is_critical || isSolarCritical ? 0.55 : 0.3;
      const crit = Boolean(result.is_critical || isSolarCritical);
      this._spawnGoldenParticles(enemyPos, crit ? 0xfacc15 : 0x38bdf8, crit ? 40 : 20);
      this._flashLight(enemyPos, crit ? 0xffd05a : 0x6cc8ff, crit ? 260 : 150);
      this._spawnFloater(enemyPos.clone().add(new THREE.Vector3(0, 3.0, 0)), `-${totalDamage}`, crit ? '#fde047' : '#e0f2fe', crit);
      if (crit) this._spawnFloater(enemyPos.clone().add(new THREE.Vector3(0, 3.9, 0)), '¡CRÍTICO DEL INTI!', '#fbbf24', false);
      this.pipeline.setFlash(crit ? 0.16 : 0.07);
      audio.play(crit ? 'critico' : 'acierto');
      if (result.reward_multiplier > 1) {
        this._spawnFloater(heroPos.clone().add(new THREE.Vector3(0, 3.0, 0)), '¡Racha ×2!', '#86efac');
      }

      this._finishBattle(true, result);
    } else {
      this.enemySprite.triggerAttackSwing();
      audio.play('fallo');
      const incomingDmg = result.damage_taken || 18;
      this.shake = 0.4;
      this._flashLight(heroPos, 0xff4d4d, 120);
      this._spawnFloater(heroPos.clone().add(new THREE.Vector3(0, 3.0, 0)), `-${incomingDmg}`, '#fca5a5');
      this._spawnGoldenParticles(heroPos, 0xef4444, 14);
      this._setTransition('hurt');
      setTimeout(() => { if (this.fxEl?.dataset.state === 'hurt') this._setTransition('idle'); }, 260);

      if (result.retreated) {
        this._finishBattle(false, result);
        return;
      }
      // Solo sin conexión: el daño se muestra en pantalla y no se guarda
      const hpBar = document.getElementById('hud-hp-bar');
      const hpText = document.getElementById('hud-hp-text');
      if (!result.rpg && hpBar && hpText) {
        const nextHp = Math.max(0, hpBar.value - incomingDmg);
        hpBar.value = nextHp;
        hpText.textContent = `${nextHp}/${hpBar.max}`;
        if (nextHp <= 0) {
          this._finishBattle(false, result);
          return;
        }
      }

      // Si el nivel cambió tras fallar, se trae la variante del nuevo nivel
      if (result.new_difficulty && result.new_difficulty !== this.currentQuestion.difficulty) {
        await this._loadNextQuestion();
      } else {
        this.answering = false;
      }
      if (result.show_hint && this.phase === 'fight') this._toggleHint(true);
    }
  }

  /** Inicia la salida (victoria o derrota). La arena se desmonta al terminar. */
  _finishBattle(victory, result = {}) {
    this.outroVictory = victory;
    this.outroResult = result;
    this.phase = 'outro';
    this.phaseTime = 0;
    this._outroSwapped = false;
    this._outroDone = false;
    setTimeout(() => audio.play(victory ? 'victoria' : 'retirada'), 500);
    document.getElementById('battle-overlay')?.classList.add('hidden');
    if (victory) {
      this.heroSprite.setAnimationState('jump');
    } else {
      this.heroSprite.setAnimationState('idle');
    }
  }

  _restoreWorld() {
    const s = this.saved;
    audio.ambient();
    this.arena.exit();
    this.scene.background = s.bg;
    this.scene.fog = s.fog;
    s.hidden.forEach((c) => { c.visible = true; });
    this.camera.far = s.far;
    this.camera.fov = s.fov;
    this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    this.pipeline.renderer.toneMappingExposure = s.exposure;
    this.pipeline.bloomPass.strength = s.bloom.s;
    this.pipeline.bloomPass.threshold = s.bloom.t;
    this.camera.position.copy(s.camPos);
    this.camera.quaternion.copy(s.camQuat);
    this.pipeline.setGrade(null);
    this.pipeline.setFlash(0);

    const h = this.heroSprite;
    h.mesh.position.copy(s.heroPos);
    h.rig.rotation.set(0, s.heroYaw, 0);
    h.setAnimationState('idle');
    h.updateGroundShadow(s.heroPos.y);

    if (this.enemySprite) {
      this.battleGroup.remove(this.enemySprite.mesh);
      this.enemySprite.dispose();
      this.enemySprite = null;
    }
    this.enemyBar.sprite.visible = false;
    this.bannerEl?.classList.add('hidden');
  }

  _endBattleNow() {
    this.isActive = false;
    this.phase = 'idle';
    this._setTransition('out');
    setTimeout(() => this._setTransition('idle'), 900);
    if (this.onBattleEnd) {
      this.onBattleEnd({ victory: this.outroVictory, stageData: this.stageData, result: this.outroResult });
    }
  }

  /* --------------------------------------------------------------- update */

  update(delta) {
    this._updateEffects(delta);
    this.arena.update(delta);
    if (!this.isActive) return;

    this.phaseTime += delta;
    const t = this.phaseTime;
    const h = this.heroSprite;

    switch (this.phase) {
      case 'portal_in': this._updatePortalIn(t, delta); break;
      case 'intro': this._updateIntro(t, delta); break;
      case 'fight': this._updateFight(t, delta); break;
      case 'outro': this._updateOutro(t, delta); break;
      default: break;
    }

    if (this.enemySprite) this.enemySprite.update(delta);
  }

  _updateEffects(delta) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= delta;
      p.velocity.y -= (p.gravity ?? 7.5) * delta;
      p.mesh.position.addScaledVector(p.velocity, delta);
      p.mesh.scale.setScalar(Math.max(0.01, p.life));
      if (p.life <= 0) {
        this.battleGroup.remove(p.mesh);
        this.particles.splice(i, 1);
      }
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.life -= delta;
      f.sprite.position.y += delta * 1.1;
      f.sprite.material.opacity = clamp01(f.life / 0.5);
      if (f.life <= 0) {
        this.battleGroup.remove(f.sprite);
        f.sprite.material.map?.dispose();
        f.sprite.material.dispose();
        this.floaters.splice(i, 1);
      }
    }
    if (this.hitLight.intensity > 0) this.hitLight.intensity = Math.max(0, this.hitLight.intensity - delta * 700);
    const fl = this.pipeline.gradePass?.uniforms.flash;
    if (fl && fl.value > 0 && this.phase !== 'portal_in') fl.value = Math.max(0, fl.value - delta * 0.5);
  }

  _updatePortalIn(t, delta) {
    const h = this.heroSprite;
    const p = this.portalPos;

    // Los primeros 0.3 s el héroe camina al centro del portal
    const walk = ease.out(clamp01(t / 0.3));
    h.mesh.position.x = THREE.MathUtils.lerp(this.heroStartPos.x, p.x, walk);
    h.mesh.position.z = THREE.MathUtils.lerp(this.heroStartPos.z, p.z, walk);
    const lift = ease.in(clamp01((t - 0.2) / 0.9));
    h.mesh.position.y = p.y + lift * 3.6;
    h.setAnimationState(t < 0.3 ? 'walk' : 'jump', 1.2);
    h.rig.rotation.y += delta * (4 + lift * 22);
    h.updateGroundShadow(p.y);

    // Haz y luz del portal
    const grow = clamp01(t / 0.5);
    this._beam.material.opacity = 0.5 * grow * (1 - clamp01((t - 1.1) / 0.3));
    this._beam.scale.set(1 + Math.sin(t * 20) * 0.04, 1, 1 + Math.sin(t * 20) * 0.04);
    this._beamLight.intensity = 220 * grow;
    if (Math.random() < 0.9) this._spawnGoldenParticles(new THREE.Vector3(p.x, p.y - 0.4 + lift * 2.6, p.z), 0xffd36a, 2, 1.3);

    // Cámara: se acerca y mira hacia arriba
    const camTarget = new THREE.Vector3(p.x + 2.2 * (1 - lift), p.y + 2.6 + lift * 1.5, p.z + 6.2 - lift * 1.6);
    this.camera.position.lerp(camTarget, 1 - Math.pow(0.001, delta));
    this.camera.lookAt(p.x, p.y + 1.4 + lift * 3.0, p.z);

    // Destello en espiral cubre la pantalla
    if (!this._flashStarted && t >= T_FLASH_AT) {
      this._flashStarted = true;
      this._setTransition('in');
    }
    this.pipeline.setFlash(clamp01((t - 0.8) / 0.55) * 0.3);

    if (!this._introSwapped && t >= T_SWAP_AT) {
      this._introSwapped = true;
      this.battleGroup.remove(this._beam);
      this.battleGroup.remove(this._beamLight);
      this._beam.geometry.dispose(); this._beam.material.dispose();
      this._swapToArena();
      this.phase = 'intro';
      this.phaseTime = 0;
      this._setTransition('out');
      this.pipeline.setFlash(0);
    }
  }

  _updateIntro(t, delta) {
    const h = this.heroSprite;
    const e = this.enemySprite;
    const A = ARENA_ANCHORS;

    // Héroe: sale volando del portal y aterriza (0 – 1.1 s)
    const hp = clamp01(t / 1.1);
    if (hp < 1) {
      const k = ease.out(hp);
      h.mesh.position.x = THREE.MathUtils.lerp(A.gate.x + 1.2, A.hero.x, k);
      h.mesh.position.z = THREE.MathUtils.lerp(A.gate.z + 0.8, A.hero.z, k);
      h.mesh.position.y = THREE.MathUtils.lerp(A.gate.y, 0, ease.in(hp)) + Math.sin(hp * Math.PI) * 1.8;
      h.rig.rotation.y += delta * 12;
      h.setAnimationState('jump');
      h.updateGroundShadow(0);
    } else if (!this._introHeroLanded) {
      this._introHeroLanded = true;
      h.mesh.position.set(A.hero.x, 0, A.hero.z);
      h.setAnimationState('idle');
      h.setFacingAngle(Math.PI / 2);
      h.updateGroundShadow(0);
      this._spawnDustRing(A.hero);
      this.shake = 0.5;
      this._flashLight(A.hero, 0xffe08a, 120);
    }
    this.arena.gateEnergy = 1 - clamp01((t - 1.0) / 1.6) * 0.65;

    // Enemigo: emerge del suelo (0.7 – 1.7 s)
    const ep = clamp01((t - 0.7) / 1.0);
    if (e) {
      e.mesh.position.y = THREE.MathUtils.lerp(-2.6, 0, ease.out(ep));
      e.updateGroundShadow(0);
      if (ep > 0 && ep < 1 && Math.random() < 0.5) this._spawnGoldenParticles(new THREE.Vector3(A.enemy.x, 0, A.enemy.z), this.stageData.isBoss ? 0xff4d5e : 0xfacc15, 2, 0.8);
      if (ep >= 1 && !this._introEnemyRisen) {
        this._introEnemyRisen = true;
        this._spawnDustRing(A.enemy, this.stageData.isBoss ? 0xff9a9a : 0xd9c7a1);
        this.shake = Math.max(this.shake, this.stageData.isBoss ? 0.85 : 0.4);
        e.setAnimationState('idle');
      }
    }

    if (!this._bannerShown && t > 1.2) {
      this._bannerShown = true;
      this._showBanner(Boolean(this.stageData.isBoss));
    }

    // Cámara: gran paneo de grúa hasta la posición de duelo
    const k = ease.inOut(clamp01(t / T_INTRO));
    this._camPos.lerpVectors(this._introFrom, A.camFight, k);
    this._camPos.y += Math.sin(k * Math.PI) * 1.4;
    this._look.set(0, THREE.MathUtils.lerp(1.8, A.lookFight.y, k), 0);
    this._applyCamera(this._camPos, this._look, delta, false);

    if (t >= T_INTRO) this._beginFight();
  }

  _updateFight(t, delta) {
    if (this.pausedAt) delta = 0;
    const A = ARENA_ANCHORS;
    const h = this.heroSprite;

    // Embestida corta al acertar
    if (this.lunge > 0) {
      this.lunge = Math.max(0, this.lunge - delta);
      const s = Math.sin((1 - this.lunge / 0.55) * Math.PI);
      h.mesh.position.x = A.hero.x + s * 2.0;
    } else {
      h.mesh.position.x = A.hero.x;
    }

    // Respiración de cámara
    this._camPos.set(A.camFight.x + Math.sin(t * 0.45) * 0.4, A.camFight.y + Math.sin(t * 0.6) * 0.12, A.camFight.z + Math.sin(t * 0.3) * 0.15);
    this._look.copy(A.lookFight);
    this._applyCamera(this._camPos, this._look, delta, true);

    if (this.solarTimer > 0) {
      this.solarTimer = Math.max(0, this.solarTimer - delta);
      const solarBar = document.getElementById('solar-timer-bar');
      if (solarBar) solarBar.value = (this.solarTimer / this.solarMaxTime) * 100;
    }

    this.enemyBar.shown += (this.enemyBar.target - this.enemyBar.shown) * Math.min(1, delta * 6);
    this.enemyBar.draw(this.enemyBar.shown);
    if (this.enemySprite) this.enemyBar.sprite.position.set(this.enemySprite.mesh.position.x, this.stageData.isBoss ? 3.4 : 2.6, this.enemySprite.mesh.position.z);
  }

  _updateOutro(t, delta) {
    const A = ARENA_ANCHORS;
    const e = this.enemySprite;
    const h = this.heroSprite;
    const dur = this.outroVictory ? T_OUTRO_WIN : T_OUTRO_LOSE;

    this.enemyBar.shown += (this.enemyBar.target - this.enemyBar.shown) * Math.min(1, delta * 6);
    this.enemyBar.draw(this.enemyBar.shown);

    if (this.outroVictory && e) {
      const k = ease.in(clamp01((t - 0.35) / 0.9));
      e.mesh.scale.setScalar(Math.max(0.01, 1 - k));
      e.mesh.position.y = k * 2.4;
      e.rig.rotation.y += delta * (6 + k * 30);
      this.enemyBar.sprite.visible = k < 0.2;
      if (t > 0.35 && t < 1.2 && Math.random() < 0.8) this._spawnGoldenParticles(e.mesh.position, 0xffd36a, 3, 1.3);
      // Salto de victoria del héroe
      const jp = clamp01((t - 0.9) / 0.7);
      h.mesh.position.y = Math.sin(jp * Math.PI) * 1.1;
      h.rig.rotation.y += delta * 8 * (jp > 0 && jp < 1 ? 1 : 0);
      h.updateGroundShadow(0);
    } else if (!this.outroVictory) {
      const k = ease.out(clamp01(t / 0.7));
      h.rig.rotation.z = k * 1.35;
      h.mesh.position.y = 0.1;
      this.enemyBar.sprite.visible = false;
    }

    // Cámara: lento acercamiento
    const k = ease.out(clamp01(t / dur));
    this._camPos.set(A.camFight.x, A.camFight.y - 0.4 * k, A.camFight.z - 1.8 * k);
    this._look.set(0, 1.3, 0);
    this._applyCamera(this._camPos, this._look, delta, true);

    if (!this._outroSwapped && t >= dur - 0.45) {
      this._outroSwapped = true;
      this._setTransition('in');
    }
    if (!this._outroDone && t >= dur) {
      this._outroDone = true;
      this._restoreWorld();
      this._endBattleNow();
    }
  }

  /** Desplazamiento de lente: el foco del encuadre sube y queda libre del panel inferior. */
  _applyLens() {
    const w = window.innerWidth, h = window.innerHeight;
    this._lensKey = `${w}x${h}`;
    this.camera.aspect = w / h;
    this.camera.setViewOffset(w, h * 1.28, 0, h * 0.28, w, h);
  }

  _applyCamera(pos, look, delta, smooth) {
    if (this._lensKey !== `${window.innerWidth}x${window.innerHeight}`) this._applyLens();
    if (smooth) this.camera.position.lerp(pos, 1 - Math.pow(0.0005, delta));
    else this.camera.position.copy(pos);

    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - delta * 1.8);
      const s = this.shake * this.shake;
      this.camera.position.x += (Math.random() - 0.5) * 0.5 * s;
      this.camera.position.y += (Math.random() - 0.5) * 0.4 * s;
    }
    this.camera.lookAt(look);
    this.pipeline.setFocalDistance(this.camera.position.distanceTo(look));
  }
}
