import * as THREE from 'three';

export function radialTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const g = canvas.getContext('2d');
  const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.3, 'rgba(255,255,255,.45)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gradient;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

const additive = (texture, extra) => ({ map: texture, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, ...extra });

export function createDust(count, texture) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] = (Math.random() - 0.5) * 28;
    positions[i + 1] = (Math.random() - 0.5) * 18;
    positions[i + 2] = (Math.random() - 0.5) * 20 - 3;
  }
  const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(positions, 3));
  return new THREE.Points(geometry, new THREE.PointsMaterial(additive(texture, { size: 0.06, color: 0x8fa6bd, opacity: 0.5 })));
}

// Pool of short light pulses fired when a part locks in.
export function createFlashes(scene, texture) {
  const pool = Array.from({ length: 10 }, () => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial(additive(texture, { depthTest: false, opacity: 0 })));
    sprite.visible = false;
    scene.add(sprite);
    return { sprite, age: 1 };
  });
  let next = 0;
  return {
    fire(position, color) {
      const flash = pool[next++ % pool.length];
      flash.sprite.position.copy(position);
      flash.sprite.material.color.set(color);
      flash.age = 0;
      flash.sprite.visible = true;
    },
    update(dt) {
      for (const flash of pool) {
        if (!flash.sprite.visible) continue;
        flash.age += dt / 0.5;
        flash.sprite.scale.setScalar(0.4 + flash.age * 1.8);
        flash.sprite.material.opacity = Math.max(0, 1 - flash.age) * 0.7;
        if (flash.age >= 1) flash.sprite.visible = false;
      }
    },
  };
}

// RAG: a "knowledge graph" whose nodes light up as if documents are being retrieved.
export function createGraph(accent, texture) {
  const group = new THREE.Group();
  const color = new THREE.Color(accent);
  const count = 22;
  const nodes = Array.from({ length: count }, (_, i) => {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const angle = i * 2.39996;
    const k = 0.65 + (i % 4) * 0.15;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial(additive(texture, { color, opacity: 0 })));
    sprite.position.set(Math.cos(angle) * r * 1.15 * k, y * 1.5 * k, Math.sin(angle) * r * k);
    group.add(sprite);
    return sprite;
  });
  const points = [];
  nodes.forEach((node, i) => nodes
    .map((other, j) => [j, node.position.distanceTo(other.position)])
    .filter(([j]) => j > i)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 2)
    .forEach(([j]) => points.push(node.position, nodes[j].position)));
  const lines = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  group.add(lines);
  return {
    group,
    // returns a 0..1 retrieval "load" used to ramp the GPU fans
    update(time, power) {
      group.rotation.y = time * 0.18;
      const period = count + 8;
      const cycle = (time * 5) % period;
      nodes.forEach((node, i) => {
        const since = cycle - ((i * 7) % count);
        const hit = since >= 0 ? Math.max(0, 1 - since / 5) : 0;
        node.scale.setScalar(0.18 + hit * 0.36);
        node.material.opacity = power * (0.45 + hit * 0.55);
      });
      lines.material.opacity = power * 0.28;
      return Math.max(0, Math.sin((cycle / period) * Math.PI));
    },
  };
}

