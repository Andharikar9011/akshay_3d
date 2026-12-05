import { el } from './dom.js';

// Text mirror of the 3D scene: build selector, install checklist and spec card.
export function createHud(data, { onSelect, onSave, onReplay }) {
  const selector = document.querySelector('[data-selector]');
  const checklist = document.querySelector('[data-checklist]');
  const spec = document.querySelector('[data-spec]');
  const status = document.querySelector('[data-status]');
  const note = document.querySelector('[data-simnote]');
  let current;
  let items = new Map();

  const buttons = data.builds.map((b) => el('button', {
    type: 'button', class: 'tab', 'aria-pressed': 'false', style: `--tab-accent:${b.accent}`,
    onclick: () => onSelect(b.id),
  }, b.name));
  selector.replaceChildren(...buttons);

  const toggle = el('button', { type: 'button', class: 'spec__toggle', 'aria-expanded': 'false', 'aria-controls': 'spec-body' });
  const body = el('div', { class: 'spec__body', id: 'spec-body' });
  const setOpen = (open) => {
    spec.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setOpen(!spec.classList.contains('is-open')));
  spec.replaceChildren(toggle, body);
  spec.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && spec.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
  });

  const mark = (li, done) => {
    li.classList.toggle('is-done', done);
    if (done) li.setAttribute('aria-label', `${li.textContent}, installed`);
    else li.removeAttribute('aria-label');
  };

  return {
    show(build) {
      current = build;
      document.documentElement.style.setProperty('--accent', build.accent);
      buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(data.builds[i] === build)));
      toggle.replaceChildren(el('span', {}, build.name), el('span', { class: 'eyebrow' }, 'Specs'));
      body.replaceChildren(
        el('h2', {}, build.name),
        el('p', { class: 'muted' }, build.tagline),
        el('dl', {}, ...build.specs.flatMap((s) => [el('dt', {}, s.label), el('dd', {}, s.value)])),
        el('p', { class: 'fine' }, 'Indicative specs; final configuration confirmed by quote.'),
        el('div', { class: 'spec__actions' },
          el('button', { type: 'button', class: 'btn btn--solid', onclick: () => onSave(current) }, 'Save this build'),
          onReplay && el('button', { type: 'button', class: 'btn replay', onclick: onReplay }, 'Replay')));
      items = new Map(build.parts.map((id) => [id, el('li', {}, data.parts[id].label)]));
      checklist.replaceChildren(el('h2', { class: 'eyebrow' }, 'Build checklist'), el('ol', {}, ...items.values()));
      status.textContent = '';
      note.hidden = !build.extras.includes('monitors');
    },
    reset() { items.forEach((li) => mark(li, false)); status.textContent = ''; },
    installed(id) { const li = items.get(id); if (li) mark(li, true); },
    complete() { items.forEach((li) => mark(li, true)); },
    running() { status.textContent = `${current.name} assembled and running.`; },
  };
}
