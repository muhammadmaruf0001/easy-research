-- Thesis mentorship: a per-project program from the beginning of the thesis to defence readiness.
INSERT INTO programs (slug, name, category, price_bdt, duration, schedule, summary, includes_json, curriculum_json, faqs_json, is_published, accepting_enrollments, sort_order)
VALUES (
  'thesis-mentorship',
  'Thesis Mentorship (per project)',
  'mentorship',
  8900,
  'Per project, from the beginning until defence-ready',
  'Scheduled with your mentor, in agreed milestones',
  'Full thesis mentorship for one project, from choosing the research question to a defence-ready thesis. Fee is per project.',
  '["Research question and topic refinement","Literature review guidance and reference management","Methodology and experiment design review","Data and analysis guidance","Chapter-by-chapter thesis writing feedback","Citation and formatting review","Mock viva and defence preparation","Defence-ready checklist and final review"]',
  '[{"week":"Stage 1","title":"Start and plan","topics":["Choose and narrow the research question","Agree on a timeline and milestones with your supervisor","Set up reference management"],"exercise":"A one-page research proposal approved by your mentor."},{"week":"Stage 2","title":"Literature and method","topics":["Structured literature review","Methodology and experiment design","Ethics and data-handling checks"],"exercise":"Literature review and approved methodology chapter."},{"week":"Stage 3","title":"Analysis and writing","topics":["Data analysis guidance and result checks","Chapter-by-chapter writing feedback","Figures, tables and citations"],"exercise":"Complete draft of results and discussion chapters."},{"week":"Stage 4","title":"Revision and defence readiness","topics":["Revision rounds on the full thesis","Formatting and citation review","Mock viva and defence presentation practice"],"exercise":"Defence-ready thesis and a rehearsed presentation."}]',
  '[{"q":"Is the fee per project?","a":"Yes. The fee of 8,900 BDT covers one thesis project."},{"q":"Does it guarantee approval or a good grade?","a":"No. We guide the work, but approval, grades and publication depend on your university and the quality of the research."},{"q":"Does it include writing the thesis for me?","a":"No. Mentorship gives feedback and guidance. The research, data and writing are your own work."}]',
  1, 1, 5
);
