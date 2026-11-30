-- Relabel 2 questions from normal to easy (question review, Asyraf, 2026-11-30).
--   q49   the prompt says "버그" and the answer is 디버깅; the other choices are unrelated
--   q119  two of the wrong choices (욕하기, giving out your address) are obviously wrong
-- Content is unchanged. On a new database this updates nothing, and the seed inserts the new labels
-- from questions/questions.json.

UPDATE questions SET difficulty = 'easy', updated_at = now()
WHERE id IN ('q49', 'q119');
