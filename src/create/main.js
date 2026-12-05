import { withBase } from '../lib/base.js';
import '../styles/base.css';
import '../styles/create.css';
import presets from '../data/presets.json';
import { loadCatalogue, DEMO } from '../lib/api.js';
import { auth } from '../lib/auth.js';
import { track } from '../lib/analytics.js';
import { el, toast, createDialog } from '../ui/dom.js';
import { initAccount, openLogin, persistBuild } from '../ui/account.js';
import { initFooter } from '../ui/footer.js';
import { createSelection, toBuild, categories, category } from './selection.js';
import { keepFocus, renderMenu, renderInfo, renderSummary, renderBar } from './panels.js';
import { openQuote } from './quote.js';

initAccount();
initFooter();

const $ = (name) => document.querySelector(`[data-${name}]`);
const app = $('app');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const state = { products: [], category: categories[0].id, viewing: null, listOpen: false, signedIn: false, building: false };
let selection = null;
let studio = null;
let noWebgl = false;
let buildParts = null; // { build, labels, done: Set }

/* ---------- rendering ---------- */
const context = () => ({ selection, state, actions });
function render() {
  if (!selection) return;
  keepFocus(() => {
    renderMenu(context());
    renderInfo(context());
    renderSummary(context());
    renderBar(context());
  });
}

/* ---------- the 3D preview ---------- */
let shown = null;
async function showViewing() {
  const product = selection?.product(state.viewing);
  if (!product || state.building) return;
  if (noWebgl) {
    $('fallback').replaceChildren(product.image
      ? el('img', { src: withBase(product.image), alt: product.name })
      : el('p', { class: 'muted' }, '3D preview is not available on this device. Product photo coming soon.'));
    return;
  }
  if (!studio || shown === product.id) return;
  shown = product.id;
  const spinner = setTimeout(() => app.classList.add('is-loading'), 150);
  try {
    await studio.view(product);
  } catch (error) {
    console.warn('Preview failed:', error);
    shown = null;
  }
  clearTimeout(spinner);
  app.classList.remove('is-loading');
}

function view(id, silent = false) {
  const product = selection.product(id);
  if (!product) return;
  state.viewing = id;
  state.category = product.category;
  if (!silent) track('product_view', { id });
  render();
  showViewing();
}

