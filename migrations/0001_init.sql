-- Easy Research — initial schema (Cloudflare D1 / SQLite)

CREATE TABLE admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin','content_manager','enrollment_manager','finance_manager')),
  password_hash TEXT NOT NULL,          -- PBKDF2-SHA256, format: pbkdf2$iterations$saltB64$hashB64
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
  failed_logins INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE admin_sessions (
  id TEXT PRIMARY KEY,                  -- SHA-256 of the session token (raw token only lives in the cookie)
  admin_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  csrf_token TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  ip TEXT
);
CREATE INDEX idx_admin_sessions_admin ON admin_sessions(admin_id);

CREATE TABLE programs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('mentorship','internship','course')),
  price_bdt INTEGER NOT NULL CHECK (price_bdt >= 0),
  duration TEXT NOT NULL,
  schedule TEXT NOT NULL,
  summary TEXT NOT NULL,
  includes_json TEXT NOT NULL DEFAULT '[]',   -- JSON array of strings
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0,1)),
  accepting_enrollments INTEGER NOT NULL DEFAULT 1 CHECK (accepting_enrollments IN (0,1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE team_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  position TEXT NOT NULL,
  bio TEXT NOT NULL DEFAULT '',
  photo_path TEXT,                       -- path under /images/
  email TEXT,
  phone_e164 TEXT,
  linkedin_url TEXT,
  github_url TEXT,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0,1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE enrollments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  enrollment_ref TEXT NOT NULL UNIQUE,   -- e.g. ER-260311-K7Q2XM
  idempotency_key TEXT UNIQUE,           -- client-generated per form render; blocks double submits
  program_id INTEGER NOT NULL REFERENCES programs(id),
  program_price_bdt INTEGER NOT NULL,    -- price shown and accepted at submission time
  full_name TEXT NOT NULL,
  email TEXT NOT NULL COLLATE NOCASE,
  phone_e164 TEXT NOT NULL,
  phone_country TEXT NOT NULL,
  country TEXT NOT NULL,
  city TEXT NOT NULL,
  education TEXT NOT NULL,
  university TEXT NOT NULL,
  discovery_source TEXT NOT NULL,
  expectations TEXT NOT NULL,
  current_problems TEXT NOT NULL,
  research_experience TEXT NOT NULL,
  additional_info TEXT NOT NULL DEFAULT '',
  linkedin_url TEXT,
  github_url TEXT,
  portfolio_url TEXT,
  privacy_consent_at TEXT NOT NULL,
  marketing_consent INTEGER NOT NULL DEFAULT 0 CHECK (marketing_consent IN (0,1)),
  enrollment_status TEXT NOT NULL DEFAULT 'received'
    CHECK (enrollment_status IN ('received','under_review','approved','rejected','withdrawn')),
  payment_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (payment_status IN ('pending','awaiting_verification','processing','paid','failed','cancelled','refunded')),
  sync_status TEXT NOT NULL DEFAULT 'pending' CHECK (sync_status IN ('pending','synced','failed')),
  sync_attempts INTEGER NOT NULL DEFAULT 0,
  sync_last_error TEXT,
  admin_notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_enrollments_program ON enrollments(program_id);
CREATE INDEX idx_enrollments_email_program ON enrollments(email, program_id, created_at);
CREATE INDEX idx_enrollments_status ON enrollments(enrollment_status, payment_status);
CREATE INDEX idx_enrollments_sync ON enrollments(sync_status);

CREATE TABLE payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  enrollment_id INTEGER NOT NULL REFERENCES enrollments(id) ON DELETE RESTRICT,
  method TEXT NOT NULL CHECK (method IN ('bkash','nagad','visa','mastercard')),
  amount_bdt INTEGER NOT NULL CHECK (amount_bdt > 0),
  transaction_id TEXT NOT NULL,          -- provider transaction reference from the payer
  payer_phone_e164 TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'awaiting_verification'
    CHECK (status IN ('pending','awaiting_verification','processing','paid','failed','cancelled','refunded')),
  receipt_note TEXT NOT NULL DEFAULT '',
  verified_by INTEGER REFERENCES admin_users(id),
  verified_at TEXT,
  admin_notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (method, transaction_id)        -- duplicate transaction protection
);
CREATE INDEX idx_payments_enrollment ON payments(enrollment_id);
CREATE INDEX idx_payments_status ON payments(status);

CREATE TABLE payment_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  payment_id INTEGER NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  actor TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE contact_inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL COLLATE NOCASE,
  phone_e164 TEXT,
  category TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_progress','closed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT,
  details TEXT NOT NULL DEFAULT '',
  ip TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_audit_created ON audit_logs(created_at);

CREATE TABLE integration_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  integration TEXT NOT NULL,             -- 'apps_script_sync' | 'apps_script_mail'
  entity_ref TEXT,
  outcome TEXT NOT NULL CHECK (outcome IN ('success','failure','queued')),
  message TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE email_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  template TEXT NOT NULL,
  recipient TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','sent','failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE rate_limits (
  bucket TEXT PRIMARY KEY,               -- e.g. 'enroll:1.2.3.4'
  hits INTEGER NOT NULL DEFAULT 0,
  window_start TEXT NOT NULL
);
