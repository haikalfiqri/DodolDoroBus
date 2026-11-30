-- 015: eggs handed out from the admin page (student tools) get their own source, so they never count as story/quest eggs.
ALTER TABLE eggs DROP CONSTRAINT IF EXISTS eggs_source_check;
ALTER TABLE eggs ADD  CONSTRAINT eggs_source_check
  CHECK (source IN ('STARTER','STORY','REPLAY','QUEST','ACHIEVEMENT','PITY','ADMIN'));
