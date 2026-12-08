-- 020: reviewed question text + line icons.
-- 018 made every question short with a picture; this migration brings in the text the Korean reviewer checked
-- (question rewrite review, December 2026): clearer prompts, choices, order/command blocks and explanations
-- for all 180 active questions.
--   * answers do not change: choices and blocks keep the same order, so the stored answer still points at the
--     same one (questions.answer is not touched)
--   * payload.icons (one emoji per 4-choice answer, added in 018) is removed: answers are plain text now, and
--     pictures, blocks and puzzle numbers are drawn with line icons (src/ui/icon-data.ts, scripts/build-icons.mjs)
--   * pictures (payload.scene, grid, tiles, hint) do not change

UPDATE questions SET
  prompt = 'AI가 고양이를 잘 알려면 어떻게 해야 할까요?',
  payload = payload - 'icons' || '{"choices":["사진을 아주 많이 보여주기","사진 한 장만 보여주기","이름 목록을 알려주기","울음소리를 들려주기"]}'::jsonb,
  explanation = 'AI는 고양이 사진을 많이 보면서 고양이 특징을 배워요.',
  updated_at = now()
WHERE id = 'q1';

UPDATE questions SET
  prompt = '영상 앱은 어떤 걸 보고 영상을 골라 줄까요?',
  payload = payload - 'icons' || '{"choices":["내가 본 영상 기록","오늘 날씨 정보","휴대폰 색깔","배터리 양"]}'::jsonb,
  explanation = '추천 AI는 내가 본 영상 기록에서 좋아할 만한 것을 찾아요.',
  updated_at = now()
WHERE id = 'q3';

UPDATE questions SET
  prompt = 'AI 스피커가 내 말을 알아듣는 기술은 무엇일까요?',
  payload = payload - 'icons' || '{"choices":["음성 인식","얼굴 인식","글자 인식","위치 추적"]}'::jsonb,
  explanation = '음성 인식은 말을 글자로 바꿔 주는 기술이에요.',
  updated_at = now()
WHERE id = 'q4';

UPDATE questions SET
  prompt = '강아지와 고양이를 나누는 일을 뭐라고 할까요?',
  payload = payload - 'icons' || '{"choices":["분류","생성","번역","추천"]}'::jsonb,
  explanation = '정해진 무리 중 어디에 속하는지 고르는 것을 분류라고 해요.',
  updated_at = now()
WHERE id = 'q5';

UPDATE questions SET
  prompt = 'AI가 이상한 답을 할 때는 어떻게 해야 할까요?',
  payload = payload - 'icons' || '{"choices":["다른 자료로 다시 확인하기","같은 질문을 다시 하고 믿기","그대로 믿기","친구들에게 퍼뜨리기"]}'::jsonb,
  explanation = 'AI의 답은 다른 자료로 꼭 확인하는 습관이 필요해요.',
  updated_at = now()
WHERE id = 'q6';

UPDATE questions SET
  prompt = 'AI도 틀린 답을 말할 수 있나요?',
  payload = payload - 'icons',
  explanation = 'AI가 말한 답은 꼭 한 번 더 확인해야 해요.',
  updated_at = now()
WHERE id = 'q7';

UPDATE questions SET
  prompt = '잘못된 정보를 배우면 AI도 틀린 답을 할 수 있나요?',
  payload = payload - 'icons',
  explanation = 'AI는 배운 것만큼만 알기 때문에 틀릴 수 있어요.',
  updated_at = now()
WHERE id = 'q9';

UPDATE questions SET
  prompt = 'AI가 기분이 좋으면 답을 바꿀까요?',
  payload = payload - 'icons',
  explanation = 'AI는 기분이 없고 배운 규칙대로 답을 정해요.',
  updated_at = now()
WHERE id = 'q10';

UPDATE questions SET
  prompt = '다음에 올 모양은 무엇일까요?',
  payload = payload - 'icons',
  explanation = '발자국 두 개와 풀 한 개가 반복돼요.',
  updated_at = now()
WHERE id = 'q11';

UPDATE questions SET
  prompt = '다음에 올 숫자는 무엇인가요?',
  payload = payload - 'icons',
  explanation = '숫자가 2배씩 커지는 규칙이에요.',
  updated_at = now()
WHERE id = 'q12';

UPDATE questions SET
  prompt = '다음에 올 숫자는 무엇인가요?',
  payload = payload - 'icons',
  explanation = '앞 두 수를 더하면 다음 수가 돼요.',
  updated_at = now()
WHERE id = 'q13';

UPDATE questions SET
  prompt = '다음에 올 모양은 무엇일까요?',
  payload = payload - 'icons',
  explanation = '세모 하나, 네모 두 개가 반복돼요.',
  updated_at = now()
WHERE id = 'q14';

UPDATE questions SET
  prompt = 'AI가 배우려고 많이 보는 것은 무엇일까요?',
  payload = payload - 'icons',
  explanation = 'AI는 데이터에서 규칙을 배워요.',
  updated_at = now()
WHERE id = 'q15';

UPDATE questions SET
  prompt = '가장 안전한 비밀번호는 무엇인가요?',
  payload = payload - 'icons' || '{"choices":["길고 글자와 숫자, 기호가 섞인 것","1234","password","내 생일"]}'::jsonb,
  explanation = '길고 여러 가지를 섞은 비밀번호가 안전해요.',
  updated_at = now()
WHERE id = 'q17';

UPDATE questions SET
  prompt = '모르는 사람이 보낸 링크는 어떻게 해야 하나요?',
  payload = payload - 'icons' || '{"choices":["누르지 말고 어른에게 알리기","바로 누르고 보기","친구에게 보내기","비밀번호를 답장하기"]}'::jsonb,
  explanation = '모르는 링크는 누르지 말고 꼭 어른에게 알려야 해요.',
  updated_at = now()
WHERE id = 'q18';

UPDATE questions SET
  prompt = '사진을 크게 보면 보이는 작은 네모 점은 무엇일까요?',
  payload = payload - 'icons' || '{"choices":["픽셀","폴더","배터리","커서"]}'::jsonb,
  explanation = '사진은 아주 작은 색 점(픽셀)이 모여서 만들어져요.',
  updated_at = now()
WHERE id = 'q19';

UPDATE questions SET
  prompt = '친구에게 알려 줘도 괜찮은 것은 무엇일까요?',
  payload = payload - 'icons' || '{"choices":["좋아하는 색깔","집 주소","전화번호","학교와 반"]}'::jsonb,
  explanation = '집 주소나 전화번호 같은 개인정보는 알려 주면 안 돼요.',
  updated_at = now()
WHERE id = 'q20';

UPDATE questions SET
  prompt = '컴퓨터는 어떤 숫자로 정보를 저장할까요?',
  payload = payload - 'icons' || '{"choices":["0과 1","1과 2","0부터 9","A부터 Z"]}'::jsonb,
  explanation = '컴퓨터는 0과 1, 즉 이진수로 모든 정보를 저장해요.',
  updated_at = now()
WHERE id = 'q21';

UPDATE questions SET
  prompt = '키보드와 마우스는 어떤 장치일까요?',
  payload = payload - 'icons' || '{"choices":["입력 장치","출력 장치","저장 장치","전원 장치"]}'::jsonb,
  explanation = '키보드와 마우스는 정보를 컴퓨터에 넣는 입력 장치예요.',
  updated_at = now()
WHERE id = 'q22';

UPDATE questions SET
  prompt = '올린 사진은 지워도 남아 있을 수 있을까요?',
  payload = payload - 'icons',
  explanation = '누군가 저장하거나 공유했다면 지워도 사진이 남을 수 있어요.',
  updated_at = now()
WHERE id = 'q23';

UPDATE questions SET
  prompt = '비밀번호를 알려 줘도 될까요?',
  payload = payload - 'icons',
  explanation = '아무리 좋은 선물을 준다고 해도 비밀번호는 절대 알려 주지 말고 어른께 말씀드려야 해요.',
  updated_at = now()
WHERE id = 'q24';

UPDATE questions SET
  prompt = '인터넷에 있는 정보가 다 맞을까요?',
  payload = payload - 'icons',
  explanation = '인터넷 정보는 여러 곳에서 확인해서 맞는지 살펴야 해요.',
  updated_at = now()
WHERE id = 'q25';

UPDATE questions SET
  prompt = '모니터는 글자를 넣는 장치인가요?',
  payload = payload - 'icons',
  explanation = '모니터는 보여 주는 장치고, 키보드가 글자를 넣는 장치예요.',
  updated_at = now()
