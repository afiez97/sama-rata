// "Who am I on this trip" is remembered per trip in this browser only, so
// the app can say "you owe X" without accounts. Nothing is sent to the server.
const STORAGE_KEY = 'sama_rata_identity';

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    return map && typeof map === 'object' ? map : {};
  } catch {
    return {};
  }
}

function save(map) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Storage blocked: the choice lasts for this page view only.
  }
}

const sessionFallback = {};

/** Member id, 'skipped', or null when never asked. */
export function getIdentity(slug) {
  if (!slug) return null;
  const map = load();
  return map[slug] ?? sessionFallback[slug] ?? null;
}

export function setIdentity(slug, value) {
  if (!slug) return;
  sessionFallback[slug] = value;
  const map = load();
  map[slug] = value;
  save(map);
}
