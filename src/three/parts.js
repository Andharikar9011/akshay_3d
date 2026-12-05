// Procedural placeholder parts. Real GLBs replace them via public/models/parts-manifest.json.
// Coordinates: +x = case front, +y = up, +z = glass side.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const group = (...children) => { const g = new THREE.Group(); if (children.length) g.add(...children); return g; };
const at = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); return object; };
const mesh = (geometry, material) => new THREE.Mesh(geometry, material);
const box = (w, h, d, material, x, y, z, radius = 0) => at(mesh(
  radius ? new RoundedBoxGeometry(w, h, d, 2, radius) : new THREE.BoxGeometry(w, h, d), material), x, y, z);
const disc = (r, depth, material, x, y, z, segments = 28) => {
  const m = mesh(new THREE.CylinderGeometry(r, r, depth, segments), material);
  m.rotation.x = Math.PI / 2;
  return at(m, x, y, z);
};
const ring = (r, thickness, material, x, y, z) => at(mesh(new THREE.TorusGeometry(r, thickness, 8, 36), material), x, y, z);
const tube = (points, radius, material) => mesh(
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), 28, radius, 6), material);

// A fan facing local +z.
function fan(r, m) {
  const frame = group(ring(r, r * 0.09, m.dark), ring(r * 0.89, r * 0.035, m.accent, 0, 0, 0.04));
  const rotor = group(disc(r * 0.24, 0.09, m.plastic), disc(r * 0.09, 0.1, m.soft));
  rotor.name = 'rotor';
  const blade = new THREE.BoxGeometry(r * 0.62, r * 0.27, 0.012);
  blade.translate(r * 0.5, 0, 0);
  blade.rotateX(0.45);
  for (let i = 0; i < 7; i++) {
    const b = mesh(blade, m.plastic);
    b.rotation.z = (i / 7) * Math.PI * 2;
    rotor.add(b);
  }
  frame.add(rotor);
  for (let i = 0; i < 4; i++) {
    const angle = Math.PI / 4 + (i * Math.PI) / 2;
    frame.add(box(r * 0.2, r * 0.2, 0.1, m.dark, Math.cos(angle) * r * 1.14, Math.sin(angle) * r * 1.14, 0));
  }
  return frame;
}

// Shared mounting positions, derived from the case size.
function mounts({ size: [w, h, d], board: [sw, sh] = [1, 1] }) {
  const board = { w: w * 0.64 * sw, h: h * 0.64 * sh, z: -d / 2 + 0.16 };
  board.x = -w / 2 + 0.22 + board.w / 2;
  board.y = h / 2 - 0.34 - board.h / 2;
  return {
    w, h, d, board,
    cpu: { x: board.x - board.w * 0.13, y: board.y + board.h * 0.23 },
    psu: { x: -w / 2 + 1.02, y: -h / 2 + 0.55 },
    frontX: w / 2 - 0.2,
  };
}

