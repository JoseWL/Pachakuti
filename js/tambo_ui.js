/**
 * El Tambo: tienda, equipo y alforja. El servidor es la fuente de verdad:
 * esta interfaz solo muestra lo que devuelven /api/rpg/profile y /api/rpg/inventory/*.
 */
import { audio } from './audio.js';

const ICONS = {
  icon_huaraca: '🪢', icon_lanza: '🔱', icon_champi: '🔨', icon_unku: '👕', icon_unku_gold: '🥋',
  icon_quipu: '📿', icon_pechera: '🦺', icon_chullo: '🧶', icon_casco: '🪖', icon_mascaipacha: '👑', icon_escudo: '🛡️',
  icon_escudo_sol: '🌞', icon_manto: '🧣', icon_plumas: '🪶', icon_ojotas: '🩴', icon_ojotas_oro: '✨', icon_inti: '☀️', icon_mote: '🌽', icon_muna: '🍵', icon_chicha: '🏺'
};
const EFFECTS = {
  attack: (v) => (v ? `Daño +${v} %` : 'Daño normal'),
  defense: (v) => `Defensa +${v}`,
  wisdom: (v) => `Sabiduría +${v}`,
  heal_hp: (v) => `Recupera ${v} PV`,
  heal_kallpa: (v) => `Recupera ${v} de Kallpa`
};
const CATEGORIES = {
  weapon: 'Armas', armor: 'Armaduras', head: 'Tocados y cascos', shield: 'Escudos', cape: 'Mantos',
  feet: 'Ojotas', relic: 'Reliquias', consumable: 'Consumibles'
};
const SLOT_ORDER = Object.keys(CATEGORIES);
const OPTIONAL = ['head', 'shield', 'cape', 'feet'];

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export class TamboUI {
  constructor({ api, onRpg, onUse, onOpen, onClose, onInventory, preview }) {
    Object.assign(this, { api, onRpg, onUse, onOpen, onClose, onInventory, preview });
    this.root = document.getElementById('tambo-dialog');
    this.list = document.getElementById('tambo-list');
    this.status = document.getElementById('tambo-status');
    this.summary = document.getElementById('tambo-summary');
    this.tabs = [...this.root.querySelectorAll('[data-tab]')];
    this.figure = document.getElementById('tambo-preview');
    this.tab = 'shop';
    this.combat = false;
    this.busy = false;
    this.data = null;

    this.tabs.forEach((b) => b.addEventListener('click', () => this._show(b.dataset.tab)));
    document.getElementById('tambo-close').addEventListener('click', () => this.root.close());
    this.root.addEventListener('close', () => this.onClose?.());
  }

  get isOpen() {
    return this.root.open;
  }

  /** En combate solo se puede abrir la alforja para usar consumibles. */
  async open({ combat = false } = {}) {
    if (this.isOpen) return;
    this.combat = combat;
    this.data = null;
    this.tabs.forEach((b) => { b.hidden = combat && b.dataset.tab !== 'bag'; });
    this.root.showModal();
    this.onOpen?.();
    this._show(combat ? 'bag' : 'shop');
    this.status.textContent = 'Abriendo el Tambo…';
    const data = await this.api.fetchTambo();
    if (!data) {
      this.status.textContent = 'No hay conexión con el Tambo. Cierra y vuelve a intentar.';
      return;
    }
    this.data = data;
    this.onRpg?.(data.rpg);
    this.onInventory?.(data.inventory);
    this.status.textContent = '';
    this._render();
  }

  _show(tab) {
    this.tab = tab;
    this.tabs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tab === tab)));
    this.status.textContent = '';
    this._render();
  }

  _render() {
    this.list.replaceChildren();
    this.summary.textContent = '';
    this.figure.hidden = this.tab !== 'gear' || !this.data;
    if (!this.data) return;
    if (!this.figure.hidden) this.preview?.(this.figure);
    const { rpg, inventory, shop_catalog: catalog } = this.data;
    this.summary.textContent = `🌽 ${rpg.intis_gold} Intis, ❤️ ${rpg.hp}/${rpg.max_hp} PV, ⚡ ${rpg.kallpa}/${rpg.max_kallpa} Kallpa, defensa ${rpg.defense}, sabiduría ${rpg.wisdom}`;

    const owned = new Map(inventory.map((i) => [i.item_id, i]));
    let items;
    if (this.tab === 'shop') items = catalog.filter((c) => c.price_intis > 0);
    else if (this.tab === 'gear') items = inventory.filter((i) => i.category !== 'consumable');
    else items = inventory.filter((i) => i.category === 'consumable');

    if (!items.length) {
      this.list.append(el('li', 'tambo-empty', this.combat
        ? 'Tu alforja está vacía. Compra provisiones en el Tambo después del duelo.'
        : 'Tu alforja está vacía. Compra provisiones en la Tienda.'));
      return;
    }

    items = [...items].sort((a, b) => SLOT_ORDER.indexOf(a.category) - SLOT_ORDER.indexOf(b.category));
    let category = '';
    items.forEach((item) => {
      if (item.category !== category) {
        category = item.category;
        this.list.append(el('li', 'tambo-category', CATEGORIES[category]));
      }
      const id = item.item_id ?? item.id;
      const mine = owned.get(id);
      const row = el('li', 'tambo-item');
      const info = el('div');
      const count = item.category === 'consumable' && mine ? ` (tienes ${mine.quantity})` : '';
      info.append(
        el('strong', '', item.name + count),
        el('p', '', item.description),
        el('small', '', EFFECTS[item.stat_type]?.(item.stat_value) || '')
      );
      row.append(el('span', 'tambo-icon', ICONS[item.icon_key] || '🎒'), info, this._button(item, id, mine));
      this.list.append(row);
    });
  }

  _button(item, id, mine) {
    const { rpg } = this.data;
    let label;
    let disabled = false;
    let action = 'equip';
    if (this.tab === 'shop') {
      action = 'buy';
      label = `Comprar por 🌽 ${item.price_intis}`;
      if (mine && item.category !== 'consumable') { label = 'Ya es tuyo'; disabled = true; }
      else if (rpg.intis_gold < item.price_intis) { label = `Te faltan 🌽 ${item.price_intis - rpg.intis_gold}`; disabled = true; }
    } else if (this.tab === 'gear') {
      const removable = item.is_equipped && OPTIONAL.includes(item.category);
      if (removable) action = 'unequip';
      label = removable ? 'Quitar' : item.is_equipped ? 'Equipado' : 'Equipar';
      disabled = Boolean(item.is_equipped) && !removable;
    } else {
      const full = item.stat_type === 'heal_hp' ? rpg.hp >= rpg.max_hp : rpg.kallpa >= rpg.max_kallpa;
      label = full ? (item.stat_type === 'heal_hp' ? 'PV completos' : 'Kallpa completa') : 'Usar';
      disabled = full;
    }
    const button = el('button', 'tactile-btn small gold', label);
    button.type = 'button';
    button.disabled = disabled;
    button.addEventListener('click', () => this._run(action, id, item));
    return button;
  }

  async _run(action, id, item) {
    if (this.busy) return;
    this.busy = true;
    this.status.textContent = 'Un momento…';
    const res = action === 'unequip'
      ? await this.api.tamboAction('equip', id, { unequip: true })
      : await this.api.tamboAction(action, id);
    this.busy = false;
    if (res.data?.rpg) {
      Object.assign(this.data, { rpg: res.data.rpg, inventory: res.data.inventory });
      this.onRpg?.(res.data.rpg);
      this.onInventory?.(res.data.inventory);
    }
    this._render();
    if (!res.ok) {
      this.status.textContent = res.message;
      return;
    }
    const used = action === 'equip' && item.category === 'consumable';
    this.status.textContent = action === 'buy' ? `Compraste: ${item.name}.` : used ? `Usaste: ${item.name}.` : action === 'unequip' ? `Te quitaste: ${item.name}.` : `Equipaste: ${item.name}.`;
    audio.play(used ? 'curar' : 'compra');
    if (used) this.onUse?.(item);
  }
}
