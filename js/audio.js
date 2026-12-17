/** Música y efectos con Howler.js. Si la librería o un archivo faltan, el juego sigue en silencio. */
const PREF = 'pachakuti_sonido';
const EFFECTS = ['acierto', 'fallo', 'critico', 'victoria', 'retirada', 'compra', 'curar', 'puerta'];
const cache = {};
let music = null;
let worldId = 1;

const readMuted = () => {
  try { return localStorage.getItem(PREF) === 'no'; } catch { return false; }
};
let muted = readMuted();

function sound(name, options) {
  if (!window.Howl) return null;
  cache[name] ||= new window.Howl({ src: [`audio/${name}.ogg`, `audio/${name}.mp3`], ...options });
  return cache[name];
}

function playMusic(name) {
  const next = sound(name, { loop: true, volume: 0 });
  if (!next || next === music) return;
  const previous = music;
  music = next;
  if (previous) {
    previous.fade(previous.volume(), 0, 600);
    setTimeout(() => { if (music !== previous) previous.stop(); }, 650);
  }
  if (!next.playing()) next.play();
  next.fade(next.volume(), name.startsWith('batalla') ? 0.35 : 0.3, 800);
}

export const audio = {
  get muted() { return muted; },

  init() {
    window.Howler?.mute(muted);
    EFFECTS.forEach((name) => sound(name, { volume: 0.6 })); // precarga
    document.addEventListener('visibilitychange', () => window.Howler?.mute(muted || document.hidden));
  },

  ambient(world = worldId) {
    worldId = world;
    playMusic(`ambiente_${world}`);
    sound(`batalla_${world}`, { loop: true, volume: 0 }); // precarga
  },

  battle() { playMusic(`batalla_${worldId}`); },

  play(name) { sound(name, { volume: 0.6 })?.play(); },

  toggle() {
    muted = !muted;
    window.Howler?.mute(muted);
    try { localStorage.setItem(PREF, muted ? 'no' : 'si'); } catch { /* sin almacenamiento */ }
    return muted;
  }
};
