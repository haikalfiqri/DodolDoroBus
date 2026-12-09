# Triggers: rules the database keeps by itself

A **trigger** is a function that PostgreSQL runs automatically when a row is inserted, updated or deleted.
We use triggers for the 하트 (hearts) currency, so that its most important rule is kept **by the database**,
not by our server code: *a student's hearts always equal the sum of their heart history.*

Defined in `db/migrations/017_hearts.sql`.

## Why hearts are different from cells

| | Cells (셀) | Hearts (하트) |
|---|---|---|
| Earned by | Rewards in the mailbox | Correct answers (+1, max 20 a day), 5 as a welcome gift |
| Spent on | Shop items, hints | Feeding pets (3 hearts) |
| Balance kept by | Server code: `changeCells()` updates `students.cells` and inserts into `cell_ledger` in one transaction | **The database**: triggers on `heart_ledger` and `students` |
| What if someone runs SQL by hand? | `UPDATE students SET cells = 999` works, and the ledger is now wrong (our SQL lab check would catch it) | `UPDATE students SET hearts = 999` is **refused** |

The cell design is a normal, correct transaction. The heart design goes one step further and moves the rule into the database,
so it holds even for code we haven't written yet or for someone typing in the database console.
(DORO's review asked for feeding not to cost cells; we used the new currency to show both approaches.)

## The 3 triggers

```
INSERT INTO heart_ledger (student_id, delta, reason) VALUES (7, -3, 'FEED')
        │
        ▼  heart_ledger_apply  (BEFORE INSERT on heart_ledger)
UPDATE students SET hearts = hearts - 3 WHERE id = 7  RETURNING hearts → NEW.balance
        │                          │
        │                          ▼  students_hearts_guard  (BEFORE UPDATE OF hearts on students)
        │                     called from another trigger (depth 2) → allowed
        │                          │
        │                          ▼  CHECK (hearts >= 0)  → not enough hearts = error, nothing is saved
        ▼
ledger row saved with balance = hearts after the change
```

| Trigger | On | What it does |
|---|---|---|
| `heart_ledger_apply` | `BEFORE INSERT` on `heart_ledger` | Adds the row's `delta` to `students.hearts` and writes the new balance into the row (`balance`). Same statement, so same transaction |
| `students_hearts_guard` | `BEFORE UPDATE OF hearts` on `students` | Refuses any change to `hearts` that does not come from `heart_ledger_apply`. It checks `pg_trigger_depth()`: a direct `UPDATE` runs at depth 1 (refused), the one inside the ledger trigger at depth 2 (allowed) |
| `heart_ledger_no_update` | `BEFORE UPDATE` on `heart_ledger` | The ledger is history: rows can be added, never edited. To correct a mistake, insert a new row |

Together with `CHECK (hearts >= 0)` on `students`, this means:

- **No overspending, even with two requests at the same time.** Both inserts update the same `students` row; the second waits for the first's row lock, then sees the new balance. If it would go below 0, the `CHECK` fails and its whole transaction is rolled back.
- **No way to change hearts without leaving a history row.**
- **History can't be rewritten.**

## How the server uses it

The server never updates `students.hearts`. It only inserts a ledger row (`changeHearts()` in `server/game.ts`):

```sql
INSERT INTO heart_ledger (student_id, delta, reason, ref) VALUES ($1, $2, $3, $4) RETURNING balance;
```

## Proof (in `npm test`, also run by CI on every PR)

```
▶ hearts (하트): earned by correct answers, spent on feeding, balance kept by DB triggers
  ✔ hearts = 5 welcome + 20 correct answers (daily max 20) → 25
  ✔ feeding cost 3 hearts (25 → 22)
  ✔ feeding did not cost any cells
  ✔ heart_ledger sum (22) == balance (22)
  ✔ trigger: direct UPDATE of students.hearts is refused
  ✔ trigger + CHECK: spending more hearts than you have is refused
  ✔ trigger: ledger rows cannot be edited (append-only)
  ✔ balance unchanged after the refused attempts
  ✔ trigger: a ledger row updates the balance and returns it
```

In the admin page, the SQL lab has **"하트 잔액 = 내역 합계? (트리거)"** (0 rows = every balance matches) and
**"데이터베이스 트리거 목록"** (reads the triggers from `information_schema.triggers`).

## Try it yourself (on your own database branch)

```sql
UPDATE students SET hearts = 999 WHERE username = 'student2';
-- ERROR: hearts can only change by inserting into heart_ledger

INSERT INTO heart_ledger (student_id, delta, reason)
SELECT id, 2, 'ADMIN' FROM students WHERE username = 'student2' RETURNING balance;
-- balance = old hearts + 2, and students.hearts changed with it
```

## Clover (클로버) uses the same design

The pet farm (`db/migrations/019_farm.sql`) added a third currency, 클로버, earned by pets resting in the pasture and spent on seeds
and farm upgrades. It reuses the hearts design exactly, so there is one pattern to explain, not two:

| Hearts | Clover | What it does |
|---|---|---|
| `heart_ledger_apply` | `clover_ledger_apply` | Inserting a ledger row changes the balance and writes it back into the row |
| `students_hearts_guard` | `students_clover_guard` | A direct `UPDATE` of the balance is refused |
| `heart_ledger_no_update` | `clover_ledger_no_update` | Ledger rows can't be edited |
| `CHECK (hearts >= 0)` | `CHECK (clover >= 0)` | No overspending |

So the database now has **6 triggers**: 3 per currency.

## Trade-offs (be ready to explain)

- **Logic in two places.** Game rules (how many hearts per answer) live in the server; the balance rule lives in the database. We put only the rule that must *never* break in the database.
- **Harder to debug.** A trigger runs invisibly; that's why every one is listed in this file and in the SQL lab.
- **Deleting a student** still works: `ON DELETE CASCADE` removes their ledger rows (deleting rows is not blocked, only editing them).
