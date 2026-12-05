// The visitor's chosen parts: stored on the device, shareable as a link, convertible to a 3D build.
import categories from '../data/categories.json';
import { read, write } from '../lib/store.js';
import { checkBuild } from '../lib/compat.js';
import { boardScale } from '../three/viewer-layout.js';

export { categories };
const KEY = 'quanta.config';
export const category = (id) => categories.find((c) => c.id === id);

export function createSelection(products) {
  const byId = new Map(products.map((p) => [p.id, p]));
  let picks = {}; // categoryId -> { id, qty }

  const clampQty = (categoryId, qty) => Math.min(category(categoryId).maxQty, Math.max(1, Math.round(Number(qty) || 1)));

  // Drops anything that is no longer in the catalogue.
  function clean(raw) {
    const out = {};
    for (const [categoryId, pick] of Object.entries(raw ?? {})) {
      const product = byId.get(pick?.id);
      if (product && product.category === categoryId && category(categoryId)) out[categoryId] = { id: product.id, qty: clampQty(categoryId, pick.qty) };
    }
    return out;
  }
  const save = () => write(KEY, picks);
  picks = clean(read(KEY, {}));

  const api = {
    product: (id) => byId.get(id),
    get: (categoryId) => picks[categoryId],
    resolved() {
      const out = {};
      for (const c of categories) if (picks[c.id]) out[c.id] = { product: byId.get(picks[c.id].id), qty: picks[c.id].qty };
      return out;
    },
    add(product) {
      const same = picks[product.category];
      picks[product.category] = { id: product.id, qty: same?.qty ?? 1 };
      save();
    },
    remove(categoryId) { delete picks[categoryId]; save(); },
    setQty(categoryId, qty) {
      if (picks[categoryId]) { picks[categoryId].qty = clampQty(categoryId, qty); save(); }
    },
    clear() { picks = {}; save(); },
    isEmpty: () => Object.keys(picks).length === 0,
    required: () => categories.filter((c) => c.required),
    missing: () => categories.filter((c) => c.required && !picks[c.id]),
    warnings: () => checkBuild(api.resolved()),
    // Warnings this product would have if it were the one in the build.
    warningsIf(product) {
      const qty = picks[product.category]?.qty ?? 1;
      return checkBuild({ ...api.resolved(), [product.category]: { product, qty } }).filter((w) => w.categories.includes(product.category));
    },
    items: () => categories.filter((c) => picks[c.id]).map((c) => ({ id: picks[c.id].id, qty: picks[c.id].qty })),
    // "case-mid,gpu-ws~2"
    encode: () => api.items().map(({ id, qty }) => (qty > 1 ? `${id}~${qty}` : id)).join(','),
    load(code) {
      const raw = {};
      for (const entry of String(code).split(',')) {
        const [id, qty] = entry.split('~');
        const product = byId.get(id);
        if (product) raw[product.category] = { id, qty };
      }
      picks = clean(raw);
      save();
      return !api.isEmpty();
    },
    preset(definition) {
      picks = clean(Object.fromEntries(Object.entries(definition).map(([categoryId, [id, qty]]) => [categoryId, { id, qty }])));
      save();
    },
  };
  return api;
}

// Turns the chosen parts into what the 3D assembly needs, in assembly order.
export function toBuild(resolved) {
  const p = (id) => resolved[id]?.product;
  const qty = (id) => resolved[id]?.qty ?? 0;
  const aio = p('cooler')?.model.type === 'aio';
  const sata = p('storage')?.model.type === 'sata';
  const fans = (p('fan')?.model.count ?? 1) * qty('fan');
  const slots = [
    ['case', 'cabinet'], ['motherboard', 'motherboard'], ['cpu', 'cpu'], ['psu', 'psu'],
    [aio ? 'aio' : 'cooler', 'cooler'], ['ram', 'ram'], ['gpu', 'gpu'], ['ssd', 'storage'], ['fans', 'fan'],
  ].filter(([, categoryId]) => p(categoryId));

  const labels = {
    cables: { label: 'Cables', role: 'Power and data wiring' },
    glass: { label: 'Glass side panel', role: 'Closes the build and shows it off' },
  };
  const models = {};
  for (const [part, categoryId] of slots) {
    labels[part] = { label: `${p(categoryId).name}${qty(categoryId) > 1 ? ` × ${qty(categoryId)}` : ''}`, role: category(categoryId).role };
    models[part] = p(categoryId).model.glb;
  }

  return {
    labels,
    build: {
      id: 'custom',
      name: 'Your PC',
      accent: '#00BFFF',
      parts: [...slots.map(([part]) => part), 'cables', 'glass'],
      extras: [],
      models,
      layout: {
        size: p('cabinet')?.model.size ?? [4.4, 4.6, 2.2],
        board: boardScale(p('motherboard')?.compat.formFactor),
        ram: Math.min(8, (p('ram')?.model.sticks ?? 2) * qty('ram')),
        gpus: Math.min(4, qty('gpu')),
        gpuScale: p('gpu')?.model.scale,
        gpuFans: p('gpu')?.model.fans,
        nvme: !sata,
        drives: sata ? Math.min(3, qty('storage')) : 0,
        frontFans: Math.min(3, fans) || 1,
        rearFans: fans > 3 ? 1 : 0,
        topFans: !aio && fans > 4 ? Math.min(3, fans - 4) : 0,
      },
    },
  };
}
