-- 014: every Chapter 1 story stage can drop an egg on a replay won with ★★ or more.
-- Stages 3, 6 and the boss keep their guaranteed first-clear egg; the new slots only have drop rates.

-- 1) allow the new slot names
ALTER TABLE story_stages   DROP CONSTRAINT IF EXISTS story_stages_egg_slot_check;
ALTER TABLE story_stages   ADD  CONSTRAINT story_stages_egg_slot_check
  CHECK (egg_slot IN ('stage1','stage2','stage3','stage4','stage5','stage6','boss'));
ALTER TABLE egg_drop_rates DROP CONSTRAINT IF EXISTS egg_drop_rates_slot_check;
ALTER TABLE egg_drop_rates ADD  CONSTRAINT egg_drop_rates_slot_check
  CHECK (slot IN ('stage1','stage2','stage3','stage4','stage5','stage6','boss'));

-- 2) give stages 1, 2, 4, 5 their own slot (stages 3, 6 and the boss already have one)
UPDATE story_stages SET egg_slot = 'stage' || ord
 WHERE chapter_id = 1 AND NOT is_boss AND egg_slot IS NULL;

-- 3) drop rates for the new slots (a fresh database gets them from content/egg_drop_rates.csv instead,
--    because the chapters/rarities rows don't exist yet when migrations run)
INSERT INTO egg_drop_rates (chapter_id, slot, rarity_id, percent)
SELECT 1, v.slot, v.rarity, v.percent
  FROM (VALUES ('stage1','common',15),
               ('stage2','common',18), ('stage2','uncommon',2),
               ('stage4','common',20), ('stage4','uncommon',6),
               ('stage5','common',20), ('stage5','uncommon',8), ('stage5','rare',1)) AS v(slot, rarity, percent)
 WHERE EXISTS (SELECT 1 FROM story_chapters WHERE id = 1)
ON CONFLICT (chapter_id, slot, rarity_id) DO NOTHING;

-- 4) "stage1: common" was only a note for Naty's starter egg (given at onboarding in server/app.ts).
--    Now that Stage 1 has an egg slot it would become a second guaranteed egg, so remove it.
DELETE FROM chapter_first_clear_eggs WHERE chapter_id = 1 AND slot = 'stage1';
