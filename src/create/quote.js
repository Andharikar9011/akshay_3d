// Quote: collect contact details if needed, fetch real totals, show it, hand over to WhatsApp.
import { withBase } from '../lib/base.js';
import { SITE } from '../config/site.js';
import { api, DEMO } from '../lib/api.js';
import { auth, parseMobile, isEmail } from '../lib/auth.js';
import { formatINR } from '../lib/price.js';
import { read, write } from '../lib/store.js';
import { track } from '../lib/analytics.js';
import { el, fill, toast, createDialog, field } from '../ui/dom.js';
import { openLogin, persistBuild } from '../ui/account.js';
import { category } from './selection.js';

const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' });
const day = (iso) => date.format(new Date(iso));
let dialog = null;

const handshake = () => {
  const span = el('span', { class: 'negotiable__icon', 'aria-hidden': 'true' });
  // Static markup only; no data goes through innerHTML.
  span.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7l4-2 4 2 3-1.500 5 1.500 4-2v9l-4 2-2-1"/><path d="M13 5.500L8.500 10a1.500 1.500 0 0 0 2 2.200L13 10.500l5 4.500c1 1-.5 2.700-1.700 1.800L15 16m1.300 .8c.8 1-.7 2.500-1.800 1.700L13 17.500m1.500 1c.5 1-1 2-2 1.300L6 15l-4-1"/></svg>';
  return span;
};

function message(quote, lines, customer, warnings, link) {
  return [
    DEMO ? '[DEMO: dummy prices, not a real quote]' : null,
    `Quanta Quote #${quote.quoteId}${quote.revised ? ' (revised)' : ''} · ${day(quote.createdAt)}`,
    `Customer: ${customer.name} · ${customer.mobile}`,
    'Components:',
    ...lines.map((l) => ` - ${l.category}: ${l.name}${l.qty > 1 ? ` × ${l.qty}` : ''}${l.stock === 'out' || l.stock === 'order' ? ' (on order / confirm availability)' : ''}`),
    `Total: ${formatINR(quote.total)} (${SITE.quote.negotiableLabel}, inclusive of GST)`,
    `Valid until: ${day(quote.validUntil)}`,
    ...(warnings.length ? ['Compatibility warnings:', ...warnings.map((w) => ` - ${w}`)] : []),
    `Build link: ${link}`,
  ].filter(Boolean).join('\n');
}

