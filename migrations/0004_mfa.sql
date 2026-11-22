-- Two-step verification (TOTP). Secrets are stored encrypted (AES-GCM, key in MFA_ENC_KEY).
ALTER TABLE admin_users ADD COLUMN mfa_enabled INTEGER NOT NULL DEFAULT 0 CHECK (mfa_enabled IN (0,1));
ALTER TABLE admin_users ADD COLUMN mfa_secret_enc TEXT;
ALTER TABLE admin_users ADD COLUMN mfa_last_step INTEGER NOT NULL DEFAULT 0;
-- 1 = password passed, awaiting the authenticator code. Pending sessions have no admin access.
ALTER TABLE admin_sessions ADD COLUMN mfa_pending INTEGER NOT NULL DEFAULT 0 CHECK (mfa_pending IN (0,1));
