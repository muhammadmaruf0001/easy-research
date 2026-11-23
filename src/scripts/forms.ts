// Generic AJAX form handler for [data-ajax-form] forms. Uses event delegation so it keeps working
// after view-transition navigation. The server validates everything again.
async function onAjaxSubmit(event: Event) {
  const form = (event.target as HTMLElement | null)?.closest<HTMLFormElement>('form[data-ajax-form]');
  if (!form) return;
  event.preventDefault();
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const original = submit?.textContent ?? '';
  form.querySelectorAll<HTMLElement>('[data-error-for]').forEach((el) => (el.textContent = ''));
  form.querySelectorAll<HTMLElement>('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
  if (status) status.innerHTML = '';
  if (submit) { submit.disabled = true; submit.textContent = 'Please wait…'; }
  try {
    const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { accept: 'application/json' } });
    const body: any = await res.json().catch(() => ({ ok: false, error: 'Unexpected response from the server.' }));
    if (res.ok && body.ok) {
      if (status) status.innerHTML = `<div class="alert alert--ok" role="status">${esc(body.message || 'Thank you.')}</div>`;
      form.reset();
      return;
    }
    if (body.errors) {
      let first: HTMLElement | null = null;
      for (const [field, message] of Object.entries<string>(body.errors)) {
        const target = form.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
        if (target) target.textContent = message;
        const input = form.elements.namedItem(field) as HTMLElement | null;
        if (input && 'setAttribute' in input) { input.setAttribute('aria-invalid', 'true'); first ??= input; }
      }
      first?.focus();
    }
    if (status) status.innerHTML = `<div class="alert alert--error" role="alert">${esc(body.error || 'Please correct the highlighted fields.')}</div>`;
  } catch {
    if (status) status.innerHTML = '<div class="alert alert--error" role="alert">Network problem. Please try again.</div>';
  } finally {
    if (submit) { submit.disabled = false; submit.textContent = original; }
  }
}

// Capture phase: this runs before Astro's ClientRouter (bubble phase), which would otherwise post the form
// a second time and navigate. Replacing any earlier registration keeps it from running twice.
document.removeEventListener('submit', onAjaxSubmit, true);
document.addEventListener('submit', onAjaxSubmit, true);

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]);
}
