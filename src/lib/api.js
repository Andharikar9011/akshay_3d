// All data in and out goes through here.
// SITE.apiUrl empty = DEMO mode: dummy catalogue and prices, nothing leaves the browser.
// SITE.apiUrl set   = the Apps Script web app in apps-script/Code.gs.
import { SITE } from '../config/site.js';
import { read, write } from './store.js';
import { maskPrice } from './price.js';

export const DEMO = !SITE.apiUrl;
const DAY = 86400000;
const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join('');

async function call(action, payload = {}) {
  let result;
  try {
    // A plain-text body keeps this a "simple" request; Apps Script cannot answer CORS preflights.
    const response = await fetch(SITE.apiUrl, { method: 'POST', body: JSON.stringify({ action, ...payload }) });
    result = await response.json();
  } catch {
    throw new Error('Could not reach Quanta’s server. Check your connection and try again.');
  }
  if (!result.ok) throw new Error(result.error || 'Something went wrong. Please try again.');
  return result;
}

const profileOf = ({ username, fullName, mobile, email }) => ({ username, fullName, mobile, email });
const session = (user) => ({ token: randomId() + randomId(), expires: Date.now() + 30 * DAY, user });

const demo = {
  async catalogue() {
    const { products } = (await import('../data/catalogue.demo.json')).default;
    return { products, stale: false };
  },
  // Demo accounts exist only on this device. Passwords are never stored or checked here.
  async signUp(details) {
    const profiles = read('quanta.profiles', {});
    const key = details.username.toLowerCase();
    if (profiles[key]) throw new Error('That username is already taken on this device.');
    write('quanta.profiles', { ...profiles, [key]: profileOf(details) });
    return session(profileOf(details));
  },
  async logIn({ username }) {
    const profile = read('quanta.profiles', {})[username.toLowerCase()];
    if (!profile) throw new Error('No demo account with that username on this device. Sign up first.');
    return session(profile);
  },
  async guest() {
    return session({ username: 'demo', fullName: 'Demo Visitor', mobile: '', email: '' });
  },
  async requestReset() { throw new Error('Password reset works once Quanta’s server is connected.'); },
  async resetPassword() { return demo.requestReset(); },
  async signOut() {},
  async saveBuild(current, record) {
    const key = current.user.username.toLowerCase();
    const all = read('quanta.saved', {});
    const rest = (all[key] ?? []).filter((b) => b.key !== record.key);
    write('quanta.saved', { ...all, [key]: [record, ...rest].slice(0, 30) });
  },
  async listBuilds(current) {
    return read('quanta.saved', {})[current.user.username.toLowerCase()] ?? [];
  },
  async quote(_current, { items, quoteId }) {
    const prices = (await import('../data/prices.demo.json')).default;
    const lines = items.map(({ id, qty }) => ({ id, qty, price: prices[id] }));
    if (lines.some((line) => !line.price)) throw new Error('A selected part has no price. Please choose another.');
    const now = Date.now();
    return {
      quoteId: quoteId ?? `DEMO-${randomId()}`,
      revised: Boolean(quoteId),
      createdAt: new Date(now).toISOString(),
      validUntil: new Date(now + SITE.quote.validDays * DAY).toISOString(),
      items: lines,
      total: lines.reduce((sum, line) => sum + line.price * line.qty, 0),
    };
  },
  async quoteSent() {},
};

const remote = {
  async catalogue() {
    const cached = read('quanta.catalogue', null);
    if (cached && Date.now() - cached.at < 5 * 60000) return { products: cached.products, stale: false };
    try {
      const { products } = await call('catalogue');
      write('quanta.catalogue', { at: Date.now(), products });
      return { products, stale: false };
    } catch (error) {
      if (cached) return { products: cached.products, stale: true };
      throw error;
    }
  },
  signUp: (details) => call('signUp', details).then((r) => r.session),
  logIn: (details) => call('logIn', details).then((r) => r.session),
  requestReset: (details) => call('requestReset', details),
  resetPassword: (details) => call('resetPassword', details),
  signOut: (current) => call('signOut', { token: current.token }),
  saveBuild: (current, record) => call('saveBuild', { token: current.token, record }),
  listBuilds: (current) => call('listBuilds', { token: current.token }).then((r) => r.builds),
  quote: (current, request) => call('quote', { token: current?.token, ...request }).then((r) => r.quote),
  quoteSent: (quoteId) => call('quoteSent', { quoteId }),
};

export const api = DEMO ? demo : remote;

// One product shape for the UI, whichever source the catalogue came from.
export async function loadCatalogue() {
  const { products, stale } = await api.catalogue();
  return {
    stale,
    products: products.map((p) => ({ shortSpecs: [], compat: {}, model: {}, ...p, priceMasked: p.priceMasked ?? maskPrice(p.priceDigits) })),
  };
}
