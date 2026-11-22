// Smooth page experience: a thin progress bar during navigation and images that fade in as they load.
// Runs once per page; listeners are on the document so they survive view-transition swaps.
const bar = () => document.querySelector<HTMLElement>('[data-progress]');

function setProgress(value: number) {
  const el = bar();
  if (!el) return;
  el.style.transform = `scaleX(${value})`;
  el.dataset.active = value > 0 && value < 1 ? 'true' : 'false';
}

document.addEventListener('astro:before-preparation', () => setProgress(0.35));
document.addEventListener('astro:after-swap', () => setProgress(1));
document.addEventListener('astro:page-load', () => {
  setProgress(1);
  window.setTimeout(() => setProgress(0), 300);
  revealImages();
});

function revealImages() {
  document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => {
    if (img.dataset.revealBound) return;
    img.dataset.revealBound = '1';
    const done = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth > 0) done();
    else {
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    }
  });
}

revealImages();
