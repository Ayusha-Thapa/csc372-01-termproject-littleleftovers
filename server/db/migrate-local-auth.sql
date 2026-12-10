-- Name: Ayusha Thapa
-- Date: December 10, 2026
-- Course: CSC 372-01
--
-- One-time update for a database made before we switched from
-- GitHub login to email and password login.
-- Run with: npm run db:migrate
--
-- Safe to run: everything happens in one transaction.
-- If the users table already has people in it, adding the NOT NULL
-- columns fails, the whole thing is undone, and no data is lost.
-- Running it again after it worked does nothing.

BEGIN;

-- remove the old GitHub columns
ALTER TABLE users DROP COLUMN IF EXISTS github_id;
ALTER TABLE users DROP COLUMN IF EXISTS username;
ALTER TABLE users DROP COLUMN IF EXISTS avatar_url;

-- add the email and password columns
ALTER TABLE users ADD COLUMN IF NOT EXISTS email TEXT NOT NULL UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT NOT NULL;

COMMIT;
