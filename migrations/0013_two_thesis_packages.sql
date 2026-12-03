-- Two thesis packages with fixed prices. Full Thesis Mentorship keeps the existing slug so links keep working.
UPDATE programs SET
  name = 'Full Thesis Mentorship',
  price_bdt = 9500,
  summary = 'Comprehensive thesis mentorship for one project: from topic selection and proposal, through literature, methodology, data analysis, results and discussion, to defence preparation. Fixed fee of BDT 9,500 per project.',
  includes_json = '["Research topic selection and refinement","Research problem identification and research gap","Research proposal development","Literature review guidance","Research objectives and methodology","Research design and data collection planning","Data analysis guidance","Results interpretation, discussion and conclusion guidance","Thesis structure, formatting and academic writing feedback","Defence preparation, if included in your agreed schedule"]',
  faqs_json = '[{"q":"Is the fee fixed?","a":"Yes. The Full Thesis Mentorship fee is BDT 9,500 per project."},{"q":"Does it guarantee approval or a good grade?","a":"No. We guide the work, but approval, grades and publication depend on your university and the quality of the research."},{"q":"Does it include writing the thesis for me?","a":"No. Mentorship gives feedback and guidance. The research, data and writing are your own work."}]',
  sort_order = 5
WHERE slug = 'thesis-mentorship';

INSERT INTO programs (slug, name, category, price_bdt, duration, schedule, summary, includes_json, curriculum_json, faqs_json, is_published, accepting_enrollments, sort_order)
VALUES (
  'thesis-writing-mentorship',
  'Thesis Writing Mentorship',
  'mentorship',
  3000,
  'Per project, agreed with your mentor',
  'Scheduled with your mentor, chapter by chapter',
  'Focused writing support for students who already have their research and need guidance on structuring and writing the thesis. Fixed fee of BDT 3,000 per project. Does not include research implementation or supervision of experiments.',
  '["Thesis structure and organisation","Chapter-wise writing guidance","Academic language and clarity","Introduction development","Literature review writing guidance","Methodology chapter organisation","Results presentation","Discussion and conclusion writing guidance","Referencing and citation practice","Formatting and consistency","Academic writing feedback"]',
  '[{"week":"Stage 1","title":"Structure","topics":["Outline the thesis structure with your mentor","Agree the chapter order and word targets"],"exercise":"An approved chapter outline."},{"week":"Stage 2","title":"Chapter writing","topics":["Introduction and literature review writing feedback","Methodology and results presentation","Discussion and conclusion writing feedback"],"exercise":"Revised draft chapters."},{"week":"Stage 3","title":"Final polish","topics":["Referencing and citation review","Formatting and consistency check"],"exercise":"A formatted, consistent thesis draft."}]',
  '[{"q":"What does this package not include?","a":"It does not include research implementation, experimental supervision, data collection or the full research scope of the Full Thesis Mentorship."},{"q":"Does it include writing the thesis for me?","a":"No. Mentorship gives feedback and guidance. The writing is your own work."},{"q":"Is the fee fixed?","a":"Yes. The fee is BDT 3,000 per project."}]',
  1, 1, 6
);
