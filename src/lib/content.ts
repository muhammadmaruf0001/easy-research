// Website text that admins can edit. Each value is stored in site_settings under "text.<key>".
// The default is the wording the site shipped with; a blank saved value falls back to the default.
export interface TextField { key: string; page: string; label: string; value: string; multiline?: boolean }

export const TEXT_FIELDS: TextField[] = [
  { key: 'home.eyebrow', page: 'Home page', label: 'Small line above the headline', value: 'Research mentorship · Barishal, Bangladesh and online' },
  { key: 'home.title', page: 'Home page', label: 'Headline', value: 'A research method you can follow, from first question to submission.', multiline: true },
  { key: 'home.lead', page: 'Home page', label: 'Intro paragraph', value: 'Easy Research mentors students and early-career researchers through problem framing, methodology, experiment design and manuscript preparation. Every program lists its fee, duration and schedule before you pay.', multiline: true },
  { key: 'mentorship.eyebrow', page: 'Research Mentorship page', label: 'Small line above the headline', value: 'Research mentorship' },
  { key: 'mentorship.title', page: 'Research Mentorship page', label: 'Headline', value: 'Structured mentorship from idea to submission-ready manuscript', multiline: true },
  { key: 'mentorship.lead', page: 'Research Mentorship page', label: 'Intro paragraph', value: 'Research guidance in Bangladesh and online for students and researchers. Choose the program that matches the stage you are at.', multiline: true },
  { key: 'about.eyebrow', page: 'About page', label: 'Small line above the headline', value: 'About us' },
  { key: 'about.title', page: 'About page', label: 'Headline', value: 'About Easy Research' },
  { key: 'about.lead', page: 'About page', label: 'Intro paragraph', value: 'Easy Research is a small research mentorship service in Barishal, Bangladesh, running programs in person and online. The programs are led by the people listed on our team page.', multiline: true },
  { key: 'footer.tagline', page: 'Footer', label: 'Line under the logo', value: 'Research mentorship from Barishal, Bangladesh.' },
];

/** Returns the saved text for a key, or the shipped default when nothing (or only spaces) is saved. */
export function text(settings: Record<string, string>, key: string): string {
  const field = TEXT_FIELDS.find((f) => f.key === key);
  const saved = (settings[`text.${key}`] ?? '').trim();
  return saved || field?.value || '';
}
