// Enrollment form behaviour: live fee summary, client-side validation for fast feedback,
// and submission to the server API. The server repeats every check; this is never the only gate.
const form = document.getElementById('enroll-form') as HTMLFormElement | null;

if (form) {
  const program = form.querySelector<HTMLSelectElement>('#program')!;
  const fee = form.querySelector<HTMLElement>('[data-fee]')!;
  const sched = form.querySelector<HTMLElement>('[data-schedule]')!;
  const dur = form.querySelector<HTMLElement>('[data-duration]')!;
  const internshipNote = form.querySelector<HTMLElement>('[data-internship-note]')!;
  const status = form.querySelector<HTMLElement>('#form-status')!;
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]')!;

  const bdt = (n: number) => 'BDT ' + n.toLocaleString('en-US');
  const syncProgram = () => {
    const opt = program.selectedOptions[0];
    fee.textContent = bdt(Number(opt.dataset.price));
    sched.textContent = opt.dataset.schedule ?? '';
    dur.textContent = opt.dataset.duration ?? '';
    internshipNote.hidden = opt.dataset.internship !== '1';
  };
  program.addEventListener('change', syncProgram);
  syncProgram();

  const showErrors = (errors: Record<string, string>) => {
    form.querySelectorAll<HTMLElement>('[data-error-for]').forEach((el) => { el.textContent = ''; });
    form.querySelectorAll<HTMLElement>('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    let first: HTMLElement | null = null;
    for (const [field, message] of Object.entries(errors)) {
      const target = form.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
      if (target) target.textContent = message;
      const input = form.elements.namedItem(field) as HTMLElement | null;
      if (input && 'setAttribute' in input) { input.setAttribute('aria-invalid', 'true'); first ??= input; }
    }
    if (first) first.focus();
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    status.innerHTML = '';
    submit.disabled = true;
    submit.textContent = 'Submitting…';
    try {
      const res = await fetch('/api/enroll', { method: 'POST', body: new FormData(form), headers: { accept: 'application/json' } });
      const body: any = await res.json().catch(() => ({ ok: false, error: 'Unexpected response.' }));
      if (res.ok && body.ok) {
        window.location.assign(body.redirect);
        return;
      }
      if (body.errors) showErrors(body.errors);
      status.innerHTML = `<div class="alert alert--error" role="alert">${escapeHtml(body.error || 'Please correct the highlighted fields.')}</div>`;
    } catch {
      status.innerHTML = '<div class="alert alert--error" role="alert">Network problem. Your entries are still here; please try again.</div>';
    } finally {
      submit.disabled = false;
      submit.textContent = 'Submit enrollment';
    }
  });
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]);
}
