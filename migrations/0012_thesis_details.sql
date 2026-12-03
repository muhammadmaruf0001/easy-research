-- Thesis mentorship: make the scope explicit, including thesis writing mentorship.
UPDATE programs SET
  summary = 'Full thesis mentorship for one project, from the first idea to a defence-ready thesis. Includes thesis writing mentorship, chapter by chapter. Fee is per project.',
  includes_json = '["Full thesis mentorship from the beginning of the project to defence readiness","Thesis writing mentorship, chapter by chapter","Research question and topic refinement","Literature review guidance and reference management","Methodology and experiment design review","Data and analysis guidance","Citation, formatting and reference review","Mock viva and defence preparation","Defence-ready checklist and final review"]'
WHERE slug = 'thesis-mentorship';