const factories = {
  case(m, L) {
    const { w, h, d } = mounts(L);
    const g = group();
    const e = 0.09;
    for (const y of [-h / 2, h / 2]) for (const z of [-d / 2, d / 2]) g.add(box(w, e, e, m.shell, 0, y, z, 0.03));
    for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) g.add(box(e, h, e, m.shell, x, 0, z, 0.03));
    for (const x of [-w / 2, w / 2]) for (const y of [-h / 2, h / 2]) g.add(box(e, e, d, m.shell, x, y, 0, 0.03));
    g.add(box(w, h, 0.05, m.shell, 0, 0, -d / 2 - 0.02));            // motherboard tray
    g.add(box(w, 0.07, d, m.shell, 0, -h / 2, 0));                   // floor
    g.add(box(w - 0.1, 0.05, d - 0.1, m.dark, 0, -h / 2 + 1.06, 0)); // PSU shroud
    g.add(box(w - 0.5, 0.025, 0.03, m.accent, 0, -h / 2 + 1.06, d / 2 - 0.05));
    for (let i = 0; i < 12; i++) g.add(box(0.12, 0.04, d - 0.12, m.dark, -w / 2 + 0.28 + i * ((w - 0.56) / 11), h / 2, 0)); // top vents
    for (let i = 0; i < 9; i++) g.add(box(0.04, 0.045, d - 0.14, m.dark, w / 2, -h / 2 + 0.3 + i * ((h - 0.6) / 8), 0));    // front mesh
    for (const x of [-w / 2 + 0.4, w / 2 - 0.4]) for (const z of [-d / 2 + 0.3, d / 2 - 0.3]) g.add(box(0.45, 0.16, 0.3, m.dark, x, -h / 2 - 0.11, z, 0.04));
    g.add(box(0.025, h * 0.72, 0.02, m.accent, w / 2 + 0.03, 0.1, d / 2 - 0.02));
    g.add(box(0.02, h * 0.55, 0.02, m.soft, -0.35, 0.2, -d / 2 - 0.055));
    return [g];
  },

  psu(m, L) {
    const { psu, d } = mounts(L);
    const depth = d - 0.55;
    const g = group(box(1.7, 0.82, depth, m.plastic, 0, 0, 0, 0.06), box(0.6, 0.22, 0.02, m.chip, 0.45, 0, depth / 2));
    g.add(at(fan(0.28, m), -0.35, 0, depth / 2 + 0.01));
    return [at(g, psu.x, psu.y, -0.08)];
  },

  motherboard(m, L) {
    const { board: b, cpu } = mounts(L);
    const g = group(box(b.w, b.h, 0.07, m.pcb));
    const cx = cpu.x - b.x;
    const cy = cpu.y - b.y;
    g.add(box(0.62, 0.62, 0.05, m.metal, cx, cy, 0.05));
    g.add(box(0.3, b.h * 0.45, 0.24, m.shell, -b.w / 2 + 0.18, b.h * 0.24, 0.14, 0.05));
    g.add(box(0.7, 0.2, 0.14, m.chip, cx, cy + 0.47, 0.1, 0.03));
    g.add(box(0.68, 0.62, 0.1, m.shell, b.w * 0.24, -b.h * 0.3, 0.09, 0.04));
    g.add(box(0.34, 0.025, 0.02, m.accent, b.w * 0.24, -b.h * 0.3, 0.15));
    for (let i = 0; i < 4; i++) g.add(box(b.w * 0.62, 0.055, 0.07, m.dark, -b.w * 0.1, -b.h * 0.05 - i * 0.34, 0.07));
    for (let i = 0; i < 26; i++) g.add(box(0.07, 0.07, 0.07, i % 3 ? m.chip : m.gold, -b.w * 0.38 + (i % 9) * b.w * 0.095, -b.h * 0.47 + Math.floor(i / 9) * 0.12, 0.06));
    for (let i = 0; i < 6; i++) g.add(box(0.018, b.h * (0.25 + (i % 3) * 0.1), 0.004, m.gold, b.w * 0.05 + i * 0.09, -b.h * 0.12, 0.037));
    return [at(g, b.x, b.y, b.z)];
  },

  cpu(m, L) {
    const { board, cpu } = mounts(L);
    return [at(group(
      box(0.46, 0.46, 0.05, m.pcb), box(0.36, 0.36, 0.06, m.metal, 0, 0, 0.04, 0.02), box(0.05, 0.05, 0.02, m.gold, -0.18, -0.18, 0.035)),
      cpu.x, cpu.y, board.z + 0.11)];
  },

  cooler(m, L) {
    const { board, cpu, d } = mounts(L);
    const depth = Math.min(d - 0.75, 1.35);
    const g = group(box(0.4, 0.4, 0.1, m.metal, 0, 0, 0.05));
    for (let i = 0; i < 18; i++) g.add(box(0.5, 0.7, 0.018, m.metal, 0, 0, 0.22 + i * ((depth - 0.28) / 17)));
    g.add(box(0.56, 0.76, 0.07, m.shell, 0, 0, depth, 0.02), box(0.34, 0.035, 0.02, m.accent, 0, 0.26, depth + 0.045));
    const f = at(fan(0.31, m), 0.36, 0, depth / 2 + 0.08);
    f.rotation.y = Math.PI / 2;
    g.add(f);
    return [at(g, cpu.x, cpu.y, board.z + 0.12)];
  },

  aio(m, L) {
    const { board, cpu, w, h, d } = mounts(L);
    const base = board.z + 0.14;
    const pump = group(disc(0.34, 0.3, m.shell, 0, 0, 0.15), ring(0.29, 0.025, m.accent, 0, 0, 0.31), disc(0.23, 0.02, m.dark, 0, 0, 0.31));
    // small pump display
    for (let i = 0; i < 5; i++) pump.add(box(0.035, 0.07 + ((i * 3) % 5) * 0.035, 0.012, m.soft, -0.12 + i * 0.06, 0, 0.325));
    at(pump, cpu.x, cpu.y, base);

    const rad = group(box(w - 0.9, 0.24, d - 0.7, m.dark, 0, 0, 0, 0.04));
    for (let i = 0; i < 3; i++) {
      const f = at(fan(0.42, m), -(w - 0.9) / 3 + (i * (w - 0.9)) / 3, -0.18, 0);
      f.rotation.x = Math.PI / 2;
      rad.add(f);
    }
    const top = h / 2 - 0.2;
    at(rad, 0, top, 0.05);

    const hoses = group();
    for (const [dy, dx] of [[0.12, 0], [-0.08, 0.22]]) {
      hoses.add(tube([
        [cpu.x + 0.28, cpu.y + dy, base + 0.2],
        [cpu.x + 0.9 + dx, cpu.y + dy + 0.1, base + 0.65],
        [w / 2 - 0.75 + dx * 0.5, top - 0.45, base + 0.55],
        [w / 2 - 0.55, top - 0.08, 0.25 + dx],
      ], 0.065, m.cable));
    }
    return [rad, pump, hoses];
  },

  ram(m, L) {
    const { board, cpu } = mounts(L);
    const count = L.ram;
    const h = board.h * 0.34;
    return Array.from({ length: count }, (_, i) => {
      const many = count > 4;
      const left = many && i < count / 2;
      const slot = many ? i % (count / 2) : i;
      const x = left ? cpu.x - 0.42 - slot * 0.105 : cpu.x + 0.5 + slot * (count > 2 ? 0.115 : 0.22);
      return at(group(
        box(0.045, h, 0.3, m.pcb),
        box(0.07, h * 0.96, 0.24, m.shell, 0, 0, 0.04, 0.02),
        box(0.075, h * 0.9, 0.05, m.accent, 0, 0, 0.185, 0.02)), x, cpu.y, board.z + 0.2);
    });
  },

  gpu(m, L) {
    const { board: b, w, d } = mounts(L);
    const count = L.gpus;
    const length = Math.min(w * 0.68, 3) * (L.gpuScale ?? 1);
    const thick = count > 2 ? 0.26 : 0.4;
    const gap = count > 2 ? 0.37 : 0.62;
    const depth = d - 0.72;
    const top = b.y - b.h * 0.06;
    return Array.from({ length: count }, (_, i) => {
      const g = group(
        box(length, 0.05, depth, m.pcb, 0, thick / 2, 0),
        box(length, thick, depth, m.plastic, 0, 0, 0.02, 0.07),
        box(length * 0.82, 0.035, 0.02, m.accent, 0.1, thick * 0.18, depth / 2 + 0.035),
        box(length * 0.35, thick * 0.2, 0.02, m.metal, -length * 0.2, -thick * 0.2, depth / 2 + 0.03),
        box(0.06, thick + 0.1, depth + 0.1, m.metal, -length / 2 - 0.03, 0, 0));
      const fans = count > 2 ? 2 : (L.gpuFans ?? 3);
      for (let f = 0; f < fans; f++) {
        const unit = fan(Math.min(length / fans / 2.35, depth / 2.4), m);
        unit.rotation.x = Math.PI / 2;
        g.add(at(unit, -length / 2 + (length / fans) * (f + 0.5), -thick / 2 - 0.015, 0.02));
      }
      return at(g, -w / 2 + 0.2 + length / 2, top - i * gap, b.z + depth / 2 + 0.04);
    });
  },

  ssd(m, L) {
    const { board: b, frontX, h } = mounts(L);
    const stick = at(group(
      box(0.82, 0.22, 0.04, m.pcb), box(0.6, 0.18, 0.05, m.chip, -0.06, 0, 0.025, 0.012), box(0.05, 0.19, 0.01, m.gold, 0.4, 0, 0.02)),
      b.x + b.w * 0.18, b.y + b.h * 0.04, b.z + 0.09);
    const drives = Array.from({ length: L.drives }, (_, i) => at(group(
      box(0.62, 0.4, 0.8, m.shell, 0, 0, 0, 0.05), box(0.4, 0.025, 0.02, m.accent, 0, 0.09, 0.41)),
      frontX - 0.65, -h / 2 + 1.38 + i * 0.5, -0.25));
    return L.nvme === false ? drives : [stick, ...drives];
  },

  nic(m, L) {
    const { board: b, d, w } = mounts(L);
    const depth = d - 1.1;
    return [at(group(
      box(1.35, 0.05, depth, m.pcb), box(0.45, 0.13, depth * 0.55, m.metal, -0.15, 0.08, 0, 0.02),
      box(0.07, 0.34, depth + 0.1, m.metal, -0.72, 0.05, 0), box(0.08, 0.04, 0.12, m.accent, -0.78, 0.07, 0.15),
      box(0.7, 0.02, 0.02, m.soft, 0.1, 0.04, depth / 2)),
      -w / 2 + 0.98, b.y - b.h / 2 + 0.06, b.z + depth / 2 + 0.05)];
  },

  fans(m, L) {
    const { frontX, w, h } = mounts(L);
    const out = [];
    const r = Math.min(0.52, (h - 0.7) / (L.frontFans * 2.6));
    const side = (radius, x, y, z) => {
      const f = fan(radius, m);
      f.rotation.y = Math.PI / 2;
      return at(f, x, y, z);
    };
    for (let i = 0; i < L.frontFans; i++) out.push(side(r, frontX, h / 2 - 0.4 - r - i * r * 2.45, 0));
    if (L.rearFans) out.push(side(0.42, -w / 2 + 0.1, h / 2 - 0.9, 0.25));
    for (let i = 0; i < L.topFans; i++) {
      const f = fan(0.4, m);
      f.rotation.x = Math.PI / 2;
      out.push(at(f, -w / 2 + 0.9 + i * 1.05, h / 2 - 0.13, 0.15));
    }
    return out;
  },

  cables(m, L) {
    const { board: b, psu, d, h, w } = mounts(L);
    const g = group();
    const shroud = -h / 2 + 1.08;
    const edge = b.x + b.w / 2;
    for (let i = 0; i < 6; i++) {
      const o = i * 0.055;
      g.add(tube([
        [psu.x + 0.8 + o, shroud, 0.2],
        [edge + 0.2 + o * 0.5, shroud + 0.5, 0.1],
        [edge + 0.22 + o * 0.5, b.y + 0.15 - o, -0.2],
        [edge - 0.06, b.y + 0.3 - o, b.z + 0.08],
      ], 0.022, i === 2 ? m.soft : m.cable));
    }
    for (let i = 0; i < 3; i++) {
      g.add(tube([
        [psu.x + 0.1 + i * 0.06, shroud, 0.35],
        [-w / 2 + 0.55 + i * 0.05, shroud + 0.35, d / 2 - 0.35],
        [-w / 2 + 0.3 + i * 0.05, b.y - 0.4, d / 2 - 0.55],
        [-w / 2 + 0.5 + i * 0.05, b.y - b.h * 0.1, b.z + 0.1],
      ], 0.022, m.cable));
    }
    return [g];
  },

  glass(m, L) {
    const { w, h, d } = mounts(L);
    const g = group(box(w - 0.08, h - 0.08, 0.035, m.glass));
    for (const x of [-w / 2 + 0.16, w / 2 - 0.16]) for (const y of [-h / 2 + 0.16, h / 2 - 0.16]) g.add(disc(0.045, 0.06, m.metal, x, y, 0.02, 16));
    return [at(g, 0, 0, d / 2 + 0.04)];
  },
};

export function createPart(id, materials, layout) {
  return factories[id](materials, layout);
}
