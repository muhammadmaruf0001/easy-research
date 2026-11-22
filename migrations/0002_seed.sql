-- Seed: REAL public organization data supplied by the founder (no fabricated records).
-- Team bios are placeholders until the founder supplies verified content.

INSERT INTO programs (slug, name, category, price_bdt, duration, schedule, summary, includes_json, sort_order) VALUES
('regular-research-mentorship','Regular Research Mentorship','mentorship',7990,'10 weeks','Every Friday and Monday',
 'Structured research mentorship from idea development through submission preparation.',
 '["1 free workshop","1 free counselling session","Idea development","Research problem identification","Literature review guidance","Research gap identification","Methodology","Dataset guidance","Experimental planning","Implementation guidance","Result analysis","Academic writing","Manuscript development","Publication venue guidance","Submission preparation"]',1),
('premium-research-mentorship','Premium Research Mentorship','mentorship',9990,'12 weeks','Saturday through Tuesday',
 'More intensive mentorship with progress monitoring and evaluation support.',
 '["2 free workshops","5 free counselling sessions","Necessary program resources, subject to explicit availability","More intensive mentorship","Idea development","Literature review","Research gap analysis","Methodology","Experiments","Implementation","Evaluation","Manuscript development","Publication guidance","Submission preparation","Progress monitoring"]',2),
('ai-engineering-internship','AI Engineering Internship','internship',5100,'3 months','Expected weekly commitment: to be confirmed by the founder',
 'An unpaid educational internship in practical AI engineering. Participants will not receive any salary, stipend, or monetary compensation.',
 '["AI engineering education","Project-based work","Practical technical learning","CV improvement at no additional charge","LinkedIn profile improvement","GitHub profile improvement","Portfolio development","Career guidance","Completion certificate subject to requirements"]',3),
('prompt-engineering','Prompt Engineering','course',3499,'1 month','Four weekly modules',
 'Week 1: LLM fundamentals and prompt engineering. Week 2: Instruction design, context, and prompt structure. Week 3: Advanced prompting, structured outputs, and workflow design. Week 4: Evaluation, projects, portfolio, and career preparation.',
 '["Practical exercises","Project-based learning","CV development assistance","Job-oriented CV improvement","Completion certificate subject to course requirements"]',4);

INSERT INTO team_members (slug, name, position, bio, photo_path, linkedin_url, sort_order) VALUES
('md-mahmudul-islam-maruf','Md Mahmudul Islam Maruf','Founder & Chief Executive Officer',
 'BIOGRAPHY PENDING: the founder to supply a verified biography, education, and experience.',
 '/images/maruf-team-portrait.jpg', NULL, 1),
('md-junaid','Md Junaid','Chief Operating Officer',
 'BIOGRAPHY PENDING: the COO to supply a verified biography, education, and experience.',
 '/images/junaid-team-portrait.jpg', NULL, 2),
('hajera-sultana','Hajera Sultana','Chief Technology Officer',
 'BIOGRAPHY PENDING: the CTO to supply a verified biography, education, and experience.',
 '/images/hajera-team-portrait.jpg', 'https://www.linkedin.com/in/hajera-sultana-2b1b08417', 3);

INSERT INTO site_settings (key, value) VALUES
('org_name','Easy Research'),
('tagline','Research Made Easier. Ideas Into Impact.'),
('location','Barishal Sadar, Barishal, Bangladesh (virtual office)'),
('main_email','muhammadmaruf0001@gmail.com'),
('phone_founder_e164','+8801954199556'),
('phone_coo_e164','+8801867156996'),
('phone_cto_e164','+8801609262160'),
('bkash_number',''),
('nagad_number',''),
('payment_instructions','Send the exact program fee using the number shown, then submit your transaction ID. Your payment stays Pending verification until an authorized administrator confirms it. External mobile banking charges may apply according to your provider''s terms.'),
('admin_notify_email','muhammadmaruf0001@gmail.com');
