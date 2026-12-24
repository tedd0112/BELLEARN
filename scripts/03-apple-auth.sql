-- Apple Sign In

ALTER TABLE users ADD COLUMN IF NOT EXISTS apple_id TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_apple_id ON users(apple_id) WHERE apple_id IS NOT NULL;
