const PREFIX = 'marocimmo_';

export function readStored(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(`${PREFIX}${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStored(key, value) {
  try {
    window.localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // localStorage may be unavailable or full — the mock app keeps running in memory.
  }
}

export function removeStored(key) {
  try {
    window.localStorage.removeItem(`${PREFIX}${key}`);
  } catch {
    // no-op
  }
}
