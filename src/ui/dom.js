export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.filter((c) => c != null && c !== false && c !== ''));
  return node;
}

// replaceChildren that skips empty values instead of printing "null".
export function fill(node, ...children) {
  node.replaceChildren(...children.filter((c) => c != null && c !== false && c !== ''));
}

export function toast(message) {
  let region = document.querySelector('.toast');
  if (!region) {
    region = el('div', { class: 'toast', role: 'status' });
    document.body.append(region);
  }
  region.textContent = message;
  region.classList.add('is-visible');
  clearTimeout(region.timer);
  region.timer = setTimeout(() => region.classList.remove('is-visible'), 3200);
}

let ids = 0;

export function field(label, attrs) {
  const id = `field-${++ids}`;
  const input = el('input', { id, ...attrs });
  return { input, row: el('div', { class: 'field' }, el('label', { for: id }, label), input) };
}

export function createDialog(title, ...children) {
  const id = `dialog-title-${++ids}`;
  const node = el('dialog', { class: 'dialog', 'aria-labelledby': id });
  node.append(el('div', { class: 'dialog__body' },
    el('button', { class: 'dialog__close', type: 'button', 'aria-label': 'Close', onclick: () => node.close() }, '×'),
    el('h2', { id }, title),
    ...children.filter(Boolean)));
  // Click on the backdrop closes; Esc and focus trapping come from showModal().
  node.addEventListener('click', (e) => { if (e.target === node) node.close(); });
  document.body.append(node);
  return node;
}
