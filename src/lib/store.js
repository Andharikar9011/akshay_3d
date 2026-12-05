// localStorage with an in-memory fallback for when storage is blocked (private mode).
const memory = new Map();

export function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) return JSON.parse(raw) ?? fallback;
  } catch { /* fall through */ }
  return memory.get(key) ?? fallback;
}

export function write(key, value) {
  memory.set(key, value);
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* memory only */ }
}
