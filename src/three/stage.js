import * as THREE from 'three';
import { createCore } from './core.js';
import { bindPointer } from './pointer.js';
import { createRig } from './rig.js';
import { createDust, createFlashes, radialTexture } from './effects.js';
import { track } from '../lib/analytics.js';

export async function createStage({ canvas, tooltip, hero, data, reduced, hud, onLost }) {
  const compact = matchMedia('(max-width: 767px)').matches;
  const weak = compact || matchMedia('(pointer: coarse)').matches;

  const core = await createCore(canvas, weak);
  const { scene, camera, key, rim, inside } = core;

  const texture = radialTexture();
  const dust = createDust(weak ? 220 : 600, texture);
  const flashes = createFlashes(scene, texture);
  const glowFloor = { transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false };
  const halo = new THREE.Mesh(new THREE.RingGeometry(2.85, 2.9, 96), new THREE.MeshBasicMaterial(glowFloor));
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 8.5), new THREE.MeshBasicMaterial({ ...glowFloor, map: texture }));
  halo.rotation.x = pool.rotation.x = -Math.PI / 2;
  scene.add(dust, halo, pool);

  let rig = null;
  let wanted = null;
  let loading = false;
  let first = true;
  let time = 0;
  let width = 1;
  let height = 1;
  const view = { yaw: -0.5, pitch: 0.06, idle: 10 };
  const cam = { distance: 20, look: new THREE.Vector3() };

  // Distance that fits the content box into the free part of the screen.
  function framing() {
    const [w, h] = rig.build.layout.size;
    const assembled = rig.phase === 'power' || rig.phase === 'showcase';
    let halfW = w * 0.62;
    let halfH = h * 0.62;
    let lookY = -0.05;
    if (rig.build.extras.includes('monitors')) {
      halfW = compact ? 4.6 : 6.4;
      halfH = compact ? 3.9 : 4.1;
      lookY = compact ? 0.7 : 1.05;
    }
    if (rig.build.extras.includes('graph')) {
      halfW = compact ? 3 : 5.4;
      if (compact) { halfH = 4.2; lookY = 1; }
    }
    if (!assembled) {
      halfW = Math.max(halfW, compact ? 3.6 : 6);
      halfH = Math.max(halfH, compact ? 5 : 4);
      lookY *= 0.5;
    }
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const wall = rig.build.extras.includes('monitors');
    const freeW = width >= 1200 ? (wall ? 0.66 : 0.56) : 0.94;
    const freeH = width < 768 ? 0.54 : 0.7;
    return { distance: Math.max(halfH / (tan * freeH), halfW / (tan * camera.aspect * freeW)) + 1.2, lookY };
  }

  function resize() {
    width = hero.clientWidth || 1;
    height = hero.clientHeight || 1;
    core.setSize(width, height);
    // On narrow screens the PC sits in the upper part, above the controls.
    if (width < 768) camera.setViewOffset(width, height, 0, height * 0.1, width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(hero);
  resize();

  async function swap() {
    if (loading) return;
    loading = true;
    const build = wanted;
    let next;
    try {
      next = await createRig(build, data.parts, { texture, compact });
    } finally {
      loading = false;
    }
    if (wanted !== build) { next.dispose(); return swap(); }
    rig?.dispose();
    rig = next;
    scene.add(rig.root);
    for (const target of [rim, inside, halo.material, pool.material]) target.color.set(build.accent);
    const floor = -build.layout.size[1] / 2 - 0.22;
    halo.position.y = floor;
    pool.position.y = floor - 0.01;
    view.yaw = -0.5;
    view.pitch = 0.06;
    rig.start({ first, instant: reduced });
    if (first) cam.distance = framing().distance;
    first = false;
    hud.reset();
    if (reduced) {
      hud.complete();
      hud.running();
      canvas.classList.remove('is-fading');
    }
    hero.classList.add('is-ready');
  }

  const world = new THREE.Vector3();
  const events = {
    onLock(piece, partDone) {
      flashes.fire(piece.object.getWorldPosition(world), rig.build.accent);
      if (partDone) hud.installed(piece.part.id);
    },
    onRunning: () => hud.running(),
  };

  /* ---- pointer: drag to rotate, hover or tap for part names ---- */
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hover = null;

  function pick(x, y) {
    if (!rig) return null;
    const bounds = canvas.getBoundingClientRect();
    pointer.set(((x - bounds.left) / bounds.width) * 2 - 1, -((y - bounds.top) / bounds.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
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
    const bounds = hero.getBoundingClientRect();
    tooltip.style.left = `${Math.min(Math.max(x - bounds.left, 110), width - 110)}px`;
    tooltip.style.top = `${Math.max(y - bounds.top, 150)}px`;
  }

  const dragger = bindPointer(canvas, {
    onDrag(dx, dy) {
      view.yaw += (dx / width) * 5;
      view.pitch = THREE.MathUtils.clamp(view.pitch + (dy / height) * 2, -0.3, 0.55);
      view.idle = 0;
    },
    onPoint(x, y) { showLabel(x === null ? null : pick(x, y), x, y); },
  });

  /* ---- loop; paused when the scene is off screen or the tab is hidden ---- */
  function frame(dt) {
    time += reduced ? dt * 0.25 : dt;
    if (!rig) return;

    if (wanted !== rig.build && (reduced || rig.gone)) swap();
    rig.update(dt, time, events);
    flashes.update(dt);

    view.idle += dt;
    if (rig.phase === 'showcase' || rig.phase === 'power') {
      if (!dragger.dragging && view.idle > 3 && !(hover && !weak)) {
        // linger on the glass side, hurry past the back panel
        const back = (1 - Math.cos(view.yaw)) / 2;
        view.yaw += dt * (reduced ? 0.08 : 0.17 + back * 0.55);
        view.pitch += (0.06 - view.pitch) * dt;
      }
    } else if (!dragger.dragging && view.idle > 3) {
      const target = Math.round((view.yaw + 0.5) / (Math.PI * 2)) * Math.PI * 2 - 0.5;
      view.yaw += (target - view.yaw) * Math.min(1, dt * 2.5);
    }
    rig.turntable.rotation.y = view.yaw;

    const ease = reduced ? 1 : 1 - Math.exp(-dt * 1.6);
    const fit = framing();
    cam.distance += (fit.distance - cam.distance) * ease;
    cam.look.x += (rig.focus.x * 0.12 - cam.look.x) * ease;
    cam.look.y += (fit.lookY + rig.focus.y * 0.14 - cam.look.y) * ease;
    const azimuth = reduced ? 0 : Math.sin(time * 0.16) * 0.07;
    const elevation = 0.1 + view.pitch;
    camera.position.set(
      Math.sin(azimuth) * Math.cos(elevation) * cam.distance,
      cam.look.y + Math.sin(elevation) * cam.distance,
      Math.cos(azimuth) * Math.cos(elevation) * cam.distance);
    camera.lookAt(cam.look);

    inside.position.set(0.5, 0.3, 0.9);
    inside.intensity = rig.power * 3.5;
    // brighter studio light while parts float, moodier once the build lights itself
    scene.environmentIntensity = 1.15 - rig.power * 0.7;
    key.intensity = 2.2 - rig.power * 0.6;
    halo.material.opacity = 0.08 + rig.power * 0.5;
    pool.material.opacity = rig.power * 0.16;
    if (!reduced) dust.rotation.y = time * 0.012;

    core.render(dt);
  }

  core.run(hero, frame, onLost);

  return {
    // Safe to call at any moment: the current build comes apart, then the latest choice assembles.
    async setBuild(build) {
      wanted = build;
      showLabel(null);
      if (!rig) return swap();
      if (reduced) {
        if (rig.build !== build) canvas.classList.add('is-fading');
        else canvas.classList.remove('is-fading');
        return;
      }
      if (rig.build !== build) { rig.teardown(); hud.reset(); }
      else if (rig.phase === 'teardown') { rig.start(); hud.reset(); }
    },
    replay() {
      if (rig && wanted === rig.build) { rig.start(); hud.reset(); }
    },
  };
}