export function openQuote(selection) {
  dialog?.remove();
  const code = selection.encode();
  const items = selection.items();
  const warnings = selection.warnings().map((w) => w.message);
  const record = (quoteId) => ({ key: code, name: `Custom PC: ${selection.resolved().cpu?.product.name ?? 'your build'}`, link: `/create/?b=${code}`, warnings, quoteId });
  const body = el('div', { class: 'quote' });
  dialog = createDialog('Your quote', body);
  dialog.classList.add('dialog--wide');
  dialog.showModal();
  track('quote_open');

  async function request(customer, extra = {}) {
    body.replaceChildren(el('p', { class: 'muted', role: 'status' }, 'Preparing your quote…'));
    try {
      const previous = read('quanta.quote', null);
      const quote = await api.quote(auth.session(), { items, customer, warnings, code, quoteId: previous?.mobile === customer.mobile ? previous.quoteId : undefined, ...extra });
      write('quanta.quote', { quoteId: quote.quoteId, mobile: customer.mobile });
      if (auth.user()) auth.saveBuild(record(quote.quoteId)).catch(() => {});
      show(quote, customer);
    } catch (error) {
      askContact(customer, error.message);
    }
  }

  function askContact(known = {}, problem = '') {
    const user = auth.user();
    const name = field('Your name', { name: 'name', autocomplete: 'name', value: known.name ?? user?.fullName ?? '' });
    const mobile = field('Mobile number', { name: 'mobile', type: 'tel', autocomplete: 'tel', value: known.mobile ?? user?.mobile ?? '' });
    const email = field('Email (optional)', { name: 'email', type: 'email', autocomplete: 'email', value: known.email ?? user?.email ?? '' });
    const consent = el('input', { type: 'checkbox' });
    const trap = el('input', { class: 'trap', name: 'website', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });
    const error = el('p', { class: 'field-error', role: 'alert' }, problem);
    const form = el('form', {
      novalidate: true, 'data-form': 'contact',
      onsubmit: (e) => {
        e.preventDefault();
        const customer = { name: name.input.value.trim(), mobile: parseMobile(mobile.input.value), email: email.input.value.trim() };
        if (customer.name.length < 2) error.textContent = 'Enter your name.';
        else if (!customer.mobile) error.textContent = 'Enter a valid 10-digit mobile number.';
        else if (customer.email && !isEmail(customer.email)) error.textContent = 'Check the email address, or leave it empty.';
        else if (!consent.checked) error.textContent = 'Please tick the consent box so Quanta can contact you.';
        else request(customer, { website: trap.value });
      },
    },
      name.row, mobile.row, email.row, trap,
      el('label', { class: 'check' }, consent, el('span', {}, 'Quanta may store these details and contact me about this quote. ', el('a', { href: withBase('/privacy/'), target: '_blank' }, 'Privacy policy'))),
      error,
      el('button', { class: 'btn btn--solid', type: 'submit' }, 'Show my quote'));
    body.replaceChildren(el('p', { class: 'muted' }, 'Tell us who the quote is for. Quanta follows up on WhatsApp.'), form);
  }

  function show(quote, customer) {
    const lines = quote.items.map((line) => {
      const product = selection.product(line.id);
      return { ...line, category: category(product.category).label, name: product.name, stock: product.stock };
    });
    const text = message(quote, lines, customer, warnings, `${location.origin}${withBase('/create/')}?b=${code}`);
    const after = el('p', { class: 'quote__after', role: 'status' });
    const send = SITE.whatsapp
      ? el('a', {
          class: 'btn btn--whatsapp', target: '_blank', rel: 'noopener', href: `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`,
          onclick: () => {
            track('quote_send', { quoteId: quote.quoteId });
            track('whatsapp_click', { from: 'quote' });
            api.quoteSent(quote.quoteId).catch(() => {});
            after.textContent = 'WhatsApp is opening with your quote. Tap Send there, and Quanta will contact you on WhatsApp.';
          },
        }, 'Send on WhatsApp')
      : el('button', { class: 'btn btn--whatsapp', type: 'button', disabled: true }, 'Send on WhatsApp');
    const offer = el('p', { class: 'fine', hidden: Boolean(auth.user()) },
      el('button', { class: 'link', type: 'button', onclick: () => openLogin(async () => { if (await persistBuild(record(quote.quoteId))) offer.hidden = true; }) }, 'Create an account to save this build'));

    fill(body,
      DEMO && el('p', { class: 'notice' }, 'Demo mode: these are dummy prices for testing, not a Quanta quote. Nothing has been sent or stored outside this browser.'),
      el('p', { class: 'quote__id' }, el('strong', {}, `Quote #${quote.quoteId}`), quote.revised && ' (revised)', el('span', { class: 'muted' }, ` · ${day(quote.createdAt)}`)),
      el('p', { class: 'muted' }, `For ${customer.name} · ${customer.mobile}`),
      el('table', { class: 'quote__table' },
        el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Component'), el('th', { scope: 'col' }, 'Qty'), el('th', { scope: 'col' }, 'Amount'))),
        el('tbody', {}, ...lines.map((l) => el('tr', {},
          el('td', {}, el('span', { class: 'summary__cat' }, l.category), l.name),
          el('td', {}, String(l.qty)),
          el('td', {}, formatINR(l.price * l.qty)))))),
      el('div', { class: 'quote__total' },
        el('div', {}, el('span', { class: 'eyebrow' }, 'Total'), el('strong', {}, formatINR(quote.total)), el('span', { class: 'fine' }, 'Inclusive of GST')),
        el('span', { class: 'negotiable' }, handshake(), SITE.quote.negotiableLabel)),
      el('p', { class: 'fine' }, `Valid until ${day(quote.validUntil)}. Final price confirmed by Quanta on WhatsApp.`),
      warnings.length ? el('ul', { class: 'warnings' }, ...warnings.map((w) => el('li', {}, `⚠ ${w}`))) : null,
      el('div', { class: 'quote__actions' },
        send,
        el('button', { class: 'btn', type: 'button', onclick: () => navigator.clipboard.writeText(text).then(() => toast('Quote text copied.'), () => toast('Could not copy.')) }, 'Copy text'),
        el('button', { class: 'btn', type: 'button', onclick: () => { dialog.close(); document.querySelector('[data-edit]').click(); } }, 'Edit components'),
        el('button', {
          class: 'btn', type: 'button',
          onclick: () => (auth.user() ? persistBuild(record(quote.quoteId)) : openLogin(() => persistBuild(record(quote.quoteId)))),
        }, 'Save')),
      !SITE.whatsapp && el('p', { class: 'fine' }, 'Quanta’s WhatsApp number is coming soon. Until then, copy the quote text.'),
      after, offer);
  }

  const user = auth.user();
  if (user?.fullName && user.mobile) request({ name: user.fullName, mobile: user.mobile, email: user.email });
  else askContact();
}
