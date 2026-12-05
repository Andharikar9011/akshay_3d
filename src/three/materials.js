import * as THREE from 'three';

// Materials are created per build so a whole rig can be disposed cleanly.
export function createMaterials(accent) {
  const std = (color, roughness, metalness, extra) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const glow = [];
  const led = (strength) => {
    const material = std(0x0a0a0a, 0.4, 0, { emissive: new THREE.Color(accent), emissiveIntensity: 0.04 });
    glow.push({ material, strength, phase: glow.length * 0.9 });
    return material;
  };
  return {
    glow,
    shell: std(0x1b1e23, 0.4, 0.75),
    metal: std(0x8d96a0, 0.42, 0.9),
    dark: std(0x0e0f12, 0.55, 0.35),
    plastic: std(0x23272e, 0.32, 0.2),
    pcb: std(0x10242a, 0.6, 0.35),
    chip: std(0x2e333b, 0.25, 0.8),
    gold: std(0xc9a24b, 0.3, 1),
    cable: std(0x16181b, 0.65, 0.1),
    accent: led(2.4),
    soft: led(1.1),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x5f8296, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.07,
      envMapIntensity: 0.5, specularIntensity: 0.5, depthWrite: false,
    }),
  };
}
