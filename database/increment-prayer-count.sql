-- Atomic increment for prayer_count to eliminate read-modify-write race condition.
-- Run once in Supabase SQL Editor.

CREATE OR REPLACE FUNCTION increment_prayer_count(prayer_id TEXT)
RETURNS void LANGUAGE sql SECURITY DEFINER AS $$
  UPDATE prayer_requests
  SET prayer_count = prayer_count + 1
  WHERE id = prayer_id;
$$;
