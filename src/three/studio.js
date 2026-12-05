// Page 2 scene: one renderer with two modes.
// "viewer" turns a single product; "assembly" builds the visitor's PC from its chosen parts.
import * as THREE from 'three';
import { createCore } from './core.js';
import { bindPointer } from './pointer.js';
import { createRig } from './rig.js';
import { createViewerItem } from './viewer.js';
import { createDust, createFlashes, radialTexture } from './effects.js';
import { track } from '../lib/analytics.js';

const ACCENT = '#00BFFF';

export async function createStudio({ canvas, tooltip, host, reduced, hooks, onLost }) {
  const compact = matchMedia('(max-width: 767px)').matches;
  const weak = compact || matchMedia('(pointer: coarse)').matches;
  const core = await createCore(canvas, weak);
  const { scene, camera } = core;

  const texture = radialTexture();
  const dust = createDust(weak ? 180 : 450, texture);
  const flashes = createFlashes(scene, texture);
  const glowFloor = { transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false };
  const halo = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.13, 96), new THREE.MeshBasicMaterial({ ...glowFloor, color: ACCENT }));
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ ...glowFloor, color: ACCENT, map: texture }));
  halo.rotation.x = pool.rotation.x = -Math.PI / 2;
  scene.add(dust, halo, pool);
  core.rim.color.set(ACCENT);
  core.inside.color.set(ACCENT);

  let mode = 'viewer';
  let item = null;
  let rig = null;
  let request = 0;
  let time = 0;
  let width = 1;
  let height = 1;
  let distance = 12;
  const look = new THREE.Vector3();
  const view = { yaw: -0.5, pitch: 0.12, idle: 10 };

  function resize() {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    core.setSize(width, height);
    frameForControls();
  }
  // On narrow screens the finished PC sits higher, clear of the buttons below it.
  function frameForControls() {
    if (mode === 'assembly' && width < 700) camera.setViewOffset(width, height, 0, height * 0.13, width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  function fitDistance(halfW, halfH, freeW, freeH) {
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    return Math.max(halfH / (tan * freeH), halfW / (tan * camera.aspect * freeW)) + 1.2;
  }

  function target() {
    if (mode === 'viewer') return { distance: fitDistance(1.9, 1.75, 0.92, 0.9), lookY: 0 };
    if (!rig) return { distance, lookY: 0 };
    const [w, h] = rig.build.layout.size;
    const assembled = rig.phase === 'power' || rig.phase === 'showcase';
    const wide = width >= 1024;
    const halfW = assembled ? w * 0.62 : (compact ? 3.6 : 6);
    const halfH = assembled ? h * 0.62 : (compact ? 5 : 4);
    return { distance: fitDistance(halfW, halfH, wide ? 0.6 : 0.94, compact ? 0.52 : 0.68), lookY: 0 };
  }

  /* ---- pointer ---- */
  const raycaster = new THREE.Raycaster();
  const point = new THREE.Vector2();
  let hover = null;

  function pick(x, y) {
    if (mode !== 'assembly' || !rig) return null;
    const bounds = canvas.getBoundingClientRect();
    point.set(((x - bounds.left) / bounds.width) * 2 - 1, -((y - bounds.top) / bounds.height) * 2 + 1);
    raycaster.setFromCamera(point, camera);
    let behind = null;
    for (const hit of raycaster.intersectObjects(rig.pieces.map((p) => p.object), true)) {
      let o = hit.object;
      while (o && !o.userData.part) o = o.parent;
      if (!o) continue;
      // see through the glass panel and the case to the parts inside
      if (o.userData.part.id === 'glass' || o.userData.part.id === 'case') { behind ??= o.userData.part; continue; }
      return o.userData.part;
    }
    return behind;
  }

  function showLabel(part, x, y) {
    if (part && part !== hover) track('part_select', { part: part.id });
    hover = part;
    tooltip.hidden = !part;
    canvas.classList.toggle('is-pointing', Boolean(part));
    if (!part) return;
    const name = document.createElement('strong');
    name.textContent = part.label.label;
    tooltip.replaceChildren(name, part.label.role);
    const bounds = host.getBoundingClientRect();
    tooltip.style.left = `${Math.min(Math.max(x - bounds.left, 110), bounds.width - 110)}px`;
    tooltip.style.top = `${Math.max(y - bounds.top, 120)}px`;
  }

  const pointer = bindPointer(canvas, {
    onDrag(dx, dy) {
      view.yaw += (dx / width) * 5;
      view.pitch = THREE.MathUtils.clamp(view.pitch + (dy / height) * 2, -0.35, 0.65);
      view.idle = 0;
    },
    onPoint(x, y) { showLabel(x === null ? null : pick(x, y), x, y); },
  });

  /* ---- frame ---- */
  const world = new THREE.Vector3();
  const events = {
    onLock(piece, partDone) {
      flashes.fire(piece.object.getWorldPosition(world), ACCENT);
      if (partDone) hooks.onInstalled(piece.part.id);
    },
    onRunning: () => hooks.onRunning(),
  };

  core.run(host, (dt) => {
    time += reduced ? dt * 0.25 : dt;
    view.idle += dt;
    const resting = !pointer.dragging && view.idle > 3;

    if (mode === 'viewer') {
      if (resting) {
        view.yaw += dt * (reduced ? 0 : 0.45);
        view.pitch += (0.12 - view.pitch) * dt;
      }
      if (item) {
        item.root.rotation.y = view.yaw;
        item.spin(reduced ? 0 : dt);
      }
    } else if (rig) {
      rig.update(dt, time, events);
      if (rig.phase === 'showcase' || rig.phase === 'power') {
        if (resting && !(hover && !weak)) {
          // linger on the glass side, hurry past the back panel
          view.yaw += dt * (reduced ? 0 : 0.17 + ((1 - Math.cos(view.yaw)) / 2) * 0.55);
          view.pitch += (0.06 - view.pitch) * dt;
        }
      } else if (resting) {
        const rest = Math.round((view.yaw + 0.5) / (Math.PI * 2)) * Math.PI * 2 - 0.5;
        view.yaw += (rest - view.yaw) * Math.min(1, dt * 2.5);
      }
      rig.turntable.rotation.y = view.yaw;
    }
    flashes.update(dt);

    const goal = target();
    const ease = reduced ? 1 : 1 - Math.exp(-dt * (mode === 'viewer' ? 6 : 1.6));
    distance += (goal.distance - distance) * ease;
    const focus = mode === 'assembly' && rig ? rig.focus : null;
    look.x += ((focus?.x ?? 0) * 0.12 - look.x) * ease;
    look.y += (goal.lookY + (focus?.y ?? 0) * 0.14 - look.y) * ease;
    const elevation = 0.1 + view.pitch;
    camera.position.set(0, look.y + Math.sin(elevation) * distance, Math.cos(elevation) * distance);
    camera.lookAt(look);

    const power = mode === 'assembly' && rig ? rig.power : 0;
    core.inside.position.set(0.5, 0.3, 0.9);
    core.inside.intensity = power * 3.5;
    scene.environmentIntensity = 1.15 - power * 0.7;
    core.key.intensity = 2.2 - power * 0.6;
    const floor = mode === 'viewer' ? (item?.floor ?? -1.8) : -(rig?.build.layout.size[1] ?? 4.6) / 2 - 0.22;
    halo.position.y = floor;
    pool.position.y = floor - 0.01;
    halo.scale.setScalar(mode === 'viewer' ? 0.85 : 1.36);
    halo.material.opacity = mode === 'viewer' ? 0.16 : 0.08 + power * 0.5;
    pool.material.opacity = mode === 'viewer' ? 0.07 : power * 0.16;
    if (!reduced) dust.rotation.y = time * 0.012;
    core.render(dt);
  }, onLost);

  function clearItem() {
    item?.dispose();
    item = null;
  }

  return {
    // Latest call wins, so fast browsing never shows a stale product.
    async view(product) {
      const mine = ++request;
      const next = await createViewerItem(product, ACCENT);
      if (mine !== request || mode !== 'viewer') { next.dispose(); return; }
      clearItem();
      item = next;
      view.yaw = -0.55;
      view.pitch = 0.12;
      view.idle = reduced ? 10 : 2;
      scene.add(item.root);
    },
    async assemble(build, labels) {
      const mine = ++request;
      mode = 'assembly';
      frameForControls();
      clearItem();
      rig?.dispose();
      rig = null;
      const next = await createRig(build, labels, { texture, compact });
      if (mine !== request) { next.dispose(); return false; }
      rig = next;
      scene.add(rig.root);
      view.yaw = -0.5;
      view.pitch = 0.06;
      rig.start({ first: true, instant: reduced });
      distance = target().distance;
      if (reduced) hooks.onRunning();
      return true;
    },
    replay() {
      if (!rig) return;
      showLabel(null);
      rig.start();
    },
    showViewer() {
      request++;
      mode = 'viewer';
      frameForControls();
      showLabel(null);
      rig?.dispose();
      rig = null;
    },
  };
}
