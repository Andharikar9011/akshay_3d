// The text side of page 2: component menu, product list, product info, build summary and action bar.
import { el, fill } from '../ui/dom.js';
import { warningsFor } from '../lib/compat.js';
import { categories, category } from './selection.js';
import presets from '../data/presets.json';
import builds from '../data/builds.json';

const STOCK = { in: 'In stock', low: 'Low stock', out: 'Out of stock', order: 'On order' };
const $ = (name) => document.querySelector(`[data-${name}]`);

const warningList = (warnings) => warnings.length
  ? el('ul', { class: 'warnings' }, ...warnings.map((w) => el('li', {}, el('span', { 'aria-hidden': 'true' }, '⚠ '), el('span', { class: 'sr-only' }, 'Warning: '), w.message)))
  : null;
const stock = (product) => product.stock && el('span', { class: `stock stock--${product.stock}` }, STOCK[product.stock] ?? product.stock);

// Re-rendering must not throw keyboard users back to the top of the page.
export function keepFocus(render) {
  const key = document.activeElement?.dataset?.key;
  render();
  if (key && !document.activeElement?.dataset?.key) document.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
}

export function renderMenu({ selection, state, actions }) {
  const menu = $('menu');
  menu.dataset.view = state.listOpen ? 'list' : 'cats';
  const warnings = selection.warnings();

  $('cats').replaceChildren(...categories.map((c) => {
    const pick = selection.get(c.id);
    const flagged = warningsFor(warnings, c.id).length > 0;
    return el('li', {}, el('button', {
      type: 'button', class: `cat${pick ? ' is-picked' : ''}`, 'data-key': `cat:${c.id}`,
      'aria-current': state.category === c.id ? 'true' : null,
      onclick: () => actions.openCategory(c.id),
    },
      el('span', { class: 'cat__tick', 'aria-hidden': 'true' }, flagged ? '⚠' : pick ? '✓' : ''),
      el('span', { class: 'cat__name' }, c.label, !c.required && el('span', { class: 'cat__opt' }, ' optional')),
      el('span', { class: 'cat__pick' }, pick ? selection.product(pick.id).name : 'Not chosen'),
      flagged && el('span', { class: 'sr-only' }, ', has a compatibility warning')));
  }));

  const current = category(state.category);
  const products = state.products.filter((p) => p.category === state.category);
  $('products').replaceChildren(
    el('div', { class: 'products__head' },
      el('button', { type: 'button', class: 'link products__back', 'data-key': 'back', onclick: actions.closeList }, '← All components'),
      el('h2', {}, current.label)),
    products.length
      ? el('ul', { class: 'products__list' }, ...products.map((product) => {
          const picked = selection.get(product.category)?.id === product.id;
          return el('li', { class: `product${state.viewing === product.id ? ' is-viewing' : ''}${picked ? ' is-picked' : ''}` },
            el('button', { type: 'button', class: 'product__main', 'data-key': `view:${product.id}`, 'aria-pressed': String(state.viewing === product.id), onclick: () => actions.view(product.id) },
              el('span', { class: 'product__brand' }, product.brand),
              el('span', { class: 'product__name' }, product.name),
              el('span', { class: 'product__spec' }, product.shortSpecs.join(' · ')),
              el('span', { class: 'product__row' }, el('span', { class: 'price' }, product.priceMasked), stock(product))),
            warningList(selection.warningsIf(product)),
            el('button', {
              type: 'button', class: `product__add${picked ? ' is-on' : ''}`, 'data-key': `add:${product.id}`,
              'aria-label': picked ? `Remove ${product.name} from build` : `Add ${product.name} to build`,
              onclick: () => (picked ? actions.remove(product.category) : actions.add(product.id)),
            }, picked ? '✓ In build' : 'Add to build'));
        }))
      : el('p', { class: 'muted' }, 'Nothing here right now. Message us on WhatsApp for availability.'));
}