WHERE id = 'q26';

UPDATE questions SET
  prompt = '집 주소는 개인정보일까요?',
  payload = payload - 'icons',
  explanation = '집 주소로 나를 찾을 수 있어서 개인정보로 보호해야 해요.',
  updated_at = now()
WHERE id = 'q27';

UPDATE questions SET
  prompt = '하트를 똑같이 색칠해 보세요!',
  payload = payload - 'icons',
  explanation = '픽셀 하나하나를 켜서 그림을 만들 수 있어요.',
  updated_at = now()
WHERE id = 'q28';

UPDATE questions SET
  prompt = '위쪽 화살표를 똑같이 색칠해 보세요!',
  payload = payload - 'icons',
  explanation = '픽셀 그림은 각 줄마다 색칠할 곳을 세면 쉬워져요.',
  updated_at = now()
WHERE id = 'q29';

UPDATE questions SET
  prompt = '웃는 얼굴을 똑같이 색칠해 보세요!',
  payload = payload - 'icons',
  explanation = '디지털 화면도 작은 픽셀들이 모여 그림을 만들어 줘요.',
  updated_at = now()
WHERE id = 'q30';

UPDATE questions SET
  prompt = '확대해서 보이는 작은 점은 무엇인가요?',
  payload = payload - 'icons',
  explanation = '사진을 크게 보면 작은 네모 점인 픽셀이 보여요.',
  updated_at = now()
WHERE id = 'q31';

UPDATE questions SET
  prompt = '로봇이 벽을 알아채는 부품은 무엇인가요?',
  payload = payload - 'icons' || '{"choices":["거리 센서","스피커","배터리 덮개","바퀴"]}'::jsonb,
  explanation = '거리 센서는 앞에 있는 물체와 거리를 재는 역할을 해요.',
  updated_at = now()
WHERE id = 'q33';

UPDATE questions SET
  prompt = '로봇 바퀴를 돌리는 부품은 무엇일까요?',
  payload = payload - 'icons' || '{"choices":["모터","센서","LED","스위치"]}'::jsonb,
  explanation = '모터는 전기를 받아서 바퀴를 돌리게 해 줘요.',
  updated_at = now()
WHERE id = 'q34';

UPDATE questions SET
  prompt = '로봇에 전기를 모아 두는 것은 무엇인가요?',
  payload = payload - 'icons' || '{"choices":["배터리","모터","바퀴","나사"]}'::jsonb,
  explanation = '배터리는 전기를 저장하는 곳이에요.',
  updated_at = now()
WHERE id = 'q35';

UPDATE questions SET
  prompt = '로봇이 불빛으로 신호를 보내는 부품은 무엇인가요?',
  payload = payload - 'icons' || '{"choices":["LED","모터","기어","배터리"]}'::jsonb,
  explanation = 'LED는 전기가 흐르면 빛을 내요.',
  updated_at = now()
WHERE id = 'q36';

UPDATE questions SET
  prompt = '3D 프린터를 사용하기 전에 먼저 해야 할 일은?',
  payload = payload - 'icons' || '{"choices":["컴퓨터로 모양을 설계하기","바로 출력 버튼 누르기","완성품 색칠하기","출력물을 다듬기"]}'::jsonb,
  explanation = '먼저 설계도를 만들어야 3D 프린터가 물건을 만들 수 있어요.',
  updated_at = now()
WHERE id = 'q37';

UPDATE questions SET
  prompt = '로봇 팔에서 물건을 잡는 부분은 어디인가요?',
  payload = payload - 'icons' || '{"choices":["그리퍼","모터","센서","관절"]}'::jsonb,
  explanation = '그리퍼는 로봇의 손처럼 물건을 잡아요.',
  updated_at = now()
WHERE id = 'q38';

UPDATE questions SET
  prompt = '회로가 끊기면 불이 꺼질까요?',
  payload = payload - 'icons',
  explanation = '전기가 흐르려면 회로가 이어져 있어야 해요.',
  updated_at = now()
WHERE id = 'q39';

UPDATE questions SET
  prompt = '기어 크기를 바꾸면 회전 속도가 바뀔까요?',
  payload = payload - 'icons',
  explanation = '큰 기어와 작은 기어가 맞물리면 속도가 달라져요.',
  updated_at = now()
WHERE id = 'q40';

UPDATE questions SET
  prompt = '센서는 빛, 소리, 거리도 알아챌 수 있나요?',
  payload = payload - 'icons',
  explanation = '센서는 로봇의 눈과 귀 역할을 해요.',
  updated_at = now()
WHERE id = 'q41';

UPDATE questions SET
  prompt = '로봇은 프로그램 없이 혼자 생각할 수 있을까요?',
  payload = payload - 'icons',
  explanation = '로봇은 프로그램이 있어야 움직일 수 있어요.',
  updated_at = now()
WHERE id = 'q42';

UPDATE questions SET
  prompt = '로봇 키트 조립 순서는 어떻게 되나요?',
  payload = payload - 'icons' || '{"items":["🧰 부품 확인","🛞 모터·바퀴 조립","🔋 배터리 연결","🔘 켜서 확인"]}'::jsonb,
  explanation = '만들 때는 조립 순서를 지켜야 잘 작동해요.',
  updated_at = now()
WHERE id = 'q43';

UPDATE questions SET
  prompt = 'LED 불을 켜는 순서는 무엇인가요?',
  payload = payload - 'icons' || '{"items":["🧰 재료 준비","〰️ 전선으로 잇기","🔘 스위치 켜기","💡 켜졌는지 확인"]}'::jsonb,
  explanation = 'LED를 켜려면 각 단계를 차례대로 해야 해요.',
  updated_at = now()
WHERE id = 'q44';

UPDATE questions SET
  prompt = '3D 프린터로 열쇠고리 만들기 순서',
  payload = payload - 'icons' || '{"items":["✏️ 모양 설계","💾 파일 저장","🖨️ 출력","🪚 다듬기"]}'::jsonb,
  explanation = '모양을 설계하고 저장한 뒤 출력하고 다듬는 순서예요.',
  updated_at = now()
WHERE id = 'q45';

UPDATE questions SET
  prompt = '전기로 바퀴를 돌리는 부품은?',
  payload = payload - 'icons',
  explanation = '모터는 전기를 받아 빙글빙글 돌고 바퀴를 움직여요.',
  updated_at = now()
WHERE id = 'q46';

UPDATE questions SET
  prompt = '같은 명령을 여러 번 하는 것은?',
  payload = payload - 'icons' || '{"choices":["반복","멈춤","삭제","저장"]}'::jsonb,
  explanation = '반복은 같은 일을 여러 번 하게 하는 명령이에요.',
  updated_at = now()
WHERE id = 'q47';

UPDATE questions SET
  prompt = '“비가 오면 우산”처럼 상황에 따라 달라지는 것은?',
  payload = payload - 'icons' || '{"choices":["조건문","반복문","변수","출력"]}'::jsonb,
  explanation = '조건문은 상황에 맞는 일을 하게 해 줘요.',
  updated_at = now()
WHERE id = 'q48';

UPDATE questions SET
  prompt = '버그를 찾아 고치는 일을 뭐라고 하나요?',
  payload = payload - 'icons' || '{"choices":["디버깅","다운로드","충전","로그인"]}'::jsonb,
  explanation = '버그를 고치는 것을 디버깅이라고 해요.',
  updated_at = now()
WHERE id = 'q49';

UPDATE questions SET
  prompt = '게임 점수처럼 바뀌는 값을 담는 상자는?',
  payload = payload - 'icons' || '{"choices":["변수","반복문","조건문","함수"]}'::jsonb,
  explanation = '변수는 변하는 값을 담는 상자 같은 거예요.',
  updated_at = now()
WHERE id = 'q50';

UPDATE questions SET
  prompt = '알고리즘은 문제 해결 순서인가요?',
  payload = payload - 'icons',
  explanation = '알고리즘은 문제를 푸는 차례를 말해요.',
  updated_at = now()
WHERE id = 'q51';

UPDATE questions SET
  prompt = '명령 순서를 바꿔도 결과가 같을까요?',
  payload = payload - 'icons',
  explanation = '명령 순서가 달라지면 결과도 바뀔 수 있어요.',
  updated_at = now()
WHERE id = 'q53';

