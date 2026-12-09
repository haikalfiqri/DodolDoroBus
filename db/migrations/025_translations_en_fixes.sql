-- English fixes for the quiz questions. Only the English side changes; the Korean text stays as reviewed.
-- Keyword answers are not affected: correctAnswer and tiles are never run through the dictionary (server/i18n.ts KEEP).

-- 1. Six 4-choice answers that 023 missed, so English mode showed them in Korean
--    (q19 q34 q35 q36 q38 q131 q148 q159 q161 q213).
INSERT INTO translations (lang, source, target) VALUES
  ('en', '모터', 'Motor'),
  ('en', '센서', 'Sensor'),
  ('en', '알고리즘', 'Algorithm'),
  ('en', '원', 'Circle'),
  ('en', '픽셀', 'Pixel'),
  ('en', '학습', 'Learning')
ON CONFLICT (lang, source) DO NOTHING;

-- 2. English that did not say the same thing as the Korean.
-- q58 q185: 출발하기 means "start / set off", not an aeroplane "take off"
UPDATE translations SET target = 'Start' WHERE lang = 'en' AND source = '출발하기';
UPDATE translations SET target = 'What is the order for counting down from 10 and then starting?'
  WHERE lang = 'en' AND source = '10부터 거꾸로 세고 출발하는 순서는?';
-- q1: the Korean asks what WE should do (the answers are "show it lots of photos"…), not how the AI can
UPDATE translations SET target = 'What should you do so AI knows cats well?'
  WHERE lang = 'en' AND source = 'AI가 고양이를 잘 알려면 어떻게 해야 할까요?';
-- q133 q143: 건전지 is the everyday battery; "dry cell" is a word children don't know
UPDATE translations SET target = 'Battery' WHERE lang = 'en' AND source = '건전지';
-- q178: one bulb, and the Korean asks "if you connect 2 batteries in a line"
UPDATE translations SET target = 'Is the bulb brighter if you connect 2 batteries in a line?'
  WHERE lang = 'en' AND source = '건전지 2개를 일렬로 이으면 전구가 더 밝을까요?';
-- q60: the English title was missing its first word
UPDATE translations SET target = 'The order a robot vacuum cleans in'
  WHERE lang = 'en' AND source = '로봇 청소기 청소 순서';