// Trading: screens showing clearly labelled simulated market data.
function createScreen(kind, accent) {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 224;
  const g = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const up = '#2ee59d';
  const down = '#ff5c6c';
  let price = 100 + kind * 17;
  const candle = () => {
    const open = price;
    price += (Math.random() - 0.49) * 7;
    return [open, price, Math.max(open, price) + Math.random() * 4, Math.min(open, price) - Math.random() * 4];
  };
  const candles = Array.from({ length: 30 }, candle);

  function chart() {
    const min = Math.min(...candles.map((c) => c[3]));
    const range = Math.max(...candles.map((c) => c[2])) - min || 1;
    const y = (v) => 196 - ((v - min) / range) * 154;
    candles.forEach(([open, close, high, low], i) => {
      const x = 12 + i * 12.2;
      g.fillStyle = close >= open ? up : down;
      g.fillRect(x + 3, y(high), 2, y(low) - y(high));
      g.fillRect(x, y(Math.max(open, close)), 8, Math.max(2, Math.abs(y(open) - y(close))));
    });
  }

  function orderBook() {
    g.font = '12px monospace';
    for (let i = 0; i < 8; i++) {
      const bid = Math.random() * 150;
      const ask = Math.random() * 150;
      const y = 36 + i * 20;
      g.fillStyle = 'rgba(46,229,157,.3)'; g.fillRect(188 - bid, y, bid, 15);
      g.fillStyle = 'rgba(255,92,108,.3)'; g.fillRect(196, y, ask, 15);
      g.fillStyle = up; g.fillText((price - (i + 1) * 0.15).toFixed(2), 128, y + 12);
      g.fillStyle = down; g.fillText((price + (i + 1) * 0.15).toFixed(2), 202, y + 12);
    }
  }

  function ticker() {
    g.font = '14px monospace';
    for (let i = 0; i < 8; i++) {
      const [open, close] = candles[candles.length - 1 - i * 3];
      const change = ((close - open) / open) * 100;
      g.fillStyle = '#c9d4e0';
      g.fillText(`SYM-${String.fromCharCode(65 + i + kind)}`, 14, 50 + i * 20);
      g.fillText(close.toFixed(2), 150, 50 + i * 20);
      g.fillStyle = change >= 0 ? up : down;
      g.fillText(`${change >= 0 ? '▲' : '▼'} ${Math.abs(change).toFixed(2)}%`, 270, 50 + i * 20);
    }
  }

  function draw() {
    candles.shift();
    candles.push(candle());
    g.fillStyle = '#05080c';
    g.fillRect(0, 0, 384, 224);
    g.fillStyle = '#131d29';
    for (let y = 50; y < 200; y += 30) g.fillRect(0, y, 384, 1);
    g.font = '600 15px system-ui, sans-serif';
    g.fillStyle = accent;
    g.fillText(['DEMO INDEX', 'DEMO ORDER BOOK', 'DEMO TICKER'][kind % 3], 12, 22);
    g.fillStyle = price >= candles[0][0] ? up : down;
    g.fillText(price.toFixed(2), 310, 22);
    [chart, orderBook, ticker][kind % 3]();
    g.font = '12px system-ui, sans-serif';
    g.fillStyle = '#9aa7b6';
    g.fillText('Simulated data', 12, 216);
    texture.needsUpdate = true;
  }
  draw();
  return { texture, draw };
}

export function createMonitors(count, accent, materials) {
  const screens = [];
  const pieces = Array.from({ length: count }, (_, i) => {
    const screen = createScreen(i, accent);
    const panel = new THREE.MeshBasicMaterial({ map: screen.texture, color: 0x000000 });
    screens.push({ ...screen, material: panel, wait: i * 0.06, delay: i * 0.22 });
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.15, 1.9, 0.09), materials.shell);
    const view = new THREE.Mesh(new THREE.PlaneGeometry(3.03, 1.77), panel);
    view.position.z = 0.051;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.14), materials.shell);
    arm.position.set(0, -0.2, -0.15);
    g.add(frame, view, arm);
    // 3 monitors = one row (small screens). 6 = four across the top and one on each
    // side below, so the PC never hides a screen.
    const [x, y] = count > 3
      ? [[-4.9, 4.25], [-1.62, 4.25], [1.62, 4.25], [4.9, 4.25], [-4.75, 2.15], [4.75, 2.15]][i]
      : [(i - 1) * 3.3, 3.45];
    g.position.set(x, y, -4.4 + (x * x) / 24);
    g.rotation.y = -x * 0.09;
    return g;
  });
  let powered = 0;
  return {
    pieces,
    update(dt, power) {
      powered = power > 0 ? powered + dt : 0;
      for (const screen of screens) {
        const on = Math.min(1, Math.max(0, (powered - screen.delay) * 3)) * Math.min(1, power * 3);
        screen.material.color.setScalar(on * 0.8);
        if (on > 0 && (screen.wait -= dt) <= 0) { screen.draw(); screen.wait = 0.35; }
      }
    },
    dispose() {
      screens.forEach((s) => { s.texture.dispose(); s.material.dispose(); });
    },
  };
}
