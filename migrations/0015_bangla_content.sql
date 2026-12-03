-- Bangla names and summaries for programmes. Shown on the Bangla side of the site.
ALTER TABLE programs ADD COLUMN name_bn TEXT NOT NULL DEFAULT '';
ALTER TABLE programs ADD COLUMN summary_bn TEXT NOT NULL DEFAULT '';

UPDATE programs SET name_bn = 'নিয়মিত গবেষণা পরামর্শ', summary_bn = 'প্রাথমিক ধারণা উন্নয়ন থেকে জমা দেওয়ার প্রস্তুতি পর্যন্ত কাঠামোবদ্ধ গবেষণা পরামর্শ।' WHERE slug = 'regular-research-mentorship';
UPDATE programs SET name_bn = 'প্রিমিয়াম গবেষণা পরামর্শ', summary_bn = 'অগ্রগতি পর্যবেক্ষণ ও মূল্যায়ন সহায়তাসহ আরও নিবিড় পরামর্শ।' WHERE slug = 'premium-research-mentorship';
UPDATE programs SET name_bn = 'এআই ইঞ্জিনিয়ারিং ইন্টার্নশিপ', summary_bn = 'ব্যবহারিক এআই ইঞ্জিনিয়ারিংয়ের একটি অবৈতনিক শিক্ষামূলক ইন্টার্নশিপ। অংশগ্রহণকারীরা কোনো বেতন, ভাতা বা আর্থিক সুবিধা পাবেন না।' WHERE slug = 'ai-engineering-internship';
UPDATE programs SET name_bn = 'প্রম্পট ইঞ্জিনিয়ারিং', summary_bn = 'সপ্তাহ ১: LLM-এর মূলনীতি ও প্রম্পট ইঞ্জিনিয়ারিং। সপ্তাহ ২: নির্দেশনা ডিজাইন, প্রেক্ষাপট ও প্রম্পটের কাঠামো। সপ্তাহ ৩: উন্নত প্রম্পটিং, কাঠামোবদ্ধ আউটপুট ও ওয়ার্কফ্লো ডিজাইন। সপ্তাহ ৪: মূল্যায়ন, প্রকল্প, পোর্টফোলিও ও ক্যারিয়ার প্রস্তুতি।' WHERE slug = 'prompt-engineering';
UPDATE programs SET name_bn = 'পূর্ণ থিসিস পরামর্শ', summary_bn = 'একটি থিসিস প্রকল্পের জন্য পূর্ণাঙ্গ পরামর্শ: বিষয় নির্বাচন ও প্রস্তাবনা থেকে সাহিত্য, পদ্ধতি, তথ্য বিশ্লেষণ, ফলাফল ও আলোচনা হয়ে ডিফেন্সের প্রস্তুতি পর্যন্ত। নির্দিষ্ট ফি প্রতি প্রকল্পে BDT 9,500।' WHERE slug = 'thesis-mentorship';
UPDATE programs SET name_bn = 'থিসিস লেখা পরামর্শ', summary_bn = 'থিসিসের অধ্যায় লেখায় মনোযোগী পরামর্শ: কাঠামো, একাডেমিক ভাষা, রেফারেন্সিং ও ফরম্যাটিং। নির্দিষ্ট ফি BDT 3,000।' WHERE slug = 'thesis-writing-mentorship';
