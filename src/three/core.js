// Renderer setup shared by the pages: environment, lights, optional bloom, and a loop
// that pauses when the scene is off screen or the tab is hidden.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export async function createCore(canvas, weak) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, weak ? 1.5 : 2));
  renderer.setClearColor(0x000000);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.42;
  room.dispose();
  pmrem.dispose();

  const key = new THREE.DirectionalLight(0xffffff, 1.7);
  key.position.set(4, 6, 7);
  const rim = new THREE.DirectionalLight(0x00bfff, 2.4);
  rim.position.set(-6, 2, -5);
  const inside = new THREE.PointLight(0x00bfff, 0, 9, 1.4);
  scene.add(key, rim, inside);

  // Bloom is a desktop extra; it is skipped on phones and touch devices.
  let composer = null;
  if (!weak) {
    const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all([
      import('three/examples/jsm/postprocessing/EffectComposer.js'),
      import('three/examples/jsm/postprocessing/RenderPass.js'),
      import('three/examples/jsm/postprocessing/UnrealBloomPass.js'),
      import('three/examples/jsm/postprocessing/OutputPass.js'),
    ]);
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, target);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.38, 0.35, 0.88));
    composer.addPass(new OutputPass());
  }

  return {
    renderer, scene, camera, key, rim, inside,
    setSize(width, height) {
      renderer.setSize(width, height, false);
      composer?.setPixelRatio(renderer.getPixelRatio());
      composer?.setSize(width, height);
      camera.aspect = width / height;
    },
    render(dt) {
      if (composer) composer.render(dt);
      else renderer.render(scene, camera);
    },
    // frame(dt) runs only while `host` is visible.
    run(host, frame, onLost) {
      let visible = true;
      let last = 0;
      const tick = (now) => {
        const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
        last = now;
        frame(dt);
      };
      const play = () => {
        last = performance.now();
        renderer.setAnimationLoop(visible && !document.hidden ? tick : null);
      };
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; play(); }, { threshold: 0.02 }).observe(host);
      document.addEventListener('visibilitychange', play);
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        renderer.setAnimationLoop(null);
        onLost(new Error('WebGL context lost'));
      });
      play();
    },
  };
}
