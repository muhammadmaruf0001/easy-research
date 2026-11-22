-- Certificates issued by administrators. Only signed-in admins can create or view them.
CREATE TABLE IF NOT EXISTS certificates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cert_code TEXT NOT NULL UNIQUE,
  recipient_name TEXT NOT NULL,
  recipient_role TEXT NOT NULL,
  achievement TEXT NOT NULL,
  signatory TEXT NOT NULL,
  issued_on TEXT NOT NULL,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
