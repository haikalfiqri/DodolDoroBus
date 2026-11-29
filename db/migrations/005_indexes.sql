-- Indexes for the queries the game and the admin page run most.
-- Each one is backed by a measured before/after in docs/db/INDEXES.md (run: npm run bench:indexes).
-- IF NOT EXISTS so the benchmark script can drop and re-create them safely.

-- Admin question list: accuracy + times answered for EVERY question (2 lookups per question).
-- INCLUDE (is_correct) lets Postgres answer from the index alone (index-only scan), no table visit.
CREATE INDEX IF NOT EXISTS battle_turns_question_idx ON battle_turns (question_id) INCLUDE (is_correct);

-- Admin dashboard + 보이드 리포트: accuracy per DIMC category.
CREATE INDEX IF NOT EXISTS battle_turns_category_idx ON battle_turns (category_id) INCLUDE (is_correct);

-- "My cell history" (newest first). cell_ledger only grows, so without this every student scans everyone's history.
CREATE INDEX IF NOT EXISTS cell_ledger_student_idx ON cell_ledger (student_id, id DESC);

-- Egg box / nest: every screen with eggs asks for one student's unhatched eggs.
-- Partial index: hatched eggs (the big majority over time) are not in the index at all.
CREATE INDEX IF NOT EXISTS eggs_unhatched_idx ON eggs (student_id, nest_slot) WHERE hatched_at IS NULL;

-- Unread mail badge on every page load: count of a student's unclaimed mail.
CREATE INDEX IF NOT EXISTS reward_mail_unclaimed_idx ON reward_mail (student_id) WHERE claimed_at IS NULL;