UPDATE questions SET
  prompt = '컴퓨터는 틀린 명령도 실행하나요?',
  payload = payload - 'icons',
  explanation = '컴퓨터는 명령이 맞는지 판단하지 못해요.',
  updated_at = now()
WHERE id = 'q54';

UPDATE questions SET
  prompt = '라면 끓이는 순서는 어떻게 되나요?',
  payload = payload - 'icons' || '{"items":["💧 냄비에 물 붓기","🔥 물 끓이기","🍜 면·스프 넣기","⏲️ 3분 뒤 불 끄기"]}'::jsonb,
  explanation = '순서대로 하면 맛있는 라면이 돼요.',
  updated_at = now()
WHERE id = 'q55';

UPDATE questions SET
  prompt = '횡단보도 건너는 올바른 순서',
  payload = payload - 'icons' || '{"items":["✋ 멈춰 서기","🟢 초록불 확인","👀 왼쪽·오른쪽 보기","🙋 손 들고 건너기"]}'::jsonb,
  explanation = '신호와 차를 잘 확인하고 안전하게 건너야 해요.',
  updated_at = now()
WHERE id = 'q56';

UPDATE questions SET
  prompt = '고장 난 전광판 고치는 순서',
  payload = payload - 'icons' || '{"items":["🔍 켜서 고장 난 칸 찾기","⏻ 전원 끄기","🔧 새 칸으로 바꾸기","✅ 다시 켜서 확인"]}'::jsonb,
  explanation = '문제를 찾고 고쳐서 제대로 작동하는지 확인해요.',
  updated_at = now()
WHERE id = 'q57';

UPDATE questions SET
  prompt = '깃발까지 가는 명령 순서',
  payload = payload - 'icons' || '{"items":["출발하기","앞으로 2칸","오른쪽으로 돌기","앞으로 1칸","멈춤"]}'::jsonb,
  explanation = '순서대로 움직이면 깃발에 도착해요.',
  updated_at = now()
WHERE id = 'q58';

UPDATE questions SET
  prompt = '주차 칸에 차 세우는 순서',
  payload = payload - 'icons' || '{"items":["시동 켜기","주차 칸 앞까지 가기","뒤로 천천히 들어가기","멈추기","시동 끄기"]}'::jsonb,
  explanation = '단계마다 순서대로 해야 안전하게 주차해요.',
  updated_at = now()
WHERE id = 'q59';

UPDATE questions SET
  prompt = '로봇 청소기 청소 순서',
  payload = payload - 'icons' || '{"items":["충전기에서 출발","앞으로 가며 청소","벽을 만나면 돌기","충전기로 돌아가기"]}'::jsonb,
  explanation = '센서가 벽을 느끼면 방향을 바꾸는 명령이에요.',
  updated_at = now()
WHERE id = 'q60';

UPDATE questions SET
  prompt = '초록불에 교차로 지나가는 순서',
  payload = payload - 'icons' || '{"items":["신호등 보기","초록불이면 출발","앞으로 3칸","멈춤"]}'::jsonb,
  explanation = '신호를 확인하고 정해진 만큼 이동해요.',
  updated_at = now()
WHERE id = 'q61';

UPDATE questions SET
  prompt = '문제를 푸는 순서를 뭐라고 할까요?',
  payload = payload - 'icons',
  explanation = '알고리즘은 문제를 푸는 순서예요.',
  updated_at = now()
WHERE id = 'q62';

UPDATE questions SET
  prompt = 'AI가 사람 얼굴을 알아보는 기술은 무엇인가요?',
  payload = payload - 'icons' || '{"choices":["얼굴 인식","음성 인식","글자 인식","자동 번역"]}'::jsonb,
  explanation = '얼굴 인식은 사진 속 얼굴 특징을 찾아 사람을 구분해요.',
  updated_at = now()
WHERE id = 'q100';

UPDATE questions SET
  prompt = '한국어를 영어로 바꾸는 AI 기술은 무엇일까요?',
  payload = payload - 'icons' || '{"choices":["기계 번역","음성 인식","얼굴 인식","추천 시스템"]}'::jsonb,
  explanation = 'AI는 많은 문장 예시를 배워서 언어를 바꿔 줘요.',
  updated_at = now()
WHERE id = 'q101';

UPDATE questions SET
  prompt = '사진마다 이름표를 붙이는 일을 뭐라고 하나요?',
  payload = payload - 'icons' || '{"choices":["라벨링","분류","데이터 수집","예측"]}'::jsonb,
  explanation = '데이터에 정답 이름표를 붙이는 일을 라벨링이라고 해요.',
  updated_at = now()
WHERE id = 'q102';

UPDATE questions SET
  prompt = '강아지 사진만 보고 배운 AI는?',
  payload = payload - 'icons' || '{"choices":["고양이도 강아지라고 해요","고양이를 완벽하게 알아봐요","강아지를 하나도 못 알아봐요","혼자 고양이 사진을 찾아 배워요"]}'::jsonb,
  explanation = 'AI는 배운 것만 알아요. 그래서 여러 종류의 사진을 배워야 해요.',
  updated_at = now()
WHERE id = 'q103';

UPDATE questions SET
  prompt = '자율주행 자동차에 필요 없는 정보는?',
  payload = payload - 'icons' || '{"choices":["운전자가 좋아하는 노래","신호등 색","길 건너는 사람","차선"]}'::jsonb,
  explanation = '자동차는 안전과 관련된 신호등, 사람, 차선 정보를 꼭 알아야 해요.',
  updated_at = now()
WHERE id = 'q104';

UPDATE questions SET
  prompt = 'AI는 사람이 준 데이터로 배우나요?',
  payload = payload - 'icons',
  explanation = 'AI는 사람이 만든 데이터를 보고 규칙을 배워요.',
  updated_at = now()
WHERE id = 'q105';

UPDATE questions SET
  prompt = 'AI 챗봇에 집 주소 알려 줘도 될까요?',
  payload = payload - 'icons',
  explanation = '개인정보는 AI에게도 함부로 알려 주면 안 돼요.',
  updated_at = now()
WHERE id = 'q108';

UPDATE questions SET
  prompt = '다음에 올 색깔은 무엇일까요?',
  payload = payload - 'icons',
  explanation = '빨강과 노랑이 하나씩 번갈아 나오는 규칙이에요.',
  updated_at = now()
WHERE id = 'q109';

UPDATE questions SET
  prompt = '다음에 올 숫자는 무엇인가요?',
  payload = payload - 'icons',
  explanation = '숫자가 3씩 작아지는 규칙이에요.',
  updated_at = now()
WHERE id = 'q110';

UPDATE questions SET
  prompt = '다음에 올 동물은 무엇일까요?',
  payload = payload - 'icons',
  explanation = '사자, 코끼리, 기린이 계속 반복돼요.',
  updated_at = now()
WHERE id = 'q111';

UPDATE questions SET
  prompt = '다음에 올 숫자는 무엇인가요?',
  payload = payload - 'icons',
  explanation = '1×1, 2×2, 3×3… 6×6=36이에요.',
  updated_at = now()
WHERE id = 'q112';

UPDATE questions SET
  prompt = '말을 듣고 글자로 바꾸는 기술은?',
  payload = payload - 'icons',
  explanation = '음성 인식은 AI 스피커와 받아쓰기에 쓰여요.',
  updated_at = now()
WHERE id = 'q113';

UPDATE questions SET
  prompt = 'AI가 동물 사진을 맞히려면 무엇을 볼까요?',
  payload = payload - 'icons' || '{"choices":["동물의 모양과 특징","파일 이름","찍은 날짜","화면 밝기"]}'::jsonb,
  explanation = 'AI는 귀 모양, 무늬 같은 특징을 보고 구분해요.',
  updated_at = now()
WHERE id = 'q114';

UPDATE questions SET
  prompt = '인터넷 정보가 맞는지 알려면?',
  payload = payload - 'icons' || '{"choices":["여러 곳에서 찾아보기","제목만 읽기","바로 퍼뜨리기","댓글 수만 보기"]}'::jsonb,
  explanation = '믿을 만한 여러 곳을 비교해야 해요.',
  updated_at = now()
WHERE id = 'q116';

UPDATE questions SET
  prompt = '파일을 정리하는 곳은 어디일까요?',
  payload = payload - 'icons' || '{"choices":["폴더","파일","바탕화면","휴지통"]}'::jsonb,
  explanation = '폴더에 파일을 나눠 담으면 찾기 편해요.',
  updated_at = now()
WHERE id = 'q117';

