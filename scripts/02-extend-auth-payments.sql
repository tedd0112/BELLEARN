-- Google auth, Paynow, and password metadata

ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_changed_at TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id) WHERE google_id IS NOT NULL;

ALTER TABLE purchases ADD COLUMN IF NOT EXISTS provider VARCHAR(50) NOT NULL DEFAULT 'stripe';
ALTER TABLE purchases ADD COLUMN IF NOT EXISTS paynow_reference VARCHAR(255);
ALTER TABLE purchases ADD COLUMN IF NOT EXISTS paynow_poll_url TEXT;

CREATE INDEX IF NOT EXISTS idx_purchases_paynow_reference ON purchases(paynow_reference);
