import { audio } from './audio.js';
import * as THREE from 'three';

// Solo se guardan en el navegador los acertijos resueltos que aún no llegaron al servidor
const PENDING_KEY = 'pachakuti_puzzles_pending_v2';
const LEGACY_KEY = 'pachakuti_puzzles_solved_v1';

export class EnvironmentalPuzzles3D {
  static _loadPending(key) {
    try {
      localStorage.removeItem(LEGACY_KEY); // copia antigua: abría puertas en una partida nueva
      return JSON.parse(localStorage.getItem(key) || '[]');
    } catch (e) { return []; }
  }

  _savePending() {
    try { localStorage.setItem(this.pendingKey, JSON.stringify(this.pending)); } catch (e) { /* sin almacenamiento */ }
  }

  /** Conecta el cliente de API para guardar los intentos en la base de datos. */
  setApi(apiClient) {
    this.apiClient = apiClient;
  }

  /** El servidor manda: solo se le reenvía lo que este estudiante respondió sin conexión. */
  async syncWithServer() {
    if (!this.apiClient) return;
    this.pendingKey = `${PENDING_KEY}:${this.apiClient.userId}`; // cada estudiante, su cola
    this.pending = EnvironmentalPuzzles3D._loadPending(this.pendingKey);
    const serverIds = await this.apiClient.fetchSolvedPuzzles();
    if (!serverIds) return; // sin conexión
    const solved = new Set(serverIds);
    const unsent = [];
    for (const item of this.pending) {
      const saved = await this.apiClient.reportPuzzleAttempt(item);
      if (!saved) unsent.push(item);
      if (!saved || saved.solved) solved.add(item.puzzleId);
    }
    this.pending = unsent;
    this._savePending();
    this.solvedIds = solved;
  }

  constructor(scene, worldBuilder, onPuzzleSolved) {
    this.scene = scene;
    this.worldBuilder = worldBuilder;
    this.onPuzzleSolved = onPuzzleSolved;

    this.puzzles = [];
    this.activePuzzle = null;
    this.pending = [];
    this.solvedIds = new Set();
    this.puzzleGroup = new THREE.Group();
    this.puzzleGroup.name = 'environmental_puzzles_group';
    this.scene.add(this.puzzleGroup);
  }

  clear() {
    while (this.puzzleGroup.children.length > 0) {
      this.puzzleGroup.remove(this.puzzleGroup.children[0]);
    }
    // Quita los marcadores de los acertijos anteriores
    const old = new Set(this.puzzles.map((p) => p.totemMesh));
    this.worldBuilder.interactiveMarkers = this.worldBuilder.interactiveMarkers.filter((m) => !old.has(m));
    this.puzzles = [];
    this.activePuzzle = null;
  }

  buildFromDefinitions(puzzleDefs = []) {
    this.clear();

    for (const def of puzzleDefs) {
      if (def.type === 'fraction_bridge') {
        this._createFractionBridge(def);
      } else if (def.type === 'tocapu_gate') {
        this._createTocapuGate(def);
      }
    }
    this.puzzleGroup.updateMatrixWorld(true);
  }

