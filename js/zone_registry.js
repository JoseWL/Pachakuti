import { WORLD1_ZONES } from './zones_world1.js';
import { WORLD2_ZONES } from './zones_world2.js';
import { WORLD3_ZONES } from './zones_world3.js';
import { WORLD4_ZONES } from './zones_world4.js';

/**
 * zone_registry.js
 * Zonas de los 4 mundos (10 por mundo), definidas por datos en zones_world1..4.js
 * y construidas con zone_kit.js. world_3d_builder.js las consulta con getZoneSpec().
 */

const SPECS = { 1: WORLD1_ZONES, 2: WORLD2_ZONES, 3: WORLD3_ZONES, 4: WORLD4_ZONES };

export const ZONE_NAMES = {
  1: ['Plaza Ceremonial de Vilcabamba', 'Colcas del Tambo Real', 'Puente Colgante del Apurímac', 'Sala de los Quipucamayocs', 'Terrazas Circulares de Moray', 'Salineras de Maras', 'Cantera de Cachiccata', 'Templo del Agua de Tipón', 'Fortaleza de Sacsayhuamán', 'Santuario del Intihuatana'],
  2: ['Inicio del Qhapaq Ñan', 'Tambo de los Chasquis', 'Garganta del Q\'eswachaka', 'Yurak Rumi, la Piedra Blanca', 'Terrazas de las Llamas', 'Paso de Warmiwañusqa', 'Ushnu de los Apus', 'Palacio de Yucay', 'Ollantaytambo y sus Monolitos', 'Plaza del Haukaypata'],
  3: ['Ceja de Selva del Antisuyo', 'Maloca de las Plumas', 'Balsas del Río Vilcabamba', 'Cocales y Cacaotales', 'Catarata Sagrada de Yanama', 'Chullpas del Bosque de Nubes', 'Misión de Puquiura', 'Dosel de los Quipucamayocs', 'Laguna Espejo de Espíritu Pampa', 'Palacio de Titu Cusi'],
  4: ['Fortaleza de Rosaspata', 'Kancha de los Armeros', 'Puente de Chuquichaka', 'Andenería de Pisac', 'Torreón del Sol', 'Calle de los Doce Ángulos', 'Coricancha, Templo del Sol', 'Fuentes de Wiñay Wayna', 'Pucará de Pumamarca', 'Altar del Sol, el Último Bastión']
};

export const getZoneSpec = (w, z) => SPECS[Number(w)]?.[Number(z)] || null;
export const getZoneName = (w, z) => ZONE_NAMES[Number(w)]?.[Number(z) - 1] || `Zona ${z}`;
export const getZoneSlots = (w, z) => getZoneSpec(w, z)?.slots.map(([x, zz]) => ({ x, y: 0, z: zz })) || null;
export const getZoneSpawn = (w, z) => { const s = getZoneSpec(w, z); return s ? { x: s.spawn[0], z: s.spawn[1] } : null; };
