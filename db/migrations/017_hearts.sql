-- 017: 하트 (hearts), a second currency used to feed pets (DORO review: "feeding should not cost cells").
-- Students earn 1 heart per correct answer (max 20 a day) and feeding costs 3 hearts.
--
-- Unlike cells (kept in sync by server code), the HEART BALANCE IS KEPT BY THE DATABASE ITSELF:
--   * the only way to change hearts is to INSERT a row into heart_ledger
--   * a trigger applies that row to students.hearts and writes the new balance back into the row
--   * a second trigger refuses any direct UPDATE of students.hearts
--   * CHECK (hearts >= 0) refuses overspending, even with two requests at the same time
--   * ledger rows can't be edited afterwards (append-only)
-- So "hearts = SUM(heart_ledger.delta)" holds no matter which code (or person in the SQL editor) touches the data.
-- See docs/db/TRIGGERS.md.

ALTER TABLE students ADD COLUMN hearts int NOT NULL DEFAULT 0 CHECK (hearts >= 0);

CREATE TABLE heart_ledger (
  id         bigserial PRIMARY KEY,
  student_id int  NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  delta      int  NOT NULL CHECK (delta <> 0),
  reason     text NOT NULL CHECK (reason IN ('WELCOME', 'CORRECT_ANSWER', 'FEED', 'ADMIN')),
  ref        text,                                   -- e.g. battle id or pet id
  balance    int  NOT NULL DEFAULT 0,                -- filled in by the trigger: hearts after this row
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX heart_ledger_student_idx ON heart_ledger (student_id, id DESC);

-- 1) every ledger row changes the balance, in the same statement (so in the same transaction)
CREATE FUNCTION heart_ledger_apply() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE students SET hearts = hearts + NEW.delta WHERE id = NEW.student_id
  RETURNING hearts INTO NEW.balance;            -- CHECK (hearts >= 0) raises here if this would overspend
  IF NOT FOUND THEN
    RAISE EXCEPTION 'student % does not exist', NEW.student_id;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER heart_ledger_apply BEFORE INSERT ON heart_ledger
  FOR EACH ROW EXECUTE FUNCTION heart_ledger_apply();

-- 2) hearts may only change through the ledger: a direct UPDATE (trigger depth 1) is refused,
--    the UPDATE made by heart_ledger_apply (trigger depth 2) is allowed
CREATE FUNCTION students_hearts_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.hearts IS DISTINCT FROM OLD.hearts AND pg_trigger_depth() < 2 THEN
    RAISE EXCEPTION 'hearts can only change by inserting into heart_ledger';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER students_hearts_guard BEFORE UPDATE OF hearts ON students
  FOR EACH ROW EXECUTE FUNCTION students_hearts_guard();

-- 3) the ledger is history: rows can be added, never edited
CREATE FUNCTION heart_ledger_no_update() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'heart_ledger is append-only (add a new row instead)';
END $$;
CREATE TRIGGER heart_ledger_no_update BEFORE UPDATE ON heart_ledger
  FOR EACH ROW EXECUTE FUNCTION heart_ledger_no_update();

-- pet food is no longer sold for cells (students who already bought some can still use it)
ALTER TABLE shop_items ADD COLUMN for_sale boolean NOT NULL DEFAULT true;
UPDATE shop_items SET for_sale = false WHERE id = 'pet_food';

-- welcome gift so everyone who already plays can feed their pet today (goes through the trigger like any change)
INSERT INTO heart_ledger (student_id, delta, reason)
SELECT id, 5, 'WELCOME' FROM students WHERE role = 'STUDENT' AND onboarded_at IS NOT NULL;
