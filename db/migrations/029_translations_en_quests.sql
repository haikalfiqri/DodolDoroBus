-- 029: English for the daily quest names (Quests pop-up). Found in the group 3 English check, Fri 11 Dec 2026.
-- The names come from content/quests_achievements.json (daily_quests_pool.text_ko) through server/quests.ts and had
-- no English rows, so English players saw them in Korean. Only the English side is added; the Korean stays as it is.
-- Category names match the game's own English (Digital, AI, Making, Computing; src/ui/sprites.ts CAT_KO).

INSERT INTO translations (lang, source, target) VALUES
  ('en', '펫에게 먹이 주기', 'Feed a pet'),
  ('en', '스테이지 1개 클리어', 'Clear 1 stage'),
  ('en', '정답 5개 맞히기', 'Get 5 answers right'),
  ('en', '디지털 정답 5개', 'Get 5 Digital answers right'),
  ('en', 'AI 정답 5개', 'Get 5 AI answers right'),
  ('en', '메이킹 정답 5개', 'Get 5 Making answers right'),
  ('en', '컴퓨팅 정답 5개', 'Get 5 Computing answers right'),
  ('en', '★★★ 클리어 1번', 'Clear a stage with ★★★'),
  ('en', '주간 시험 1번 도전', 'Try the weekly trial once')
ON CONFLICT (lang, source) DO NOTHING;