UPDATE questions SET
  prompt = '결과를 밖으로 보여 주는 장치는 무엇일까요?',
  payload = payload - 'icons' || '{"choices":["프린터","키보드","마우스","마이크"]}'::jsonb,
  explanation = '프린터는 컴퓨터 안의 결과를 종이로 보여 주는 출력 장치예요.',
  updated_at = now()
WHERE id = 'q118';

UPDATE questions SET
  prompt = '기분 나쁜 말 들으면 어떻게 할까요?',
  payload = payload - 'icons' || '{"choices":["캡처해서 어른에게 알리기","똑같이 욕하기","혼자 계속 참기","내 주소 알려 주기"]}'::jsonb,
  explanation = '증거를 남기고 믿을 수 있는 어른에게 도움을 요청해요.',
  updated_at = now()
WHERE id = 'q119';

UPDATE questions SET
  prompt = '비밀번호를 위험하게 하는 행동은?',
  payload = payload - 'icons' || '{"choices":["모든 곳에 같은 비밀번호 쓰기","길게 만들기","숫자·기호 섞기","2단계 인증 켜기"]}'::jsonb,
  explanation = '한 곳이 털리면 다른 곳도 위험해져서 사이트마다 달리 써야 해요.',
  updated_at = now()
WHERE id = 'q120';

UPDATE questions SET
  prompt = '공공 와이파이에서는 비밀번호를 조심해야 할까요?',
  payload = payload - 'icons',
  explanation = '공공 와이파이는 다른 사람이 볼 수 있어서 조심해야 해요.',
  updated_at = now()
WHERE id = 'q121';

UPDATE questions SET
  prompt = '친구에게 물어보지 않고 사진 올려도 될까요?',
  payload = payload - 'icons',
  explanation = '친구 사진은 꼭 친구한테 먼저 물어보고 올려야 해요.',
  updated_at = now()
WHERE id = 'q122';

UPDATE questions SET
  prompt = '마이크는 출력 장치일까요?',
  payload = payload - 'icons',
  explanation = '마이크는 소리를 컴퓨터에 넣는 입력 장치예요.',
  updated_at = now()
WHERE id = 'q124';

UPDATE questions SET
  prompt = '별 모양을 똑같이 색칠해 보세요!',
  payload = payload - 'icons',
  explanation = '작은 점 하나하나를 켜서 그림을 만드는 게 픽셀이에요.',
  updated_at = now()
WHERE id = 'q125';

UPDATE questions SET
  prompt = '집 모양을 똑같이 색칠해 보세요!',
  payload = payload - 'icons',
  explanation = '픽셀이라는 작은 점들이 모여서 그림을 만들어요.',
  updated_at = now()
WHERE id = 'q126';

UPDATE questions SET
  prompt = '로봇 얼굴을 똑같이 색칠해 보세요!',
  payload = payload - 'icons',
  explanation = '칸이 많으면 더 자세한 그림을 만들 수 있어요.',
  updated_at = now()
WHERE id = 'q127';

UPDATE questions SET
  prompt = '나만 아는 로그인 열쇠는 무엇일까요?',
  payload = payload - 'icons',
  explanation = '비밀번호는 나만 알고 있어야 해요.',
  updated_at = now()
WHERE id = 'q128';

UPDATE questions SET
  prompt = '빛의 밝기를 알아보는 센서는 무엇인가요?',
  payload = payload - 'icons' || '{"choices":["조도 센서","온도 센서","소리 센서","무게 센서"]}'::jsonb,
  explanation = '조도 센서는 밝고 어두운 정도를 재요.',
  updated_at = now()
WHERE id = 'q130';

UPDATE questions SET
  prompt = '로봇이 소리를 내는 부품은 무엇인가요?',
  payload = payload - 'icons' || '{"choices":["스피커","배터리","바퀴","센서"]}'::jsonb,
  explanation = '스피커는 전기 신호를 소리로 바꾸는 부품이에요.',
  updated_at = now()
WHERE id = 'q131';

UPDATE questions SET
  prompt = '큰 기어가 1바퀴 돌면 작은 기어는 어떻게 될까요?',
  payload = payload - 'icons' || '{"choices":["여러 바퀴","딱 1바퀴","반 바퀴","안 돌아요"]}'::jsonb,
  explanation = '작은 기어는 이가 적어 여러 바퀴 빨리 돌아요.',
  updated_at = now()
WHERE id = 'q132';

UPDATE questions SET
  prompt = '회로에서 전기를 켜고 끄는 부품은 무엇인가요?',
  payload = payload - 'icons' || '{"choices":["스위치","전선","건전지","LED"]}'::jsonb,
  explanation = '스위치는 전기 길을 열고 닫는 역할을 해요.',
  updated_at = now()
WHERE id = 'q133';

UPDATE questions SET
  prompt = '라인 트레이서가 검은 선을 알아보는 이유는?',
  payload = payload - 'icons' || '{"choices":["검은색은 빛을 적게 반사해서","검은색이 더 따뜻해서","선에서 소리가 나서","선이 더 무거워서"]}'::jsonb,
  explanation = '검은 선은 빛을 거의 반사하지 않아서 구분할 수 있어요.',
  updated_at = now()
WHERE id = 'q134';

UPDATE questions SET
  prompt = '모터 전선 두 개를 바꿔 이으면 반대로 돌까요?',
  payload = payload - 'icons',
  explanation = '전기가 흐르는 방향이 바뀌면 모터도 반대로 돌아가요.',
  updated_at = now()
WHERE id = 'q135';

UPDATE questions SET
  prompt = '3D 프린터는 종이에만 인쇄하나요?',
  payload = payload - 'icons',
  explanation = '3D 프린터는 플라스틱 등을 쌓아 입체 물건을 만들어요.',
  updated_at = now()
WHERE id = 'q138';

UPDATE questions SET
  prompt = '종이 비행기 만드는 순서는?',
  payload = payload - 'icons' || '{"items":["📄 반으로 접기","📐 모서리 접기","🔻 날개 접기","✈️ 날려 보기"]}'::jsonb,
  explanation = '접는 순서를 지켜야 비행기가 잘 날아요.',
  updated_at = now()
WHERE id = 'q139';

UPDATE questions SET
  prompt = '장애물 피하는 로봇 만들기 순서는?',
  payload = payload - 'icons' || '{"items":["📡 거리 센서 달기","💻 센서 읽는 코드 짜기","↪️ 가까우면 방향 바꾸기","🧪 직접 시험하기"]}'::jsonb,
  explanation = '만들고 코딩하고 시험하는 순서로 고쳐 나가요.',
  updated_at = now()
WHERE id = 'q140';

UPDATE questions SET
  prompt = '발명품 만드는 순서는 어떻게 될까요?',
  payload = payload - 'icons' || '{"items":["😣 불편한 점 찾기","✏️ 아이디어 그리기","🛠️ 만들어 보기","🔁 써 보고 고치기"]}'::jsonb,
  explanation = '불편한 점을 찾는 것부터 써 보고 고치는 것까지 차례대로 해요.',
  updated_at = now()
WHERE id = 'q141';

UPDATE questions SET
  prompt = '빛, 소리, 거리를 알아채는 부품은 무엇일까요?',
  payload = payload - 'icons',
  explanation = '센서는 로봇이 주변을 느끼는 부품이에요.',
  updated_at = now()
WHERE id = 'q142';

UPDATE questions SET
  prompt = '전기가 흐르는 길을 뭐라고 할까요?',
  payload = payload - 'icons' || '{"choices":["회로","건전지","스위치","전구"]}'::jsonb,
  explanation = '전지, 전선, 전구가 이어진 전기의 길을 회로라고 해요.',
  updated_at = now()
WHERE id = 'q143';

UPDATE questions SET
  prompt = '로봇 배터리가 다 떨어지면 어떻게 될까요?',
  payload = payload - 'icons' || '{"choices":["모터가 멈춰요","센서만 계속 돌아가요","바퀴가 거꾸로 돌아요","LED만 더 밝아져요"]}'::jsonb,
  explanation = '배터리가 없으면 모터와 센서가 작동하지 않아요.',
  updated_at = now()
WHERE id = 'q144';

UPDATE questions SET
  prompt = '명령을 차례대로 하는 것은 무엇일까요?',
  payload = payload - 'icons' || '{"choices":["순차","반복","조건","변수"]}'::jsonb,
  explanation = '순차 실행은 명령을 순서대로 하는 거예요.',
  updated_at = now()
