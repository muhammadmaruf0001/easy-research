-- Course purpose, FAQs, and the editorial importance score (Easy Research's own assessment, not a student rating).
ALTER TABLE programs ADD COLUMN purpose TEXT NOT NULL DEFAULT '';
ALTER TABLE programs ADD COLUMN faqs_json TEXT NOT NULL DEFAULT '[]';
ALTER TABLE programs ADD COLUMN importance REAL CHECK (importance IS NULL OR (importance >= 1 AND importance <= 5));
ALTER TABLE programs ADD COLUMN importance_note TEXT NOT NULL DEFAULT '';

UPDATE programs SET
  purpose = 'Take one research idea through to a submission-ready manuscript, with mentor guidance at every stage from problem framing to submission preparation.',
  faqs_json = '[{"q":"Who is this for?","a":"Students and early-career researchers who have an idea but no method yet, or a manuscript that needs structure."},{"q":"When do sessions run?","a":"The program runs for 10 weeks, every Friday and Monday."},{"q":"What is free with enrollment?","a":"One free workshop and one free counselling session are included."},{"q":"Does this guarantee publication?","a":"No. Submission readiness does not guarantee acceptance by any journal or conference."}]',
  importance = 4.8,
  importance_note = 'Most research projects stall between an idea and a method. This course addresses that gap directly.'
WHERE slug = 'regular-research-mentorship';

UPDATE programs SET
  purpose = 'A more intensive mentorship for researchers who need closer monitoring, more evaluation support, and a longer runway to a finished manuscript.',
  faqs_json = '[{"q":"How is this different from Regular Mentorship?","a":"It runs for 12 weeks, Saturday through Tuesday, includes two free workshops and five free counselling sessions, and adds progress monitoring and evaluation support."},{"q":"Are program resources included?","a":"Necessary program resources are provided, subject to explicit availability."},{"q":"Does this guarantee publication?","a":"No. Submission readiness does not guarantee acceptance by any journal or conference."}]',
  importance = 4.9,
  importance_note = 'Progress monitoring and evaluation support matter most when a project is large, multi-stage, or time-bound.'
WHERE slug = 'premium-research-mentorship';

UPDATE programs SET
  purpose = 'Practical AI engineering experience through project-based work, with help improving your CV, LinkedIn, GitHub, and portfolio.',
  faqs_json = '[{"q":"Is the internship paid?","a":"No. It is an unpaid educational internship. Participants do not receive any salary, stipend, or monetary compensation."},{"q":"Does it guarantee a job?","a":"No. The internship does not guarantee employment."},{"q":"Will I receive a certificate?","a":"A completion certificate is subject to program requirements."},{"q":"What is the weekly time commitment?","a":"The founder is confirming this. It will be published here once final."}]',
  importance = 4.7,
  importance_note = 'Hands-on project work and a public portfolio are among the strongest signals for technical roles.'
WHERE slug = 'ai-engineering-internship';

UPDATE programs SET
  purpose = 'Learn to write prompts that produce reliable, useful output from large language models, and finish with a project for your portfolio.',
  faqs_json = '[{"q":"What will I learn each week?","a":"Week 1 covers LLM fundamentals and prompt engineering. Week 2 covers instruction design, context, and prompt structure. Week 3 covers advanced prompting, structured outputs, and workflow design. Week 4 covers evaluation, projects, portfolio, and career preparation."},{"q":"How long is the course?","a":"One month, with four weekly modules."},{"q":"Is a certificate included?","a":"A completion certificate is subject to course requirements."}]',
  importance = 4.5,
  importance_note = 'Prompt design is a practical skill used across research, development, and analysis work.'
WHERE slug = 'prompt-engineering';
