// Light or dark, chosen per browser: 'system' follows the device, or the person
// can pin 'light' / 'dark'. The inline script in index.html applies the saved
// choice before first paint; this module keeps it in sync afterwards.
const STORAGE_KEY = 'sama_rata_theme';
const CHOICES = ['system', 'light', 'dark'];
const media = window.matchMedia('(prefers-color-scheme: dark)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function load() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return CHOICES.includes(saved) ? saved : 'system';
  } catch {
    return 'system';
  }
}

let choice = load();

export function getThemeChoice() {
  return choice;
}

export function resolvedTheme() {
  if (choice === 'system') return media.matches ? 'dark' : 'light';
  return choice;
}

/** Sets data-theme on <html>, the browser chrome colour, and the pressed state of every theme control. */
export function applyTheme() {
  const theme = resolvedTheme();
  document.documentElement.dataset.theme = theme;
  const paper = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && paper) meta.setAttribute('content', paper);
  document.querySelectorAll('[data-theme-option]').forEach((el) => {
    el.setAttribute('aria-pressed', String(el.dataset.themeOption === choice));
  });
  const quick = document.getElementById('btn-theme-quick');
  if (quick) quick.setAttribute('aria-pressed', String(theme === 'dark'));
}

export function setThemeChoice(next) {
  if (!CHOICES.includes(next)) return;
  choice = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Not saved this time; the choice still applies until reload.
  }
  // Cross-fade the whole page when the browser can, so the switch reads as one change.
  if (typeof document.startViewTransition === 'function' && !reducedMotion.matches) {
    document.startViewTransition(applyTheme);
  } else {
    applyTheme();
  }
}

media.addEventListener('change', () => {
  if (choice === 'system') applyTheme();
});
