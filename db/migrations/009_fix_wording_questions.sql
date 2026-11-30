-- Fix the 5 wording questions from the question review (Asyraf, 2026-11-30).
-- The game shows prompts as plain text, so "아닌" cannot be made bold; the prompts are rephrased without it.
--   q104  double negative -> "상관없는 정보는?" (now normal: it was hard only because of the grammar)
--   q20   "개인정보가 아닌 것은?" -> "친구에게 알려 줘도 괜찮은 정보는?"
--   q120  "안전하게 지키는 방법이 아닌 것은?" -> "위험하게 만드는 행동은?"
--   q54   "컴퓨터는 시킨 일만 그대로 한다" clashed with the AI questions -> sequential execution (now easy)
--   q135  swapping battery +/- can damage a kit board -> swap the two motor wires, with a safety note
-- The seed never overwrites existing questions, so existing databases get the fix here.
-- On a new database this updates nothing, and the seed inserts the fixed rows from questions/questions.json.
-- Keep the two in sync.

UPDATE questions SET
  difficulty = 'normal',
  prompt = '자율주행 자동차 AI가 운전할 때 상관없는 정보는?',
  payload = '{"choices":["운전자가 좋아하는 노래","신호등 색","길을 건너는 사람","차선"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '자율주행 AI는 안전과 관련된 신호등, 사람, 차선을 꼭 알아봐야 해요.',
  updated_at = now()
WHERE id = 'q104';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '다음 중 친구에게 알려 줘도 괜찮은 정보는?',
  payload = '{"choices":["좋아하는 색깔","집 주소","전화번호","학교와 반 번호"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '집 주소, 전화번호, 학교처럼 나를 찾을 수 있는 정보는 개인정보라서 알려 주면 안 돼요.',
  updated_at = now()
WHERE id = 'q20';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '비밀번호를 위험하게 만드는 행동은?',
  payload = '{"choices":["모든 사이트에 같은 비밀번호 쓰기","길게 만들기","숫자와 기호 섞기","2단계 인증 켜기"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '한 곳이 털리면 다른 곳도 위험해지니 사이트마다 다르게 써요.',
  updated_at = now()
WHERE id = 'q120';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '컴퓨터 프로그램은 명령을 위에서부터 순서대로 실행한다.',
  payload = NULL,
  answer = '"O"'::jsonb,
  explanation = '프로그램은 쓰인 명령을 차례로 실행해요. 순서가 바뀌면 결과도 바뀌어요.',
  updated_at = now()
WHERE id = 'q54';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '모터에 연결된 전선 두 개를 서로 바꾸어 연결하면 모터가 반대로 돈다.',
  payload = NULL,
  answer = '"O"'::jsonb,
  explanation = '전기가 흐르는 방향이 바뀌면 모터도 반대로 돌아요. 배터리를 거꾸로 끼우면 보드가 고장 날 수 있으니 조심해요!',
  updated_at = now()
WHERE id = 'q135';
