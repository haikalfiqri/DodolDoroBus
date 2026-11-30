-- Hide the 11 duplicate questions from the question review (Asyraf, 2026-11-30).
-- Each repeats the idea of a question that stays (in brackets). They are hidden, not deleted, so old battle
-- records and ghost challenges that point to them still work, and the admin page can bring one back.
--   q8 (q7), q106 (q7), q2 (q109), q129 (q18), q115 (q24), q123 (q21), q107 (q3), q137 (q41), q136 (q36), q52 (q47), q151 (q47)
-- The 11 new questions q160-q170 replace them in the same categories. They need no migration: the seed inserts
-- new ids on every database. On a new database this updates nothing, and the seed inserts the duplicates
-- already hidden from questions/questions.json.

UPDATE questions SET status = 'hidden', updated_at = now()
WHERE id IN ('q8', 'q106', 'q2', 'q129', 'q115', 'q123', 'q107', 'q137', 'q136', 'q52', 'q151');