/* ---------- actions ---------- */
const actions = {
  view: (id) => view(id),
  openCategory(id) {
    state.category = id;
    state.listOpen = true;
    app.classList.remove('summary-open');
    track('category_open', { category: id });
    const first = selection.get(id)?.id ?? state.products.find((p) => p.category === id)?.id;
    if (first) view(first, true); else render();
    document.querySelector(`[data-key="cat:${id}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center' });
    $('products').scrollTop = 0;
  },
  closeList() {
    state.listOpen = false;
    render();
    document.querySelector(`[data-key="cat:${state.category}"]`)?.focus();
  },
  add(id) {
    const product = selection.product(id);
    selection.add(product);
    track('product_add', { id });
    $('message').textContent = '';
    view(id, true);
  },
  remove(categoryId) { selection.remove(categoryId); render(); },
  setQty(categoryId, qty) { selection.setQty(categoryId, qty); render(); },
  toggleSummary() {
    const open = app.classList.toggle('summary-open');
    $('summary-toggle').setAttribute('aria-expanded', String(open));
    (open ? document.querySelector('[data-key="summary-close"]') : $('summary-toggle')).focus();
  },
  preset(id, name) {
    const apply = () => {
      selection.preset(presets[id]);
      if (selection.isEmpty()) { toast('That preset’s parts are not in the catalogue right now.'); return; }
      app.classList.remove('summary-open');
      state.listOpen = false;
      shown = null;
      view(selection.get(categories[0].id)?.id ?? selection.items()[0].id, true);
      toast(`${name} parts added. Change anything you like.`);
    };
    if (selection.isEmpty()) apply(); else confirmBox('Replace your current parts?', [el('p', {}, `The ${name} preset will replace what you have chosen.`)], 'Use preset', apply);
  },
  clear() {
    confirmBox('Clear all parts?', [el('p', {}, 'This removes every chosen component.')], 'Clear all', () => { selection.clear(); render(); });
  },
  async loadSaved() {
    const list = el('div', {}, el('p', { class: 'muted' }, 'Loading…'));
    const dialog = createDialog('Load my saved build', list);
    dialog.addEventListener('close', () => dialog.remove());
    dialog.showModal();
    try {
      const saved = (await auth.savedBuilds()).filter((b) => String(b.link).startsWith('/create/?b='));
      list.replaceChildren(saved.length
        ? el('ul', { class: 'saved' }, ...saved.map((b) => el('li', {},
            el('span', {}, b.name),
            el('button', { type: 'button', class: 'btn', onclick: () => { dialog.close(); loadCode(b.link.split('?b=')[1]); } }, 'Load'))))
        : el('p', {}, 'No saved custom builds yet.'));
    } catch (error) {
      list.replaceChildren(el('p', { class: 'field-error' }, error.message));
    }
  },
};

function loadCode(code) {
  if (!selection.load(code)) { toast('Those parts are no longer in the catalogue.'); render(); return false; }
  shown = null;
  view(selection.items()[0].id, true);
  return true;
}

function confirmBox(title, content, label, onYes) {
  const dialog = createDialog(title, ...content,
    el('div', { class: 'dialog__actions' },
      el('button', { type: 'button', class: 'btn btn--solid', onclick: () => { dialog.close(); onYes(); } }, label),
      el('button', { type: 'button', class: 'btn', onclick: () => dialog.close() }, 'Go back')));
  dialog.addEventListener('close', () => dialog.remove());
  dialog.showModal();
}

/* ---------- Build your PC ---------- */
const record = () => ({
  key: selection.encode(),
  name: `Custom PC: ${selection.resolved().cpu?.product.name ?? 'your build'}`,
  link: `/create/?b=${selection.encode()}`,
  warnings: selection.warnings().map((w) => w.message),
});

function saveWindow() {
  if (auth.user()) { persistBuild(record()); startBuild(); return; }
  const dialog = createDialog('Save your build',
    el('p', {}, 'Save your build to continue, so you can come back to it and Quanta can help you with it.'),
    el('div', { class: 'dialog__stack' },
      el('button', { type: 'button', class: 'btn btn--solid', onclick: () => { dialog.close(); openLogin(() => { persistBuild(record()); startBuild(); }); } }, 'Log in / Sign up'),
      el('button', { type: 'button', class: 'link', onclick: () => { dialog.close(); startBuild(); } }, 'Continue without saving')));
  dialog.addEventListener('close', () => dialog.remove());
  dialog.showModal();
}

$('build').addEventListener('click', () => {
  if (!selection) return;
  track('build_click');
  const missing = selection.missing();
  if (missing.length) {
    actions.openCategory(missing[0].id);
    $('message').textContent = `Still needed: ${missing.map((c) => c.label).join(', ')}.`;
    return;
  }
  const warnings = selection.warnings();
  if (!warnings.length) { saveWindow(); return; }
  confirmBox(`Check ${warnings.length} warning${warnings.length > 1 ? 's' : ''}`, [
    el('ul', { class: 'warnings' }, ...warnings.map((w) => el('li', {}, `⚠ ${w.message}`))),
    el('p', { class: 'muted' }, 'You can still build. The warnings are printed on your quote so Quanta can help fix them.'),
  ], 'Build anyway', saveWindow);
});

function renderChecklist() {
  const { build, labels, done } = buildParts;
  const next = build.parts.find((id) => !done.has(id));
  $('ticker').textContent = next ? `Installing ${nameOf(next)}…` : 'Your PC is assembled and running.';
  $('checklist').replaceChildren(...build.parts.map((id) => el('li', { class: done.has(id) ? 'is-done' : id === next ? 'is-next' : '' },
    labels[id].label, done.has(id) && el('span', { class: 'sr-only' }, ', installed'))));
}
const nameOf = (part) => {
  const ids = { case: 'cabinet', aio: 'cooler', ssd: 'storage', fans: 'fan' };
  const found = category(ids[part] ?? part);
  if (!found) return buildParts.labels[part].label.toLowerCase();
  return /^(CPU|RAM)/.test(found.label) ? found.label : found.label.toLowerCase();
};

function finished() {
  if (!buildParts) return;
  buildParts.build.parts.forEach((id) => buildParts.done.add(id));
  renderChecklist();
  app.classList.add('is-built');
}

async function startBuild() {
  buildParts = { ...toBuild(selection.resolved()), done: new Set() };
  state.building = true;
  shown = null;
  app.classList.add('is-building');
  app.classList.remove('is-built', 'summary-open', 'is-loading');
  $('replay').hidden = reduced || noWebgl;
  $('buildview').hidden = false;
  $('message').textContent = '';
  renderChecklist();
  scrollTo({ top: 0 });
  if (history.state?.build !== true) history.pushState({ build: true }, '');
  $('edit').focus({ preventScroll: true });
  if (studio) {
    try { await studio.assemble(buildParts.build, buildParts.labels); } catch (error) { fallback(error); }
  } else if (noWebgl) finished();
}

function editComponents() {
  if (!state.building) return;
  state.building = false;
  buildParts = null;
  app.classList.remove('is-building', 'is-built');
  $('buildview').hidden = true;
  studio?.showViewer();
  shown = null;
  render();
  showViewing();
}

$('edit').addEventListener('click', () => { if (history.state?.build) history.back(); else editComponents(); });
addEventListener('popstate', editComponents);
$('replay').addEventListener('click', () => {
  if (!buildParts || !studio) return;
  buildParts.done.clear();
  app.classList.remove('is-built');
  renderChecklist();
  studio.replay();
});
$('quote').addEventListener('click', () => openQuote(selection));
$('save').addEventListener('click', () => (auth.user() ? persistBuild(record()) : openLogin(() => persistBuild(record()))));
$('workstation').addEventListener('click', () => toast('The workstation page is coming soon.'));
$('summary-toggle').addEventListener('click', () => actions.toggleSummary());
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && app.classList.contains('summary-open') && !document.querySelector('dialog[open]')) actions.toggleSummary();
});
auth.onChange(() => { state.signedIn = Boolean(auth.user()); render(); });

/* ---------- start-up ---------- */
function fallback(error) {
  console.warn('3D unavailable:', error);
  noWebgl = true;
  studio = null;
  app.classList.add('no-webgl');
  app.classList.remove('is-loading');
  $('replay').hidden = true;
  if (state.building) finished(); else showViewing();
}

async function start3d() {
  try {
    const { createStudio } = await import('../three/studio.js');
    studio = await createStudio({
      canvas: document.querySelector('.scene'),
      tooltip: document.querySelector('.tooltip'),
      host: $('stage'),
      reduced,
      onLost: fallback,
      hooks: {
        onInstalled(part) { if (buildParts) { buildParts.done.add(part); renderChecklist(); } },
        onRunning: finished,
      },
    });
    app.classList.add('is-ready');
    if (state.building) await studio.assemble(buildParts.build, buildParts.labels);
    else await showViewing();
  } catch (error) {
    fallback(error);
  }
}

async function start() {
  const notice = $('notice');
  try {
    const { products, stale } = await loadCatalogue();
    state.products = products;
    selection = createSelection(products);
    notice.textContent = stale ? 'Showing the last saved catalogue; prices and stock may have changed.'
      : DEMO ? 'Sample catalogue: real products arrive with Quanta’s price sheet.' : '';
    notice.hidden = !notice.textContent;
    const code = new URLSearchParams(location.search).get('b');
    if (!(code && loadCode(code))) {
      const first = selection.get(state.category)?.id ?? products.find((p) => p.category === state.category)?.id;
      if (first) view(first, true); else render();
    }
    if (code) history.replaceState(null, '', location.pathname);
  } catch (error) {
    $('info').replaceChildren(el('p', { class: 'field-error' }, `Could not load the catalogue. ${error.message}`),
      el('button', { type: 'button', class: 'btn', onclick: start }, 'Try again'));
  }
}

start();
requestAnimationFrame(() => setTimeout(start3d));
