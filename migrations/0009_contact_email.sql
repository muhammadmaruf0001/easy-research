-- Contact and notification address changed to the official Easy Research mailbox.
UPDATE site_settings SET value = 'easyresearchofficial@gmail.com', updated_at = datetime('now') WHERE key IN ('main_email', 'admin_notify_email');
