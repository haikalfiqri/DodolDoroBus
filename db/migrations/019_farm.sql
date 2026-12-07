-- 019: 펫 농장 (pet farm). Pets that rest in the 목장 (pasture) earn 클로버 (clover); clover buys seeds and farm
-- upgrades; seeds watered once a day grow into food that feeds pets. Rules live in server/farm.ts.
--
-- CLOVER BALANCE IS KEPT BY THE DATABASE, exactly like hearts (017_hearts.sql, docs/db/TRIGGERS.md):
--   * the only way to change clover is to INSERT a row into clover_ledger
--   * a trigger applies the row to students.clover and writes the new balance back into the row
--   * a second trigger refuses any direct UPDATE of students.clover
--   * CHECK (clover >= 0) refuses overspending; ledger rows can't be edited afterwards

ALTER TABLE students ADD COLUMN clover int NOT NULL DEFAULT 0 CHECK (clover >= 0);

CREATE TABLE clover_ledger (
  id         bigserial PRIMARY KEY,
  student_id int  NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  delta      int  NOT NULL CHECK (delta <> 0),
  reason     text NOT NULL CHECK (reason IN ('WELCOME', 'GRAZE', 'SEED', 'EXPAND', 'ADMIN')),
  ref        text,                                   -- e.g. seed id or upgrade id
  balance    int  NOT NULL DEFAULT 0,                -- filled in by the trigger: clover after this row
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX clover_ledger_student_idx ON clover_ledger (student_id, id DESC);

CREATE FUNCTION clover_ledger_apply() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE students SET clover = clover + NEW.delta WHERE id = NEW.student_id
  RETURNING clover INTO NEW.balance;            -- CHECK (clover >= 0) raises here if this would overspend
  IF NOT FOUND THEN
    RAISE EXCEPTION 'student % does not exist', NEW.student_id;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER clover_ledger_apply BEFORE INSERT ON clover_ledger
  FOR EACH ROW EXECUTE FUNCTION clover_ledger_apply();

CREATE FUNCTION students_clover_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.clover IS DISTINCT FROM OLD.clover AND pg_trigger_depth() < 2 THEN
    RAISE EXCEPTION 'clover can only change by inserting into clover_ledger';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER students_clover_guard BEFORE UPDATE OF clover ON students
  FOR EACH ROW EXECUTE FUNCTION students_clover_guard();

CREATE FUNCTION clover_ledger_no_update() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'clover_ledger is append-only (add a new row instead)';
END $$;
CREATE TRIGGER clover_ledger_no_update BEFORE UPDATE ON clover_ledger
  FOR EACH ROW EXECUTE FUNCTION clover_ledger_no_update();

-- one farm per student, made on the first visit
CREATE TABLE farms (
  student_id     int PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
  pasture_slots  int NOT NULL DEFAULT 4  CHECK (pasture_slots BETWEEN 1 AND 8),
  plots          int NOT NULL DEFAULT 6  CHECK (plots BETWEEN 1 AND 12),
  basket_cap     int NOT NULL DEFAULT 48 CHECK (basket_cap > 0),
  -- clover the pasture has made but the student has not collected yet:
  -- basket = min(basket_cap, banked + earned since banked_at). Banked whenever a pet joins or leaves.
  banked         numeric(8,2) NOT NULL DEFAULT 0 CHECK (banked >= 0),
  banked_at      timestamptz NOT NULL DEFAULT now(),
  rain_on        date,                               -- the KST day the 단비 (rain) was last used
  created_at     timestamptz NOT NULL DEFAULT now()
);

-- pets resting in the pasture (never the battle partner)
CREATE TABLE farm_pets (
  pet_id      int PRIMARY KEY REFERENCES pets(id) ON DELETE CASCADE,
  student_id  int NOT NULL REFERENCES farms(student_id) ON DELETE CASCADE,
  since       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX farm_pets_student_idx ON farm_pets (student_id);

-- garden plots: a plot row exists only while something grows in it
CREATE TABLE farm_plots (
  student_id      int  NOT NULL REFERENCES farms(student_id) ON DELETE CASCADE,
  idx             int  NOT NULL CHECK (idx BETWEEN 0 AND 11),
  crop_id         text NOT NULL,
  days_grown      int  NOT NULL DEFAULT 0 CHECK (days_grown >= 0),   -- +1 for each day it was watered
  last_watered_on date,                                               -- KST day; one watering a day counts
  planted_at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, idx)
);

-- harvested food waiting to be fed
CREATE TABLE farm_food (
  student_id int  NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  crop_id    text NOT NULL,
  qty        int  NOT NULL DEFAULT 0 CHECK (qty >= 0),
  PRIMARY KEY (student_id, crop_id)
);

-- the farm opens after Chapter 1 stage 4 (server/battle.ts UNLOCKS); students already past it get it now
UPDATE students s SET unlocks = array_append(s.unlocks, 'farm')
WHERE NOT ('farm' = ANY (s.unlocks))
  AND EXISTS (SELECT 1 FROM stage_progress p WHERE p.student_id = s.id AND p.stage_id = 'c1s4');