  _createFractionBridge(def) {
    const { x, y, z, width = 4.8, depth = 2.6, axis = 'x' } = def;
    const solved = Boolean(def.solved || (def.id && this.solvedIds.has(def.id)));
    const group = new THREE.Group();
    group.position.set(x, y, z);
    if (axis === 'z') group.rotation.y = Math.PI / 2; // el puente cruza hacia -z

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85, metalness: 0.05 });
    const goldRopeMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0x92400e,
      emissiveIntensity: 0.35,
      roughness: 0.4,
      metalness: 0.7
    });

    const leftGeo = new THREE.BoxGeometry(width * 0.45, 0.24, depth);
    const leftPlank = new THREE.Mesh(leftGeo, woodMat);
    leftPlank.position.set(-width * 0.275, -0.1, 0);
    leftPlank.castShadow = true;
    leftPlank.receiveShadow = true;
    group.add(leftPlank);

    const rightGeo = new THREE.BoxGeometry(width * 0.55, 0.24, depth);
    const rightPlank = new THREE.Mesh(rightGeo, goldRopeMat);
    rightPlank.position.set(width * 0.225, solved ? -0.1 : -2.5, 0);
    rightPlank.visible = solved;
    rightPlank.castShadow = true;
    rightPlank.receiveShadow = true;
    group.add(rightPlank);

    const totemGeo = new THREE.CylinderGeometry(0.28, 0.34, 1.3, 8);
    const totemMat = new THREE.MeshStandardMaterial({
      color: solved ? 0x22c55e : 0xfacc15,
      emissive: solved ? 0x15803d : 0xd97706,
      emissiveIntensity: 0.6
    });
    const totem = new THREE.Mesh(totemGeo, totemMat);
    // El tótem va siempre en la orilla por la que llega el jugador (nunca al otro lado del agua)
    if (axis === 'z') totem.position.set(-(width * 0.5 + 0.7), 0.65, depth * 0.55);
    else totem.position.set(width * 0.52, 0.65, depth * 0.55);
    totem.castShadow = true;

    const puzzleState = {
      def: { ...def, solved },
      group,
      movableMesh: rightPlank,
      totemMesh: totem,
      targetY: -0.1
    };

    totem.userData = { interactiveType: 'env_puzzle', puzzleState };

    group.add(totem);
    this.puzzleGroup.add(group);
    this.puzzles.push(puzzleState);
    this.worldBuilder.interactiveMarkers.push(totem);
  }

  _tocapuTexture() {
    if (this._tocapuTex) return this._tocapuTex;
    const S = 256;
    const c = document.createElement('canvas'); c.width = c.height = S;
    const g = c.getContext('2d');
    g.fillStyle = '#4a443f'; g.fillRect(0, 0, S, S);
    g.strokeStyle = '#f5b94a'; g.lineWidth = 6; g.strokeRect(8, 8, S - 16, S - 16);
    g.fillStyle = '#f5b94a';
    const cells = 4, cs = (S - 48) / cells;
    for (let y = 0; y < cells; y++) for (let x = 0; x < cells; x++) {
      const px = 24 + x * cs, py = 24 + y * cs;
      if ((x + y) % 2 === 0) g.fillRect(px + 5, py + 5, cs - 10, cs - 10);
      else { g.beginPath(); g.moveTo(px + cs / 2, py + 5); g.lineTo(px + cs - 5, py + cs / 2); g.lineTo(px + cs / 2, py + cs - 5); g.lineTo(px + 5, py + cs / 2); g.closePath(); g.fill(); }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    this._tocapuTex = t;
    return t;
  }

  _createTocapuGate(def) {
    const { x, y, z, width = 3.2, height = 2.6 } = def;
    const solved = Boolean(def.solved || (def.id && this.solvedIds.has(def.id)));
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const gateGeo = new THREE.BoxGeometry(width, height, 0.55);
    const gateMat = new THREE.MeshStandardMaterial({
      map: this._tocapuTexture(),
      color: 0xffffff,
      emissive: 0xf59e0b,
      emissiveMap: this._tocapuTexture(),
      emissiveIntensity: solved ? 0.05 : 0.55,
      roughness: 0.75,
      metalness: 0.25
    });

    const gateMesh = new THREE.Mesh(gateGeo, gateMat);
    gateMesh.position.set(0, solved ? -height * 0.45 : height * 0.5, 0);
    gateMesh.castShadow = true;
    gateMesh.receiveShadow = true;

    const puzzleState = {
      def: { ...def, solved },
      group,
      movableMesh: gateMesh,
      totemMesh: gateMesh,
      targetY: solved ? -height * 0.45 : height * 0.5
    };

    gateMesh.userData = { interactiveType: 'env_puzzle', puzzleState };

    group.add(gateMesh);
    this.puzzleGroup.add(group);
    this.puzzles.push(puzzleState);
    this.worldBuilder.interactiveMarkers.push(gateMesh);
  }

  openPuzzlePrompt(puzzleState) {
    if (puzzleState.def.solved) return;
    this.activePuzzle = puzzleState;
    this._openedAt = performance.now();
    const world = Number(puzzleState.def.id?.match(/^w(\d)/)?.[1]);
    const level = this.apiClient?.levels[world] || 'basico';
    this._level = puzzleState.def.variants?.[level] ? level : 'basico';
    const q = this._question = { ...puzzleState.def, ...puzzleState.def.variants?.[level] };

    const overlay = document.getElementById('battle-overlay');
    const solarContainer = document.getElementById('solar-timer-container');
    const actionBar = document.getElementById('battle-actions-bar');
    const titleEl = document.getElementById('amauta-title');
    const promptEl = document.getElementById('math-prompt-text');
    const visualEl = document.getElementById('math-visual-aid');
    const optionsEl = document.getElementById('math-options-grid');
    const hintEl = document.getElementById('math-hint-box');

    solarContainer?.classList.add('hidden');
    actionBar?.classList.add('hidden');
    overlay?.classList.remove('hidden');

    if (titleEl) titleEl.textContent = `🗿 Acertijo Ancestral: ${puzzleState.def.title}`;
    if (promptEl) promptEl.textContent = q.prompt;
    if (hintEl) {
      hintEl.textContent = `💡 Pista: ${q.hint}`;
      hintEl.classList.remove('hidden');
    }

    if (visualEl) {
      visualEl.innerHTML = `<div style="padding:8px;color:#fef08a;font-weight:bold;text-align:center;">
        ${q.visualLabel || 'Completa la equivalencia para activar el mecanismo de piedra'}
      </div>`;
    }

    if (optionsEl) {
      optionsEl.innerHTML = '';
      (q.options || []).forEach((opt) => {
        const btn = document.createElement('button');
        btn.className = 'tactile-btn';
        btn.textContent = opt.label;
        btn.addEventListener('click', () => this._evaluatePuzzleOption(opt));
        optionsEl.appendChild(btn);
      });

      const closeBtn = document.createElement('button');
      closeBtn.className = 'tactile-btn small';
      closeBtn.textContent = '✖ Volver a explorar';
      closeBtn.addEventListener('click', () => this._closeOverlay());
      optionsEl.appendChild(closeBtn);
    }
  }

  async _evaluatePuzzleOption(opt) {
    const p = this.activePuzzle;
    if (!p || this._checking) return;
    this._checking = true;
    const attempt = {
      puzzleId: p.def.id,
      selectedOption: opt.label,
      difficulty: this._level,
      responseTimeMs: performance.now() - (this._openedAt || performance.now())
    };
    // Corrige el servidor; sin conexión se usa la corrección local y se reenvía después
    const saved = await this.apiClient?.reportPuzzleAttempt(attempt);
    this._checking = false;
    const correct = saved ? saved.is_correct : opt.isCorrect;
    if (!saved && correct) {
      this.pending.push(attempt);
      this._savePending();
    }

    audio.play(correct ? 'puerta' : 'fallo');
    if (correct) {
      p.def.solved = true;
      this.solvedIds.add(p.def.id);
      p.movableMesh.visible = true;

      if (p.def.type === 'fraction_bridge') {
        p.targetY = -0.1;
        p.totemMesh.material.color.setHex(0x22c55e);
        p.totemMesh.material.emissive.setHex(0x15803d);
      } else if (p.def.type === 'tocapu_gate') {
        p.targetY = -(p.def.height || 2.6) * 0.45;
        p.movableMesh.material.emissiveIntensity = 0.05;
      }

      this._closeOverlay();
      if (this.onPuzzleSolved) {
        this.onPuzzleSolved(p.def);
      }
    } else if (this.activePuzzle === p) {
      const hintEl = document.getElementById('math-hint-box');
      if (hintEl) {
        hintEl.textContent = `⚠️ Intenta otra vez. ${this._question.hint}`;
        hintEl.classList.remove('hidden');
      }
    }
  }

  _closeOverlay() {
    this.activePuzzle = null;
    document.getElementById('battle-overlay')?.classList.add('hidden');
    document.getElementById('solar-timer-container')?.classList.remove('hidden');
    document.getElementById('battle-actions-bar')?.classList.remove('hidden');
    const titleEl = document.getElementById('amauta-title');
    if (titleEl) titleEl.textContent = 'Sabiduría del Amauta';
  }

  resolveSurfaceOverride(x, z, currentGroundY) {
    for (const p of this.puzzles) {
      const { type, x: px, y: py, z: pz, width = 4, depth = 2.6, solved, axis = 'x' } = p.def;

      if (type === 'fraction_bridge' && solved) {
        const halfX = axis === 'z' ? depth / 2 : width / 2;
        const halfZ = axis === 'z' ? width / 2 : depth / 2;
        if (Math.abs(x - px) <= halfX && Math.abs(z - pz) <= halfZ) {
          return py;
        }
      }

      if (type === 'tocapu_gate' && !solved) {
        if (Math.abs(x - px) <= width / 2 + 0.3 && Math.abs(z - pz) <= 0.65) {
          return null;
        }
      }
    }
    return currentGroundY;
  }

  update(delta) {
    for (const p of this.puzzles) {
      if (p.def.solved && p.movableMesh) {
        p.movableMesh.position.y = THREE.MathUtils.lerp(
          p.movableMesh.position.y,
          p.targetY,
          Math.min(1, delta * 4.5)
        );
      }
    }
  }
}