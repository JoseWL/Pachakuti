export class PachakutiApiClient {
  constructor(baseUrl = '') {
    this.baseUrl = baseUrl;
    this.currentDifficulty = 'basico';
    this.levels = {}; // nivel adaptativo por mundo
  }

  async _fetchJson(endpoint, options = {}) {
    try {
      const res = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        ...options
      });
      if (res.status === 403) {
        const errData = await res.json().catch(() => ({}));
        return { error: 'FORBIDDEN', message: errData.error || 'Etapa bloqueada' };
      }
      // Sesión perdida durante el juego: se vuelve a la pantalla de ingreso
      if (res.status === 401 && this.userId) window.location.reload();
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch {
      return null;
    }
  }

  /** Estudiante con sesión activa, o null. */
  async currentUser() {
    const data = await this._fetchJson('/api/auth/me');
    this.userId = data?.user?.id ?? null;
    return data?.user || null;
  }

  /** action: 'login' | 'register'. Devuelve { user } o { message }. */
  async authenticate(action, username, password) {
    try {
      const res = await fetch(`${this.baseUrl}/api/auth/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ username, password, display_name: username })
      });
      const data = await res.json();
      if (!res.ok) return { message: data.error };
      this.userId = data.user.id;
      return { user: data.user };
    } catch {
      return { message: 'No hay conexión con el juego. Vuelve a intentar.' };
    }
  }

  async logout() {
    await this._fetchJson('/api/auth/logout', { method: 'POST' });
  }

  /** Identificadores de acertijos que el estudiante ya resolvió (null si no hay conexión). */
  async fetchSolvedPuzzles() {
    const res = await this._fetchJson('/api/rpg/puzzles');
    return res && Array.isArray(res.solved_ids) ? res.solved_ids : null;
  }

  /** Registra un intento de acertijo; si es correcto queda resuelto en la base de datos. */
  async reportPuzzleAttempt({ puzzleId, selectedOption = '', responseTimeMs = 0, difficulty }) {
    return this._fetchJson('/api/rpg/puzzles/attempt', {
      method: 'POST',
      body: JSON.stringify({
        puzzle_id: puzzleId,
        selected_option: selectedOption,
        response_time_ms: Math.round(responseTimeMs),
        difficulty
      })
    });
  }

  /** Perfil, inventario y catálogo del Tambo (null si no hay conexión). */
  async fetchTambo() {
    const data = await this._fetchJson('/api/rpg/profile');
    return data && data.rpg ? data : null;
  }

  /** action: 'buy' | 'equip' (equipar o usar). Conserva el mensaje de error del servidor. */
  async tamboAction(action, itemId, extra = {}) {
    try {
      const res = await fetch(`${this.baseUrl}/api/rpg/inventory/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ item_id: itemId, ...extra })
      });
      const data = await res.json();
      return { ok: res.ok, data, message: data.error || '' };
    } catch {
      return { ok: false, data: null, message: 'No hay conexión con el Tambo. Vuelve a intentar.' };
    }
  }

  async fetchWorldMapState(worldId = 1) {
    const data = await this._fetchJson(`/api/worlds/${worldId}/map-state`);
    if (data && !data.error && Array.isArray(data.stages)) {
      this.levels[worldId] = data.progress?.current_difficulty || 'basico';
      return data;
    }

    // Respaldo local de 100 etapas si el backend no responde
    const fallbackStages = Array.from({ length: 100 }, (_, idx) => {
      const st = idx + 1;
      const isBoss = st % 10 === 0;
      return {
        stage_order: st,
        world_id: worldId,
        difficulty: st <= 35 ? 'basico' : st <= 70 ? 'intermedio' : 'avanzado',
        scenario_name: `Zona ${Math.ceil(st / 10)} de Vilcabamba`,
        is_boss: isBoss,
        enemy_name: isBoss ? `Jefe de Zona ${st / 10}` : `Centinela #${st}`,
        enemy_max_hp: isBoss ? 150 : 80,
        unlocked: st === 1,
        completed: false
      };
    });

    return {
      world: { id: worldId, title: `Mundo ${worldId}` },
      progress: { highest_unlocked_stage: 1, current_difficulty: 'basico' },
      rpg: { hp: 100, max_hp: 100, kallpa: 50, max_kallpa: 50, intis_gold: 30 },
      stages: fallbackStages
    };
  }

  async fetchBattleQuestion({ worldId = 1, stageOrder = 1 }) {
    const data = await this._fetchJson(`/api/worlds/${worldId}/stage/${stageOrder}`);

    if (data && !data.error && data.question) {
      const q = data.question;
      let normalizedOptions = [];
      if (q.options && !Array.isArray(q.options) && typeof q.options === 'object') {
        normalizedOptions = Object.entries(q.options).map(([key, text]) => ({
          key,
          label: `${key}) ${text}`
        }));
      } else if (Array.isArray(q.options)) {
        normalizedOptions = q.options.map((opt, idx) => {
          const letter = ['A', 'B', 'C', 'D'][idx] || String(idx);
          return typeof opt === 'string'
            ? { key: letter, label: `${letter}) ${opt}` }
            : { key: opt.key || letter, label: opt.label || opt.text, isCorrect: opt.isCorrect };
        });
      }

      return {
        id: q.id,
        stageOrder: q.stage_order || stageOrder,
        difficulty: q.difficulty || this.currentDifficulty,
        capacity: q.capacity || '',
        prompt: q.prompt,
        hint: q.hint || 'Lee con atención los datos del problema.',
        visual: q.visual || null,
        encounter: data.encounter || null,
        options: normalizedOptions
      };
    }

    return this._getFallbackQuestion(worldId, stageOrder, this.currentDifficulty);
  }

  async submitAnswer({ questionId, selectedOption, responseTimeSec, worldId = 1, action = 'attack' }) {
    const optionKey = selectedOption?.key || selectedOption?.label?.[0] || 'A';
    const data = await this._fetchJson(`/api/worlds/${worldId}/answer`, {
      method: 'POST',
      body: JSON.stringify({
        question_id: questionId,
        selected_option: optionKey,
        response_time_ms: Math.round((responseTimeSec || 3) * 1000),
        action
      })
    });

    if (data && !data.error) {
      const newDiff = data.adaptation?.new_difficulty || data.progress?.current_difficulty || this.currentDifficulty;
      this.levels[worldId] = newDiff;
      this.currentDifficulty = newDiff;
      return {
        is_correct: Boolean(data.is_correct),
        is_critical: Boolean(data.is_critical),
        damage_dealt: data.damage_dealt || 0,
        damage_taken: data.damage_taken || 0,
        retreated: Boolean(data.retreated),
        new_difficulty: newDiff,
        show_hint: !data.is_correct,
        hint: data.hint || '',
        explanation: data.explanation || '',
        unlocked_next: Boolean(data.unlocked_next),
        highest_unlocked_stage: data.highest_unlocked_stage || 1,
        xp_earned: data.xp_gained || 0,
        gold_earned: data.intis_gained || 0,
        reward_multiplier: data.reward_multiplier || 1,
        rpg: data.rpg || null
      };
    }

    const isCorrect = Boolean(selectedOption?.isCorrect);
    return {
      is_correct: isCorrect,
      is_critical: isCorrect,
      damage_dealt: isCorrect ? 100 : 0,
      damage_taken: isCorrect ? 0 : 15,
      new_difficulty: this.currentDifficulty,
      show_hint: !isCorrect,
      unlocked_next: isCorrect,
      xp_earned: isCorrect ? 45 : 0,
      gold_earned: isCorrect ? 10 : 0
    };
  }

  _getFallbackQuestion(worldId, stageOrder, difficulty) {
    return {
      id: `local_${worldId}_${stageOrder}`,
      stageOrder,
      difficulty,
      prompt: `[Mundo ${worldId} · Etapa ${stageOrder}] En el Tambo hay 4 sacos con 125 mazorcas cada uno. ¿Cuántas mazorcas hay en total?`,
      hint: 'Multiplica 4 × 100 = 400 y súmale 4 × 25 = 100.',
      options: [
        { key: 'A', label: 'A) 500 mazorcas', isCorrect: true },
        { key: 'B', label: 'B) 480 mazorcas', isCorrect: false },
        { key: 'C', label: 'C) 525 mazorcas', isCorrect: false },
        { key: 'D', label: 'D) 450 mazorcas', isCorrect: false }
      ]
    };
  }
}