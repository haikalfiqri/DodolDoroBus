-- English answers and letter tiles for the keyword questions.
-- Keyed by the Korean prompt (not the id): on a fresh database the questions are seeded after migrations run.
CREATE TABLE keyword_translations (
  prompt_ko text PRIMARY KEY,
  answers   jsonb NOT NULL,   -- accepted English answers, the first one is shown as the correct answer
  tiles     jsonb NOT NULL    -- letters of the first answer plus decoys
);
INSERT INTO keyword_translations (prompt_ko, answers, tiles) VALUES
  ('AI가 배우려고 많이 보는 것은 무엇일까요?', '["data"]', '["A", "D", "A", "E", "T", "R"]'),
  ('확대해서 보이는 작은 점은 무엇인가요?', '["pixel"]', '["L", "X", "D", "P", "I", "E", "O"]'),
  ('전기로 바퀴를 돌리는 부품은?', '["motor"]', '["R", "M", "E", "S", "O", "O", "T"]'),
  ('문제를 푸는 순서를 뭐라고 할까요?', '["algorithm"]', '["R", "I", "M", "T", "L", "G", "H", "E", "A", "O", "N"]'),
  ('말을 듣고 글자로 바꾸는 기술은?', '["voice", "speech", "voicerecognition", "speechrecognition"]', '["A", "I", "V", "C", "F", "E", "O"]'),
  ('나만 아는 로그인 열쇠는 무엇일까요?', '["password"]', '["I", "S", "D", "W", "O", "A", "R", "S", "N", "P"]'),
  ('빛, 소리, 거리를 알아채는 부품은 무엇일까요?', '["sensor"]', '["T", "S", "N", "M", "E", "R", "O", "S"]'),
  ('프로그램 속 실수를 뭐라고 할까요?', '["bug"]', '["M", "U", "B", "G", "A"]'),
  ('0과 1만으로 숫자를 나타내는 방법은?', '["binary", "2"]', '["A", "R", "Y", "B", "N", "E", "I", "T"]'),
  ('AI가 데이터로 스스로 배우는 것은 머신 무엇일까요?', '["learning", "machinelearning"]', '["N", "R", "E", "N", "G", "A", "O", "I", "L", "B"]'),
  ('끝없이 계속 도는 반복을 뭐라고 하나요?', '["infinite", "infiniteloop", "endless", "endlessloop"]', '["I", "T", "N", "A", "I", "N", "I", "R", "E", "F"]');

-- these two English prompts contained their own answer
UPDATE translations SET target = 'Fill in the blank: ____ recognition turns what you say into text.' WHERE lang='en' AND source = '말을 듣고 글자로 바꾸는 기술은?';
UPDATE translations SET target = 'Fill in the blank: AI finding rules in data by itself is called machine ____.' WHERE lang='en' AND source = 'AI가 데이터로 스스로 배우는 것은 머신 무엇일까요?';
