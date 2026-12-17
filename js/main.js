import { audio } from './audio.js';
import * as THREE from 'three';
import { HD2DPipeline } from './hd2d_pipeline.js';
import { SpriteBillboard } from './sprite_billboard.js';
import { World3DBuilder } from './world_3d_builder.js';
import { PachakutiApiClient } from './api_client.js';
import { Battle3DScene } from './battle_3d_scene.js';
import { EnvironmentalPuzzles3D } from './environmental_puzzles_3d.js';
import { getZoneSlots, getZoneSpawn, getZoneName } from './zone_registry.js';
import { PerformanceMonitor } from './perf_monitor.js';
import { InteractiveLoadingScreen } from './loading_screen.js';
import { TamboUI } from './tambo_ui.js';
import { setHeroEquipment, equippedCodes } from './equipment.js';
import { renderHeroSheet } from './hero_sheet.js';
import { AuthScreen } from './auth_screen.js';

const WORLD_CONFIGS = {
  1: {
    worldId: 1,
    heroId: 'inca_manco',
    heroName: 'Manco Inca',
    subtitle: 'Mundo 1 · Cantidad (100 retos)',
    intro: '¡Apu Manco Inca! Explora las zonas de Vilcabamba y resuelve los 100 retos de números, operaciones y fracciones.'
  },
  2: {
    worldId: 2,
    heroId: 'inca_sayri_tupac',
    heroName: 'Sayri Túpac',
    subtitle: 'Mundo 2 · Regularidad (100 retos)',
    intro: '¡Sayri Túpac en Vitcos! Descubre patrones, secuencias y equivalencias en las 100 etapas de este capítulo.'
  },
  3: {
    worldId: 3,
    heroId: 'inca_titu_cusi',
    heroName: 'Titu Cusi Yupanqui',
    subtitle: 'Mundo 3 · Gestión de Datos (100 retos)',
    intro: '¡Sabio Titu Cusi! Interpreta tablas, gráficos y probabilidades a lo largo de 100 desafíos en la selva.'
  },
  4: {
    worldId: 4,
    heroId: 'inca_tupac_amaru_i',
    heroName: 'Túpac Amaru I',
    subtitle: 'Mundo 4 · Forma y Geometría (100 retos)',
    intro: '¡Paladín Túpac Amaru I! Domina perímetros, áreas y simetría en los 100 retos del Templo del Sol.'
  }
};

const HERO_TO_WORLD = {
  inca_manco: 1,
  inca_sayri_tupac: 2,
  inca_titu_cusi: 3,
  inca_tupac_amaru_i: 4
};


class PachakutiHD2DApp {
  constructor() {
    this.canvas = document.getElementById('hd2d-canvas');
    this.clock = new THREE.Clock();

    this.keys = {};
    this.moveTarget = null;
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();

    this.hero = null;
    this.heroVelocity = new THREE.Vector3(0, 0, 0);
    this.heroVerticalVel = 0;
    this.isGrounded = true;
    this.baseWalkSpeed = 5.8;
    this.sprintMultiplier = 1.48;

    this.cameraYaw = 0;
    this.cameraDistance = 11.8;
    this.cameraHeight = 8.4;
    this.isOrbitDragging = false;
    this.lastPointerX = 0;

    this.nearestInteractable = null;

    this.currentWorldId = 1;
    this.currentZone = 1;
    this.worldStages = [];
    this.worldProgress = { highest_unlocked_stage: 1, current_difficulty: 'basico' };

    this.apiClient = new PachakutiApiClient();
    this.authScreen = new AuthScreen(this.apiClient);
    this.loadingScreen = new InteractiveLoadingScreen('hd2d-loading-screen');

    this._initScene();
    this._initLights();
    this._initSubsystems();
    this._initWorldAndHero();
    this._bindControls();

    window.addEventListener('resize', () => this._onResize());
    this.animate();
  }

