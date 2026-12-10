-- 026: real enemies for Chapters 2-5 (art: public/art/svg/enemy_c2s1.svg ... enemy_c5s7.svg).
-- The seeder only inserts new stages, so stages that already exist get their anomaly names here.
-- Stage names (하모니아 1, ...) stay as they are; only the anomaly (enemy) names change.
UPDATE story_stages s SET anomaly_ko = v.ko
FROM (VALUES
  ('c2s1', '엇박 메트로놈', 'Off-Beat Metronome'),
  ('c2s2', '뒤엉킨 음표', 'Tangled Note'),
  ('c2s3', '둥둥 고장 북', 'Broken Drum'),
  ('c2s4', '꼬인 건반', 'Twisted Keys'),
  ('c2s5', '엉킨 카세트', 'Tangled Cassette'),
  ('c2s6', '삐익 스피커', 'Screeching Speaker'),
  ('c2s7', '녹슨 오르골 거인', 'Rusty Music-Box Giant'),
  ('c3s1', '빙글 사탕', 'Swirly Lollipop'),
  ('c3s2', '삐딱 목마', 'Grumpy Carousel Horse'),
  ('c3s3', '뒤섞인 퍼즐', 'Shuffled Puzzle'),
  ('c3s4', '거꾸로 모래시계', 'Upside-Down Hourglass'),
  ('c3s5', '심술 풍선', 'Grumpy Balloon'),
  ('c3s6', '빙빙 팽이', 'Spinning Top'),
  ('c3s7', '시간을 삼킨 시계', 'Clock That Swallowed Time'),
  ('c4s1', '뭉게 먹구름', 'Grumpy Raincloud'),
  ('c4s2', '흩어진 픽셀', 'Scattered Pixels'),
  ('c4s3', '번진 물감', 'Smudged Paint'),
  ('c4s4', '흔들 곤돌라', 'Swaying Gondola'),
  ('c4s5', '꼬인 연', 'Tangled Kite'),
  ('c4s6', '삐뚤 붓', 'Crooked Brush'),
  ('c4s7', '구름 가면', 'Cloud Mask'),
  ('c5s1', '이끼 바위', 'Mossy Rock'),
  ('c5s2', '시든 새싹', 'Wilted Sprout'),
  ('c5s3', '심술 버섯', 'Grumpy Mushroom'),
  ('c5s4', '떠도는 룬돌', 'Floating Rune Stone'),
  ('c5s5', '투덜 그루터기', 'Grumbling Stump'),
  ('c5s6', '잠든 석상', 'Sleeping Statue'),
  ('c5s7', '코덱스의 그림자', 'Codex''s Shadow')
) AS v(id, ko, en)
WHERE s.id = v.id;

-- English for the new names (server/i18n.ts swaps them when the game is in English)
INSERT INTO translations (lang, source, target) VALUES
  ('en', '엇박 메트로놈', 'Off-Beat Metronome'),
  ('en', '뒤엉킨 음표', 'Tangled Note'),
  ('en', '둥둥 고장 북', 'Broken Drum'),
  ('en', '꼬인 건반', 'Twisted Keys'),
  ('en', '엉킨 카세트', 'Tangled Cassette'),
  ('en', '삐익 스피커', 'Screeching Speaker'),
  ('en', '녹슨 오르골 거인', 'Rusty Music-Box Giant'),
  ('en', '빙글 사탕', 'Swirly Lollipop'),
  ('en', '삐딱 목마', 'Grumpy Carousel Horse'),
  ('en', '뒤섞인 퍼즐', 'Shuffled Puzzle'),
  ('en', '거꾸로 모래시계', 'Upside-Down Hourglass'),
  ('en', '심술 풍선', 'Grumpy Balloon'),
  ('en', '빙빙 팽이', 'Spinning Top'),
  ('en', '시간을 삼킨 시계', 'Clock That Swallowed Time'),
  ('en', '뭉게 먹구름', 'Grumpy Raincloud'),
  ('en', '흩어진 픽셀', 'Scattered Pixels'),
  ('en', '번진 물감', 'Smudged Paint'),
  ('en', '흔들 곤돌라', 'Swaying Gondola'),
  ('en', '꼬인 연', 'Tangled Kite'),
  ('en', '삐뚤 붓', 'Crooked Brush'),
  ('en', '구름 가면', 'Cloud Mask'),
  ('en', '이끼 바위', 'Mossy Rock'),
  ('en', '시든 새싹', 'Wilted Sprout'),
  ('en', '심술 버섯', 'Grumpy Mushroom'),
  ('en', '떠도는 룬돌', 'Floating Rune Stone'),
  ('en', '투덜 그루터기', 'Grumbling Stump'),
  ('en', '잠든 석상', 'Sleeping Statue'),
  ('en', '코덱스의 그림자', 'Codex''s Shadow')
ON CONFLICT (lang, source) DO NOTHING;   -- keep any English the team already wrote
