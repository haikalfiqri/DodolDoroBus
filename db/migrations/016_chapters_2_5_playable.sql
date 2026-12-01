-- Chapters 2-5 become playable (placeholder stages until the team designs them).
-- The seeder only INSERTS content rows, so chapters that already exist as 'planned'
-- in a live database need this UPDATE. The new stages c2s1..c5s7 are new ids,
-- so `npm run build` (db/migrate.mjs) inserts them from content/stages.json.
UPDATE story_chapters SET status = 'playable' WHERE id BETWEEN 2 AND 5;
