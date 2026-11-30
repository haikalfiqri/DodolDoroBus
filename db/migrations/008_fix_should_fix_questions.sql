-- Fix the 21 "should fix" questions from the question review (Asyraf, 2026-11-30; agreed with Imran).
-- A student could get these right without knowing the topic:
--   q13, q158  the question gave the answer or the rule away (q13 is now hard)
--   q11, q109, q110  puzzle answers moved so each position 1-4 holds the answer in 2 of the 8 puzzles
--                    (q111, q112 keep position 1); q110 is a new rule (was a duplicate of q12)
--   q1 q4 q5 q50 q100 q101 q102 q103 q117 q132 q143 q144 q148 q159  wrong choices now come from the same topic
-- The seed never overwrites existing questions, so existing databases get the fix here.
-- On a new database this updates nothing, and the seed inserts the fixed rows from questions/questions.json.
-- Keep the two in sync.

UPDATE questions SET
  difficulty = 'normal',
  prompt = '프로그램의 잘못된 부분을 무엇이라고 할까? (2글자)',
  payload = NULL,
  answer = '["버그","bug"]'::jsonb,
  explanation = '버그를 찾아 고치는 일이 디버깅이에요.',
  updated_at = now()
WHERE id = 'q158';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '숫자 규칙을 찾아 봐! 다음은?',
  payload = '{"seq":[1,1,2,3,5,"?"],"choices":[7,8,6,9]}'::jsonb,
  answer = '1'::jsonb,
  explanation = '앞의 두 수를 더하는 피보나치 패턴이에요.',
  updated_at = now()
WHERE id = 'q13';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '발자국 패턴을 읽어 봐! 다음은?',
  payload = '{"seq":["🐾","🐾","🌿","🐾","🐾","?"],"choices":["🐾","🦁","🌳","🌿"]}'::jsonb,
  answer = '3'::jsonb,
  explanation = '발자국 2개, 풀 1개가 반복돼요.',
  updated_at = now()
WHERE id = 'q11';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '색깔 규칙을 찾아 봐! 다음은?',
  payload = '{"seq":["🟥","🟨","🟥","🟨","🟥","?"],"choices":["🟥","🟦","🟨","🟩"]}'::jsonb,
  answer = '2'::jsonb,
  explanation = '빨강과 노랑이 번갈아 나와요.',
  updated_at = now()
WHERE id = 'q109';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '숫자 규칙을 찾아 봐! 다음은?',
  payload = '{"seq":[20,17,14,11,"?"],"choices":[9,7,10,8]}'::jsonb,
  answer = '3'::jsonb,
  explanation = '3씩 작아지는 규칙이에요.',
  updated_at = now()
WHERE id = 'q110';

UPDATE questions SET
  difficulty = 'easy',
  prompt = 'AI가 고양이 사진을 잘 구분하려면 무엇이 가장 많이 필요할까?',
  payload = '{"choices":["많은 고양이 사진 데이터","고양이 사진 한 장","고양이 이름 목록","고양이 울음소리 녹음"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = 'AI는 많은 예시(데이터)를 보고 규칙을 배워요.',
  updated_at = now()
WHERE id = 'q1';

UPDATE questions SET
  difficulty = 'easy',
  prompt = 'AI 스피커가 내 말을 알아듣는 기술은?',
  payload = '{"choices":["음성 인식","얼굴 인식","글자 인식","위치 추적"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '음성 인식은 사람의 말을 글자로 바꿔 줘요.',
  updated_at = now()
WHERE id = 'q4';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '사진 속 동물이 강아지인지 고양이인지 AI가 나누는 일을 무엇이라고 할까?',
  payload = '{"choices":["분류","생성","번역","추천"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '정해진 무리 중 어디에 속하는지 고르는 것을 분류라고 해요.',
  updated_at = now()
WHERE id = 'q5';