WHERE id = 'q145';

UPDATE questions SET
  prompt = '‘앞으로 1칸’을 5번 쓰는 대신 무엇을 할까요?',
  payload = payload - 'icons' || '{"choices":["5번 반복하기","만약 블록 넣기","변수 만들기","순서 바꾸기"]}'::jsonb,
  explanation = '반복을 쓰면 같은 명령을 짧고 쉽게 쓸 수 있어요.',
  updated_at = now()
WHERE id = 'q146';

UPDATE questions SET
  prompt = '‘만약 벽이 있으면 돌아’에서 ‘만약’은?',
  payload = payload - 'icons' || '{"choices":["조건","반복","변수","함수"]}'::jsonb,
  explanation = '조건에 따라 다르게 행동하게 하는 것이 조건문이에요.',
  updated_at = now()
WHERE id = 'q147';

UPDATE questions SET
  prompt = '큰 문제를 나눠 푸는 생각은 무엇일까요?',
  payload = payload - 'icons' || '{"choices":["분해","추상화","패턴 인식","알고리즘"]}'::jsonb,
  explanation = '문제를 작게 쪼개면 하나씩 해결하기 쉬워져요.',
  updated_at = now()
WHERE id = 'q148';

UPDATE questions SET
  prompt = '순서도는 일의 순서를 그림으로 나타낸 걸까요?',
  payload = payload - 'icons',
  explanation = '순서도는 일의 순서를 그림으로 쉽게 보여 줘요.',
  updated_at = now()
WHERE id = 'q149';

UPDATE questions SET
  prompt = '버그가 있으면 다르게 움직일 수 있나요?',
  payload = payload - 'icons',
  explanation = '버그가 있으면 프로그램이 제대로 작동하지 않아요. 버그를 고치는 걸 디버깅이라고 해요.',
  updated_at = now()
WHERE id = 'q150';

UPDATE questions SET
  prompt = '학교 갈 때 준비하는 순서는 어떻게 되나요?',
  payload = payload - 'icons' || '{"items":["👕 잠옷 벗기","👚 옷 입기","👟 신발 신기","🚪 집 나서기"]}'::jsonb,
  explanation = '하루 일과도 순서대로 나누면 알고리즘이 돼요.',
  updated_at = now()
WHERE id = 'q152';

UPDATE questions SET
  prompt = '샌드위치를 만드는 순서는?',
  payload = payload - 'icons' || '{"items":["🍞 빵 놓기","🍓 잼 바르기","🍞 빵 덮기","➗ 반으로 자르기"]}'::jsonb,
  explanation = '순서가 바뀌면 샌드위치 모양과 맛도 달라져요.',
  updated_at = now()
WHERE id = 'q153';

UPDATE questions SET
  prompt = '퀴즈 게임에서 점수 프로그램 순서는?',
  payload = payload - 'icons' || '{"items":["📦 점수 0으로 만들기","❓ 문제 내기","➕ 맞히면 점수 10점 더하기","📺 점수 보여 주기"]}'::jsonb,
  explanation = '점수를 먼저 만들고, 바꾸고, 보여 주는 순서예요.',
  updated_at = now()
WHERE id = 'q154';

UPDATE questions SET
  prompt = '사과를 바구니에 담는 순서는?',
  payload = payload - 'icons' || '{"items":["사과 앞까지 가기","집게 벌리기","집게 닫아 사과 잡기","바구니까지 가기","집게 벌려 사과 놓기"]}'::jsonb,
  explanation = '집게를 벌려야 잡고, 바구니에 가서 놓을 수 있어요.',
  updated_at = now()
WHERE id = 'q155';

UPDATE questions SET
  prompt = '신호등 프로그램을 만드는 순서는?',
  payload = payload - 'icons' || '{"items":["신호등 보기","만약 빨간불이면 멈춤","초록불이 되면 출발","앞으로 3칸 가기"]}'::jsonb,
  explanation = '만약(조건)과 차례대로 실행하기를 함께 써요.',
  updated_at = now()
WHERE id = 'q156';

UPDATE questions SET
  prompt = '도로카가 네모를 그리는 순서는?',
  payload = payload - 'icons' || '{"items":["펜 내리기","4번 반복 시작","앞으로 2칸 + 오른쪽 돌기","반복 끝","펜 올리기"]}'::jsonb,
  explanation = '반복 명령으로 정사각형을 쉽게 그려요.',
  updated_at = now()
WHERE id = 'q157';

UPDATE questions SET
  prompt = '프로그램 속 실수를 뭐라고 할까요?',
  payload = payload - 'icons',
  explanation = '프로그램 실수를 버그라고 부르고 디버깅으로 고쳐요.',
  updated_at = now()
WHERE id = 'q158';

UPDATE questions SET
  prompt = '도로카에게 앞으로 3칸 가라고 하려면?',
  payload = payload - 'icons' || '{"choices":["명령 블록","센서","변수","순서도"]}'::jsonb,
  explanation = '명령 블록을 쌓아 로봇에게 할 일을 알려 줘요.',
  updated_at = now()
WHERE id = 'q159';

UPDATE questions SET
  prompt = '사과 100장, 바나나 3장으로 배운 AI는?',
  payload = payload - 'icons' || '{"choices":["바나나를 사과로 착각해요","사과를 바나나로 착각해요","둘 다 완벽하게 구분해요","너무 많아 아무것도 못 배워요"]}'::jsonb,
  explanation = '한쪽 데이터가 많으면 AI가 그쪽으로 치우쳐요.',
  updated_at = now()
WHERE id = 'q160';

UPDATE questions SET
  prompt = 'AI가 그럴듯한 거짓 답을 지어내는 것은?',
  payload = payload - 'icons' || '{"choices":["환각(할루시네이션)","업데이트","학습","번역"]}'::jsonb,
  explanation = 'AI는 모르는 것도 아는 것처럼 지어낼 수 있어요. 이것을 환각이라고 하니 꼭 다시 확인해요.',
  updated_at = now()
WHERE id = 'q161';

UPDATE questions SET
  prompt = '다음에 올 숫자는 무엇인가요?',
  payload = payload - 'icons',
  explanation = '더하는 수가 1씩 늘어요. 10에 5를 더하면 15가 돼요.',
  updated_at = now()
WHERE id = 'q162';

UPDATE questions SET
  prompt = 'AI 스피커 근처에서는 비밀 이야기를 조심할까요?',
  payload = payload - 'icons',
  explanation = 'AI 스피커는 말을 듣고 있으니 개인정보는 조심해야 해요.',
  updated_at = now()
WHERE id = 'q163';

UPDATE questions SET
  prompt = '게임 사이트 로그인 순서는 어떻게 되나요?',
  payload = payload - 'icons' || '{"items":["💻 컴퓨터 켜기","🌐 브라우저 열기","⌨️ 주소 입력하기","🔑 아이디와 비밀번호 입력"]}'::jsonb,
  explanation = '한 단계가 끝나야 다음 단계를 할 수 있어요.',
  updated_at = now()
WHERE id = 'q164';

UPDATE questions SET
  prompt = '학교 컴퓨터를 안전하게 끝내는 순서는?',
  payload = payload - 'icons' || '{"items":["💾 작업 저장하기","🚪 로그아웃하기","❎ 브라우저 닫기","⏻ 컴퓨터 끄기"]}'::jsonb,
  explanation = '로그아웃을 꼭 해야 다음 사람이 내 계정을 쓰지 못해요.',
  updated_at = now()
WHERE id = 'q165';

UPDATE questions SET
  prompt = '오른쪽 화살표를 똑같이 색칠해 보세요!',
  payload = payload - 'icons',
  explanation = '화살표 머리와 몸통을 줄마다 나누어 색칠하면 쉬워요.',
  updated_at = now()
WHERE id = 'q166';

UPDATE questions SET
  prompt = '어두워지면 저절로 켜지는 가로등 부품은?',
  payload = payload - 'icons' || '{"choices":["조도 센서 + LED","소리 센서 + 모터","온도 센서 + 스피커","조도 센서 + 모터"]}'::jsonb,
  explanation = '조도 센서가 어두운지 알아채고, LED가 불을 켜 줘요.',
  updated_at = now()
WHERE id = 'q167';

UPDATE questions SET
  prompt = '박수 치면 움직이는 로봇 만드는 순서는?',
  payload = payload - 'icons' || '{"items":["🎙️ 소리 센서 달기","💻 센서 읽는 코드 짜기","🌀 소리 크면 모터 켜기","👏 박수로 시험해 보기"]}'::jsonb,
  explanation = '만들고, 코딩하고, 시험하는 순서대로 완성해요.',
  updated_at = now()
