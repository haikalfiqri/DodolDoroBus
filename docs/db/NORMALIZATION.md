# Normalization

How our PostgreSQL schema is normalized, table by table, and the few places we break the rules on purpose.
All tables are defined in the numbered files in `db/migrations/` (`001_init.sql` onwards).

## The rules in one line each

| Form | Rule | In plain words |
|---|---|---|
| **1NF** | Every column holds one value; every row is unique (has a primary key) | No lists inside a cell, no duplicate rows |
| **2NF** | 1NF + every non-key column depends on the **whole** primary key | Matters for tables with a composite key: no column depends on only part of it |
| **3NF** | 2NF + no non-key column depends on **another non-key column** | Each fact is stored in exactly one place |

Why we care: a design that is not normalized gets **update anomalies** (change a fact in one row, forget another copy),
**insert anomalies** (can't store a fact until something else exists) and **delete anomalies** (deleting one thing loses another fact).

## How the schema is split

We have 37 tables in 8 groups (plus `schema_migrations`, the log of which migration files have run). Each group is a different kind of data:

| Group | Tables | Changes how often |
|---|---|---|
| Content (game data) | `question_categories`, `mission_types`, `rarities`, `story_chapters`, `chapter_first_clear_eggs`, `story_stages`, `stage_dialogue`, `egg_drop_rates`, `skills`, `pet_species`, `shop_items`, `game_config` | Seeded from `content/`, edited by admins |
| Questions | `questions`, `question_reports` | Admins add and approve |
| Players | `students`, `pets`, `eggs`, `stage_progress`, `friendships` | Every play session |
| Battles | `battles`, `battle_turns` | Every answer |
| Economy | `reward_mail`, `cell_ledger`, `heart_ledger`, `student_items`, `student_daily_limits` | Every reward / correct answer |
| Weekly trial + quests | `weekly_trials`, `trial_runs`, `student_quests`, `quest_stamps` | Daily / weekly |
| Pet farm | `farms`, `farm_pets`, `farm_plots`, `farm_food`, `clover_ledger` | Every farm visit |
| Translations | `translations`, `keyword_translations` | Seeded once (English version of the game) |

## Normalization in action: 4 examples

**1. Pets don't copy their species.**
A pet only stores `species_id`. The species' rarity, type, Korean name and signature skill live once in `pet_species`.
If we stored "rarity" on every pet, changing a species' rarity would mean updating thousands of pet rows (update anomaly).
Functional dependency: `species_id → rarity_id, type_id, name_ko, signature_skill_id`, so those columns belong in `pet_species`, not `pets`.

**2. Hatching rules live with the rarity, not the egg.**
How many correct answers an egg needs to hatch depends only on its rarity (`rarity_id → hatch_correct_needed`).
So it is a column of `rarities`, and `eggs` only stores `rarity_id`. An admin can rebalance all rare eggs by changing one row.

**3. Composite keys are only used when the whole key is needed (2NF).**
`stage_progress (student_id, stage_id)`: `best_stars`, `clears`, `best_score` describe *this student on this stage*. None of them depends on only the student or only the stage.
The same is true for `student_items (student_id, item_id) → qty`, `egg_drop_rates (chapter_id, slot, rarity_id) → percent`,
`student_daily_limits (student_id, day) → rewarded_battles, cells_earned` and `stage_dialogue (stage_id, moment, seq) → speaker, text`.

**4. Lookup tables instead of repeated text.**
DIMC categories, mission types and rarities are their own tables with a primary key. Other tables reference them with a
foreign key, so a typo like `'compting'` is impossible: the database rejects it.

## Table by table

| Table | Primary key | Main dependencies | Form |
|---|---|---|---|
| `question_categories` | `id` | `id → name_ko` | 3NF |
| `mission_types` | `id` | `id → name_ko, time_s` | 3NF |
| `rarities` | `id` (`ord` also unique) | `id → ord, egg_name_ko, colour, hatch_correct_needed` | 3NF |
| `story_chapters` | `id` | `id → ord, name_ko, status, boss_mythic_percent` | 3NF |
| `chapter_first_clear_eggs` | `(chapter_id, slot)` | `(chapter_id, slot) → rarity_id` | 3NF |
| `story_stages` | `id` (`(chapter_id, ord)` also unique) | `id → name_ko, gauge, max_rounds, difficulty, ...` | 3NF except 2 array columns (see exceptions) |
| `stage_dialogue` | `(stage_id, moment, seq)` | `→ speaker, text` | 3NF |
| `egg_drop_rates` | `(chapter_id, slot, rarity_id)` | `→ percent` | 3NF |
| `skills` | `id` | `id → name_ko, category_id, kind` | 3NF |
| `pet_species` | `id` | `id → rarity_id, name_ko, type_id, signature_skill_id, passive` | 3NF |
| `shop_items` | `id` | `id → name_ko, kind, price, effect` | 3NF |
| `game_config` | `key` | `key → value` | 3NF (key/value store) |
| `questions` | `id` | `id → category_id, difficulty, mission_type_id, prompt, payload, answer, status, ...` | 3NF (`payload`/`answer` are jsonb, see exceptions) |
| `question_reports` | `id` | `id → question_id, student_id, reason, resolved` | 3NF |
| `students` | `id` (`username`, `friend_code` unique) | `id → username, nickname, password_hash, role, cells, hearts, clover, ...` | 3NF except `cells`, `hearts`, `clover` and `unlocks` (see exceptions) |
| `pets` | `id` | `id → student_id, species_id, nickname, level, xp, is_partner, ...` | 3NF |
| `eggs` | `id` | `id → student_id, rarity_id, source, warmth, nest_slot, hatched_at, ...` | 3NF |
| `stage_progress` | `(student_id, stage_id)` | `→ best_stars, clears, best_score, best_battle_id` | 3NF |
| `friendships` | `(student_id, friend_id)` | no other facts | 3NF (pure link table) |
| `battles` | `id` (uuid) | `id → student_id, stage_id, pet_id, phase, round, energy, ...` | 3NF except `student_id` and `used` (see exceptions) |
| `battle_turns` | `id` (`(battle_id, turn_no)` also unique) | `id → battle_id, question_id, is_correct, effect, ...` | 3NF except `student_id`, `category_id` (see exceptions) |
| `reward_mail` | `id` | `id → student_id, title, amount, claimed_at` | 3NF |
| `cell_ledger` | `id` | `id → student_id, delta, reason, balance` | 3NF except `balance` (see exceptions) |
| `heart_ledger` | `id` | `id → student_id, delta, reason, ref, balance` | 3NF except `balance` (see exceptions; kept by a trigger) |
| `student_items` | `(student_id, item_id)` | `→ qty` | 3NF |
| `student_daily_limits` | `(student_id, day)` | `→ rewarded_battles, cells_earned, first_clear_bonus` | 3NF |
| `weekly_trials` | `week_start` | `→ question_ids` | 1NF exception (array) |
| `trial_runs` | `id` | `id → student_id, week_start, idx, correct, score, ...` | 3NF |
| `student_quests` | `(student_id, day, quest_id)` | `→ target, claimed_at` | 3NF |
| `quest_stamps` | `(student_id, week_start)` | `→ stamps, egg_given` | 3NF |
| `clover_ledger` | `id` | `id → student_id, delta, reason, ref, balance` | 3NF except `balance` (see exceptions; kept by a trigger) |
| `farms` | `student_id` (one farm per student) | `student_id → pasture_slots, plots, basket_cap, banked, banked_at, rain_on` | 3NF except `banked` (see exceptions) |
| `farm_pets` | `pet_id` (a pet rests in at most one pasture) | `pet_id → student_id, since` | 3NF except `student_id` (see exceptions) |
| `farm_plots` | `(student_id, idx)` | `→ crop_id, days_grown, last_watered_on, planted_at` | 3NF (`crop_id` has no foreign key, see exceptions) |
| `farm_food` | `(student_id, crop_id)` | `→ qty` | 3NF (`crop_id` has no foreign key, see exceptions) |
| `translations` | `(lang, source)` | `→ target` | 3NF (keyed by the Korean text, see exceptions) |
| `keyword_translations` | `prompt_ko` | `→ answers, tiles` | 3NF (keyed by the Korean text, see exceptions) |

## Deliberate exceptions (denormalization) and why

A real system sometimes stores a value twice on purpose, for speed or for history. The rule we follow:
**every copy has one "source of truth", and the copy is updated in the same transaction as the source.**

| Where | What is "extra" | Why we keep it | How it stays correct |
|---|---|---|---|
| `students.cells` | The balance can be computed as `SUM(cell_ledger.delta)` | Shown on every page; summing the whole history each time would get slower forever | `changeCells()` in `server/game.ts` updates `students.cells` **and** inserts the `cell_ledger` row in one transaction. SQL lab check **"셀 잔액 = 내역 합계?"** proves they match (0 rows = OK) |
| `cell_ledger.balance` | Running balance after each row | Lets the history screen show "balance after" without a window function | Written from the same `UPDATE ... RETURNING cells` |
| `students.hearts`, `heart_ledger.balance` | Same idea as cells: the balance can be computed as `SUM(heart_ledger.delta)` | Shown on every page | **Kept by the database itself**: a trigger applies every `heart_ledger` row to `students.hearts`, another trigger refuses direct updates, `CHECK (hearts >= 0)` refuses overspending. See `TRIGGERS.md` |
| `students.clover`, `clover_ledger.balance` | Same as hearts: the balance can be computed as `SUM(clover_ledger.delta)` | Shown on the farm page | **Kept by the database** with the same 3 triggers as hearts (`019_farm.sql`, see `TRIGGERS.md`) |
| `farm_pets.student_id` | Could be found through `pet_id → pets.student_id` | The farm page lists "my resting pets"; with the column it is one indexed lookup, and the foreign key to `farms` makes sure the farm exists | Set when the pet joins the pasture; the server only adds the student's own pets |
| `farms.banked`, `farms.banked_at` | Clover earned so far could be recomputed from each pet's `since` | Pets join and leave at different times, so recomputing would need the whole join/leave history. Instead the running total is "banked" whenever the pasture changes | Updated in the same transaction as the pet joining or leaving, with the farm row locked (`SELECT ... FOR UPDATE`) |
| `farm_plots.crop_id`, `farm_food.crop_id` | A text id with **no foreign key** | The 5 crops (days to grow, price, XP) are game-balance numbers kept in `FARM` in `server/farm.ts`, next to the rules that use them | The server checks the id before inserting. **Trade-off:** the database itself can't reject an unknown crop. The fully normalized version is a `crops` table seeded like `shop_items`, with foreign keys from both tables |
| `translations.source`, `keyword_translations.prompt_ko` | Keyed by the Korean **text**, not by the id of the row it translates | One table can translate anything shown in the game (names, dialogue, questions, server messages) without one translation table per content table | The content is seeded and stable. **Trade-off:** if an admin edits a question's Korean text, its English row no longer matches and the game shows the Korean instead (a missing row falls back to Korean, nothing breaks). The stricter design is a key of `(table, row id, lang)` |
| `battle_turns.category_id` | Could be looked up through `question_id → questions.category_id` | **History snapshot**: if an admin moves a question to another category later, past answers still count for the category they were asked in. Also makes per-category reports one table scan | Written once when the answer is saved, never updated |
| `battle_turns.student_id`, `battles.student_id` | Could be found through `battle_id → battles → student` / `pet_id → pets → student` | The most common filter is "this student's answers"; with the column it is one indexed lookup instead of a join | Set when the row is created; a battle never changes owner |
| Array columns: `students.unlocks`, `battles.used`, `battles.ghost_questions`, `weekly_trials.question_ids`, `story_stages.categories`, `story_stages.mission_types` | A list in one cell breaks 1NF | Short lists that are always read and written as a whole, and order matters (e.g. the 8 trial questions in order). A child table would add a join for no benefit | Values are checked by the server code. **Trade-off:** no foreign key inside an array, so the database itself can't reject an unknown category id there. The fully normalized version would be a link table, e.g. `weekly_trial_questions (week_start, pos, question_id)` |
| `questions.payload`, `questions.answer` (jsonb) | Structured value in one column | The shape depends on the mission type (4 choices, O/X, an order, a pixel grid...). One jsonb column per question is simpler than 7 different tables | Treated as one value: never searched inside, only read whole |

## Integrity: rules the database enforces itself

Normalization stores each fact once; constraints make sure the facts are valid. Examples:

- **Primary + foreign keys** on every table: a pet can't point to a species or student that doesn't exist.
- **`CHECK`**: `cells >= 0`, `level BETWEEN 1 AND 10`, `percent BETWEEN 0 AND 100`, `difficulty IN ('easy','normal','hard')`, `student_id <> friend_id`...
- **Partial unique indexes** for business rules:
  - `pets_one_partner`: at most **one partner pet** per student (`UNIQUE (student_id) WHERE is_partner`)
  - `eggs_one_per_slot`: at most **one unhatched egg per nest slot**
- **`ON DELETE CASCADE`** from `students`: deleting a student removes their pets, battles, mail... no orphan rows (no delete anomaly).

## Likely questions

- **"Is the whole database in 3NF?"** The core design is, yes. The exceptions in the table above are deliberate, each with one source of truth, and we can explain each one.
- **"Why not compute cells from the ledger every time?"** Speed: it's read on every page. We keep both and prove they match with a query.
- **"Why is `category_id` in `battle_turns` if it's in `questions`?"** It's a snapshot of the answer at that moment, so history doesn't change when a question is edited.
- **"Why are the translations keyed by the Korean text?"** One small table covers every kind of text in the game. The cost: editing the Korean text breaks the link, and the game falls back to Korean. With more time we would key it by `(table, row id, lang)`.
- **"Why do crops have no table?"** Their numbers are game balance, kept next to the farm rules in the server. It is the one place without a foreign key; a `crops` table would fix it.
- **"What would you change with more time?"** Replace the array columns in `story_stages` with link tables, add a `crops` table, and key translations by row id, so the database can enforce all of those with foreign keys.
