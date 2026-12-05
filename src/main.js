import './styles/base.css';
import './styles/home.css';
import data from './data/builds.json';
import { initAccount, saveBuild } from './ui/account.js';
import { initFooter } from './ui/footer.js';
import { createHud } from './ui/hud.js';
import { track } from './lib/analytics.js';

initAccount();
initFooter();

const hero = document.querySelector('.hero');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const requested = new URLSearchParams(location.search).get('build');
let selected = data.builds.find((b) => b.id === requested) ?? data.builds[0];
let stage = null;
let failed = false;

const hud = createHud(data, {
  onSelect(id) {
    const build = data.builds.find((b) => b.id === id);
    if (build === selected) return;
    selected = build;
    hud.show(build);
    track('build_select', { build: id });
    if (stage) stage.setBuild(build);
    else if (failed) hud.complete();
  },
  onSave: saveBuild,
  onReplay: reduced ? null : () => stage?.replay(),
});
hud.show(selected);

document.querySelectorAll('[data-cta]').forEach((a) => a.addEventListener('click', () => track('cta_click', { cta: a.dataset.cta })));

// The floating button drops to the corner once the controls scroll away.
const floating = document.querySelector('.fab');
new IntersectionObserver(([entry]) => floating.classList.toggle('is-scrolled', entry.intersectionRatio < 0.85), { threshold: [0.85] }).observe(hero);

function fallback(error) {
  console.warn('3D unavailable:', error);
  failed = true;
  stage = null;
  hero.classList.add('no-webgl');
  hud.complete();
}

// Let the header and text paint first, then bring in the 3D bundle.
requestAnimationFrame(() => setTimeout(async () => {
  try {
    const { createStage } = await import('./three/stage.js');
    stage = await createStage({
      canvas: document.querySelector('.scene'),
      tooltip: document.querySelector('.tooltip'),
      hero, data, reduced, hud, onLost: fallback,
    });
    await stage.setBuild(selected);
  } catch (error) {
    fallback(error);
  }
}));
