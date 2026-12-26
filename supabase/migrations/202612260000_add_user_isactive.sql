-- Adds IsActive flag to Users. Defaults to true so all existing rows
-- start active. Idempotent — safe to re-run (ran manually in Supabase
-- SQL editor during the admin-users branch).
ALTER TABLE "Users" ADD COLUMN IF NOT EXISTS "IsActive" boolean NOT NULL DEFAULT true;
