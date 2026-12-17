/** Pizarra visual: dibuja en SVG la figura que envía el servidor. No calcula ni muestra resultados. */
const CHALK = '#f1f5f9';
const GOLD = '#fde047';
const RED = '#f87171';
const GREEN = '#4ade80';

function add(parent, tag, attrs = {}, text) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  if (text !== undefined) node.textContent = text;
  parent.appendChild(node);
  return node;
}
const label = (s, x, y, text, opts = {}) =>
  add(s, 'text', { x, y, fill: CHALK, 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', ...opts }, text);
const box = (s, x, y, width, height, opts = {}) =>
  add(s, 'rect', { x, y, width, height, fill: 'none', stroke: CHALK, 'stroke-width': 1.5, ...opts });
const line = (s, x1, y1, x2, y2, opts = {}) => add(s, 'line', { x1, y1, x2, y2, stroke: CHALK, 'stroke-width': 2, ...opts });
const dot = (s, cx, cy, r, fill) => add(s, 'circle', { cx, cy, r, fill });
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');

const DRAW = {
  array(s, { rows, cols }) {
    const step = Math.min(13, 100 / rows);
    const x0 = 300 - (cols * 13 + Math.floor((cols - 1) / 10) * 8) / 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) dot(s, x0 + c * 13 + Math.floor(c / 10) * 8, 8 + r * step, Math.min(4.5, step / 2.4), GOLD);
    }
    label(s, 300, 125, `${rows} filas de ${cols}`);
    return `${rows} filas de ${cols} cántaros`;
  },

  blocks(s, { values }) {
    // Bloques base diez: cubo = 1000, placa = 100, barra = 10, punto = 1
    values.forEach((value, row) => {
      const y = 8 + row * 56;
      label(s, 45, y + 25, fmt(value));
      const units = [Math.floor(value / 1000), Math.floor(value / 100) % 10, Math.floor(value / 10) % 10, value % 10];
      let x = 95;
      for (let i = 0; i < units[0]; i++, x += 34) box(s, x, y, 28, 36, { fill: '#b45309' });
      for (let i = 0; i < units[1]; i++, x += 22) box(s, x + 8, y + 9, 18, 18, { fill: GOLD });
      for (let i = 0, _ = (x += 14); i < units[2]; i++, x += 9) box(s, x, y, 5, 36, { fill: GREEN });
      for (let i = 0, _ = (x += 10); i < units[3]; i++, x += 10) dot(s, x, y + 32, 3.5, CHALK);
    });
    label(s, 300, 126, 'cubo = 1 000, cuadro = 100, barra = 10, punto = 1', { 'font-size': 12 });
    return `Bloques de ${values.map(fmt).join(' y ')}`;
  },

  place_table(s, { number, digit }) {
    const digits = String(number).split('');
    const heads = ['UM', 'C', 'D', 'U'].slice(4 - digits.length);
    digits.forEach((d, i) => {
      const x = 300 - digits.length * 35 + i * 70;
      const mark = Number(d) === digit;
      box(s, x, 18, 70, 32);
      box(s, x, 50, 70, 48, mark ? { fill: '#854d0e', stroke: GOLD, 'stroke-width': 3 } : {});
      label(s, x + 35, 40, heads[i]);
      label(s, x + 35, 83, d, { 'font-size': 26, fill: mark ? GOLD : CHALK });
    });
    return `Tabla de valor posicional del número ${fmt(number)}`;
  },

  fraction(s, { parts, shaded }) {
    const w = 480 / parts;
    for (let i = 0; i < parts; i++) box(s, 60 + i * w, 35, w, 50, i < shaded ? { fill: GREEN } : {});
    label(s, 300, 112, `${parts} parcelas iguales, ${shaded} cosechadas`);
    return `${shaded} de ${parts} parcelas cosechadas`;
  },

  share(s, { total, groups }) {
    label(s, 300, 20, `${total} panes para ${groups} grupos`);
    const w = 560 / groups;
    for (let i = 0; i < groups; i++) {
      const x = 20 + i * w;
      add(s, 'path', { d: `M${x + 6} 55 h${w - 12} l-8 50 h${28 - w} z`, fill: 'none', stroke: GOLD, 'stroke-width': 2 });
      label(s, x + w / 2, 88, '?', { 'font-size': 22 });
    }
    return `${total} panes repartidos entre ${groups} grupos`;
  },

  number_line(s, { start, jump }) {
    line(s, 40, 90, 560, 90);
    for (const x of [140, 460]) line(s, x, 82, x, 98);
    add(s, 'path', { d: 'M460 82 Q300 0 144 80 m0 0 l14 -2 m-14 2 l5 -13', fill: 'none', stroke: GOLD, 'stroke-width': 3 });
    label(s, 300, 28, `− ${fmt(jump)}`, { fill: GOLD, 'font-size': 18 });
    label(s, 460, 120, fmt(start));
    label(s, 140, 120, '?', { 'font-size': 20 });
    return `Recta numérica: desde ${fmt(start)} se retrocede ${fmt(jump)}`;
  },

  sequence(s, { terms, operation }) {
    const all = [...terms, '?'];
    const gap = 520 / all.length;
    all.forEach((t, i) => {
      const x = 40 + i * gap;
      box(s, x + 10, 50, gap - 40, 44, { rx: 8, stroke: t === '?' ? GOLD : CHALK, 'stroke-width': 2 });
      label(s, x + gap / 2 - 10, 79, t, { 'font-size': 20 });
      if (i < all.length - 1) {
        add(s, 'path', { d: `M${x + gap / 2 - 5} 46 Q${x + gap - 10} 10 ${x + gap * 1.5 - 15} 46`, fill: 'none', stroke: GOLD, 'stroke-width': 2 });
        label(s, x + gap - 10, 22, `${operation} ?`, { fill: GOLD });
      }
    });
    return `Secuencia ${terms.join(', ')} y un término desconocido`;
  },

  balance(s, { extra, total }) {
    line(s, 130, 70, 470, 70, { 'stroke-width': 5 });
    add(s, 'path', { d: 'M300 70 l-25 45 h50 z', fill: GOLD });
    box(s, 100, 28, 44, 38, { fill: '#854d0e' });
    label(s, 122, 54, 'x', { 'font-size': 20 });
    label(s, 190, 56, `+ ${extra} piedras`);
    label(s, 460, 56, `${total} piedras`);
    label(s, 300, 20, 'La balanza está en equilibrio');
    return `Balanza: x más ${extra} equilibra ${total}`;
  },

  table(s, { rows }) {
    rows.forEach(([place, value], i) => {
      const y = 8 + i * 38;
      box(s, 160, y, 190, 38);
      box(s, 350, y, 90, 38);
      label(s, 255, y + 25, place);
      label(s, 395, y + 25, value, { fill: GOLD });
    });
    return `Tabla: ${rows.map((r) => r.join(' ')).join(', ')}`;
  },

  bars(s, { bars }) {
    const max = Math.max(...bars.map((b) => b[1]));
    line(s, 150, 104, 450, 104);
    bars.forEach(([name, value], i) => {
      const x = 190 + i * 140;
      const h = (value / max) * 78;
      box(s, x, 104 - h, 80, h, { fill: i ? '#d97706' : GOLD });
      label(s, x + 40, 98 - h, value);
      label(s, x + 40, 123, name);
    });
    return `Gráfico de barras: ${bars.map((b) => b.join(' ')).join(', ')}`;
  },

  // Rojas redondas y verdes cuadradas: se distinguen también sin ver el color
  bag(s, { red, green }) {
    add(s, 'path', { d: 'M180 20 Q300 45 420 20 Q470 120 300 122 Q130 120 180 20 z', fill: 'none', stroke: GOLD, 'stroke-width': 3 });
    for (let i = 0; i < red + green; i++) {
      const x = 215 + (i % 9) * 21;
      const y = 62 + Math.floor(i / 9) * 22;
      if (i < red) dot(s, x, y, 8, RED);
      else box(s, x - 7, y - 7, 14, 14, { fill: GREEN });
    }
    label(s, 80, 70, `● ${red} rojas`, { fill: RED });
    label(s, 520, 70, `■ ${green} verdes`, { fill: GREEN });
    return `Bolsa con ${red} piedras rojas y ${green} verdes`;
  },

  shape(s, { name }) {
    const sides = { triángulo: 3, pentágono: 5, hexágono: 6, octógono: 8 }[name];
    let points;
    if (sides) {
      points = Array.from({ length: sides }, (_, i) => {
        const a = (2 * Math.PI * i) / sides - Math.PI / 2 + (sides % 2 ? 0 : Math.PI / sides);
        return `${300 + 58 * Math.cos(a)},${66 + 58 * Math.sin(a)}`;
      }).join(' ');
    } else if (name === 'cuadrado') points = '250,15 350,15 350,115 250,115';
    else if (name === 'rectángulo') points = '210,30 390,30 390,105 210,105';
    else points = '255,25 345,25 400,108 200,108';
    add(s, 'polygon', { points, fill: '#1f513f', stroke: GOLD, 'stroke-width': 4 });
    return `Figura: ${name}`;
  },

  cards(s, { items }) {
    const w = Math.min(110, 560 / items.length);
    const x0 = 300 - (items.length * w) / 2;
    items.forEach((item, i) => {
      const long = String(item).length;
      const width = items.length === 1 ? 260 : w - 6;
      const x = items.length === 1 ? 170 : x0 + i * w;
      box(s, x, 40, width, 52, { rx: 8 });
      label(s, x + width / 2, 74, item, { 'font-size': long > 6 ? 16 : 24 });
    });
    return `Datos: ${items.join(', ')}`;
  },

  solid(s, { cube }) {
    const w = cube ? 70 : 140;
    const x = 300 - w / 2;
    box(s, x, 45, w, 70, { stroke: GOLD, 'stroke-width': 3 });
    box(s, x + 30, 15, w, 70, { stroke: GOLD });
    [[0, 45], [w, 45], [0, 115], [w, 115]].forEach(([dx, y]) => line(s, x + dx, y, x + dx + 30, y - 30, { stroke: GOLD }));
    return cube ? 'Dibujo de un cubo' : 'Dibujo de un prisma de base cuadrangular';
  },

  right_angle(s) {
    line(s, 260, 20, 260, 110, { stroke: GOLD, 'stroke-width': 4 });
    line(s, 260, 110, 360, 110, { stroke: GOLD, 'stroke-width': 4 });
    box(s, 260, 92, 18, 18);
    label(s, 440, 75, 'ángulo recto');
    return 'Ángulo recto de referencia';
  },

  grid(s, { point }) {
    const [px, py] = point;
    for (let i = 0; i <= 11; i++) line(s, 190 + i * 20, 5, 190 + i * 20, 115, { 'stroke-width': 0.6 });
    for (let j = 0; j <= 11; j++) line(s, 190, 115 - j * 10, 410, 115 - j * 10, { 'stroke-width': 0.6 });
    for (let i = 0; i <= 10; i += 2) label(s, 190 + i * 20, 128, i, { 'font-size': 11 });
    for (let j = 2; j <= 10; j += 2) label(s, 178, 119 - j * 10, j, { 'font-size': 11 });
    dot(s, 190 + px * 20, 115 - py * 10, 6, GOLD);
    return `Cuadrícula con la figura en (${px}, ${py})`;
  },

  sketch(s, { places }) {
    const spots = { norte: [300, 2], sur: [300, 98], este: [430, 50], oeste: [170, 50] };
    line(s, 300, 30, 300, 98, { stroke: GOLD });
    line(s, 230, 64, 370, 64, { stroke: GOLD });
    dot(s, 300, 64, 10, GREEN);
    label(s, 340, 56, 'fuente', { 'font-size': 12 });
    Object.entries(places).forEach(([dir, name]) => {
      const [x, y] = spots[dir];
      box(s, x - 55, y, 110, 28, { rx: 6 });
      label(s, x, y + 19, name);
    });
    label(s, 560, 20, 'N ↑', { fill: GOLD });
    return `Croquis: ${Object.entries(places).map((p) => p.join(' ')).join(', ')}`;
  },

  grouping(s, { total, size }) {
    label(s, 300, 20, `${total} mazorcas en total`);
    add(s, 'path', { d: 'M180 35 h140 l-12 80 h-116 z', fill: 'none', stroke: GOLD, 'stroke-width': 2 });
    for (let i = 0; i < size; i++) dot(s, 205 + (i % 5) * 22, 55 + Math.floor(i / 5) * 20, 7, GOLD);
    label(s, 420, 70, `${size} por costal`);
    label(s, 420, 100, '¿cuántos costales?', { fill: GOLD });
    return `${total} mazorcas en costales de ${size}`;
  },

  rectangle(s, { length, width, grid }) {
    const scale = Math.min(360 / length, 90 / width);
    const w = length * scale;
    const h = width * scale;
    const x = 300 - w / 2;
    box(s, x, 8, w, h, { fill: '#1f513f', stroke: GOLD, 'stroke-width': 3 });
    if (grid) {
      for (let i = 1; i < length; i++) line(s, x + i * scale, 8, x + i * scale, 8 + h, { 'stroke-width': 0.7 });
      for (let i = 1; i < width; i++) line(s, x, 8 + i * scale, x + w, 8 + i * scale, { 'stroke-width': 0.7 });
    }
    label(s, 300, h + 28, `${length} m`);
    label(s, x - 30, 13 + h / 2, `${width} m`);
    return `Rectángulo de ${length} m por ${width} m`;
  }
};

export function renderBoard(container, visual, caption) {
  container.replaceChildren();
  const draw = DRAW[visual?.type];
  if (draw) {
    const svg = add(container, 'svg', { viewBox: '0 0 600 132', role: 'img', class: 'math-board-svg' });
    svg.setAttribute('aria-label', draw(svg, visual));
  }
  const text = document.createElement('span');
  text.textContent = caption;
  container.appendChild(text);
}