WHERE id = 'q168';

UPDATE questions SET
  prompt = '돌을 만나면 피해 가는 명령 순서는?',
  payload = payload - 'icons' || '{"items":["앞으로 가기","만약 앞에 장애물이 있으면","오른쪽으로 돌기","다시 앞으로 가기"]}'::jsonb,
  explanation = '만약 앞에 장애물이 있으면 돌아서 피해 가요.',
  updated_at = now()
WHERE id = 'q169';

UPDATE questions SET
  prompt = '같은 춤을 3번 추는 프로그램 순서는?',
  payload = payload - 'icons' || '{"items":["음악 켜기","3번 반복 시작","점프하고 박수 치기","반복 끝","음악 끄기"]}'::jsonb,
  explanation = '반복 시작과 끝 사이에 동작을 넣어 여러 번 해요.',
  updated_at = now()
WHERE id = 'q170';

UPDATE questions SET
  prompt = '인터넷 기사가 믿을 만한지 어떻게 확인할까요?',
  payload = payload - 'icons' || '{"choices":["누가 언제 썼고 근거가 있는지 보기","조회 수가 많은지 보기","제목이 재미있는지 보기","사진이 많은지 보기"]}'::jsonb,
  explanation = '글쓴이, 날짜, 근거를 확인해야 제대로 된 기사인지 알 수 있어요.',
  updated_at = now()
WHERE id = 'q171';

UPDATE questions SET
  prompt = '사진을 올리면 찍은 장소가 퍼질 수 있나요?',
  payload = payload - 'icons',
  explanation = '사진에는 위치 정보가 저장될 수 있어요. 올리기 전에 꺼야 해요.',
  updated_at = now()
WHERE id = 'q172';

UPDATE questions SET
  prompt = '사진을 안전하게 보내려면 어떤 순서일까요?',
  payload = payload - 'icons' || '{"items":["🖼️ 보낼 사진 고르기","🔍 얼굴과 주소 확인하기","📤 친구에게 보내기","✅ 잘 받았는지 확인하기"]}'::jsonb,
  explanation = '개인정보가 있는지 먼저 확인하고 보내야 해요.',
  updated_at = now()
WHERE id = 'q173';

UPDATE questions SET
  prompt = '안경 쓴 학생 사진만 보고 배운 AI는?',
  payload = payload - 'icons' || '{"choices":["안경 안 쓴 학생은 학생이 아니라고 해요","안경 쓴 학생을 못 알아봐요","모든 사람이 학생이라고 해요","사진 속 안경을 지워요"]}'::jsonb,
  explanation = '데이터가 치우치면 AI도 한쪽으로만 배워서 잘못 알 수 있어요.',
  updated_at = now()
WHERE id = 'q174';

UPDATE questions SET
  prompt = '“내일 비 올 확률 70%” 뜻은 무엇일까요?',
  payload = payload - 'icons' || '{"choices":["비가 올 가능성은 높지만 안 올 수도 있어요","내일 꼭 비가 올 거예요","하루 중 70% 동안 비가 와요","AI가 70%만 맞아요"]}'::jsonb,
  explanation = '이런 날이 10번 있으면 7번쯤 비가 온다는 뜻이에요. 우산을 챙기면 좋아요.',
  updated_at = now()
WHERE id = 'q175';

UPDATE questions SET
  prompt = 'AI는 정답 없이 비슷한 것끼리 묶을 수 있나요?',
  payload = payload - 'icons',
  explanation = 'AI는 정답 없이도 비슷한 것끼리 모으는 법을 배울 수 있어요.',
  updated_at = now()
WHERE id = 'q176';

UPDATE questions SET
  prompt = '같은 모터로 무거운 상자를 들려면 어떻게 할까요?',
  payload = payload - 'icons' || '{"choices":["작은 기어가 큰 기어를 돌려요","큰 기어가 작은 기어를 돌려요","같은 크기 기어를 사용해요","기어 없이 모터만 써요"]}'::jsonb,
  explanation = '작은 기어가 큰 기어를 돌리면 힘이 세져 무거운 상자를 들 수 있어요.',
  updated_at = now()
WHERE id = 'q177';

UPDATE questions SET
  prompt = '건전지 2개를 일렬로 이으면 전구가 더 밝을까요?',
  payload = payload - 'icons',
  explanation = '건전지를 일렬로(직렬로) 이으면 전압이 커져서 전구가 더 밝아져요.',
  updated_at = now()
WHERE id = 'q178';

UPDATE questions SET
  prompt = '자동문이 움직이는 순서는 어떻게 될까요?',
  payload = payload - 'icons' || '{"items":["📡 사람이 오는지 센서로 확인","🌀 문 열기","⏳ 사람 지나갈 때까지 기다리기","🌀 문 닫기"]}'::jsonb,
  explanation = '센서가 사람을 알아보고 문을 열고 닫는 거예요.',
  updated_at = now()
WHERE id = 'q179';

UPDATE questions SET
  prompt = '10점 이상이면 ''통과''. 딱 10점은 어떻게 될까요?',
  payload = payload - 'icons' || '{"choices":["통과","다시","아무것도 안 나와요","둘 다 나와요"]}'::jsonb,
  explanation = '10도 10 이상에 들어가서 통과예요.',
  updated_at = now()
WHERE id = 'q180';

UPDATE questions SET
  prompt = '멈추는 조건이 없으면 반복이 안 끝날 수 있을까요?',
  payload = payload - 'icons',
  explanation = '멈추는 조건이 없으면 계속 반복하는 무한 반복이 돼요.',
  updated_at = now()
WHERE id = 'q181';

UPDATE questions SET
  prompt = '사과 3개를 모두 주우려면 어떤 순서로 할까요?',
  payload = payload - 'icons' || '{"items":["3번 반복 시작","앞으로 1칸 가기","사과 줍기","반복 끝","바구니에 넣기"]}'::jsonb,
  explanation = '앞으로 1칸 가서 사과 줍는 동작을 3번 반복해요.',
  updated_at = now()
WHERE id = 'q182';

UPDATE questions SET
  prompt = '비밀번호가 맞으면 문을 여는 순서는?',
  payload = payload - 'icons' || '{"items":["비밀번호 입력 받기","만약 비밀번호가 맞으면","문 열기","아니면 \"다시 입력하세요\" 말하기"]}'::jsonb,
  explanation = '만약 맞으면 문을 열고, 아니면 다시 입력하라고 해요.',
  updated_at = now()
WHERE id = 'q183';

UPDATE questions SET
  prompt = '배터리가 부족하면 충전하러 갈 순서는?',
  payload = payload - 'icons' || '{"items":["배터리 확인하기","만약 배터리가 20%보다 적으면","충전기로 가기","충전 시작하기"]}'::jsonb,
  explanation = '먼저 배터리를 확인하고, 부족할 때만 충전하러 가요.',
  updated_at = now()
WHERE id = 'q184';

UPDATE questions SET
  prompt = '10부터 거꾸로 세고 출발하는 순서는?',
  payload = payload - 'icons' || '{"items":["숫자를 10으로 정하기","숫자가 0이 될 때까지 반복","숫자 말하고 1 빼기","반복 끝","출발하기"]}'::jsonb,
  explanation = '숫자를 정하고, 반복하며 숫자를 줄이고, 반복이 끝나면 출발해요.',
  updated_at = now()
WHERE id = 'q185';

UPDATE questions SET
  prompt = '박수 소리가 들리면 춤추는 순서는?',
  payload = payload - 'icons' || '{"items":["소리 듣기","만약 박수 소리가 들리면","춤추기","춤이 끝나면 인사하기"]}'::jsonb,
  explanation = '소리를 듣고 조건을 확인한 뒤에 춤을 춰요.',
  updated_at = now()
WHERE id = 'q186';

UPDATE questions SET
  prompt = '버튼을 누르는 것처럼 일이 생기면 실행되는 것은?',
  payload = payload - 'icons' || '{"choices":["이벤트","변수","반복","순서도"]}'::jsonb,
  explanation = '버튼 누르기 같은 일이 생기면 실행되는 것을 이벤트라고 해요.',
  updated_at = now()
WHERE id = 'q187';

