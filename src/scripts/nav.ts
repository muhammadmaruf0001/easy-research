// Mobile navigation toggle. Uses event delegation so it keeps working after view-transition navigation.
document.addEventListener('click', (event) => {
  const toggle = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-nav-toggle]');
  if (!toggle) return;
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  if (!nav) return;
  const open = nav.getAttribute('data-open') === 'true';
  nav.setAttribute('data-open', String(!open));
  toggle.setAttribute('aria-expanded', String(!open));
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  const toggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
  if (nav && toggle && nav.getAttribute('data-open') === 'true') {
    nav.setAttribute('data-open', 'false');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  }
});
