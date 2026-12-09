# Database docs

Everything about how our PostgreSQL database is designed, and the proof for the presentation.

| File | What it shows |
|---|---|
| `NORMALIZATION.md` | All 37 tables, their keys, why the design is in 3NF, and the places we denormalize on purpose |
| `INDEXES.md` | Which indexes we added, and before/after `EXPLAIN ANALYZE` timings |
| `VIEWS.md` | The views used by the admin page and reports |
| `TRIGGERS.md` | The 하트 (hearts) and 클로버 (clover) currencies: triggers make the database itself keep `balance = SUM(ledger)` |
| `../erd/erd_core.png` | ERD of the core tables (for slides) |
| `../erd/erd.png` | ERD of all 37 tables (`node scripts/erd.mjs`, see the top of that file) |

## Where the design lives

- Tables, keys and constraints: `db/migrations/*.sql` (applied in order by `db/migrate.mjs`)
- New change = new numbered file (`005_...sql`). Never edit an old migration.

## Key ideas to explain

1. **Normalization** – each fact is stored once (e.g. species stats live in `species`, not copied into every pet).
2. **Integrity** – primary keys, foreign keys, `CHECK` and partial `UNIQUE` constraints stop bad data at the database.
3. **Transactions** – stage clear, mail claim and hatching are each one transaction, so they can't half-happen or happen twice (`npm run demo:race`).
4. **Indexes for performance** – the queries the game runs most are backed by indexes (see `INDEXES.md`).
5. **Triggers** – for hearts and clover, the database itself keeps the balance equal to the history and refuses direct edits (see `TRIGGERS.md`).