export function renderInfo({ selection, state, actions }) {
  const info = $('info');
  const product = selection.product(state.viewing);
  if (!product) { info.replaceChildren(el('p', { class: 'muted' }, 'Choose a component to see it here.')); return; }
  const c = category(product.category);
  const pick = selection.get(c.id);
  const picked = pick?.id === product.id;
  const next = selection.missing().find((m) => m.id !== c.id);

  info.replaceChildren(
    el('div', { class: 'info__text' },
      el('p', { class: 'eyebrow' }, `${c.label} · ${product.brand}`),
      el('h2', {}, product.name),
      el('ul', { class: 'chips' }, ...product.shortSpecs.map((s) => el('li', {}, s))),
      el('p', { class: 'info__price' }, el('span', { class: 'price' }, product.priceMasked), stock(product), el('span', { class: 'fine' }, 'Full price on your quote')),
      warningList(selection.warningsIf(product))),
    el('div', { class: 'info__actions' },
      el('button', { type: 'button', class: `btn${picked ? '' : ' btn--solid'}`, 'data-key': 'info-add', onclick: () => (picked ? actions.remove(c.id) : actions.add(product.id)) },
        picked ? 'Remove' : pick ? 'Use this instead' : 'Add to build'),
      picked && c.maxQty > 1 && el('div', { class: 'qty', role: 'group', 'aria-label': 'Quantity' },
        el('button', { type: 'button', 'data-key': 'qty-less', 'aria-label': 'One fewer', disabled: pick.qty <= 1, onclick: () => actions.setQty(c.id, pick.qty - 1) }, '−'),
        el('span', { 'aria-live': 'polite' }, `Qty ${pick.qty}`),
        el('button', { type: 'button', 'data-key': 'qty-more', 'aria-label': 'One more', disabled: pick.qty >= c.maxQty, onclick: () => actions.setQty(c.id, pick.qty + 1) }, '+')),
      picked && next && el('button', { type: 'button', class: 'btn', 'data-key': 'next', onclick: () => actions.openCategory(next.id) }, `Next: ${next.label} →`)));
}

export function renderSummary({ selection, state, actions }) {
  const warnings = selection.warnings();
  const required = selection.required();
  const done = required.length - selection.missing().length;
  const resolved = selection.resolved();

  fill($('summary'),
    el('button', { type: 'button', class: 'link summary__close', 'data-key': 'summary-close', onclick: actions.toggleSummary }, 'Close ×'),
    el('h2', { class: 'eyebrow' }, 'Your build'),
    el('div', { class: 'meter', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(required.length), 'aria-valuenow': String(done), 'aria-label': 'Required parts chosen' },
      el('span', { style: `width:${(done / required.length) * 100}%` })),
    el('ul', { class: 'summary__list' }, ...categories.filter((c) => resolved[c.id] || c.required).map((c) => {
      const pick = resolved[c.id];
      return el('li', { class: pick ? '' : 'is-empty' },
        el('button', { type: 'button', 'data-key': `sum:${c.id}`, onclick: () => actions.openCategory(c.id) },
          el('span', { class: 'summary__cat' }, c.label),
          el('span', {}, pick ? `${pick.product.name}${pick.qty > 1 ? ` × ${pick.qty}` : ''}` : 'Not chosen'),
          pick && el('span', { class: 'price' }, pick.product.priceMasked, pick.qty > 1 && ' each')));
    })),
    warnings.length ? el('h3', { class: 'eyebrow' }, `${warnings.length} warning${warnings.length > 1 ? 's' : ''}`) : null,
    warningList(warnings),
    el('h3', { class: 'eyebrow' }, 'Start from a preset'),
    el('div', { class: 'presets' }, ...builds.builds.filter((b) => presets[b.id]).map((b) =>
      el('button', { type: 'button', class: 'btn', 'data-key': `preset:${b.id}`, onclick: () => actions.preset(b.id, b.name) }, b.name))),
    el('div', { class: 'summary__foot' },
      state.signedIn && el('button', { type: 'button', class: 'link', 'data-key': 'load', onclick: actions.loadSaved }, 'Load my saved build'),
      !selection.isEmpty() && el('button', { type: 'button', class: 'link', 'data-key': 'clear', onclick: actions.clear }, 'Clear all')));
}

export function renderBar({ selection }) {
  const required = selection.required();
  const missing = selection.missing();
  const warnings = selection.warnings().length;
  $('progress').textContent = `${required.length - missing.length} of ${required.length} required parts chosen${warnings ? ` · ${warnings} warning${warnings > 1 ? 's' : ''}` : ''}`;
  $('build').classList.toggle('is-waiting', missing.length > 0);
}
