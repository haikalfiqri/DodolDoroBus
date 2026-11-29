-- Views: saved queries with a name. The admin dashboard and the SQL lab read these instead of
-- repeating the same GROUP BY in several places. A view stores no data, so it is always up to date.
-- See docs/db/VIEWS.md.

-- How well each question is answered (only questions that were answered at least once).
CREATE OR REPLACE VIEW v_question_accuracy AS
SELECT q.id                                    AS question_id,
       q.category_id,
       q.prompt,
       count(*)::int                           AS answered,
       count(*) FILTER (WHERE t.is_correct)::int AS correct,
       round(100.0 * avg(t.is_correct::int))::int AS accuracy
FROM battle_turns t
JOIN questions q ON q.id = t.question_id
GROUP BY q.id;

-- Accuracy per DIMC category (every category, even with no answers yet).
CREATE OR REPLACE VIEW v_category_accuracy AS
SELECT c.id                                    AS category_id,
       c.name_ko,
       (SELECT count(*) FROM questions q WHERE q.category_id = c.id AND q.status = 'approved')::int AS approved_questions,
       count(t.id)::int                        AS answered,
       COALESCE(round(100.0 * avg(t.is_correct::int))::int, 0) AS accuracy
FROM question_categories c
LEFT JOIN battle_turns t ON t.category_id = c.id
GROUP BY c.id, c.name_ko;

-- One row per student: how far they got. Each part is its own subquery so the joins
-- don't multiply rows (a student with 3 pets and 5 stages would otherwise count 15 of each).
CREATE OR REPLACE VIEW v_student_progress AS
SELECT s.id                                    AS student_id,
       s.username,
       s.nickname,
       s.cells,
       (SELECT count(*) FROM stage_progress sp WHERE sp.student_id = s.id)::int                     AS stages_cleared,
       (SELECT COALESCE(sum(sp.best_stars), 0) FROM stage_progress sp WHERE sp.student_id = s.id)::int AS total_stars,
       (SELECT count(*) FROM pets p WHERE p.student_id = s.id)::int                                  AS pets,
       (SELECT max(p.level) FROM pets p WHERE p.student_id = s.id)                                   AS best_pet_level,
       s.created_at
FROM students s
WHERE s.role = 'STUDENT';