  _initScene() {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      180
    );

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false,
      powerPreference: 'high-performance'
    });

    this.pipeline = new HD2DPipeline(this.renderer, this.scene, this.camera);

    // Medidor de rendimiento (F3) y calidad automática; recuerda la calidad elegida en este navegador
    const qualitySelect = document.getElementById('select-fx-quality');
    this.perf = new PerformanceMonitor({ renderer: this.pipeline.renderer, pipeline: this.pipeline, selectEl: qualitySelect });
    window.pachakutiPerf = this.perf;
    const savedQuality = PerformanceMonitor.savedQuality();
    if (savedQuality && savedQuality !== this.pipeline.quality) {
      this.pipeline.applyQualityPreset(savedQuality);
      if (qualitySelect) qualitySelect.value = savedQuality;
    }
    this.worldBuilder = new World3DBuilder(this.scene, this.camera);

    const destGeo = new THREE.RingGeometry(0.22, 0.36, 24);
    destGeo.rotateX(-Math.PI / 2);
    const destMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide });
    this.destinationRing = new THREE.Mesh(destGeo, destMat);
    this.destinationRing.visible = false;
    this.scene.add(this.destinationRing);
  }

  _initLights() {
    const hemiLight = new THREE.HemisphereLight(0xfffbeb, 0x334155, 0.95);
    this.scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff3c4, 2.2);
    sunLight.position.set(14, 22, 16);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 70;
    const d = 24;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    this.scene.add(sunLight);
  }

  _initSubsystems() {
    this.battleScene = new Battle3DScene({
      scene: this.scene,
      camera: this.camera,
      pipeline: this.pipeline,
      apiClient: this.apiClient,
      onBattleEnd: ({ victory, stageData, result }) => this._handleBattleEnd(victory, stageData, result)
    });

    this.tambo = new TamboUI({
      api: this.apiClient,
      onRpg: (rpg) => this._syncRpgHud(rpg),
      onInventory: (inventory) => this._applyEquipment(inventory),
      preview: (canvas) => {
        const sheet = this.hero && renderHeroSheet(this.hero.entityId, 0.45); // casi de frente
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (sheet) ctx.drawImage(sheet, 0, 0, 256, 256, 0, 0, canvas.width, canvas.height);
      },
      onUse: (item) => this.battleScene.showItemEffect(item),
      onOpen: () => { this.keys = {}; this.moveTarget = null; this.battleScene.pause(); },
      onClose: () => { this.keys = {}; this.battleScene.resume(); }
    });
    this.battleScene.onRpg = (rpg) => this._syncRpgHud(rpg);
    this.battleScene.onOpenBag = () => this.tambo.open({ combat: true });

    this.envPuzzles = new EnvironmentalPuzzles3D(
      this.scene,
      this.worldBuilder,
      (solvedDef) => {
        this._showQuickDialog(
          '¡Mecanismo Ancestral Activado!',
          `Has resuelto "${solvedDef.title}". El camino ha quedado despejado.`
        );
      }
    );
  }

  async _initWorldAndHero() {
    const user = await this.authScreen.require();
    const logoutButton = document.getElementById('btn-logout');
    logoutButton.textContent = `👤 ${user.display_name} · Salir`;
    logoutButton.onclick = async () => {
      await this.apiClient.logout();
      window.location.reload();
    };

    audio.init();
    const audioButton = document.getElementById('btn-audio');
    const showAudio = () => {
      audioButton.textContent = audio.muted ? '🔇' : '🔊';
      audioButton.setAttribute('aria-pressed', String(!audio.muted));
    };
    audioButton.onclick = () => { audio.toggle(); showAudio(); audioButton.blur(); };
    showAudio();

    const tambo = await this.apiClient.fetchTambo();
    if (tambo) this._applyEquipment(tambo.inventory);

    const initialWorldId = Number(document.getElementById('select-world')?.value) || 1;
    this.loadingScreen.show(initialWorldId, 'Iniciando crónica en Vilcabamba...');
    this.loadingScreen.setProgress(20, 'Cargando perfil del héroe...');
    // Acertijos ya resueltos por este estudiante (servidor + navegador)
    this.envPuzzles.setApi(this.apiClient);
    await this.envPuzzles.syncWithServer();

    this.loadingScreen.setProgress(50, 'Construyendo diorama y arquitectura 3D...');
    this.worldBuilder.buildZoneGeometry(1, 1);
    this.envPuzzles.buildFromDefinitions(this.worldBuilder.zonePuzzleDefs);

    await this.switchWorld(initialWorldId, true);
  }

  async switchWorld(requestedWorldId, isInitial = false) {
    audio.ambient(Number(requestedWorldId) || 1);
    const resolvedWorldId = WORLD_CONFIGS[Number(requestedWorldId)] ? Number(requestedWorldId) : 1;
    const cfg = WORLD_CONFIGS[resolvedWorldId];
    const targetWorldId = HERO_TO_WORLD[cfg.heroId] || resolvedWorldId;
    this.currentWorldId = targetWorldId;

    if (!isInitial) {
      this.loadingScreen.show(targetWorldId, `${cfg.heroName} viaja hacia ${cfg.subtitle}...`);
      this.loadingScreen.setProgress(35, `Preparando escenario 3D de ${cfg.subtitle}...`);
    } else {
      this.loadingScreen.setProgress(75, `Sincronizando retos de ${cfg.subtitle}...`);
    }

    this.loadingScreen.setProgress(88, `Descargando las 100 etapas del Mundo ${targetWorldId}...`);
    const state = await this.apiClient.fetchWorldMapState(targetWorldId);
    this.worldStages = state.stages || [];
    this.worldProgress = state.progress || { highest_unlocked_stage: 1, current_difficulty: 'basico' };

    const highest = Math.min(100, this.worldProgress.highest_unlocked_stage || 1);
    const activeZone = Math.ceil(highest / 10);

    const entry = await this.loadingScreen.waitForPlayerEntry(`${cfg.subtitle} · Zona ${activeZone}`);
    const confirmedWorldId = HERO_TO_WORLD[entry?.heroId] || entry?.worldId || targetWorldId;
    const confirmedCfg = WORLD_CONFIGS[confirmedWorldId] || cfg;

    this.currentWorldId = confirmedWorldId;

    const worldSelect = document.getElementById('select-world');
    if (worldSelect) worldSelect.value = String(confirmedWorldId);

    document.getElementById('hud-hero-name').textContent = confirmedCfg.heroName;
    document.getElementById('hud-world-title').textContent = confirmedCfg.subtitle;

    this._syncRpgHud(state.rpg);

    const diffEl = document.getElementById('hud-difficulty');
    if (diffEl) {
      const labels = { basico: 'Básico', intermedio: 'Intermedio', avanzado: 'Avanzado' };
      diffEl.textContent = labels[this.worldProgress.current_difficulty] || 'Básico';
    }

    if (this.hero) {
      this.scene.remove(this.hero.mesh);
      this.hero.dispose();
    }
    this.hero = new SpriteBillboard({
      entityId: confirmedCfg.heroId,
      scale: 1.75
    });
    this.scene.add(this.hero.mesh);

    this.renderZoneStages(activeZone);

    if (isInitial) {
      this._showQuickDialog(
        `¡Bienvenido al Mundo ${confirmedWorldId}: ${confirmedCfg.heroName}!`,
        'Usa WASD/Flechas para caminar, Shift para correr, Espacio para saltar y Q/E o clic derecho para rotar la cámara 3D.'
      );
    } else {
      this._showQuickDialog(confirmedCfg.heroName, confirmedCfg.intro);
    }
  }

  /**
   * Reconstruye la escena 3D completa para la Zona indicada (1 a 10)
   * y despliega sus 10 portales de batalla sobre las superficies reales.
   */
  /** Muestra el nombre de cada zona del mundo activo en el selector. */
  _refreshZoneLabels() {
    const sel = document.getElementById('select-zone');
    if (!sel) return;
    [...sel.options].forEach((opt) => {
      const n = Number(opt.value);
      opt.textContent = `Zona ${n} · ${getZoneName(this.currentWorldId, n)} (Etapas ${(n - 1) * 10 + 1}–${n * 10})`;
    });
  }

  renderZoneStages(zoneNumber) {
    this.currentZone = Math.max(1, Math.min(10, Number(zoneNumber)));
    const zoneSelect = document.getElementById('select-zone');
    if (zoneSelect) zoneSelect.value = String(this.currentZone);

    this._refreshZoneLabels();
    this.perf.setContext(`M${this.currentWorldId}·Z${zoneNumber}`);

    // 1. Construir la geometría 3D específica de la zona elegida
    this.worldBuilder.buildZoneGeometry(this.currentWorldId, this.currentZone);

    // 2. Reconstruir los acertijos de la zona (definidos junto a cada zona en zones_world1..4.js)
    this.envPuzzles.buildFromDefinitions(this.worldBuilder.zonePuzzleDefs);

    // 3. Ubicar al héroe en el punto de inicio seguro de la zona
    if (this.hero) {
      const custom = getZoneSpawn(this.currentWorldId, this.currentZone);
      const spawnX = custom ? custom.x : 0;
      const spawnZ = custom ? custom.z : ((this.currentZone === 3 || this.currentZone === 9) ? 9.5 : 8.0);
      const startY = this.worldBuilder.getGroundHeightAt(spawnX, spawnZ) ?? 0;
      this.hero.mesh.position.set(spawnX, startY, spawnZ);
      this.hero.setFacingAngle(Math.PI);
      this.hero.updateGroundShadow(startY);
      this.heroVelocity.set(0, 0, 0);
      this.heroVerticalVel = 0;
      this.isGrounded = true;
      this.moveTarget = null;
      this.destinationRing.visible = false;
    }

    // 4. Desplegar los 10 portales sobre las coordenadas 3D de la zona
    const startOrder = (this.currentZone - 1) * 10 + 1;
    const endOrder = this.currentZone * 10;
    const zoneStages = this.worldStages.filter(
      (s) => s.stage_order >= startOrder && s.stage_order <= endOrder
    );

    const slots = getZoneSlots(this.currentWorldId, this.currentZone);

    const nodes3D = zoneStages.map((st, idx) => {
      const slot = slots[idx % slots.length];
      return {
        stageOrder: st.stage_order,
        worldId: this.currentWorldId,
        title: `Etapa ${st.stage_order}: ${st.scenario_name}`,
        enemyName: st.enemy_name,
        enemyMaxHp: st.enemy_max_hp,
        isBoss: Boolean(st.is_boss),
        enemyId: st.is_boss ? 'enemy_guardian_piedra' : 'enemy_conquistador',
        unlocked: Boolean(st.unlocked),
        completed: Boolean(st.completed),
        x: slot.x,
        y: slot.y,
        z: slot.z
      };
    });

    this.worldBuilder.rebuildStageNodes(nodes3D);
    this._refreshQuestTracker();
  }

  _triggerJump() {
    if (!this.isGrounded || !this.hero) return;
    this.isGrounded = false;
    this.heroVerticalVel = 7.4;
    this.hero.setAnimationState('jump');
  }

  _bindControls() {
    window.addEventListener('keydown', (e) => {
      if (this.authScreen.isOpen || this.loadingScreen.isActive || this.tambo.isOpen) return;

      const dialogBox = document.getElementById('dialog-box');
      if (dialogBox && !dialogBox.classList.contains('hidden')) {
        if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
          e.preventDefault();
          dialogBox.classList.add('hidden');
        }
        return;
      }

      if (this.battleScene.isActive || this.envPuzzles.activePuzzle) return;

      if (e.code === 'KeyM') {
        document.getElementById('btn-audio')?.click();
        return;
      }

      if (e.code === 'KeyT') {
        e.preventDefault();
        this._openTambo();
        return;
      }

      if (e.code === 'KeyE' && this.nearestInteractable) {
        e.preventDefault();
        this._onInteractWithObject(this.nearestInteractable);
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (this.nearestInteractable && this.isGrounded && this.heroVelocity.lengthSq() < 0.2) {
          this._onInteractWithObject(this.nearestInteractable);
        } else {
          this._triggerJump();
        }
        return;
      }

      this.keys[e.code] = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
        this.moveTarget = null;
        this.destinationRing.visible = false;
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    document.getElementById('select-world')?.addEventListener('change', (e) => {
      if (this.battleScene.isActive || this.loadingScreen.isActive) return;
      this.switchWorld(Number(e.target.value), false);
    });

    document.getElementById('select-zone')?.addEventListener('change', async (e) => {
      if (this.battleScene.isActive || this.loadingScreen.isActive) return;
      const targetZone = Number(e.target.value);
      const cfg = WORLD_CONFIGS[this.currentWorldId] || WORLD_CONFIGS[1];

      this.loadingScreen.show(this.currentWorldId, `${cfg.heroName} avanza hacia Zona ${targetZone}...`);
      const entry = await this.loadingScreen.waitForPlayerEntry(`${cfg.subtitle} · Zona ${targetZone}`);
      const confirmedWorldId = HERO_TO_WORLD[entry?.heroId] || this.currentWorldId;

      if (confirmedWorldId !== this.currentWorldId) {
        await this.switchWorld(confirmedWorldId, false);
      } else {
        this.renderZoneStages(targetZone);
      }
    });

    document.querySelectorAll('.dpad-btn').forEach((btn) => {
      const key = btn.dataset.key;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.keys[key] = true;
        this.moveTarget = null;
        this.destinationRing.visible = false;
      });
      const release = () => { this.keys[key] = false; };
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointerleave', release);
    });

    document.getElementById('btn-tambo')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      this._openTambo();
    });

    document.getElementById('btn-interact-now')?.addEventListener('click', () => {
      if (this.nearestInteractable) {
        this._onInteractWithObject(this.nearestInteractable);
      }
    });

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.loadingScreen.isActive) return;
      const dialogBox = document.getElementById('dialog-box');
      if (dialogBox && !dialogBox.classList.contains('hidden')) return;
      if (this.battleScene.isActive || this.envPuzzles.activePuzzle) return;

      if (e.button === 2) {
        this.isOrbitDragging = true;
        this.lastPointerX = e.clientX;
        return;
      }

      this._handlePointerRay(e);
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isOrbitDragging) return;
      const dx = e.clientX - this.lastPointerX;
      this.lastPointerX = e.clientX;
      this.cameraYaw -= dx * 0.0065;
    });

    window.addEventListener('pointerup', () => {
      this.isOrbitDragging = false;
    });

    const btnFx = document.getElementById('btn-toggle-fx');
    const selectQuality = document.getElementById('select-fx-quality');
    const btnDialogNext = document.getElementById('btn-dialog-next');

    btnFx?.addEventListener('click', () => {
      const nextState = !this.pipeline.fxEnabled;
      this.pipeline.setFXEnabled(nextState);
      btnFx.textContent = nextState ? '✨ FX: ON' : '✨ FX: OFF';
    });

    selectQuality?.addEventListener('change', (e) => {
      this.pipeline.applyQualityPreset(e.target.value);
      this.perf.manualQuality(e.target.value);
    });

    btnDialogNext?.addEventListener('click', () => {
      document.getElementById('dialog-box')?.classList.add('hidden');
    });
  }

  _handlePointerRay(event) {
    if (!this.hero) return;

    const rect = this.canvas.getBoundingClientRect();
    this.pointerNDC.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    const interactiveHits = this.raycaster.intersectObjects(this.worldBuilder.interactiveMarkers, false);
    if (interactiveHits.length > 0) {
      const hitObj = interactiveHits[0].object;
      const dist = this.hero.mesh.position.distanceTo(hitObj.position);
      if (dist <= 3.2) {
        this._onInteractWithObject(hitObj);
      } else {
        this.moveTarget = hitObj.position.clone();
        this.destinationRing.position.set(hitObj.position.x, hitObj.position.y + 0.05, hitObj.position.z);
        this.destinationRing.visible = true;
      }
      return;
    }

    const groundHits = this.raycaster.intersectObjects(this.worldBuilder.walkableMeshes, false);
    if (groundHits.length > 0) {
      const pt = groundHits[0].point;
      this.moveTarget = new THREE.Vector3(pt.x, pt.y, pt.z);
      this.destinationRing.position.set(pt.x, pt.y + 0.05, pt.z);
      this.destinationRing.visible = true;
    }
  }

  _updateProximityPrompt() {
    if (!this.hero || this.battleScene.isActive || this.envPuzzles.activePuzzle || this.loadingScreen.isActive) {
      document.getElementById('interaction-prompt')?.classList.add('hidden');
      return;
    }

    let closest = null;
    let minDist = 2.6;

    if (!this._markerPos) this._markerPos = new THREE.Vector3();
    for (const marker of this.worldBuilder.interactiveMarkers) {
      // Posición en el mundo (los acertijos viven dentro de grupos transformados)
      marker.getWorldPosition(this._markerPos);
      const dist = this.hero.mesh.position.distanceTo(this._markerPos);
      if (dist < minDist) {
        minDist = dist;
        closest = marker;
      }
    }

    this.nearestInteractable = closest;
    const banner = document.getElementById('interaction-prompt');
    const iconEl = document.getElementById('interaction-icon');
    const labelEl = document.getElementById('interaction-label');

    if (!closest || !banner) {
      banner?.classList.add('hidden');
      return;
    }

    const { interactiveType, npcData, stageData, puzzleState } = closest.userData || {};
    banner.classList.remove('hidden');

    if (interactiveType === 'npc' && npcData) {
      iconEl.textContent = '💬';
      labelEl.textContent = `Hablar con ${npcData.name}`;
    } else if (interactiveType === 'stage_node' && stageData) {
      iconEl.textContent = stageData.completed ? '✅' : stageData.unlocked ? '⚔️' : '🔒';
      labelEl.textContent = stageData.unlocked
        ? `${stageData.title} · ${stageData.enemyName}`
        : `Etapa ${stageData.stageOrder} (Bloqueada)`;
    } else if (interactiveType === 'env_puzzle' && puzzleState) {
      iconEl.textContent = '🧩';
      labelEl.textContent = `Resolver: ${puzzleState.def.title}`;
    }
  }

  _refreshQuestTracker() {
    const questEl = document.getElementById('hud-quest-text');
    const counterEl = document.getElementById('hud-progress-counter');
    const completedCount = this.worldStages.filter((s) => s.completed).length;

    if (counterEl) {
      counterEl.textContent = `MUNDO ${this.currentWorldId} · ZONA ${this.currentZone} · ${completedCount}/100`;
    }

    if (questEl) {
      const highest = this.worldProgress.highest_unlocked_stage || 1;
      const targetStage = this.worldStages.find((s) => s.stage_order === highest) || this.worldStages[0];
      if (targetStage) {
        questEl.textContent = `Siguiente reto: Etapa ${targetStage.stage_order}/100 (Zona ${Math.ceil(targetStage.stage_order / 10)})`;
      }
    }
  }

  _onInteractWithObject(obj) {
    const { interactiveType, npcData, stageData, puzzleState } = obj.userData || {};
    this.moveTarget = null;
    this.destinationRing.visible = false;

    if (interactiveType === 'npc' && npcData) {
      this._showQuickDialog(npcData.name, npcData.dialog);
    } else if (interactiveType === 'env_puzzle' && puzzleState) {
      this.envPuzzles.openPuzzlePrompt(puzzleState);
    } else if (interactiveType === 'stage_node' && stageData) {
      if (!stageData.unlocked) {
        const reqStage = this.worldProgress.highest_unlocked_stage || 1;
        this._showQuickDialog(
          'Camino Sellado',
          `Debes superar primero la Etapa ${reqStage} de este mundo para abrir este portal.`
        );
        return;
      }
      this.battleScene.startBattle(this.hero, stageData);
    }
  }

  async _handleBattleEnd(victory, stageData, result = {}) {
    if (victory) {
      const state = await this.apiClient.fetchWorldMapState(this.currentWorldId);
      this.worldStages = state.stages || this.worldStages;
      this.worldProgress = state.progress || this.worldProgress;
      this._syncRpgHud(state.rpg);

      const nextStageOrder = Math.min(100, (stageData.stageOrder || 1) + 1);
      const nextZone = Math.ceil(nextStageOrder / 10);
      if (nextZone !== this.currentZone) {
        this.renderZoneStages(nextZone);
      } else {
        const startOrder = (this.currentZone - 1) * 10 + 1;
        const endOrder = this.currentZone * 10;
        const zoneStages = this.worldStages.filter(
          (s) => s.stage_order >= startOrder && s.stage_order <= endOrder
        );
        const slots = getZoneSlots(this.currentWorldId, this.currentZone);
        const nodes3D = zoneStages.map((st, idx) => {
          const slot = slots[idx % slots.length];
          return {
            stageOrder: st.stage_order,
            worldId: this.currentWorldId,
            title: `Etapa ${st.stage_order}: ${st.scenario_name}`,
            enemyName: st.enemy_name,
            enemyMaxHp: st.enemy_max_hp,
            isBoss: Boolean(st.is_boss),
            enemyId: st.is_boss ? 'enemy_guardian_piedra' : 'enemy_conquistador',
            unlocked: Boolean(st.unlocked),
            completed: Boolean(st.completed),
            x: slot.x,
            y: slot.y,
            z: slot.z
          };
        });
        this.worldBuilder.rebuildStageNodes(nodes3D);
        this._refreshQuestTracker();
      }

      const bonusMsg = result.is_critical ? ' ¡Golpe Crítico del Inti (+50%)!' : '';
      const worldDone = stageData.stageOrder === 100
        ? ` ¡Has completado las 100 preguntas del Mundo ${this.currentWorldId}!`
        : ` Se ha desbloqueado la Etapa ${nextStageOrder}/100.`;

      this._showQuickDialog(
        `¡Etapa ${stageData.stageOrder}/100 Superada!`,
        `+${result.xp_earned || 45} XP y +${result.gold_earned || 10} Maíz.${bonusMsg}${worldDone}`
      );
    } else {
      if (result.rpg) {
        this._syncRpgHud(result.rpg);
      } else {
        const hpBar = document.getElementById('hud-hp-bar');
        const hpText = document.getElementById('hud-hp-text');
        if (hpBar && hpText) {
          hpBar.value = hpBar.max;
          hpText.textContent = `${hpBar.max}/${hpBar.max}`;
        }
      }
      this._showQuickDialog(
        'Retirada al Tambo',
        'El Amauta ha restaurado tu energía. Repasa las pistas de la pizarra y vuelve al duelo.'
      );
    }
  }

  /** Muestra en el HUD los valores guardados en el servidor. */
  _syncRpgHud(rpg) {
    if (!rpg) return;
    const gold = document.getElementById('hud-gold');
    if (gold) gold.textContent = `🌽 ${rpg.intis_gold}`;
    [['hp', rpg.hp, rpg.max_hp], ['kallpa', rpg.kallpa, rpg.max_kallpa]].forEach(([key, value, max]) => {
      const bar = document.getElementById(`hud-${key}-bar`);
      const text = document.getElementById(`hud-${key}-text`);
      if (!bar || !text || value === undefined || max === undefined) return;
      bar.max = max;
      bar.value = value;
      text.textContent = `${value}/${max}`;
    });
  }

  /** Viste al héroe con lo equipado en el servidor. */
  _applyEquipment(inventory) {
    setHeroEquipment(equippedCodes(inventory));
    this.hero?.applyEquipment();
  }

  _openTambo() {
    const dialogOpen = !document.getElementById('dialog-box')?.classList.contains('hidden');
    if (this.loadingScreen.isActive || this.battleScene.isActive || this.envPuzzles.activePuzzle || dialogOpen) return;
    this.tambo.open();
  }

  _showQuickDialog(title, message) {
    const dialogBox = document.getElementById('dialog-box');
    const speaker = document.getElementById('dialog-speaker');
    const text = document.getElementById('dialog-text');
    if (dialogBox && speaker && text) {
      speaker.textContent = title;
      text.textContent = message;
      dialogBox.classList.remove('hidden');
    }
  }

  _updateHeroMovement(delta) {
    if (!this.hero || this.tambo.isOpen || this.battleScene.isActive || this.envPuzzles.activePuzzle || this.loadingScreen.isActive) return;

    if (this.keys['KeyQ']) this.cameraYaw += 1.6 * delta;
    if (this.keys['KeyE'] && !this.nearestInteractable) this.cameraYaw -= 1.6 * delta;

    let inputForward = 0;
    let inputRight = 0;

    if (this.keys['KeyW'] || this.keys['ArrowUp']) inputForward -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) inputForward += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) inputRight -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) inputRight += 1;

    let desiredDirX = 0;
    let desiredDirZ = 0;

    if (inputForward !== 0 || inputRight !== 0) {
      const sinY = Math.sin(this.cameraYaw);
      const cosY = Math.cos(this.cameraYaw);
      desiredDirX = inputRight * cosY + inputForward * sinY;
      desiredDirZ = -inputRight * sinY + inputForward * cosY;
      const len = Math.hypot(desiredDirX, desiredDirZ) || 1;
      desiredDirX /= len;
      desiredDirZ /= len;
    } else if (this.moveTarget) {
      const dx = this.moveTarget.x - this.hero.mesh.position.x;
      const dz = this.moveTarget.z - this.hero.mesh.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.2) {
        desiredDirX = dx / dist;
        desiredDirZ = dz / dist;
      } else {
        this.moveTarget = null;
        this.destinationRing.visible = false;
      }
    }

    const isSprinting = Boolean(this.keys['ShiftLeft'] || this.keys['ShiftRight']);
    const maxSpeed = this.baseWalkSpeed * (isSprinting ? this.sprintMultiplier : 1);

    const targetVelX = desiredDirX * maxSpeed;
    const targetVelZ = desiredDirZ * maxSpeed;

    const accelRate = (desiredDirX !== 0 || desiredDirZ !== 0) ? 14.0 : 11.0;
    const blend = 1 - Math.exp(-accelRate * delta);
    this.heroVelocity.x = THREE.MathUtils.lerp(this.heroVelocity.x, targetVelX, blend);
    this.heroVelocity.z = THREE.MathUtils.lerp(this.heroVelocity.z, targetVelZ, blend);

    const horizontalSpeed = Math.hypot(this.heroVelocity.x, this.heroVelocity.z);
    const currentGroundY = this.worldBuilder.getGroundHeightAt(
      this.hero.mesh.position.x,
      this.hero.mesh.position.z
    ) ?? this.hero.mesh.position.y;

    if (horizontalSpeed > 0.08) {
      const moveAngle = Math.atan2(this.heroVelocity.x, this.heroVelocity.z);
      this.hero.setFacingAngle(moveAngle);

      const stepX = this.heroVelocity.x * delta;
      const stepZ = this.heroVelocity.z * delta;
      const curX = this.hero.mesh.position.x;
      const curZ = this.hero.mesh.position.z;
      const maxStepUp = this.isGrounded ? 0.65 : 1.35;

      let nextX = curX;
      let nextZ = curZ;

      const groundAtX = this.worldBuilder.getGroundHeightAt(curX + stepX, curZ);
      const resolvedYAtX = this.envPuzzles.resolveSurfaceOverride(curX + stepX, curZ, groundAtX);
      if (resolvedYAtX !== null && (resolvedYAtX - this.hero.mesh.position.y) <= maxStepUp) {
        nextX = curX + stepX;
      } else {
        this.heroVelocity.x = 0;
      }

      const groundAtZ = this.worldBuilder.getGroundHeightAt(nextX, curZ + stepZ);
      const resolvedYAtZ = this.envPuzzles.resolveSurfaceOverride(nextX, curZ + stepZ, groundAtZ);
      if (resolvedYAtZ !== null && (resolvedYAtZ - this.hero.mesh.position.y) <= maxStepUp) {
        nextZ = curZ + stepZ;
      } else {
        this.heroVelocity.z = 0;
      }

      this.hero.mesh.position.x = nextX;
      this.hero.mesh.position.z = nextZ;
    }

    const rawNewGroundY = this.worldBuilder.getGroundHeightAt(
      this.hero.mesh.position.x,
      this.hero.mesh.position.z
    );
    const targetGroundY = this.envPuzzles.resolveSurfaceOverride(
      this.hero.mesh.position.x,
      this.hero.mesh.position.z,
      rawNewGroundY
    ) ?? currentGroundY;

    if (!this.isGrounded || this.hero.mesh.position.y > targetGroundY + 0.05) {
      this.heroVerticalVel -= 19.5 * delta;
      this.hero.mesh.position.y += this.heroVerticalVel * delta;

      if (this.hero.mesh.position.y <= targetGroundY) {
        this.hero.mesh.position.y = targetGroundY;
        this.heroVerticalVel = 0;
        this.isGrounded = true;
      }
    } else {
      this.hero.mesh.position.y = THREE.MathUtils.lerp(
        this.hero.mesh.position.y,
        targetGroundY,
        0.38
      );
      this.isGrounded = true;
    }

    this.hero.updateGroundShadow(targetGroundY);

    if (!this.isGrounded) {
      this.hero.setAnimationState('jump');
    } else if (horizontalSpeed > 0.35) {
      this.hero.setAnimationState('walk', horizontalSpeed / this.baseWalkSpeed);
    } else {
      this.hero.setAnimationState('idle');
    }

    this._updateProximityPrompt();

    const offsetX = Math.sin(this.cameraYaw) * this.cameraDistance;
    const offsetZ = Math.cos(this.cameraYaw) * this.cameraDistance;
    const desiredCamPos = new THREE.Vector3(
      this.hero.mesh.position.x + offsetX,
      this.hero.mesh.position.y + this.cameraHeight,
      this.hero.mesh.position.z + offsetZ
    );
    this.camera.position.lerp(desiredCamPos, 0.14);

    const lookAtPoint = new THREE.Vector3(
      this.hero.mesh.position.x,
      this.hero.mesh.position.y + 1.05,
      this.hero.mesh.position.z
    );
    this.camera.lookAt(lookAtPoint);
    this.pipeline.setFocalDistance(this.camera.position.distanceTo(lookAtPoint));
  }

  _onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.pipeline.onResize(window.innerWidth, window.innerHeight);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsedTime = this.clock.elapsedTime;

    this._updateHeroMovement(delta);
    this.worldBuilder.update(delta, elapsedTime);
    this.envPuzzles.update(delta);
    this.battleScene.update(delta);

    if (this.hero) {
      this.hero.update(delta);
    }

    this.pipeline.render();
    this.perf.tick();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.pachakutiApp = new PachakutiHD2DApp();
});
