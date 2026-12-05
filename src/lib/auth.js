// Login state. Only a session token with an expiry is kept in the browser, never a password.
import { api } from './api.js';
import { read, write } from './store.js';

const SESSION = 'quanta.session';
const listeners = new Set();

function session() {
  const value = read(SESSION, null);
  return value?.token && value.user && value.expires > Date.now() ? value : null;
}

function set(value) {
  write(SESSION, value);
  listeners.forEach((fn) => fn());
}

export function parseMobile(raw) {
  const digits = raw.replace(/[\s-]/g, '').replace(/^(\+91|91(?=\d{10}$)|0)/, '');
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}
export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const auth = {
  session,
  user: () => session()?.user ?? null,
  async signUp(details) { set(await api.signUp(details)); },
  async logIn(details) { set(await api.logIn(details)); },
  async guest() { set(await api.guest()); },
  signOut() {
    const current = session();
    set(null);
    if (current) api.signOut(current).catch(() => {});
  },
  async saveBuild(record) {
    const current = session();
    if (!current) throw new Error('Please log in first.');
    await api.saveBuild(current, { ...record, savedAt: new Date().toISOString() });
  },
  async savedBuilds() {
    const current = session();
    return current ? api.listBuilds(current) : [];
  },
  onChange(fn) { listeners.add(fn); fn(); },
};
