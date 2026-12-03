// Website text that admins can edit. English is stored under "text.<key>", Bangla under "text.<key>.bn".
// A blank saved value falls back to the shipped default for that language.
export interface TextField { key: string; page: string; label: string; value: string; bn: string; multiline?: boolean }

export const TEXT_FIELDS: TextField[] = [
  { key: 'home.eyebrow', page: 'Home page', label: 'Small line above the headline', value: 'Research mentorship · Barishal, Bangladesh and online', bn: 'গবেষণা পরামর্শ · বরিশাল, বাংলাদেশ ও অনলাইনে' },
  { key: 'home.title', page: 'Home page', label: 'Headline', value: 'A research method you can follow, from first question to submission.', bn: 'প্রশ্ন থেকে জমা পর্যন্ত অনুসরণযোগ্য একটি গবেষণা পদ্ধতি।', multiline: true },
  { key: 'home.lead', page: 'Home page', label: 'Intro paragraph', value: 'Easy Research mentors students and early-career researchers through problem framing, methodology, experiment design and manuscript preparation. Every program lists its fee, duration and schedule before you pay.', bn: 'Easy Research শিক্ষার্থী ও নবীন গবেষকদের সমস্যা নির্ধারণ, পদ্ধতি, পরীক্ষার নকশা ও পাণ্ডুলিপি প্রস্তুতিতে পথ দেখায়। প্রতিটি প্রোগ্রামে টাকা দেওয়ার আগেই ফি, মেয়াদ ও সময়সূচি জানতে পারবেন।', multiline: true },
  { key: 'home.stage1_title', page: 'Home page', label: 'Stage 1 title', value: 'Frame the question', bn: 'প্রশ্নটি ঠিক করুন' },
  { key: 'home.stage1_body', page: 'Home page', label: 'Stage 1 description', value: 'We start with what you want to find out, and check whether the question can be answered with the data and time you have.', bn: 'আপনি কী জানতে চান তা দিয়ে শুরু করি, এবং যাচাই করি প্রশ্নটির উত্তর আপনার তথ্য ও সময় দিয়ে দেওয়া সম্ভব কি না।', multiline: true },
  { key: 'home.stage2_title', page: 'Home page', label: 'Stage 2 title', value: 'Plan the method', bn: 'পদ্ধতি পরিকল্পনা করুন' },
  { key: 'home.stage2_body', page: 'Home page', label: 'Stage 2 description', value: 'Together we design the study, choose measures and set out how the results will be evaluated.', bn: 'একসঙ্গে গবেষণার নকশা করি, পরিমাপের উপায় বাছাই করি এবং ফলাফল কীভাবে মূল্যায়ন হবে তা ঠিক করি।', multiline: true },
  { key: 'home.stage3_title', page: 'Home page', label: 'Stage 3 title', value: 'Prepare the manuscript', bn: 'পাণ্ডুলিপি প্রস্তুত করুন' },
  { key: 'home.stage3_body', page: 'Home page', label: 'Stage 3 description', value: 'We review structure, clarity and citations until the work is ready for a journal or conference of your choice.', bn: 'আপনার পছন্দের জার্নাল বা সম্মেলনের জন্য কাজটি প্রস্তুত না হওয়া পর্যন্ত কাঠামো, স্পষ্টতা ও উদ্ধৃতি পর্যালোচনা করি।', multiline: true },
  { key: 'home.who_title', page: 'Home page', label: '"Who this is for" heading', value: 'Who this is for', bn: 'এটি কাদের জন্য' },
  { key: 'home.who_list', page: 'Home page', label: '"Who this is for" list (one item per line)', value: 'Students who have an idea but no method yet.\nResearchers with an unfinished manuscript.\nAnyone who needs help with experiment design or evaluation.\nLearners who want applied AI engineering or prompt engineering skills.', bn: 'যাঁদের ধারণা আছে কিন্তু এখনো পদ্ধতি নেই এমন শিক্ষার্থী।\nঅসম্পূর্ণ পাণ্ডুলিপি নিয়ে কাজ করছেন এমন গবেষক।\nপরীক্ষার নকশা বা মূল্যায়নে সাহায্য প্রয়োজন এমন যে কেউ।\nপ্রয়োগিক এআই ইঞ্জিনিয়ারিং বা প্রম্পট ইঞ্জিনিয়ারিংয়ের দক্ষতা চান এমন শিক্ষার্থী।', multiline: true },
  { key: 'mentorship.eyebrow', page: 'Research Mentorship page', label: 'Small line above the headline', value: 'Research mentorship', bn: 'গবেষণা পরামর্শ' },
  { key: 'mentorship.title', page: 'Research Mentorship page', label: 'Headline', value: 'Structured mentorship from idea to submission-ready manuscript', bn: 'ধারণা থেকে জমা দেওয়ার উপযোগী পাণ্ডুলিপি পর্যন্ত কাঠামোবদ্ধ পরামর্শ', multiline: true },
  { key: 'mentorship.lead', page: 'Research Mentorship page', label: 'Intro paragraph', value: 'Research guidance in Bangladesh and online for students and researchers. Choose the program that matches the stage you are at.', bn: 'শিক্ষার্থী ও গবেষকদের জন্য বাংলাদেশ ও অনলাইনে গবেষণা নির্দেশনা। আপনার বর্তমান ধাপের সঙ্গে মেলে এমন প্রোগ্রামটি বেছে নিন।', multiline: true },
  { key: 'about.eyebrow', page: 'About page', label: 'Small line above the headline', value: 'About us', bn: 'আমাদের সম্পর্কে' },
  { key: 'about.title', page: 'About page', label: 'Headline', value: 'About Easy Research', bn: 'Easy Research সম্পর্কে' },
  { key: 'about.lead', page: 'About page', label: 'Intro paragraph', value: 'Easy Research is a small research mentorship service in Barishal, Bangladesh, running programs in person and online. The programs are led by the people listed on our team page.', bn: 'Easy Research বাংলাদেশের বরিশালভিত্তিক একটি ছোট গবেষণা পরামর্শ সেবা, যা সরাসরি ও অনলাইনে প্রোগ্রাম চালায়। প্রোগ্রামগুলো আমাদের দল পাতায় উল্লেখিত ব্যক্তিরা পরিচালনা করেন।', multiline: true },
  { key: 'footer.tagline', page: 'Footer', label: 'Line under the logo', value: 'Research mentorship from Barishal, Bangladesh.', bn: 'বরিশাল, বাংলাদেশ থেকে গবেষণা পরামর্শ।' },
];

/** Returns the saved English text for a key, or the shipped default when nothing (or only spaces) is saved. */
export function text(settings: Record<string, string>, key: string): string {
  const field = TEXT_FIELDS.find((f) => f.key === key);
  const saved = (settings[`text.${key}`] ?? '').trim();
  return saved || field?.value || '';
}

/** Returns the saved Bangla text for a key, or the shipped Bangla default. */
export function textBn(settings: Record<string, string>, key: string): string {
  const field = TEXT_FIELDS.find((f) => f.key === key);
  const saved = (settings[`text.${key}.bn`] ?? '').trim();
  return saved || field?.bn || '';
}
