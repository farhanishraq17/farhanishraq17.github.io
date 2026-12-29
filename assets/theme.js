// Light/dark switch in the top right corner. Loaded in <head> so a dark page never flashes white first.
{
  const html = document.documentElement;
  const isDark = () => html.dataset.theme === 'dark';
  // Reading or writing storage throws when a visitor blocks it. The switch still works, it just is not remembered.
  try { html.dataset.theme = localStorage.getItem('theme') === 'dark' ? 'dark' : 'light'; } catch { html.dataset.theme = 'light'; }

  addEventListener('DOMContentLoaded', () => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    button.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path class="moon" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>
      <path class="sun" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`;
    const label = () => { button.title = isDark() ? 'Switch to light mode' : 'Switch to dark mode'; button.setAttribute('aria-label', button.title); };
    button.addEventListener('click', () => {
      html.dataset.theme = isDark() ? 'light' : 'dark';
      try { localStorage.setItem('theme', html.dataset.theme); } catch { /* not remembered */ }
      label();
    });
    label();
    document.querySelector('.skip-link').after(button);
  });
}