UPDATE questions SET
  prompt = '점수 0에서 2를 3번 더하면 몇 점일까요?',
  payload = payload - 'icons' || '{"choices":["6","2","3","5"]}'::jsonb,
  explanation = '0 → 2 → 4 → 6, 2를 세 번 더하면 6이 돼요.',
  updated_at = now()
WHERE id = 'q188';

UPDATE questions SET
  prompt = '명령 묶음에 이름을 붙여 불러 쓰는 것은?',
  payload = payload - 'icons' || '{"choices":["함수","변수","조건","이벤트"]}'::jsonb,
  explanation = '함수는 명령을 묶어 여러 번 쓸 수 있게 해요.',
  updated_at = now()
WHERE id = 'q189';

UPDATE questions SET
  prompt = '도로카가 왼쪽 대신 오른쪽으로 가면 먼저 할 일은?',
  payload = payload - 'icons' || '{"choices":["방향 블록부터 확인하기","같은 걸 계속 다시 실행하기","배터리 바꾸기","전부 지우고 새로 만들기"]}'::jsonb,
  explanation = '잘못된 방향 명령부터 찾아 고치는 것이 디버깅이에요.',
  updated_at = now()
WHERE id = 'q190';

UPDATE questions SET
  prompt = '글, 그림, 음악을 새로 만드는 AI는?',
  payload = payload - 'icons' || '{"choices":["생성형 AI","음성 인식","얼굴 인식","추천 AI"]}'::jsonb,
  explanation = '생성형 AI는 배운 데이터를 이용해 새로운 작품을 만들어요.',
  updated_at = now()
WHERE id = 'q191';

UPDATE questions SET
  prompt = 'AI 스피커가 가장 먼저 하는 일은?',
  payload = payload - 'icons' || '{"choices":["내 말을 글자로 바꿔요","날씨 그림을 그려요","내 얼굴을 알아봐요","전화를 걸어요"]}'::jsonb,
  explanation = 'AI 스피커는 먼저 음성 인식으로 말을 글자로 바꿔요.',
  updated_at = now()
WHERE id = 'q192';

UPDATE questions SET
  prompt = 'AI 번역기는 항상 완벽할까요?',
  payload = payload - 'icons',
  explanation = 'AI 번역도 틀릴 때가 있으니 중요한 건 다시 확인해야 해요.',
  updated_at = now()
WHERE id = 'q193';

UPDATE questions SET
  prompt = 'AI 도움을 받은 숙제는 솔직히 말해야 할까요?',
  payload = payload - 'icons',
  explanation = 'AI 도움을 받았다면 솔직히 밝히고 내용을 다시 확인해요.',
  updated_at = now()
WHERE id = 'q194';

UPDATE questions SET
  prompt = '다음에 올 숫자는 무엇인가요?',
  payload = payload - 'icons',
  explanation = '3씩 커지는 규칙이에요. 11 + 3 = 14예요.',
  updated_at = now()
WHERE id = 'q195';

UPDATE questions SET
  prompt = '지운 파일이 잠깐 모이는 곳은 어디일까요?',
  payload = payload - 'icons' || '{"choices":["휴지통","폴더","바탕화면","다운로드"]}'::jsonb,
  explanation = '휴지통에 있는 파일은 다시 꺼낼 수 있어요. 휴지통을 비우면 완전히 지워져요.',
  updated_at = now()
WHERE id = 'q196';

UPDATE questions SET
  prompt = '게임을 오래 해서 눈이 아프면 어떻게 할까요?',
  payload = payload - 'icons' || '{"choices":["쉬면서 먼 곳 보기","화면 더 밝게 하기","화면에 더 가까이","눈 비비며 계속하기"]}'::jsonb,
  explanation = '눈 건강을 지키려면 자주 쉬면서 먼 곳을 봐야 해요.',
  updated_at = now()
WHERE id = 'q197';

UPDATE questions SET
  prompt = '파일 이름 끝의 ''.jpg''는 무슨 뜻일까요?',
  payload = payload - 'icons' || '{"choices":["사진 파일","음악 파일","동영상 파일","글자 파일"]}'::jsonb,
  explanation = '파일 이름 끝을 보면 어떤 종류의 파일인지 알 수 있어요.',
  updated_at = now()
WHERE id = 'q198';

UPDATE questions SET
  prompt = '온라인 친구가 만나자고 하면 어른께 먼저 알릴까요?',
  payload = payload - 'icons',
  explanation = '온라인 친구는 진짜 사람이 아닐 수 있으니 어른께 알려야 해요.',
  updated_at = now()
WHERE id = 'q199';

UPDATE questions SET
  prompt = '와이파이는 전선 없이 인터넷에 연결하나요?',
  payload = payload - 'icons',
  explanation = '와이파이는 전파를 이용해 인터넷에 연결해 줘요.',
  updated_at = now()
WHERE id = 'q200';

UPDATE questions SET
  prompt = '의심해야 할 가짜 사이트 주소는?',
  payload = payload - 'icons' || '{"choices":["naevr.com처럼 한 글자 다른 주소","https로 시작하는 주소","회사 이름이 든 주소","자주 가던 사이트 주소"]}'::jsonb,
  explanation = '가짜 사이트는 진짜와 아주 비슷한 주소를 써요. 글자를 하나하나 확인해요.',
  updated_at = now()
WHERE id = 'q201';

UPDATE questions SET
  prompt = '2단계 인증을 켜면 로그인은 더 안전할까요?',
  payload = payload - 'icons',
  explanation = '비밀번호 말고도 휴대폰 확인을 한 번 더 해서 더 안전해요.',
  updated_at = now()
WHERE id = 'q202';

UPDATE questions SET
  prompt = '0과 1만으로 숫자를 나타내는 방법은?',
  payload = payload - 'icons',
  explanation = '컴퓨터는 이진수로 모든 정보를 저장해요.',
  updated_at = now()
WHERE id = 'q203';

UPDATE questions SET
  prompt = 'AI를 다 가르친 후 새 사진으로 시험하는 이유는?',
  payload = payload - 'icons' || '{"choices":["처음 보는 것도 잘하는지 알고 싶어서","AI가 지루해서","새 사진이 더 예뻐서","배운 사진이 지워져서"]}'::jsonb,
  explanation = '시험 문제를 미리 알면 진짜 실력을 알 수 없어요. AI도 처음 보는 사진으로 실력을 확인해요.',
  updated_at = now()
WHERE id = 'q204';

UPDATE questions SET
  prompt = 'AI가 데이터로 스스로 배우는 것은 머신 무엇일까요?',
  payload = payload - 'icons',
  explanation = '머신 러닝은 데이터에서 규칙을 배우는 방법이에요.',
  updated_at = now()
WHERE id = 'q205';

UPDATE questions SET
  prompt = '청소기 센서가 계단에서 떨어지지 않으려면 어디를 볼까요?',
  payload = payload - 'icons' || '{"choices":["아래쪽 바닥","앞쪽 벽","위쪽 천장","뒤쪽 충전기"]}'::jsonb,
  explanation = '아래쪽을 보는 센서가 바닥이 없어진 것을 알아채면 로봇이 멈춰요.',
  updated_at = now()
WHERE id = 'q206';

UPDATE questions SET
  prompt = 'LED에 저항을 함께 다는 이유는 무엇일까요?',
  payload = payload - 'icons' || '{"choices":["LED가 망가지지 않게 하려고","LED 색을 바꾸려고","건전지를 충전하려고","LED를 더 밝게 하려고"]}'::jsonb,
  explanation = '저항은 전기를 알맞게 줄여 줘요. 전기가 너무 많이 흐르면 LED가 타 버려요.',
  updated_at = now()
WHERE id = 'q207';

UPDATE questions SET
  prompt = '모터는 전기로 돌고, 발전기는 돌아서 전기를 만들까요?',
  payload = payload - 'icons',
  explanation = '모터와 발전기는 서로 반대 일을 해요. 자전거 발전기도 바퀴가 돌면서 전기를 만들어요.',
  updated_at = now()
WHERE id = 'q208';

UPDATE questions SET
  prompt = '태양광 정원등의 하루 순서는 어떻게 될까요?',
  payload = payload - 'icons' || '{"items":["☀️ 패널이 빛을 받아요","🔋 전기를 모아요","🌙 센서가 어둠을 알아채요","💡 LED를 켜요"]}'::jsonb,
  explanation = '낮에 빛으로 전기를 모아 두었다가, 밤에 센서가 어둠을 알아채면 불을 켜요.',
  updated_at = now()
