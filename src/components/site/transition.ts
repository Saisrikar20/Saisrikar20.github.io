/** Cross-fades a DOM change where the browser supports it; applies it at once otherwise. */
export function crossfade(update: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    doc.startViewTransition(update);
  } else {
    update();
  }
}

export function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  crossfade(() => {
    root.dataset.theme = next;
  });
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', next === 'light' ? '#F7F8FA' : '#080B10');
  try {
    localStorage.setItem('site-theme', next);
  } catch {
    // Storage can be blocked; the choice then lasts for this page only.
  }
}
