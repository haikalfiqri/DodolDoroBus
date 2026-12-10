-- English for the messages the server writes on the battle result screen (server/battle.ts finish()).
-- They had no row here, so English players saw them in Korean. Only the English side is added.

INSERT INTO translations (lang, source, target) VALUES
  -- Naty, after a win once today's rewards are used up (practice mode)
  ('en', '오늘 정말 많이 했어! 이제 쉬었다가 내일 또 만나자. (오늘 보상은 모두 받았어)', 'You did a lot today! Take a break and see you tomorrow. (You''ve collected all of today''s rewards)'),
  -- egg note under Rewards
  ('en', '연습 모드에서는 알이 나오지 않아요', 'No eggs in practice mode'),
  ('en', '★★ 이상이면 알이 나올 기회가 있어요', 'Clear with ★★ or more for a chance at an egg'),
  ('en', '첫 클리어 보상 (확정)', 'First-clear reward (guaranteed)'),
  ('en', '다시 깨기 드롭!', 'Replay drop!'),
  ('en', '코덱스의 호의: 신화 확정!', 'Codex''s favor: guaranteed Mythic!'),
  -- Codex, after a friend record challenge
  ('en', '친구의 기록을 넘었군. 훌륭하다.', 'You beat your friend''s record. Well done.'),
  ('en', '아깝다. 같은 문제로 다시 도전해 봐라.', 'So close. Try again with the same questions.'),
  -- what a first clear unlocks (battle.ts UNLOCKS)
  ('en', '🏠 마이룸이 열렸어요', '🏠 My Room is open'),
  ('en', '🛍 자일로 상점이 열렸어요', '🛍 Xylo''s Shop is open'),
  ('en', '🔎 리코의 분석 (힌트)이 열렸어요', '🔎 Rico''s analysis (hint) is open'),
  ('en', '🪺 둥지가 열렸어요: 맞힌 문제가 알을 따뜻하게 해요', '🪺 The nest is open: correct answers keep your eggs warm'),
  ('en', '🌱 펫 농장이 열렸어요: 쉬는 펫이 클로버를 모아 와요', '🌱 The pet farm is open: resting pets gather clover'),
  ('en', '⚔ 배틀룸이 열렸어요', '⚔ The Battle Room is open'),
  ('en', '🪺 둥지 2칸', '🪺 Nest: 2 slots'),
  ('en', '📖 2장이 열렸어요', '📖 Chapter 2 is open')
ON CONFLICT (lang, source) DO NOTHING;