WHERE id = 'q209';

UPDATE questions SET
  prompt = '끝없이 계속 도는 반복을 뭐라고 하나요?',
  payload = payload - 'icons',
  explanation = '멈추는 조건이 없으면 계속 도는 무한 반복이 돼요.',
  updated_at = now()
WHERE id = 'q210';

UPDATE questions SET
  prompt = '더우면 선풍기를 켜는 순서는?',
  payload = payload - 'icons' || '{"items":["온도 센서 값 읽기","만약 30도보다 높으면","선풍기 켜기","아니면 선풍기 끄기"]}'::jsonb,
  explanation = '센서 값을 읽고 온도에 따라 선풍기를 켜거나 꺼요.',
  updated_at = now()
WHERE id = 'q211';

UPDATE questions SET
  prompt = '친구 이름을 묻고 인사하는 순서는?',
  payload = payload - 'icons' || '{"items":["\"이름이 뭐야?\" 묻기","대답을 \"이름\" 변수에 저장하기","\"안녕, (이름)!\" 말하기","\"또 만나!\" 말하고 끝내기"]}'::jsonb,
  explanation = '대답을 변수에 저장해 두어야 나중에 그 이름을 불러 줄 수 있어요.',
  updated_at = now()
WHERE id = 'q212';

UPDATE questions SET
  prompt = '‘앞으로 2칸 → 오른쪽 돌기’를 4번 하면?',
  payload = payload - 'icons' || '{"choices":["정사각형","삼각형","직선","원"]}'::jsonb,
  explanation = '같은 길이로 가고 오른쪽으로 4번 돌면 처음 자리로 돌아와 정사각형이 돼요.',
  updated_at = now()
WHERE id = 'q213';

UPDATE questions SET
  prompt = '‘사과’ 변수에 5를 넣고 다시 3을 넣으면?',
  payload = payload - 'icons' || '{"choices":["3","5","8","53"]}'::jsonb,
  explanation = '변수에 새 값을 넣으면 먼저 있던 값은 지워져요. 그래서 3이에요.',
  updated_at = now()
WHERE id = 'q214';

UPDATE questions SET
  prompt = '글루건을 쓸 때 조심할 점은?',
  payload = payload - 'icons' || '{"choices":["뜨거운 끝 만지지 않기","켜 두고 자리 비우기","끝으로 친구 가리키기","젖은 손으로 플러그 꽂기"]}'::jsonb,
  explanation = '글루건 끝은 아주 뜨거우니 조심해야 해요.',
  updated_at = now()
WHERE id = 'q215';

UPDATE questions SET
  prompt = '종이컵 전화기에서 목소리를 전해 주는 것은?',
  payload = payload - 'icons' || '{"choices":["팽팽하게 당긴 실","컵 색깔","컵에 그린 그림","컵 바닥 구멍 크기"]}'::jsonb,
  explanation = '목소리의 떨림이 팽팽한 실을 타고 전해져요.',
  updated_at = now()
WHERE id = 'q216';

UPDATE questions SET
  prompt = '가위 날은 내 몸 반대쪽을 향해야 할까요?',
  payload = payload - 'icons',
  explanation = '날이 몸 쪽을 향하면 다칠 수 있어서 바깥쪽으로 써야 해요.',
  updated_at = now()
WHERE id = 'q217';

UPDATE questions SET
  prompt = '자석은 모든 금속을 끌어당길까요?',
  payload = payload - 'icons',
  explanation = '자석은 철 같은 금속만 끌어당겨요. 알루미늄 캔은 붙지 않아요.',
  updated_at = now()
WHERE id = 'q218';

UPDATE questions SET
  prompt = '종이 바람개비 만드는 순서는?',
  payload = payload - 'icons' || '{"items":["📄 정사각형 종이 준비","✂️ 모서리에 가위집","👉 모서리를 가운데로 접기","📌 핀으로 고정"]}'::jsonb,
  explanation = '순서대로 접고 핀으로 고정해야 잘 돌아가요.',
  updated_at = now()
WHERE id = 'q219';

UPDATE questions SET
  prompt = '로봇 건전지 바꾸는 순서는?',
  payload = payload - 'icons' || '{"items":["⏻ 전원 끄기","🔓 뚜껑 열기","🔋 +와 − 맞춰 건전지 넣기","✅ 뚜껑 닫고 켜기"]}'::jsonb,
  explanation = '전원을 끄고 바꿔야 안전해요. +와 −를 꼭 맞춰 넣어요.',
  updated_at = now()
WHERE id = 'q220';

UPDATE questions SET
  prompt = '인터넷 그림을 발표에 쓰는 순서는?',
  payload = payload - 'icons' || '{"items":["🔍 그림 찾기","✅ 써도 되는지 확인","📊 발표 자료에 넣기","✍️ 출처 적기"]}'::jsonb,
  explanation = '다른 사람이 만든 그림은 써도 되는지 확인하고, 출처를 꼭 밝혀요.',
  updated_at = now()
WHERE id = 'q221';

UPDATE questions SET
  prompt = '새 앱을 안전하게 설치하는 순서는?',
  payload = payload - 'icons' || '{"items":["🏪 공식 스토어에서 찾기","👨‍👩‍👧 부모님께 허락받기","⬇️ 설치하기","✅ 필요한 권한만 허락"]}'::jsonb,
  explanation = '공식 스토어에서 받고, 어른과 함께 설치하고, 권한은 필요한 것만 허락해요.',
  updated_at = now()
WHERE id = 'q222';

UPDATE questions SET
  prompt = '체크 표시를 똑같이 색칠해 보세요!',
  payload = payload - 'icons',
  explanation = '대각선은 한 줄마다 한 칸씩 옆으로 옮겨 가며 칠해요.',
  updated_at = now()
WHERE id = 'q223';

UPDATE questions SET
  prompt = '숫자 2를 똑같이 색칠해 보세요!',
  payload = payload - 'icons',
  explanation = '전광판의 숫자도 작은 점(픽셀)을 켜서 만들어요.',
  updated_at = now()
WHERE id = 'q224';

UPDATE questions SET
  prompt = '버그를 고치는 순서는 어떻게 되나요?',
  payload = payload - 'icons' || '{"items":["▶️ 실행해서 문제 확인","🔍 문제 명령 찾기","🔧 고치기","▶️ 다시 실행해 확인"]}'::jsonb,
  explanation = '문제를 확인하고 찾아서 고친 뒤, 꼭 다시 실행해 봐요.',
  updated_at = now()
WHERE id = 'q225';

UPDATE questions SET
  prompt = '세 과목 평균을 구하는 순서는?',
  payload = payload - 'icons' || '{"items":["📝 점수 적기","➕ 모두 더하기","➗ 3으로 나누기","📺 평균 보여 주기"]}'::jsonb,
  explanation = '80 + 90 + 70 = 240, 240 ÷ 3 = 80점이에요. 더한 다음에 나눠야 해요.',
  updated_at = now()
WHERE id = 'q226';

UPDATE questions SET
  prompt = '얼굴로 잠금을 풀 때 AI는 무엇을 비교할까요?',
  payload = payload - 'icons' || '{"choices":["저장해 둔 내 얼굴 특징","내 목소리","내 비밀번호","오늘 입은 옷"]}'::jsonb,
  explanation = '눈, 코, 입 위치 같은 얼굴 특징을 저장된 것과 비교해요.',
  updated_at = now()
WHERE id = 'q227';

UPDATE questions SET
  prompt = '스팸 메일 AI는 어떤 일을 하나요?',
  payload = payload - 'icons' || '{"choices":["스팸과 보통 메일로 나눠요","다른 나라 말로 바꿔요","그림을 그려 줘요","소리 내어 읽어 줘요"]}'::jsonb,
  explanation = '많은 스팸 메일 예시를 보고 새 메일이 스팸인지 구분해요.',
  updated_at = now()
WHERE id = 'q228';

UPDATE questions SET
  prompt = '다음에 올 달 모양은 무엇일까요?',
  payload = payload - 'icons',
  explanation = '달은 안 보이는 달 → 반달 → 보름달 → 반달 순서로 되풀이돼요.',
  updated_at = now()
WHERE id = 'q229';

UPDATE questions SET
  prompt = '다음에 올 숫자는 무엇일까요?',
  payload = payload - 'icons',
  explanation = '3 더하기와 2 빼기가 번갈아 나와요. 3 + 3 = 6이에요.',
  updated_at = now()
WHERE id = 'q230';
