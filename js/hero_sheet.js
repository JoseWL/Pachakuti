/** Dibuja el héroe 3D del juego en una hoja de sprites (6 cuadros en reposo y 6 caminando). */
import * as THREE from 'three';
import { SpriteBillboard } from './sprite_billboard.js';

const SIZE = 256;

export function renderHeroSheet(heroId, yaw = 0.95) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  } catch {
    return null;
  }
  renderer.setSize(SIZE * 6, SIZE * 2, false);
  renderer.setScissorTest(true);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xfff4dc, 0x54483a, 2));
  const sun = new THREE.DirectionalLight(0xffe2b0, 2.4);
  sun.position.set(-3, 5, 4);
  scene.add(sun);
  const hero = new SpriteBillboard({ entityId: heroId, scale: 1.65 });
  hero.groundShadow.visible = false;
  hero.rig.rotation.y = hero.targetYaw = yaw; // por defecto, tres cuartos hacia la derecha
  scene.add(hero.mesh);
  // Los pies quedan a 29/32 de la altura, como espera la pantalla de carga
  const camera = new THREE.OrthographicCamera(-1.2, 1.2, 2.4 * 29 / 32, -2.4 * 3 / 32, 0.1, 20);
  camera.position.set(0, 0, 8);

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 6; col++) {
      hero.setAnimationState(row ? 'walk' : 'idle');
      hero.animTime = (col / 6) * (2 * Math.PI / (row ? 9.5 : 2.6));
      hero.update(0);
      renderer.setViewport(col * SIZE, (1 - row) * SIZE, SIZE, SIZE);
      renderer.setScissor(col * SIZE, (1 - row) * SIZE, SIZE, SIZE);
      renderer.render(scene, camera);
    }
  }

  const sheet = document.createElement('canvas');
  sheet.width = SIZE * 6;
  sheet.height = SIZE * 2;
  sheet.getContext('2d').drawImage(renderer.domElement, 0, 0);
  sheet.smooth = true;
  hero.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
  return sheet;
}
