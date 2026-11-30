-- Let Stage 5, Stage 6 and the Chapter 1 boss ask keyword questions (Asyraf, 2026-11-30; agreed with Imran).
-- No stage listed "keyword", so the 8 keyword questions were never asked in play.
--   c1s5 (computing, digital): q31 q62 q128 q158 · c1s6 (ai): q15 q113 · c1s7 boss (all): all 8
-- content/stages.json is only inserted on existing databases (admin settings are kept), so the change is made here.
-- It only appends "keyword", so nothing else the admin tuned on these stages changes.
-- On a new database this updates nothing, and the seed inserts the stages from content/stages.json.

UPDATE story_stages
SET mission_types = array_append(mission_types, 'keyword')
WHERE id IN ('c1s5', 'c1s6', 'c1s7') AND NOT ('keyword' = ANY (mission_types));