UPDATE questions SET
  difficulty = 'easy',
  prompt = 'AI가 사람 얼굴을 알아보는 기술은?',
  payload = '{"choices":["얼굴 인식","음성 인식","글자 인식","자동 번역"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '얼굴 인식은 사진 속 얼굴의 특징을 찾아 누구인지 구분해요.',
  updated_at = now()
WHERE id = 'q100';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '한국어 문장을 영어로 바꿔 주는 앱은 어떤 AI 기술을 쓸까?',
  payload = '{"choices":["기계 번역","음성 인식","얼굴 인식","추천 시스템"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = 'AI는 많은 문장 예시를 배워서 언어를 바꿔 줘요.',
  updated_at = now()
WHERE id = 'q101';

UPDATE questions SET
  difficulty = 'normal',
  prompt = 'AI에게 고양이를 가르칠 때 사진마다 "고양이"라고 이름을 붙이는 일을 무엇이라고 할까?',
  payload = '{"choices":["라벨링","분류","데이터 수집","예측"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '데이터에 정답 이름표를 붙이는 일을 라벨링이라고 해요.',
  updated_at = now()
WHERE id = 'q102';

UPDATE questions SET
  difficulty = 'normal',
  prompt = 'AI가 강아지 사진만 많이 보고 배웠다면 어떤 일이 생길까?',
  payload = '{"choices":["고양이도 강아지라고 할 수 있다","고양이를 완벽하게 구분한다","강아지를 하나도 못 알아본다","스스로 고양이 사진을 찾아 배운다"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = 'AI는 배운 데이터만큼만 알아요. 여러 가지 데이터가 필요해요.',
  updated_at = now()
WHERE id = 'q103';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '컴퓨터에서 파일을 정리해 담아 두는 곳은?',
  payload = '{"choices":["폴더","파일","바탕화면","휴지통"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '폴더에 파일을 나누어 담으면 찾기 쉬워요.',
  updated_at = now()
WHERE id = 'q117';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '전기가 흐르는 길을 무엇이라고 할까?',
  payload = '{"choices":["회로","건전지","스위치","전구"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '전지, 전선, 전구가 이어진 전기의 길이 회로예요.',
  updated_at = now()
WHERE id = 'q143';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '도로카 로봇의 배터리가 다 떨어지면 생기는 일은?',
  payload = '{"choices":["모터가 멈춘다","센서만 계속 작동한다","바퀴가 반대로 돈다","LED만 더 밝아진다"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '모터와 센서는 모두 배터리의 전기로 움직여요.',
  updated_at = now()
WHERE id = 'q144';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '큰 문제를 작은 문제로 나누어 푸는 생각을 무엇이라고 할까?',
  payload = '{"choices":["분해","추상화","패턴 인식","알고리즘"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '문제를 쪼개면 하나씩 해결하기 쉬워요. 컴퓨팅 사고의 하나예요.',
  updated_at = now()
WHERE id = 'q148';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '도로카에게 "앞으로 3칸"을 시키려고 쓰는 것은?',
  payload = '{"choices":["명령 블록","센서","변수","순서도"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '명령 블록을 쌓아서 로봇에게 할 일을 알려 줘요.',
  updated_at = now()
WHERE id = 'q159';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '게임 점수처럼 바뀌는 값을 담아 두는 상자는?',
  payload = '{"choices":["변수","반복문","조건문","함수"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '변수는 값을 담는 이름 붙은 상자예요.',
  updated_at = now()
WHERE id = 'q50';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '큰 기어가 한 바퀴 돌 때 맞물린 작은 기어는 어떻게 될까?',
  payload = '{"choices":["여러 바퀴 돈다","똑같이 한 바퀴 돈다","반 바퀴만 돈다","움직이지 않는다"]}'::jsonb,
  answer = '0'::jsonb,
  explanation = '작은 기어는 톱니가 적어서 더 많이 돌아요.',
  updated_at = now()
WHERE id = 'q132';
