-- Fix the 9 "must fix" questions from the question review (Asyraf, 2026-11-30).
-- A student who knew the answer could be marked wrong:
--   q58, q59, q155  command blocks with no map: path described or rewritten so only one order makes sense
--   q43, q44, q152, q153  order questions where two steps could be swapped
--   q62   keyword blank 알고○○: also accept 리즘
--   q127  pixel robot face redrawn on 7x7 so the eyes and mouth are visible
-- The seed never overwrites existing questions, so existing databases get the fix here.
-- On a new database this updates nothing, and the seed inserts the fixed rows from questions/questions.json.
-- Keep the two in sync.

UPDATE questions SET
  prompt = '🤖 도로카가 깃발 🚩까지 가요! 길: 앞으로 2칸 → 오른쪽으로 돌아서 → 1칸 더. 명령 블록을 순서대로 쌓아요!',
  payload = '{"items":["출발하기","앞으로 2칸","오른쪽으로 돌기","앞으로 1칸","멈춤"]}'::jsonb,
  answer = 'null'::jsonb,
  explanation = '명령 블록은 위에서 아래로 한 줄씩 실행돼요.',
  updated_at = now()
WHERE id = 'q58';

UPDATE questions SET
  prompt = '제로의 운전면허 2코스: 주차하기! 올바른 순서로 명령을 쌓아요.',
  payload = '{"items":["시동 켜기","주차 칸 앞까지 가기","뒤로 천천히 들어가기","멈추기","시동 끄기"]}'::jsonb,
  answer = 'null'::jsonb,
  explanation = '한 단계가 끝나야 다음 단계를 할 수 있어요. 명령도 순서대로 실행돼요.',
  updated_at = now()
WHERE id = 'q59';

UPDATE questions SET
  prompt = '🤖 도로카가 사과 🍎를 주워 바구니 🧺에 담는 명령 순서는?',
  payload = '{"items":["사과 앞까지 가기","집게 벌리기","집게 닫아 사과 잡기","바구니까지 가기","집게 벌려 사과 놓기"]}'::jsonb,
  answer = 'null'::jsonb,
  explanation = '집게를 벌려야 잡을 수 있고, 바구니에 가야 놓을 수 있어요. 명령 블록은 쌓은 순서대로 실행돼요.',
  updated_at = now()
WHERE id = 'q155';

UPDATE questions SET
  prompt = '아침에 학교 갈 준비 순서는?',
  payload = '{"items":["잠옷을 벗는다","옷을 입는다","신발을 신는다","집을 나선다"]}'::jsonb,
  answer = 'null'::jsonb,
  explanation = '하루 일과도 순서대로 나누면 알고리즘이 돼요.',
  updated_at = now()
WHERE id = 'q152';

UPDATE questions SET
  prompt = '샌드위치를 만드는 알고리즘은?',
  payload = '{"items":["빵을 놓는다","잼을 바른다","빵을 덮는다","반으로 자른다"]}'::jsonb,
  answer = 'null'::jsonb,
  explanation = '순서가 바뀌면 결과가 달라져요.',
  updated_at = now()
WHERE id = 'q153';

UPDATE questions SET
  prompt = 'LED 불을 켜는 순서는?',
  payload = '{"items":["건전지, 전선, LED를 준비한다","전선으로 모두 이어 회로를 만든다","스위치를 켠다","불이 켜지는지 확인한다"]}'::jsonb,
  answer = 'null'::jsonb,
  explanation = '준비 → 회로 만들기 → 켜기 → 확인 순서예요. 전기가 지나갈 길이 이어져야 불이 켜져요.',
  updated_at = now()
WHERE id = 'q44';

UPDATE questions SET
  prompt = '도로카 로봇 키트를 조립하는 순서대로 눌러 봐!',
  payload = '{"items":["부품이 다 있는지 확인한다","모터와 바퀴를 몸체에 조립한다","배터리를 연결한다","스위치를 켜서 움직이는지 확인한다"]}'::jsonb,
  answer = 'null'::jsonb,
  explanation = '만들기도 순서를 지켜야 잘 움직여요.',
  updated_at = now()
WHERE id = 'q43';

UPDATE questions SET
  prompt = '문제를 해결하는 순서를 뭐라고 할까? 알고○○',
  payload = NULL,
  answer = '["알고리즘","algorithm","리즘"]'::jsonb,
  explanation = '알고리즘은 문제를 푸는 순서예요.',
  updated_at = now()
WHERE id = 'q62';

UPDATE questions SET
  prompt = '전광판에 로봇 얼굴을 켜 봐!',
  payload = '{"target":["1111111","1000001","1010101","1000001","1011101","1000001","1111111"]}'::jsonb,
  answer = 'null'::jsonb,
  explanation = '칸이 많을수록 더 자세한 그림을 그릴 수 있어요.',
  updated_at = now()
WHERE id = 'q127';
