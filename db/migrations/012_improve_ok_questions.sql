-- Improve 12 questions that passed the first question review (Asyraf, 2026-11-30).
--   q57   finding the broken billboard cell needs the power on: 켜고 찾기 -> 끄기 -> 바꾸기 -> 켜고 확인
--   q54   the 009 wording repeated q145; now "컴퓨터는 틀린 명령도 그대로 실행한다" (O)
--   q134  was hard only by label ("적외선(빛)" gave it away); now asks why the black line can be seen
--   q6 q21 q37 q38 q133 q146  normal questions with unrelated wrong choices; now from the same topic
--   q56 q157  explanations say why (left-right check after green; what "펜 내리기" does)
--   q17   no longer shows a real-looking password a child could copy; choices describe password types
-- The seed never overwrites existing questions, so existing databases get the change here.
-- On a new database this updates nothing, and the seed inserts the rows from questions/questions.json.

UPDATE questions SET
  difficulty = 'normal',
  prompt = '고장 난 전광판을 고치는 순서는?',
  payload = '{"items":["전원을 켜고 고장 난 칸 찾기","전원 끄기","새 칸으로 바꾸기","전원 켜고 확인하기"]}'::jsonb,
  answer = 'null'::jsonb,
  explanation = '문제를 찾고, 고치고, 확인하는 것이 디버깅이에요.',
  updated_at = now()
WHERE id = 'q57';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '컴퓨터는 틀린 명령도 그대로 실행한다.',
  payload = NULL,
  answer = '"O"'::jsonb,
  explanation = '컴퓨터는 명령이 맞는지 스스로 판단하지 못해요. 그래서 버그가 생기면 직접 찾아 고쳐야 해요.',
  updated_at = now()
WHERE id = 'q54';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '라인 트레이서 로봇이 바닥의 검은 선을 알아챌 수 있는 이유는?',
  payload = '{"choices":["검은색은 빛을 적게 반사해서","검은색이 더 따뜻해서","검은 선에서 소리가 나서","검은 선이 더 무거워서"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '바닥에 빛을 비추면 흰 바닥은 빛을 많이, 검은 선은 적게 되돌려 보내요. 센서가 이 차이를 읽어요.',
  updated_at = now()
WHERE id = 'q134';

UPDATE questions SET
  difficulty = 'normal',
  prompt = 'AI가 엉뚱한 답을 했을 때 가장 좋은 행동은?',
  payload = '{"choices":["다른 자료로 다시 확인한다","같은 질문을 다시 해서 그 답을 믿는다","그대로 믿는다","친구에게 그대로 퍼뜨린다"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = 'AI의 답은 다른 자료로 확인하는 습관이 중요해요.',
  updated_at = now()
WHERE id = 'q6';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '컴퓨터는 정보를 어떤 숫자로 저장할까?',
  payload = '{"choices":["0과 1","1과 2","0부터 9","A부터 Z"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '컴퓨터는 0과 1(이진수)로 모든 정보를 저장해요.',
  updated_at = now()
WHERE id = 'q21';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '3D 프린터로 물건을 만들기 전에 먼저 하는 일은?',
  payload = '{"choices":["컴퓨터로 모양을 설계한다","바로 출력 버튼을 누른다","완성품을 색칠한다","출력된 물건을 다듬는다"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '먼저 설계 파일을 만들어야 프린터가 따라 만들 수 있어요.',
  updated_at = now()
WHERE id = 'q37';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '로봇 팔에서 물건을 잡는 부분은?',
  payload = '{"choices":["그리퍼","모터","센서","관절"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '그리퍼는 로봇의 손 역할을 해요.',
  updated_at = now()
WHERE id = 'q38';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '회로에서 전기를 켜고 끄는 부품은?',
  payload = '{"choices":["스위치","전선","건전지","LED"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '스위치로 전기 길을 열고 닫아요.',
  updated_at = now()
WHERE id = 'q133';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '"앞으로 1칸"을 5번 쓰는 대신 쓸 수 있는 것은?',
  payload = '{"choices":["5번 반복하기","만약 블록 넣기","변수 만들기","순서 바꾸기"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '반복을 쓰면 같은 명령을 짧게 쓸 수 있어요.',
  updated_at = now()
WHERE id = 'q146';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '횡단보도를 안전하게 건너는 순서는?',
  payload = '{"items":["멈춰 서기","초록불 확인하기","왼쪽·오른쪽 살피기","손 들고 건너기"]}'::jsonb,
  answer = 'null'::jsonb,
  explanation = '초록불이 켜져도 차가 멈췄는지 왼쪽·오른쪽을 꼭 살펴요.',
  updated_at = now()
WHERE id = 'q56';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '🤖 정사각형을 그리는 도로카 명령 순서는?',
  payload = '{"items":["펜 내리기","4번 반복 시작","앞으로 2칸 + 오른쪽 돌기","반복 끝","펜 올리기"]}'::jsonb,
  answer = 'null'::jsonb,
  explanation = '펜을 내려야 지나간 길에 선이 그려져요. 반복을 쓰면 정사각형을 짧은 코드로 그릴 수 있어요.',
  updated_at = now()
WHERE id = 'q157';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '가장 안전한 비밀번호는 어떤 모양일까?',
  payload = '{"choices":["길고 글자·숫자·기호가 섞인 것","1234처럼 쉬운 숫자","password 같은 영어 단어","내 생일"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '길고, 글자·숫자·기호가 섞인 비밀번호가 안전해요.',
  updated_at = now()
WHERE id = 'q17';
