import { withBase } from '../lib/base.js';
import * as THREE from 'three';

let manifest;
let loader;
const cache = new Map();

function getManifest() {
  manifest ??= fetch(withBase('/models/parts-manifest.json')).then((r) => r.json()).catch(() => ({ overrides: {} }));
  return manifest;
}

function getLoader() {
  loader ??= Promise.all([
    import('three/examples/jsm/loaders/GLTFLoader.js'),
    import('three/examples/jsm/loaders/DRACOLoader.js'),
  ]).then(([{ GLTFLoader }, { DRACOLoader }]) =>
    new GLTFLoader().setDRACOLoader(new DRACOLoader()));
  return loader;
}

// Scales and centres a GLB to occupy the same space as the placeholder it replaces.
function fit(model, placeholder) {
  placeholder.updateMatrixWorld(true);
  const target = new THREE.Box3().setFromObject(placeholder);
  const source = new THREE.Box3().setFromObject(model);
  const targetSize = target.getSize(new THREE.Vector3());
  const sourceSize = source.getSize(new THREE.Vector3());
  const scale = Math.min(targetSize.x / sourceSize.x, targetSize.y / sourceSize.y, targetSize.z / sourceSize.z);
  const offset = target.getCenter(new THREE.Vector3()).sub(placeholder.position);
  const centre = source.getCenter(new THREE.Vector3()).sub(model.position);
  model.scale.multiplyScalar(scale);
  model.position.copy(offset).addScaledVector(centre, -scale);
}

export async function applyOverride(buildId, partId, pieces, file) {
  const { overrides = {} } = await getManifest();
  const url = file || overrides[`${buildId}/${partId}`] || overrides[partId];
  if (!url) return pieces;
  try {
    if (!cache.has(url)) cache.set(url, (await getLoader()).loadAsync(withBase(url)));
    const gltf = await cache.get(url);
    return pieces.map((placeholder) => {
      const model = gltf.scene.clone(true);
      fit(model, placeholder);
      const wrapper = new THREE.Group();
      wrapper.position.copy(placeholder.position);
      wrapper.add(model);
      wrapper.userData.shared = true; // geometry is cached; do not dispose per rig
      return wrapper;
    });
  } catch (error) {
    console.warn(`Model ${url} failed to load, keeping the placeholder.`, error);
    cache.delete(url);
    return pieces;
  }
}
