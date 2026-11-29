# Indexes for performance

An index is like the index at the back of a book: instead of reading every page (a **Seq Scan**, every row of the table),
PostgreSQL jumps straight to the rows it needs. All our indexes are **B-tree** indexes (PostgreSQL's default).

## Measured result

`npm run bench:indexes -- --yes` fills a test database with fake data, runs the busiest queries **without** and **with**
the indexes from `db/migrations/005_indexes.sql` (`EXPLAIN ANALYZE`, median of 5 runs) and prints this table:

**Data: 300,000 answers · 40,000 cell history rows · 20,000 eggs · 20,000 mails (2,000 fake students)**

| Query | Without index | With index | Faster | Plan without → with |
|---|---:|---:|---:|---|
| Admin question list (accuracy per question) | 3718.0 ms | 143.3 ms | **26×** | Seq Scan → Index Only Scan (`battle_turns_question_idx`) |
| Accuracy per DIMC category | 105.6 ms | 56.7 ms | 2× | Seq Scan → Bitmap Heap Scan (`battle_turns_category_idx`) |
| A student's cell history (newest 30) | 1.6 ms | 0.06 ms | **27×** | Seq Scan → Bitmap Heap Scan (`cell_ledger_student_idx`) |
| A student's unhatched eggs | 1.0 ms | 0.01 ms | **94×** | Seq Scan → Bitmap Heap Scan (`eggs_unhatched_idx`) |
| Unread mail badge | 0.02 ms | 0.01 ms | 2× | Bitmap Heap Scan (`reward_mail_student_idx`) → Bitmap Heap Scan (`reward_mail_unclaimed_idx`) |

Measured on a local PostgreSQL 16. Exact numbers change per machine and per run; the **plan change** (Seq Scan → Index Scan) is the part that matters.
Run it on your own Neon branch to get numbers for the slides. It removes its fake data at the end.

**Why the speed-up grows with data:** without an index the time grows with the size of the whole table (every student's rows).
With an index it grows with *one student's* rows, so it stays fast even when the game has many more players.

## The indexes in `005_indexes.sql`

| Index | Kind | For which query |
|---|---|---|
| `battle_turns_question_idx (question_id) INCLUDE (is_correct)` | **Covering** index | Admin question list: accuracy + times answered for every question. `INCLUDE` puts `is_correct` inside the index, so Postgres never visits the table (**Index Only Scan**) |
| `battle_turns_category_idx (category_id) INCLUDE (is_correct)` | Covering index | Accuracy per DIMC category (admin dashboard, 보이드 리포트) |
| `cell_ledger_student_idx (student_id, id DESC)` | **Composite** index | "My cell history, newest first". The order `id DESC` matches the `ORDER BY`, so no sort is needed |
| `eggs_unhatched_idx (student_id, nest_slot) WHERE hatched_at IS NULL` | **Partial** index | Egg box and nest. Hatched eggs (most eggs, over time) are not in the index at all, so it stays small |
| `reward_mail_unclaimed_idx (student_id) WHERE claimed_at IS NULL` | Partial index | Unread mail badge, asked on every page load |

## Indexes that already existed (001–004)

| Index | Why |
|---|---|
| Every `PRIMARY KEY` and `UNIQUE` | Postgres makes these automatically: login by `username`, `friend_code` lookup, `(battle_id, turn_no)` |
| `questions_pick_idx (category_id, mission_type_id) WHERE status = 'approved'` | Picking the next battle question: only approved questions are indexed |
| `battle_turns_student_idx (student_id, created_at DESC)` | "Questions this student saw recently" (so questions don't repeat) and daily quest progress |
| `battles_student_idx (student_id, started_at DESC)` | A student's recent battles |
| `pets_student_idx (student_id)` | A student's pets |
| `pets_one_partner (student_id) WHERE is_partner` (unique) | Business rule: max one partner pet. An index used as a **rule**, not for speed |
| `eggs_one_per_slot (student_id, nest_slot) WHERE ...` (unique) | Business rule: one unhatched egg per nest slot |
| `reward_mail_student_idx (student_id, created_at DESC)` | Mailbox list, newest first |
| `trial_runs_week_idx (week_start, score DESC) WHERE finished_at IS NOT NULL` | Weekly Trial ranking |

## Honest notes

- **Two results are only 2× faster.** The category query still has to read every answer of that category (about 75,000 rows each),
  the index just makes reading them cheaper. The mail badge already had a usable index (`reward_mail_student_idx`), so the new partial one only trims it.
- **Indexes are not free.** Every `INSERT` into `battle_turns` now also updates 3 indexes, and they use disk space.
  We only index columns that the app actually filters or sorts by, and we use partial indexes where most rows are never searched.
- **How to check a plan yourself:** put `EXPLAIN ANALYZE` in front of any query (e.g. in the Neon SQL editor) and look for `Seq Scan` vs `Index Scan`.
