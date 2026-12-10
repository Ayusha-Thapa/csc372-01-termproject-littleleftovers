-- Name: Ayusha Thapa
-- Date: December 10, 2026
-- Course: CSC 372-01
--
-- Database tables for Little Leftovers.
-- IF NOT EXISTS means this is safe to run more than once.

-- one row for each person who signs up
-- we never store the real password, only the bcrypt hash of it
CREATE TABLE IF NOT EXISTS users (
  id             SERIAL PRIMARY KEY,
  email          TEXT NOT NULL UNIQUE,
  password_hash  TEXT NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- recipes a user saved to their recipe box
-- spoonacular only lets us store the recipe id, title, and image url
-- the rest (ingredients, instructions) is loaded from the API when needed
CREATE TABLE IF NOT EXISTS saved_recipes (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  spoonacular_id  INTEGER NOT NULL,
  title           TEXT NOT NULL,
  image_url       TEXT,
  note            TEXT NOT NULL DEFAULT '',
  status          TEXT NOT NULL DEFAULT 'want_to_try'
                  CHECK (status IN ('want_to_try', 'made_it')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- same recipe can't be saved twice by the same user
  UNIQUE (user_id, spoonacular_id)
);

-- login sessions, so users stay logged in even if the server restarts
-- connect-pg-simple reads and writes this table (columns follow its docs)
CREATE TABLE IF NOT EXISTS user_sessions (
  sid     VARCHAR NOT NULL PRIMARY KEY,
  sess    JSON NOT NULL,
  expire  TIMESTAMP(6) NOT NULL
);

-- makes it fast to find and delete expired sessions
CREATE INDEX IF NOT EXISTS idx_user_sessions_expire ON user_sessions (expire);
