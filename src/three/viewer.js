// A single catalogue product, centred and ready to turn, with a faint floor reflection.
import * as THREE from 'three';
import { createMaterials } from './materials.js';
import { createPart } from './parts.js';
import { applyOverride } from './models.js';
import { disposeTree } from './dispose.js';
import { boardScale } from './viewer-layout.js';

const BASE = { size: [4.4, 4.6, 2.2], ram: 2, gpus: 1, drives: 0, frontFans: 1, rearFans: 0, topFans: 0 };

// What to build for a product, and how to tilt it so it shows its best face.
function recipe(product) {
  const model = product.model ?? {};
  switch (product.category) {
    case 'cabinet': return { parts: ['case', 'glass'], layout: { size: model.size ?? BASE.size } };
    case 'motherboard': return { parts: ['motherboard'], layout: { board: boardScale(product.compat.formFactor) } };
    case 'cpu': return { parts: ['cpu'], tilt: [-0.35, 0] };
    case 'psu': return { parts: ['psu'], tilt: [0.25, 0] };
    case 'ram': return { parts: ['ram'], layout: { ram: model.sticks ?? 2 } };
    case 'storage': return model.type === 'sata'
      ? { parts: ['ssd'], layout: { drives: 1, nvme: false }, tilt: [0.3, 0] }
      : { parts: ['ssd'], layout: { drives: 0 } };
    case 'gpu': return { parts: ['gpu'], layout: { gpuScale: model.scale, gpuFans: model.fans }, tilt: [-1.15, 0] };
    case 'cooler': return model.type === 'aio' ? { parts: ['aio'], tilt: [0.35, 0] } : { parts: ['cooler'] };
    case 'fan': return { parts: ['fans'], layout: { frontFans: Math.min(model.count ?? 1, 3) }, tilt: [0, -Math.PI / 2] };
    default: return { parts: ['case'] };
  }
}

const PART_FOR = { cabinet: 'case', storage: 'ssd', fan: 'fans' };

export async function createViewerItem(product, accent) {
  const materials = createMaterials(accent);
  const { parts, layout = {}, tilt = [0, 0] } = recipe(product);
  const full = { ...BASE, ...layout };
  const inner = new THREE.Group();
  for (const id of parts) {
    const own = id === (PART_FOR[product.category] ?? id) ? product.model?.glb : undefined;
    inner.add(...await applyOverride('viewer', id, createPart(id, materials, full), own));
  }
  inner.rotation.set(tilt[0], tilt[1], 0);

  // Centre on the origin and scale every product to a comfortable size.
  inner.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(inner);
  const centre = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  const scale = 3.4 / Math.max(size.length() * 0.8, 0.001);
  const holder = new THREE.Group();
  inner.position.sub(centre);
  holder.add(inner);
  holder.scale.setScalar(scale);

  const floor = -(size.y * scale) / 2 - 0.12;
  const reflections = new Map();
  const mirror = holder.clone(true);
  mirror.traverse((o) => {
    if (!o.isMesh) return;
    if (!reflections.has(o.material)) {
      const ghost = o.material.clone();
      ghost.transparent = true;
      ghost.opacity = Math.min(ghost.opacity, 1) * 0.13;
      ghost.depthWrite = false;
      reflections.set(o.material, ghost);
    }
    o.material = reflections.get(o.material);
  });
  mirror.scale.y *= -1;
  mirror.position.y = floor * 2;

  const root = new THREE.Group();
  root.add(holder, mirror);
  for (const g of materials.glow) g.material.emissiveIntensity = g.strength * 0.75;
  const rotors = [];
  holder.traverse((o) => { if (o.name.startsWith('rotor')) rotors.push(o); });

  return {
    root,
    floor,
    height: size.y * scale,
    spin(dt) { for (const rotor of rotors) rotor.rotateZ(-dt * 5); },
    dispose() {
      reflections.forEach((ghost) => ghost.dispose());
      disposeTree(root, materials);
    },
  };
}
