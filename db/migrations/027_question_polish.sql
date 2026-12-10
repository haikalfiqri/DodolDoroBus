-- 027: small polish from the group 1 question check (Thu 10 Dec 2026). Answers do not change:
-- order/command items keep their positions, so the stored order is still right.
-- Korean is changed only where it was unclear, and kept short like the other prompts (018).

-- q205 (keyword): "…머신 무엇일까요?" read awkwardly. Same question, fill-in-the-blank wording.
-- The English keyword row is keyed by the Korean prompt, so it moves with it.
UPDATE questions SET prompt = 'AI가 데이터로 스스로 배우는 ‘머신 □□’, 빈칸은?', updated_at = now() WHERE id = 'q205';
UPDATE keyword_translations SET prompt_ko = 'AI가 데이터로 스스로 배우는 ‘머신 □□’, 빈칸은?'
  WHERE prompt_ko = 'AI가 데이터로 스스로 배우는 것은 머신 무엇일까요?';
INSERT INTO translations (lang, source, target) VALUES
  ('en', 'AI가 데이터로 스스로 배우는 ‘머신 □□’, 빈칸은?', 'Fill in the blank: AI finding rules in data by itself is called machine ____.')
ON CONFLICT (lang, source) DO NOTHING;

-- q42 (O/X): the question asks if a robot can THINK without a program; the explanation only said it needs one to MOVE.
UPDATE questions SET explanation = '로봇은 스스로 생각하지 못해요. 사람이 만든 프로그램대로만 움직여요.', updated_at = now() WHERE id = 'q42';
INSERT INTO translations (lang, source, target) VALUES
  ('en', '로봇은 스스로 생각하지 못해요. 사람이 만든 프로그램대로만 움직여요.', 'A robot can''t think by itself. It only moves the way the program people made tells it to.')
ON CONFLICT (lang, source) DO NOTHING;

-- q222 (order): "find it in the store" and "ask your parents" could swap. Showing your parents needs the app found first.
UPDATE questions SET payload = jsonb_set(payload, '{items,1}', '"👨‍👩‍👧 부모님께 보여 드리고 허락받기"'), updated_at = now() WHERE id = 'q222';
INSERT INTO translations (lang, source, target) VALUES
  ('en', '👨‍👩‍👧 부모님께 보여 드리고 허락받기', '👨‍👩‍👧 Show your parents and get permission')
ON CONFLICT (lang, source) DO NOTHING;

-- q221 (order): "put it in your slides" and "write the source" could swap. Writing it under the picture needs the picture in first.
UPDATE questions SET payload = jsonb_set(payload, '{items,3}', '"✍️ 그림 아래에 출처 적기"'), updated_at = now() WHERE id = 'q221';
INSERT INTO translations (lang, source, target) VALUES
  ('en', '✍️ 그림 아래에 출처 적기', '✍️ Write the source under the picture')
ON CONFLICT (lang, source) DO NOTHING;

-- English side only (the Korean is fine):
-- q146 explanation: "write the same command short and easily" was not correct English.
UPDATE translations SET target = 'With a repeat, the same command is shorter and easier to write.'
  WHERE lang = 'en' AND source = '반복을 쓰면 같은 명령을 짧고 쉽게 쓸 수 있어요.';
-- q118 prompt: "shows results to the outside" read oddly.
UPDATE translations SET target = 'Which device brings results out of the computer for you to see?'
  WHERE lang = 'en' AND source = '결과를 밖으로 보여 주는 장치는 무엇일까요?';
-- q174 prompt: the AI learned from photos, not from students. Same style as q103.
UPDATE translations SET target = 'What about an AI that learned only from photos of students wearing glasses?'
  WHERE lang = 'en' AND source = '안경 쓴 학생 사진만 보고 배운 AI는?';
