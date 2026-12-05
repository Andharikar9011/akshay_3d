// One build = one rig: all its parts plus the animation state machine
// float -> assemble -> power -> showcase, and teardown in reverse.
import * as THREE from 'three';
import { createMaterials } from './materials.js';
import { createPart } from './parts.js';
import { applyOverride } from './models.js';
import { createGraph, createMonitors } from './effects.js';
import { disposeTree } from './dispose.js';

const FLIGHT = 1.1;
const clamp = (v) => Math.min(1, Math.max(0, v));
const smooth = (t) => t * t * (3 - 2 * t);
const overshoot = (t) => 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2;
const random = (seed) => { const x = Math.sin(seed * 127.1) * 43758.5453; return x - Math.floor(x); };

export async function createRig(build, labels, { texture, compact }) {
  const materials = createMaterials(build.accent);
  const turntable = new THREE.Group(); // the PC, rotates
  const fixed = new THREE.Group();     // monitors and graph, stay put
  const root = new THREE.Group();
  root.add(turntable, fixed);

  let monitors = null;
  const parts = [];
  for (const id of build.parts) {
    let objects;
    if (id === 'monitors') {
      monitors = createMonitors(compact ? 3 : 6, build.accent, materials);
      objects = monitors.pieces;
    } else {
      objects = await applyOverride(build.id, id, createPart(id, materials, build.layout), build.models?.[id]);
    }
    parts.push({ id, label: labels[id], objects });
  }

  const pieces = [];
  let seed = build.id.length;
  parts.forEach((part, order) => {
    part.objects.forEach((object, index) => {
      const home = object.position.clone();
      const homeQuat = object.quaternion.clone();
      const k = ++seed;
      // Scatter on a loose shell around the finished PC; the golden angle keeps parts apart.
      const angle = k * 2.39996;
      const radius = 3.1 + random(k) * 2.1;
      const away = new THREE.Vector3(
        Math.cos(angle) * radius * (compact ? 0.65 : 1.2),
        Math.sin(angle) * radius * (compact ? 1 : 0.72),
        (random(k + 7) - 0.5) * 4);
      if (part.id === 'case') away.set(0, 0.3, -2.5);
      if (part.id === 'glass') away.set(compact ? 2 : 5.2, 0.4, 0.5);
      if (part.id === 'monitors') away.copy(home).multiplyScalar(1.25).add(new THREE.Vector3(0, 2.5, -3));
      const floatQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(
        (random(k + 1) - 0.5) * 1.9, (random(k + 2) - 0.5) * 2.4, (random(k + 3) - 0.5) * 1.4));
      if (part.id === 'case' || part.id === 'monitors') floatQuat.slerp(homeQuat, 0.75);
      object.userData.part = part;
      object.visible = false;
      (part.id === 'monitors' ? fixed : turntable).add(object);
      pieces.push({ object, part, order, index, home, homeQuat, away, floatQuat, seed: k, p: 0, locked: false });
    });
  });

  const graph = build.extras.includes('graph') ? createGraph(build.accent, texture) : null;
  const graphScale = compact ? 0.65 : 1;
  if (graph) {
    graph.group.position.set(compact ? 0 : 4.6, compact ? 4.2 : 0.7, compact ? -1.5 : 0);
    fixed.add(graph.group);
  }

  const rotors = [];
  turntable.traverse((o) => {
    if (!o.name.startsWith('rotor')) return;
    let owner = o;
    while (owner && !owner.userData.part) owner = owner.parent;
    rotors.push({ object: o, gpu: owner?.userData.part.id === 'gpu' });
  });

  let phase = 'float';
  let clock = 0;
  let age = 0;
  let power = 0;
  let load = 0;
  let floatFor = 2.6;
  let slot = 0.75;
  const spin = new THREE.Quaternion();
  const axis = new THREE.Vector3();
  const focus = new THREE.Vector3();

  const startOf = (piece) => piece.order * slot + (piece.index / piece.part.objects.length) * slot * 0.9;

  function place(piece, time) {
    const { object, home, away, p, seed: k } = piece;
    const drift = 1 - smooth(p);
    const move = phase === 'teardown' ? smooth(p) : overshoot(p);
    object.position.copy(away).lerp(home, move);
    object.position.y += Math.sin(time * 0.7 + k) * 0.18 * drift;
    object.position.x += Math.cos(time * 0.5 + k * 2) * 0.1 * drift;
    spin.setFromAxisAngle(axis.set(random(k), 1, random(k + 4)).normalize(), Math.sin(time * 0.35 + k) * 0.5 * drift);
    object.quaternion.copy(piece.floatQuat).premultiply(spin).slerp(piece.homeQuat, smooth(clamp(p * 1.15)));
  }

  return {
    build, root, turntable, pieces, focus,
    get phase() { return phase; },
    get power() { return power; },
    get gone() { return phase === 'teardown' && clock > 1.7; },

    start({ first = false, instant = false } = {}) {
      clock = 0;
      age = first || instant ? 1 : 0;
      floatFor = first ? 2.6 : 1.1;
      slot = (first ? 8.6 : 6.4) / parts.length;
      power = instant ? 1 : 0;
      phase = instant ? 'showcase' : 'float';
      for (const piece of pieces) {
        piece.p = instant ? 1 : 0;
        piece.locked = instant;
      }
    },

    teardown() {
      if (phase === 'teardown') return;
      phase = 'teardown';
      clock = 0;
    },

    update(dt, time, { onLock, onRunning }) {
      clock += dt;
      age += dt;
      const appear = smooth(clamp(age / 0.6));
      const vanish = phase === 'teardown' ? 1 - smooth(clamp((clock - 1.2) / 0.5)) : 1;

      if (phase === 'float' && clock >= floatFor) { phase = 'assemble'; clock = 0; }
      if (phase === 'power' && clock >= 2.2) phase = 'showcase';

      let pending = 0;
      let following = null;
      for (const piece of pieces) {
        if (phase === 'assemble') {
          const target = clamp((clock - startOf(piece)) / FLIGHT);
          if (target > 0) {
            piece.p = Math.max(piece.p, target);
            if (target < 1) following = piece;
          }
          if (piece.p >= 1 && !piece.locked) {
            piece.locked = true;
            onLock(piece, pieces.every((other) => other.part !== piece.part || other.locked));
          }
          if (!piece.locked) pending++;
        } else if (phase === 'teardown') {
          const delay = ((parts.length - 1 - piece.order) / parts.length) * 0.55;
          if (clock > delay) { piece.p = Math.max(0, piece.p - dt / 0.7); piece.locked = false; }
        }
        place(piece, time);
        piece.object.visible = appear * vanish > 0.001;
        piece.object.scale.setScalar(Math.max(0.001, appear * vanish));
      }

      focus.set(0, 0, 0);
      if (following) focus.copy(following.home);

      if (phase === 'assemble' && pending === 0) { phase = 'power'; clock = 0; onRunning(); }

      const running = phase === 'power' || phase === 'showcase';
      power = running ? Math.min(1, power + dt / 1.6) : Math.max(0, power - dt * 3);
      // brief flicker as the lights catch
      const flicker = phase === 'power' && clock < 0.6 ? 0.55 + 0.45 * Math.sign(Math.sin(clock * 55)) : 1;

      for (const g of materials.glow) {
        const pulse = 0.8 + 0.2 * Math.sin(time * 1.8 + g.phase);
        g.material.emissiveIntensity = 0.04 + g.strength * power * pulse * flicker;
      }
      if (graph) {
        load = graph.update(time, power);
        graph.group.scale.setScalar(graphScale);
      }
      for (const rotor of rotors) rotor.object.rotateZ(-dt * power * (11 + (rotor.gpu ? load * 14 : 0)));
      monitors?.update(dt, phase === 'teardown' ? 0 : power);
    },

    dispose() {
      disposeTree(root, materials);
      monitors?.dispose();
    },
  };
}
