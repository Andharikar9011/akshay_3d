import { withBase } from '../lib/base.js';
import { SITE } from '../config/site.js';
import { track } from '../lib/analytics.js';
import { el } from './dom.js';

const icons = {
  Instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor"/>',
  Facebook: '<path d="M14 21v-8h3l.5-3.5H14V7.6c0-1 .4-1.8 1.9-1.8h1.8V2.7A20 20 0 0 0 15 2.5c-2.7 0-4.5 1.6-4.5 4.6v2.4h-3V13h3v8"/>',
  WhatsApp: '<path d="M3.5 20.5l1.3-4.4a8.5 8.5 0 1 1 3.2 3.1z"/><path d="M9 8c-1 3 4 8 7 7l.6-1.6-2.3-1.1-1 1c-1.4-.6-2.4-1.6-3-3l1-1-1-2.2z"/>',
};

function social(name, url) {
  const node = url
    ? el('a', { class: 'social', href: url, target: '_blank', rel: 'noopener', 'aria-label': name, onclick: () => name === 'WhatsApp' && track('whatsapp_click') })
    : el('span', { class: 'social social--pending', role: 'img', 'aria-label': `${name}: link coming soon`, title: `${name}: link coming soon` });
  node.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
  return node;
}

function map() {
  const q = encodeURIComponent(SITE.address || SITE.mapQuery);
  const box = el('div', { class: 'map' });
  // Click-to-load: no Google cookies and no extra weight until the visitor asks for the map.
  box.append(el('button', {
    class: 'map__load', type: 'button',
    onclick: () => {
      const frame = el('iframe', {
        title: `Map showing ${SITE.name} in ${SITE.locality}`,
        src: `https://www.google.com/maps?q=${q}&output=embed`,
        referrerpolicy: 'no-referrer-when-downgrade',
      });
      box.replaceChildren(frame);
      frame.focus();
    },
  }, el('strong', {}, 'Show live map'), el('span', { class: 'fine' }, 'Loads Google Maps')));
  return el('div', {}, box,
    el('p', { class: 'fine' }, SITE.address || `${SITE.locality} (full address coming soon)`),
    el('a', { href: `https://www.google.com/maps/search/?api=1&query=${q}`, target: '_blank', rel: 'noopener' }, 'Open in Google Maps'));
}

export function initFooter() {
  const root = document.querySelector('[data-footer]');
  if (!root) return;
  const wa = SITE.whatsapp && `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappMessage)}`;
  const contact = [
    SITE.phone && el('a', { href: `tel:${SITE.phone.replace(/\s/g, '')}` }, SITE.phone),
    SITE.email && el('a', { href: `mailto:${SITE.email}` }, SITE.email),
    SITE.hours && el('span', {}, SITE.hours),
  ].filter(Boolean);

  root.append(
    el('div', { class: 'footer__cols' },
      el('div', {},
        el('p', { class: 'wordmark' }, 'QUAN', el('em', {}, 'TA')),
        el('p', {}, SITE.tagline),
        el('p', { class: 'muted' }, SITE.metaLine)),
      map(),
      el('div', {},
        el('h2', { class: 'eyebrow' }, 'Connect'),
        el('div', { class: 'socials' }, social('Instagram', SITE.instagram), social('Facebook', SITE.facebook), social('WhatsApp', wa)),
        el('p', { class: 'contact' }, ...(contact.length ? contact : [el('span', { class: 'muted' }, 'Phone, email and hours coming soon.')])))),
    el('div', { class: 'footer__bar' },
      el('span', {}, `© ${SITE.copyrightYear} ${SITE.name}`),
      el('span', { class: 'footer__legal' }, el('a', { href: withBase('/privacy/') }, 'Privacy'), el('a', { href: withBase('/terms/') }, 'Terms'))));
}
