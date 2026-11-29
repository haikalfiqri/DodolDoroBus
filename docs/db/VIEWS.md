# Views

A **view** is a saved `SELECT` with a name. It stores no data; every time you read it, PostgreSQL runs the query underneath,
so it is always up to date. We use views so the same report logic is written **once** instead of copied into several places.

Defined in `db/migrations/006_views.sql`.

| View | One row per | Columns | Used by |
|---|---|---|---|
| `v_question_accuracy` | Question that was answered at least once | `question_id, category_id, prompt, answered, correct, accuracy` | Admin dashboard "가장 많이 틀리는 문제", SQL lab "hardest" |
| `v_category_accuracy` | DIMC category | `category_id, name_ko, approved_questions, answered, accuracy` | Admin dashboard "분야별", SQL lab "accuracy_cat" |
| `v_student_progress` | Student (not admins) | `student_id, username, nickname, cells, stages_cleared, total_stars, pets, best_pet_level, created_at` | Admin dashboard student list |

## Example

```sql
-- the 5 hardest questions
SELECT prompt, answered, accuracy
FROM v_question_accuracy
WHERE answered >= 2
ORDER BY accuracy, answered DESC
LIMIT 5;
```

Before the view, the same query needed a `JOIN` + `GROUP BY` + `avg()` written out in full, in two different files.

## Notes

- **Same results as before.** When we switched the admin dashboard to the views, we compared the old queries and the new views
  on the same data: identical rows.
- **`v_student_progress` uses subqueries, not joins.** Joining `pets` and `stage_progress` together would multiply rows
  (3 pets × 5 stages = 15 rows per student) and give wrong counts. One subquery per number avoids that.
- **Views use the indexes.** A view is just a query, so the indexes from `005_indexes.sql` speed it up too.
