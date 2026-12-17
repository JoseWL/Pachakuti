/**
 * perf_monitor.js
 * Medidor de rendimiento para probar el juego en equipos reales (GPU de aula, laptops, celulares):
 *  - F3 (o ?fps=1 en la URL) muestra FPS, milisegundos, llamadas de dibujo y triángulos.
 *  - Calidad automática: si el juego va por debajo de 30 FPS durante 3 s seguidos baja un escalón
 *    (Alto → Medio → Bajo) y recuerda la elección en este navegador.
 *  - window.pachakutiPerf.report() imprime en la consola una tabla de FPS por zona y la GPU detectada.
 */
const QUALITY_ORDER = ['high', 'medium', 'low'];
const QUALITY_LABEL = { high: 'Alto', medium: 'Medio', low: 'Bajo' };
const PREF_KEY = 'pachakuti_quality';
const FPS_KEY = 'pachakuti_fps_overlay';

export class PerformanceMonitor {
  constructor({ renderer, pipeline, selectEl = null, lowFps = 30, lowSeconds = 3, warmupSeconds = 6 }) {
    this.renderer = renderer;
    this.pipeline = pipeline;
    // El compositor dibuja en varias pasadas: se acumula toda la escena y se reinicia en cada cuadro
    this.renderer.info.autoReset = false;
    this.lastInfo = { calls: 0, triangles: 0 };
    this.selectEl = selectEl;
    this.lowFps = lowFps;
    this.lowSeconds = lowSeconds;
    this.warmupSeconds = warmupSeconds;

    this.last = performance.now();
    this.windowStart = this.last;
    this.frames = 0;
    this.lowStreak = 0;
    this.warmupUntil = this.last + warmupSeconds * 1000;
    this.autoEnabled = true;
    this.context = 'inicio';
    this.byContext = new Map();
    this.fps = 0;
    this.ms = 0;

    this.overlay = document.createElement('div');
    this.overlay.id = 'perf-overlay';
    this.overlay.className = 'hidden';
    document.body.appendChild(this.overlay);
    this.toast = document.createElement('div');
    this.toast.id = 'perf-toast';
    this.toast.className = 'hidden';
    document.body.appendChild(this.toast);

    const wanted = new URLSearchParams(location.search).get('fps') === '1' || this._read(FPS_KEY) === '1';
    this.setOverlayVisible(wanted);
    window.addEventListener('keydown', (e) => {
      if (e.code === 'F3') { e.preventDefault(); this.setOverlayVisible(this.overlay.classList.contains('hidden')); }
    });
  }

  _read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  _write(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }

  /** Calidad guardada en este navegador (o null). */
  static savedQuality() {
    try { const q = localStorage.getItem(PREF_KEY); return QUALITY_ORDER.includes(q) ? q : null; } catch (e) { return null; }
  }

  setOverlayVisible(v) {
    this.overlay.classList.toggle('hidden', !v);
    this._write(FPS_KEY, v ? '1' : '0');
  }

  /** Marca el contexto para el informe por zona, p. ej. "M1·Z7". También reinicia el calentamiento. */
  setContext(label) {
    this.context = label;
    this.warmupUntil = performance.now() + this.warmupSeconds * 1000;
    this.lowStreak = 0;
  }

  /** El jugador eligió la calidad a mano: se respeta y se guarda. */
  manualQuality(q) {
    this._write(PREF_KEY, q);
    this.lowStreak = 0;
  }

  tick() {
    this.lastInfo = { calls: this.renderer.info.render.calls, triangles: this.renderer.info.render.triangles };
    this.renderer.info.reset();
    const now = performance.now();
    const dt = now - this.last;
    this.last = now;
    if (dt > 500 || document.visibilityState !== 'visible') { this.windowStart = now; this.frames = 0; return; } // pestaña suspendida
    this.frames += 1;

    const elapsed = now - this.windowStart;
    if (elapsed < 1000) return;

    this.fps = (this.frames * 1000) / elapsed;
    this.ms = elapsed / this.frames;
    this.windowStart = now;
    this.frames = 0;

    if (now >= this.warmupUntil) {
      const rec = this.byContext.get(this.context) || { seconds: 0, fpsSum: 0, min: Infinity };
      rec.seconds += 1; rec.fpsSum += this.fps; rec.min = Math.min(rec.min, this.fps);
      rec.quality = this.pipeline.quality;
      this.byContext.set(this.context, rec);
      this._autoQuality();
    }
    this._paintOverlay();
  }

  _autoQuality() {
    if (!this.autoEnabled) return;
    this.lowStreak = this.fps < this.lowFps ? this.lowStreak + 1 : 0;
    if (this.lowStreak < this.lowSeconds) return;
    const idx = QUALITY_ORDER.indexOf(this.pipeline.quality);
    if (idx < 0 || idx >= QUALITY_ORDER.length - 1) return;
    const next = QUALITY_ORDER[idx + 1];
    this.pipeline.applyQualityPreset(next);
    if (this.selectEl) this.selectEl.value = next;
    this._write(PREF_KEY, next);
    this.lowStreak = 0;
    this.warmupUntil = performance.now() + this.warmupSeconds * 1000;
    this._showToast(`Rendimiento bajo (${Math.round(this.fps)} FPS): calidad ajustada a ${QUALITY_LABEL[next]}.`);
  }

  _showToast(text) {
    this.toast.textContent = text;
    this.toast.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => this.toast.classList.add('hidden'), 5000);
  }

  _paintOverlay() {
    if (this.overlay.classList.contains('hidden')) return;
    const i = this.lastInfo;
    this.overlay.textContent = `${this.context} · ${Math.round(this.fps)} FPS · ${this.ms.toFixed(1)} ms · ` +
      `calidad ${QUALITY_LABEL[this.pipeline.quality] || this.pipeline.quality} · ${i.calls} dibujos · ${(i.triangles / 1000).toFixed(0)}k tri`;
  }

  gpuName() {
    try {
      const gl = this.renderer.getContext();
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    } catch (e) { return 'desconocida'; }
  }

  /** Tabla de FPS por zona visitada (mín. 1 s medido). Útil para revisar el juego en una GPU real. */
  report() {
    const rows = [...this.byContext.entries()].map(([zona, r]) => ({
      zona, calidad: QUALITY_LABEL[r.quality] || r.quality, segundos: r.seconds,
      fps_promedio: +(r.fpsSum / r.seconds).toFixed(1), fps_minimo: +r.min.toFixed(1)
    }));
    const out = { gpu: this.gpuName(), pixelRatio: this.renderer.getPixelRatio(), pantalla: `${innerWidth}x${innerHeight}`, zonas: rows };
    console.log(`GPU: ${out.gpu} · pixelRatio ${out.pixelRatio} · ${out.pantalla}`);
    console.table(rows);
    return out;
  }
}
