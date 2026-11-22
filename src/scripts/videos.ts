// Click-to-play: the YouTube player loads only when a visitor chooses to play a video.
document.querySelectorAll<HTMLElement>('[data-video]').forEach((frame) => {
  const thumb = frame.querySelector<HTMLAnchorElement>('a.video-thumb');
  if (!thumb) return;
  thumb.addEventListener('click', (event) => {
    event.preventDefault();
    const id = frame.dataset.video ?? '';
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
    iframe.title = frame.dataset.title ?? 'Video';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.loading = 'eager';
    frame.replaceChildren(iframe);
  });
});
