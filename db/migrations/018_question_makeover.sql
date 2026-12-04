-- Question makeover (Asyraf, 2026-12-05; design approved by Imran).
-- Review: questions were text only and hard to picture, kids had to type answers, text was small and long.
-- All 180 active questions get: a short prompt (30 characters at most), a picture to look at, and no typing.
--   payload.scene  emoji scene shown above the question (all types except pixel_art and puzzle)
--   payload.icons  one picture per choice (choice4; same order as payload.choices)
--   payload.tiles  letter tiles for keyword questions instead of a text box
--   payload.grid   small map for some command_order questions (q58 q155 q157 q169 q182)
--   payload.hint   tap-to-show hint for number puzzles
--   order items are shorter and start with an icon; some choices and explanations were simplified
--   q201 q203 hard -> normal (now answerable with the picture and tiles)
-- Answers do not change. The battle screen ignores the new fields until it is updated to show them.
-- The seed never overwrites existing questions, so existing databases get the change here.
-- On a new database this updates nothing, and the seed inserts the rows from questions/questions.json.

UPDATE questions SET
  difficulty = 'easy',
  prompt = '깃발 🚩까지 가는 블록을 쌓아요!',
  payload = '{"items":["출발하기","앞으로 2칸","오른쪽으로 돌기","앞으로 1칸","멈춤"],"grid":{"rows":3,"cols":3,"robot":[2,0],"items":{"0,1":"🚩"},"path":[[2,0],[1,0],[0,0],[0,1]],"run":[[1,0],[0,0],[0,1]],"done":"🚩 도착!"}}'::jsonb,
  explanation = '지도를 보고 길을 따라가면 돼요. 앞으로 2칸, 오른쪽, 1칸!',
  updated_at = now()
WHERE id = 'q58';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '사과 🍎 3개를 모두 주워요!',
  payload = '{"items":["3번 반복 시작","앞으로 1칸","사과 줍기","반복 끝","바구니에 넣기"],"grid":{"rows":1,"cols":4,"robot":[0,0],"items":{"0,1":"🍎","0,2":"🍎","0,3":"🍎"},"run":[[0,1],[0,2],[0,3]],"collect":[[0,1],[0,2],[0,3]],"done":"🧺 사과 3개 담았어요!"}}'::jsonb,
  explanation = '“앞으로 1칸 → 사과 줍기”를 3번 반복하면 사과 3개를 모두 주워요.',
  updated_at = now()
WHERE id = 'q182';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '도로카가 펜으로 네모를 그려요!',
  payload = '{"items":["펜 내리기","4번 반복 시작","앞으로 2칸 + 오른쪽 돌기","반복 끝","펜 올리기"],"grid":{"rows":3,"cols":3,"robot":[2,0],"items":{},"run":[[1,0],[0,0],[0,1],[0,2],[1,2],[2,2],[2,1],[2,0]],"pen":true,"done":"⬜ 네모 완성!"}}'::jsonb,
  explanation = '“앞으로 2칸 + 오른쪽 돌기”를 4번 반복하면 네 변이 같은 정사각형이 돼요.',
  updated_at = now()
WHERE id = 'q157';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '확대하면 보이는 작은 점은?',
  payload = '{"scene":"❤️ 사진 > 🔍 > PIX 크게 확대!","tiles":["셀","폴","픽","더"]}'::jsonb,
  explanation = '사진을 크게 확대하면 작은 네모 점, 픽셀이 보여요.',
  updated_at = now()
WHERE id = 'q31';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '전기로 바퀴를 돌리는 부품은?',
  payload = '{"scene":"🔋 배터리 > ⚡ > ? 이 부품! > 🛞 바퀴","tiles":["센","모","서","터"]}'::jsonb,
  explanation = '모터는 전기를 받아 빙글빙글 돌아요. 그래서 바퀴가 굴러가요.',
  updated_at = now()
WHERE id = 'q46';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '비밀번호를 알려 줘도 될까?',
  payload = '{"scene":"chat:👤 모르는 사람 / 🎁 전설 아이템 공짜로 줄게! / 대신 네 비밀번호 알려 줘 🔑"}'::jsonb,
  explanation = '아이템을 준다고 해도 비밀번호는 절대 알려 주면 안 돼요. 어른에게 알려요.',
  updated_at = now()
WHERE id = 'q24';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '친구에게 묻지 않고 올려도 될까?',
  payload = '{"scene":"📱😝 친구 사진 > ⬆️ SNS에 올리기 | 💭 친구는 아직 몰라요"}'::jsonb,
  explanation = '친구 사진은 꼭 친구에게 먼저 물어보고 올려요.',
  updated_at = now()
WHERE id = 'q122';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '결과를 밖으로 보여 주는 장치는?',
  payload = '{"choices":["프린터","키보드","마우스","마이크"],"scene":"💻 컴퓨터 > 📄 밖으로 나온 결과","icons":["🖨️","⌨️","🖱️","🎤"]}'::jsonb,
  explanation = '프린터는 컴퓨터 안의 결과를 종이로 보여 줘요. 그래서 출력 장치예요.',
  updated_at = now()
WHERE id = 'q118';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '큰 기어가 1바퀴 돌면, 작은 기어는?',
  payload = '{"choices":["여러 바퀴","딱 1바퀴","반 바퀴","안 돌아요"],"scene":"⚙️ 큰 기어 + ⚙️ 작은 기어","icons":["🔄🔄","🔄","🌓","✋"]}'::jsonb,
  explanation = '작은 기어는 이가 적어서, 큰 기어가 1바퀴 돌 때 여러 바퀴를 빨리 돌아요.',
  updated_at = now()
WHERE id = 'q132';

UPDATE questions SET
  difficulty = 'easy',
  prompt = 'AI가 고양이를 잘 알아보려면?',
  payload = '{"choices":["사진 아주 많이","사진 1장","이름 목록","울음소리"],"scene":"🤖 AI 공부 중… > 🐱❓ 이건 고양이일까?","icons":["🐱🐈🐱🐈🐱","🐱","📝","🔊"]}'::jsonb,
  explanation = 'AI는 고양이 사진을 아주 많이 보면서 고양이의 특징을 배워요.',
  updated_at = now()
WHERE id = 'q1';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '영상 앱은 무엇을 보고 영상을 추천할까?',
  payload = '{"choices":["내가 본 영상 기록","오늘 날씨","휴대폰 색깔","배터리 양"],"scene":"📱 영상 앱 > 👍 추천 영상","icons":["🕘","☀️","🎨","🔋"]}'::jsonb,
  explanation = '추천 AI는 내가 본 기록에서 좋아할 만한 것을 찾아요.',
  updated_at = now()
WHERE id = 'q3';

UPDATE questions SET
  difficulty = 'easy',
  prompt = 'AI 스피커가 내 말을 알아듣는 기술은?',
  payload = '{"choices":["음성 인식","얼굴 인식","글자 인식","위치 추적"],"scene":"🗣️ “불 켜 줘!” > 🔊 AI 스피커","icons":["🎙️","🙂","🔤","📍"]}'::jsonb,
  explanation = '음성 인식은 사람의 말을 글자로 바꿔 줘요.',
  updated_at = now()
WHERE id = 'q4';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '강아지와 고양이를 나누는 일은?',
  payload = '{"choices":["분류","생성","번역","추천"],"scene":"🐶🐱🐶🐱 섞인 사진 > 🤖 AI > 🐶🐶 | 🐱🐱","icons":["🗂️","✨","🌐","👍"]}'::jsonb,
  explanation = '정해진 무리 중 어디에 속하는지 고르는 것을 분류라고 해요.',
  updated_at = now()
WHERE id = 'q5';

UPDATE questions SET
  difficulty = 'normal',
  prompt = 'AI가 이상한 답을 하면?',
  payload = '{"choices":["다른 자료로 다시 확인","같은 질문 또 하고 믿기","그대로 믿기","친구에게 퍼뜨리기"],"scene":"chat:🤖 AI / 펭귄은 하늘을 잘 날아요! 🐧","icons":["🔍","🔁","😶","📢"]}'::jsonb,
  explanation = 'AI의 답은 다른 자료로 확인하는 습관이 중요해요.',
  updated_at = now()
WHERE id = 'q6';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '가장 안전한 비밀번호는?',
  payload = '{"choices":["Doro!25sky 처럼 길고 섞인 것","1234","password","내 생일"],"scene":"🔐 비밀번호 만들기","icons":["💪","1️⃣","🔤","🎂"]}'::jsonb,
  explanation = '길고, 글자·숫자·기호가 섞인 비밀번호가 안전해요.',
  updated_at = now()
WHERE id = 'q17';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '모르는 사람이 링크를 보냈어요!',
  payload = '{"choices":["누르지 않고 어른에게 알리기","바로 눌러 보기","친구들에게 보내기","비밀번호 답장하기"],"scene":"chat:👤 모르는 사람 / 선물 받기 👉 free-gift.xyz","icons":["🙋","👆","📢","🔑"]}'::jsonb,
  explanation = '모르는 링크는 누르지 말고 어른에게 먼저 알려요.',
  updated_at = now()
WHERE id = 'q18';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '사진을 크게 확대하면 보이는 네모 점은?',
  payload = '{"choices":["픽셀","폴더","배터리","커서"],"scene":"🖼️ 사진 > 🔍 > PIX 확대!","icons":["🟥","📁","🔋","⬆️"]}'::jsonb,
  explanation = '사진은 아주 작은 색깔 점(픽셀)이 모여서 만들어져요.',
  updated_at = now()
WHERE id = 'q19';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '친구에게 알려 줘도 괜찮은 것은?',
  payload = '{"choices":["좋아하는 색깔","집 주소","전화번호","학교와 반"],"scene":"chat:🧒 새 온라인 친구 / 너에 대해 알려 줘!","icons":["🎨","🏠","📞","🏫"]}'::jsonb,
  explanation = '집 주소, 전화번호, 학교처럼 나를 찾을 수 있는 정보는 개인정보라서 알려 주면 안 돼요.',
  updated_at = now()
WHERE id = 'q20';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '컴퓨터는 정보를 어떤 숫자로 저장할까?',
  payload = '{"choices":["0과 1","1과 2","0부터 9","A부터 Z"],"scene":"💻 컴퓨터 속 > ⚡ 전기 켜짐 · 꺼짐","icons":["0️⃣","2️⃣","🔢","🔤"]}'::jsonb,
  explanation = '컴퓨터는 0과 1(이진수)로 모든 정보를 저장해요.',
  updated_at = now()
WHERE id = 'q21';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '키보드·마우스처럼 정보를 넣는 장치는?',
  payload = '{"choices":["입력 장치","출력 장치","저장 장치","전원 장치"],"scene":"⌨️ 키보드 + 🖱️ 마우스 > 💻 컴퓨터 안으로","icons":["📥","📤","💾","🔌"]}'::jsonb,
  explanation = '키보드와 마우스는 입력 장치예요.',
  updated_at = now()
WHERE id = 'q22';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '로봇이 앞의 벽을 알아채는 부품은?',
  payload = '{"choices":["거리 센서","스피커","배터리 덮개","바퀴"],"scene":"🤖 로봇 > 〰️ > 🧱 벽","icons":["📡","🔊","🔋","🛞"]}'::jsonb,
  explanation = '거리 센서는 앞에 있는 물건까지의 거리를 재요.',
  updated_at = now()
WHERE id = 'q33';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '로봇 바퀴를 돌려 주는 부품은?',
  payload = '{"choices":["모터","센서","LED","스위치"],"scene":"🤖 로봇 + 🛞 바퀴","icons":["🌀","📡","💡","🔘"]}'::jsonb,
  explanation = '모터가 전기를 받아 바퀴를 돌려요.',
  updated_at = now()
WHERE id = 'q34';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '전기를 모아 두었다가 로봇에 주는 것은?',
  payload = '{"choices":["배터리","모터","바퀴","나사"],"scene":"⚡ 전기 > ? 모아 두기 > 🤖 로봇","icons":["🔋","🌀","🛞","🔩"]}'::jsonb,
  explanation = '배터리는 전기를 저장하는 통이에요.',
  updated_at = now()
WHERE id = 'q35';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '로봇이 불빛으로 신호를 보내는 부품은?',
  payload = '{"choices":["LED","모터","기어","배터리"],"scene":"🤖 로봇 > 🚨 반짝반짝","icons":["💡","🌀","⚙️","🔋"]}'::jsonb,
  explanation = 'LED는 전기가 흐르면 빛을 내요.',
  updated_at = now()
WHERE id = 'q36';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '3D 프린터로 만들기 전에 먼저 할 일은?',
  payload = '{"choices":["컴퓨터로 모양 설계","바로 출력 버튼 누르기","완성품 색칠하기","출력물 다듬기"],"scene":"💡 아이디어 > ? > 🖨️ 3D 프린터 > 🔑 열쇠고리","icons":["🖥️","▶️","🖌️","🪚"]}'::jsonb,
  explanation = '먼저 설계 파일을 만들어야 프린터가 따라 만들 수 있어요.',
  updated_at = now()
WHERE id = 'q37';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '로봇 팔에서 물건을 잡는 부분은?',
  payload = '{"choices":["그리퍼","모터","센서","관절"],"scene":"🦾 로봇 팔 > 🤏 잡기! > 🧸 인형","icons":["🤏","🌀","📡","🦴"]}'::jsonb,
  explanation = '그리퍼는 로봇의 손 역할을 해요.',
  updated_at = now()
WHERE id = 'q38';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '같은 명령을 여러 번 되풀이하는 것은?',
  payload = '{"choices":["반복","멈춤","삭제","저장"],"scene":"👏 박수 > 👏 박수 > 👏 박수","icons":["🔁","⏹️","🗑️","💾"]}'::jsonb,
  explanation = '반복문으로 같은 일을 여러 번 시킬 수 있어요.',
  updated_at = now()
WHERE id = 'q47';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '“비가 오면 우산”처럼 상황에 따라 달라지는 것은?',
  payload = '{"choices":["조건문","반복문","변수","출력"],"scene":"🌧️ 비가 오면 > ☂️ 우산 | ☀️ 아니면 > 🧢 모자","icons":["🔀","🔁","📦","🖨️"]}'::jsonb,
  explanation = '조건이 맞을 때만 실행하는 것이 조건문이에요.',
  updated_at = now()
WHERE id = 'q48';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '버그를 찾아 고치는 일은?',
  payload = '{"choices":["디버깅","다운로드","충전","로그인"],"scene":"🤖 로봇이 이상해요 > 🐞 버그 > 🔧 고치기","icons":["🔧","⬇️","🔌","🔑"]}'::jsonb,
  explanation = '버그를 잡는 일을 디버깅이라고 해요.',
  updated_at = now()
WHERE id = 'q49';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '게임 점수처럼 바뀌는 값을 담는 상자는?',
  payload = '{"choices":["변수","반복문","조건문","함수"],"scene":"🎮 점수 > 📦 10 → 20 → 30","icons":["📦","🔁","🔀","🧩"]}'::jsonb,
  explanation = '변수는 값을 담는 이름 붙은 상자예요.',
  updated_at = now()
WHERE id = 'q50';

UPDATE questions SET
  difficulty = 'easy',
  prompt = 'AI가 사람 얼굴을 알아보는 기술은?',
  payload = '{"choices":["얼굴 인식","음성 인식","글자 인식","자동 번역"],"scene":"📱 휴대폰 > 🙂 얼굴 > 🔓 잠금 풀림","icons":["🙂","🎙️","🔤","🌐"]}'::jsonb,
  explanation = '얼굴 인식은 사진 속 얼굴의 특징을 찾아 누구인지 구분해요.',
  updated_at = now()
WHERE id = 'q100';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '한국어를 영어로 바꿔 주는 AI 기술은?',
  payload = '{"choices":["기계 번역","음성 인식","얼굴 인식","추천 시스템"],"scene":"🇰🇷 안녕! > 🤖 > 🇺🇸 Hello!","icons":["🌐","🎙️","🙂","👍"]}'::jsonb,
  explanation = 'AI는 많은 문장 예시를 배워서 언어를 바꿔 줘요.',
  updated_at = now()
WHERE id = 'q101';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '사진마다 “고양이” 이름표를 붙이는 일은?',
  payload = '{"choices":["라벨링","분류","데이터 수집","예측"],"scene":"🐱 🏷️고양이 | 🐱 🏷️고양이 | 🐶 🏷️강아지","icons":["🏷️","🗂️","🧺","🔮"]}'::jsonb,
  explanation = '데이터에 정답 이름표를 붙이는 일을 라벨링이라고 해요.',
  updated_at = now()
WHERE id = 'q102';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '강아지 사진만 보고 배운 AI는?',
  payload = '{"choices":["고양이도 강아지라고 해요","고양이를 완벽하게 알아봐요","강아지를 하나도 못 알아봐요","혼자 고양이 사진을 찾아 배워요"],"scene":"🐶🐶🐶🐶 공부한 사진 > 🤖 > 🐱 이건 뭐야?","icons":["🐶","✅","❓","🔍"]}'::jsonb,
  explanation = 'AI는 배운 데이터만큼만 알아요. 여러 가지 데이터가 필요해요.',
  updated_at = now()
WHERE id = 'q103';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '자율주행 자동차에 필요 없는 정보는?',
  payload = '{"choices":["운전자가 좋아하는 노래","신호등 색","길 건너는 사람","차선"],"scene":"🚗 자율주행 자동차 > 👀 무엇을 볼까?","icons":["🎵","🚦","🚶","🛣️"]}'::jsonb,
  explanation = '자율주행 AI는 안전과 관련된 신호등, 사람, 차선을 꼭 알아봐야 해요.',
  updated_at = now()
WHERE id = 'q104';

UPDATE questions SET
  difficulty = 'easy',
  prompt = 'AI가 동물 사진을 맞히려면 무엇을 볼까?',
  payload = '{"choices":["동물의 모양과 특징","파일 이름","찍은 날짜","화면 밝기"],"scene":"🦒 사진 > 🤖 이건 뭘까?","icons":["👀","📄","📅","☀️"]}'::jsonb,
  explanation = 'AI는 귀 모양, 무늬 같은 특징을 보고 구분해요.',
  updated_at = now()
WHERE id = 'q114';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '인터넷 정보가 진짜인지 확인하려면?',
  payload = '{"choices":["여러 곳에서 찾아보기","제목만 읽기","바로 퍼뜨리기","댓글 수만 보기"],"scene":"📰 “내일 학교 쉰대요!” > 🤔 진짜일까?","icons":["🔍","👀","📢","💬"]}'::jsonb,
  explanation = '믿을 만한 여러 출처를 비교해 봐야 해요.',
  updated_at = now()
WHERE id = 'q116';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '파일을 정리해서 담아 두는 곳은?',
  payload = '{"choices":["폴더","파일","바탕화면","휴지통"],"scene":"📄📄📄 흩어진 파일 > ? 정리!","icons":["📁","📄","🖥️","🗑️"]}'::jsonb,
  explanation = '폴더에 파일을 나누어 담으면 찾기 쉬워요.',
  updated_at = now()
WHERE id = 'q117';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '기분 나쁜 말을 들으면 어떻게 할까?',
  payload = '{"choices":["캡처해서 어른에게 알리기","똑같이 욕하기","혼자 계속 참기","내 주소 알려 주기"],"scene":"chat:👤 누군가 / 너 진짜 못한다 😡","icons":["📸","😡","😶","🏠"]}'::jsonb,
  explanation = '증거를 남기고 믿을 수 있는 어른에게 도움을 요청해요.',
  updated_at = now()
WHERE id = 'q119';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '비밀번호를 위험하게 만드는 행동은?',
  payload = '{"choices":["모든 곳에 같은 비밀번호","길게 만들기","숫자·기호 섞기","2단계 인증 켜기"],"scene":"🔐 내 비밀번호 > 🤔 안전할까?","icons":["🔁","📏","🔣","📲"]}'::jsonb,
  explanation = '한 곳이 털리면 다른 곳도 위험해지니 사이트마다 다르게 써요.',
  updated_at = now()
WHERE id = 'q120';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '빛의 밝기를 알아채는 센서는?',
  payload = '{"choices":["조도 센서","온도 센서","소리 센서","무게 센서"],"scene":"☀️ 밝음 | 🌙 어두움 > ? 센서","icons":["💡","🌡️","👂","⚖️"]}'::jsonb,
  explanation = '조도 센서는 밝고 어두운 정도를 재요.',
  updated_at = now()
WHERE id = 'q130';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '로봇이 소리를 내게 하는 부품은?',
  payload = '{"choices":["스피커","배터리","바퀴","센서"],"scene":"🤖 로봇 > 🎵 삐빅!","icons":["🔊","🔋","🛞","📡"]}'::jsonb,
  explanation = '스피커는 전기 신호를 소리로 바꿔요.',
  updated_at = now()
WHERE id = 'q131';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '회로에서 전기를 켜고 끄는 부품은?',
  payload = '{"choices":["스위치","전선","건전지","LED"],"scene":"🔋 건전지 > ? > 💡 전구","icons":["🔘","〰️","🔋","💡"]}'::jsonb,
  explanation = '스위치로 전기 길을 열고 닫아요.',
  updated_at = now()
WHERE id = 'q133';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '라인 트레이서가 검은 선을 알아채는 이유는?',
  payload = '{"choices":["검은색은 빛을 적게 반사해서","검은색이 더 따뜻해서","선에서 소리가 나서","선이 더 무거워서"],"scene":"🤖 로봇 > 🔦 빛 > ⬛ 검은 선 | ⬜ 흰 바닥","icons":["🌑","🔥","🔊","⚖️"]}'::jsonb,
  explanation = '로봇은 바닥에 빛을 비춰요. 흰 바닥은 빛을 많이 돌려보내고, 검은 선은 빛을 거의 돌려보내지 않아서 알 수 있어요.',
  updated_at = now()
WHERE id = 'q134';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '전기가 흐르는 길을 무엇이라고 할까?',
  payload = '{"choices":["회로","건전지","스위치","전구"],"scene":"🔋 건전지 > 〰️ 전선 > 💡 전구 > 〰️ 다시 건전지로","icons":["🔄","🔋","🔘","💡"]}'::jsonb,
  explanation = '전지, 전선, 전구가 이어진 전기의 길이 회로예요.',
  updated_at = now()
WHERE id = 'q143';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '로봇의 배터리가 다 떨어지면?',
  payload = '{"choices":["모터가 멈춰요","센서만 계속 돌아가요","바퀴가 거꾸로 돌아요","LED만 더 밝아져요"],"scene":"🪫 0% > 🤖 ?","icons":["⏹️","📡","↩️","💡"]}'::jsonb,
  explanation = '모터와 센서는 모두 배터리의 전기로 움직여요.',
  updated_at = now()
WHERE id = 'q144';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '명령을 위에서부터 차례로 하는 것은?',
  payload = '{"choices":["순차","반복","조건","변수"],"scene":"1️⃣ 일어나기 > 2️⃣ 세수 > 3️⃣ 밥 먹기","icons":["⬇️","🔁","🔀","📦"]}'::jsonb,
  explanation = '순차 실행은 코딩의 가장 기본이에요.',
  updated_at = now()
WHERE id = 'q145';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '“앞으로 1칸”을 5번 쓰는 대신?',
  payload = '{"choices":["5번 반복하기","만약 블록 넣기","변수 만들기","순서 바꾸기"],"scene":"➡️➡️➡️➡️➡️ 앞으로 1칸 × 5","icons":["🔁","🔀","📦","🔃"]}'::jsonb,
  explanation = '반복을 쓰면 같은 명령을 짧게 쓸 수 있어요.',
  updated_at = now()
WHERE id = 'q146';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '“만약 벽이 있으면 돌아”에서 “만약”은?',
  payload = '{"choices":["조건","반복","변수","함수"],"scene":"🤖 > 🧱 벽이 있으면? > ↪️ 돌기","icons":["🔀","🔁","📦","🧩"]}'::jsonb,
  explanation = '조건에 따라 다르게 움직이게 하는 것이 조건문이에요.',
  updated_at = now()
WHERE id = 'q147';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '큰 문제를 작은 문제로 나눠 푸는 생각은?',
  payload = '{"choices":["분해","추상화","패턴 인식","알고리즘"],"scene":"🏰 큰 성 만들기 > 🧱 벽 | 🚪 문 | 🚩 깃발","icons":["✂️","🔍","🔁","📋"]}'::jsonb,
  explanation = '문제를 쪼개면 하나씩 해결하기 쉬워요. 컴퓨팅 사고의 하나예요.',
  updated_at = now()
WHERE id = 'q148';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '도로카에게 “앞으로 3칸”을 시키려면?',
  payload = '{"choices":["명령 블록","센서","변수","순서도"],"scene":"🤖 도로카 > ➡️ 3칸 > 🚩","icons":["🧱","📡","📦","📋"]}'::jsonb,
  explanation = '명령 블록을 쌓아서 로봇에게 할 일을 알려 줘요.',
  updated_at = now()
WHERE id = 'q159';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '사과 100장, 바나나 3장으로 배운 AI는?',
  payload = '{"choices":["바나나를 사과라고 착각해요","사과를 바나나라고 착각해요","둘 다 완벽하게 구분해요","너무 많아서 아무것도 못 배워요"],"scene":"🍎 × 100 많이 | 🍌 × 3 조금 > 🤖 AI","icons":["🍌","🍎","✅","🤯"]}'::jsonb,
  explanation = '한쪽 데이터만 많으면 AI도 그쪽으로 치우쳐요. 데이터는 골고루 있어야 해요.',
  updated_at = now()
WHERE id = 'q160';

UPDATE questions SET
  difficulty = 'hard',
  prompt = 'AI가 그럴듯한 거짓 답을 지어내는 것은?',
  payload = '{"choices":["환각(할루시네이션)","업데이트","학습","번역"],"scene":"chat:🤖 AI / 세종대왕은 스마트폰을 발명했어요!","icons":["😵‍💫","🔄","📚","🌐"]}'::jsonb,
  explanation = 'AI는 모르는 것도 아는 것처럼 지어낼 수 있어요. 이것을 환각이라고 해요. 중요한 내용은 꼭 다시 확인해요.',
  updated_at = now()
WHERE id = 'q161';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '어두워지면 저절로 켜지는 가로등 부품은?',
  payload = '{"choices":["조도 센서 + LED","소리 센서 + 모터","온도 센서 + 스피커","조도 센서 + 모터"],"scene":"🌙 어두워지면 > 💡 불 켜짐","icons":["🌗💡","👂🌀","🌡️🔊","🌗🌀"]}'::jsonb,
  explanation = '조도 센서로 어두운지 알아채고, LED로 불을 켜요.',
  updated_at = now()
WHERE id = 'q167';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '인터넷 기사를 믿어도 될지 확인하려면?',
  payload = '{"choices":["누가 언제 썼고 근거가 있는지","조회 수가 많은지","제목이 재미있는지","사진이 많은지"],"scene":"📰 기사 > 🤔 믿어도 될까?","icons":["✍️","👀","😂","🖼️"]}'::jsonb,
  explanation = '조회 수나 제목보다 글쓴이, 날짜, 근거를 확인해야 해요.',
  updated_at = now()
WHERE id = 'q171';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '안경 쓴 학생 사진만 보고 배운 AI는?',
  payload = '{"choices":["안경 안 쓴 학생은 학생이 아니래요","안경 쓴 학생을 못 알아봐요","모든 사람을 학생이래요","사진 속 안경을 지워요"],"scene":"🤓🤓🤓 공부한 사진 > 🤖 > 🙂 이 학생은?","icons":["🙂","🤓","👥","🕶️"]}'::jsonb,
  explanation = '데이터가 한쪽으로 치우치면 AI도 치우친 규칙을 배워요.',
  updated_at = now()
WHERE id = 'q174';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '“내일 비 올 확률 70%”는 무슨 뜻일까?',
  payload = '{"choices":["비 올 가능성이 높지만 안 올 수도 있어요","내일은 꼭 비가 와요","하루의 70% 동안 비가 와요","AI가 70%만 맞아요"],"scene":"📱 날씨 앱 > 🌧️ 70%","icons":["☔","🌧️","⏰","🤖"]}'::jsonb,
  explanation = '10번 중 7번쯤 비가 오는 날씨라는 뜻이에요. 꼭 오는 건 아니지만 우산을 챙기면 좋아요.',
  updated_at = now()
WHERE id = 'q175';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '같은 모터로 무거운 상자를 들려면?',
  payload = '{"choices":["작은 기어가 큰 기어를 돌려요","큰 기어가 작은 기어를 돌려요","같은 크기 기어만 써요","기어 없이 모터만 써요"],"scene":"🌀 모터 > ⚙️ 기어 > 📦 무거운 상자","icons":["⚙️","⚙️","⚙️","🌀"]}'::jsonb,
  explanation = '작은 기어가 큰 기어를 돌리면 느려지지만 힘이 세져요. 자전거를 가벼운 기어로 바꾸면 오르막이 쉬운 것과 같아요.',
  updated_at = now()
WHERE id = 'q177';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '10점 이상이면 “통과”. 딱 10점이면?',
  payload = '{"choices":["통과","다시","아무것도 안 나와요","둘 다 나와요"],"scene":"🎯 내 점수 10점 > ❓ 10 이상?","icons":["✅","🔁","⬜","⁉️"]}'::jsonb,
  explanation = '“이상”은 그 숫자도 들어가요. 10은 10 이상이라서 통과예요.',
  updated_at = now()
WHERE id = 'q180';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '“버튼을 누르면 ~”처럼 일이 생기면 실행되는 것은?',
  payload = '{"choices":["이벤트","변수","반복","순서도"],"scene":"👆 시작 버튼 누르면 > 🎵 음악 켜기","icons":["⚡","📦","🔁","📋"]}'::jsonb,
  explanation = '버튼 누르기, 소리 듣기처럼 어떤 일이 일어나면 실행되는 것을 이벤트라고 해요.',
  updated_at = now()
WHERE id = 'q187';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '점수 0에서 “2 더하기”를 3번 하면?',
  payload = '{"choices":["6","2","3","5"],"scene":"📦 점수 0 > ➕2 ➕2 ➕2 > ? 점수"}'::jsonb,
  explanation = '0 → 2 → 4 → 6. 반복할 때마다 2씩 더해져요.',
  updated_at = now()
WHERE id = 'q188';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '명령 묶음에 이름을 붙여 불러 쓰는 것은?',
  payload = '{"choices":["함수","변수","조건","이벤트"],"scene":"👏🦘🔄 ‘춤추기’ 묶음 > 📣 “춤추기!” 한 번에","icons":["🧰","📦","🔀","⚡"]}'::jsonb,
  explanation = '함수를 쓰면 같은 명령을 여러 번 쓰지 않아도 돼요.',
  updated_at = now()
WHERE id = 'q189';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '도로카가 왼쪽 대신 오른쪽으로 갔어요!',
  payload = '{"choices":["방향 블록부터 확인하기","같은 걸 계속 다시 실행","배터리 바꾸기","전부 지우고 새로 만들기"],"scene":"🚩 깃발은 왼쪽 | 🤖 ➡️ 오른쪽으로 감","icons":["🔍","🔁","🔋","🗑️"]}'::jsonb,
  explanation = '버그를 찾을 때는 문제와 관계있는 명령부터 확인해요. 이것이 디버깅이에요.',
  updated_at = now()
WHERE id = 'q190';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '글, 그림, 음악을 새로 만드는 AI는?',
  payload = '{"choices":["생성형 AI","음성 인식","얼굴 인식","추천 AI"],"scene":"💬 “그려 줘!” > 🤖 > 🖼️🎵📝","icons":["✨","🎙️","🙂","👍"]}'::jsonb,
  explanation = '생성형 AI는 배운 데이터를 바탕으로 새로운 글이나 그림을 만들어요.',
  updated_at = now()
WHERE id = 'q191';

UPDATE questions SET
  difficulty = 'normal',
  prompt = 'AI 스피커에게 말하면 가장 먼저 하는 일은?',
  payload = '{"choices":["내 말을 글자로 바꿔요","날씨 그림을 그려요","내 얼굴을 알아봐요","전화를 걸어요"],"scene":"🗣️ “내일 날씨 알려 줘” > 🔊 AI 스피커","icons":["🔤","🎨","🙂","📞"]}'::jsonb,
  explanation = 'AI 스피커는 먼저 음성 인식으로 말을 글자로 바꾼 뒤, 뜻을 알아내고 답을 찾아요.',
  updated_at = now()
WHERE id = 'q192';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '지운 파일이 잠깐 모이는 곳은?',
  payload = '{"choices":["휴지통","폴더","바탕화면","다운로드"],"scene":"📄 파일 지우기 > ?","icons":["🗑️","📁","🖥️","⬇️"]}'::jsonb,
  explanation = '휴지통에 있는 파일은 다시 꺼낼 수 있어요. 휴지통을 비우면 완전히 지워져요.',
  updated_at = now()
WHERE id = 'q196';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '게임을 오래 해서 눈이 아프면?',
  payload = '{"choices":["쉬면서 먼 곳 보기","화면 더 밝게 하기","화면에 더 가까이","눈 비비며 계속하기"],"scene":"🎮 2시간째 > 😣 눈이 아파요","icons":["🌳","🔆","📱","😖"]}'::jsonb,
  explanation = '화면을 오래 보면 눈이 지쳐요. 틈틈이 쉬면서 먼 곳을 봐요.',
  updated_at = now()
WHERE id = 'q197';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '파일 이름 끝의 “.jpg”는 무슨 뜻?',
  payload = '{"choices":["사진 파일","음악 파일","동영상 파일","글자 파일"],"scene":"📄 여행.jpg","icons":["🖼️","🎵","🎬","📝"]}'::jsonb,
  explanation = '파일 이름 끝의 확장자를 보면 어떤 종류의 파일인지 알 수 있어요.',
  updated_at = now()
WHERE id = 'q198';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '가짜 사이트일지 의심해야 할 주소는?',
  payload = '{"choices":["naver.com과 한 글자 다른 naevr.com","https로 시작하는 주소","회사 이름이 든 주소","자주 가던 사이트 주소"],"scene":"🌐 이 사이트 진짜일까? > 🔍 주소 보기","icons":["⚠️","🔒","🏢","⭐"]}'::jsonb,
  explanation = '가짜 사이트는 진짜 주소와 아주 비슷하게 만들어요. 글자를 하나하나 확인해요.',
  updated_at = now()
WHERE id = 'q201';

UPDATE questions SET
  difficulty = 'hard',
  prompt = 'AI를 다 가르친 뒤 새 사진으로 시험하는 이유는?',
  payload = '{"choices":["처음 보는 것도 잘하는지 보려고","AI가 지루해해서","새 사진이 더 예뻐서","배운 사진이 지워져서"],"scene":"📚 배운 사진 > 🤖 > 🆕 처음 보는 사진","icons":["🆕","😴","✨","🗑️"]}'::jsonb,
  explanation = '시험 문제를 미리 알면 진짜 실력을 알 수 없죠? AI도 처음 보는 사진으로 실력을 확인해요.',
  updated_at = now()
WHERE id = 'q204';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '청소기가 계단에서 안 떨어지려면 센서는 어디를 볼까?',
  payload = '{"choices":["아래쪽 바닥","앞쪽 벽","위쪽 천장","뒤쪽 충전기"],"scene":"🤖 로봇 청소기 > 🪜 계단!","icons":["⬇️","➡️","⬆️","⬅️"]}'::jsonb,
  explanation = '아래를 보는 센서가 바닥이 없어진 것을 알아채면 로봇이 멈춰요.',
  updated_at = now()
WHERE id = 'q206';

UPDATE questions SET
  difficulty = 'hard',
  prompt = 'LED에 저항을 함께 다는 이유는?',
  payload = '{"choices":["LED가 망가지지 않게","LED 색을 바꾸려고","건전지를 충전하려고","LED를 더 밝게 하려고"],"scene":"🔋 건전지 > 〰️ 저항 > 💡 LED","icons":["🛡️","🌈","🔌","🔆"]}'::jsonb,
  explanation = '저항은 좁은 물길처럼 전기를 알맞게 줄여 줘요. 전기가 너무 많이 흐르면 LED가 타 버려요.',
  updated_at = now()
WHERE id = 'q207';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '“앞으로 2칸 → 오른쪽 돌기”를 4번 하면?',
  payload = '{"choices":["정사각형","삼각형","직선","원"],"scene":"🔁 4번 > ➡️ 2칸 + ↪️ 오른쪽","icons":["⬜","🔺","➖","⚪"]}'::jsonb,
  explanation = '같은 길이로 가고 오른쪽으로 4번 돌면 처음 자리로 돌아와 정사각형이 돼요.',
  updated_at = now()
WHERE id = 'q213';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '“사과”에 5를 넣고 다시 3을 넣으면?',
  payload = '{"choices":["3","5","8","53"],"scene":"📦 사과 = 5 > 📦 사과 = 3 > 📦 사과 = ?"}'::jsonb,
  explanation = '변수에 새 값을 넣으면 예전 값은 지워지고 바뀌어요. 그래서 3이에요.',
  updated_at = now()
WHERE id = 'q214';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '글루건을 쓸 때 꼭 지킬 것은?',
  payload = '{"choices":["뜨거운 끝 만지지 않기","켜 두고 자리 비우기","끝으로 친구 가리키기","젖은 손으로 플러그 꽂기"],"scene":"🔥 뜨거운 글루건 > ⚠️ 조심!","icons":["🚫","🚶","👉","💧"]}'::jsonb,
  explanation = '글루건 끝은 아주 뜨거워요. 쓰고 나면 안전한 곳에 세워 두고 전원을 빼요.',
  updated_at = now()
WHERE id = 'q215';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '종이컵 전화기에서 목소리를 전하는 것은?',
  payload = '{"choices":["팽팽하게 당긴 실","컵 색깔","컵에 그린 그림","컵 바닥 구멍 크기"],"scene":"🥤 종이컵 > 〰️ 실 > 🥤 종이컵","icons":["🧵","🎨","✏️","⭕"]}'::jsonb,
  explanation = '목소리의 떨림이 팽팽한 실을 타고 전해져요. 실이 느슨하면 잘 안 들려요.',
  updated_at = now()
WHERE id = 'q216';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '얼굴로 잠금을 풀 때 AI가 비교하는 것은?',
  payload = '{"choices":["저장해 둔 내 얼굴 특징","내 목소리","내 비밀번호","오늘 입은 옷"],"scene":"🙂 내 얼굴 > 📱 휴대폰 > 🔓","icons":["🙂","🎙️","🔑","👕"]}'::jsonb,
  explanation = 'AI는 눈, 코, 입의 위치 같은 얼굴 특징을 저장된 것과 비교해요.',
  updated_at = now()
WHERE id = 'q227';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '스팸 메일을 걸러 주는 AI는 무슨 일을 할까?',
  payload = '{"choices":["스팸과 보통 메일로 나눠요","다른 나라 말로 바꿔요","그림을 그려 줘요","소리 내어 읽어 줘요"],"scene":"📧📧📧 메일 > 🤖 > 📥 보통 | 🚫 스팸","icons":["🗂️","🌐","🎨","🔊"]}'::jsonb,
  explanation = '많은 스팸 메일 예시를 보고 배운 AI가 새 메일을 분류해요.',
  updated_at = now()
WHERE id = 'q228';

UPDATE questions SET
  difficulty = 'easy',
  prompt = 'AI도 틀린 답을 말할 수 있다.',
  payload = '{"scene":"chat:🤖 AI / 고양이 다리는 8개예요! 🐱"}'::jsonb,
  explanation = 'AI의 답은 항상 한 번 더 확인해야 해요.',
  updated_at = now()
WHERE id = 'q7';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '잘못된 데이터로 배우면 AI도 틀릴 수 있다.',
  payload = '{"scene":"🐶 🏷️고양이 (잘못된 이름표) > 🤖 AI > ❓"}'::jsonb,
  explanation = 'AI는 배운 데이터만큼만 똑똑해요.',
  updated_at = now()
WHERE id = 'q9';

UPDATE questions SET
  difficulty = 'normal',
  prompt = 'AI는 기분이 좋으면 답을 바꾼다.',
  payload = '{"scene":"🤖 AI > 😊 기분이 있을까?"}'::jsonb,
  explanation = 'AI는 배운 패턴과 확률로 답을 골라요.',
  updated_at = now()
WHERE id = 'q10';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '올린 사진은 지워도 남아 있을 수 있다.',
  payload = '{"scene":"📸 사진 올리기 > 💾 누군가 저장 > 🗑️ 지우면?"}'::jsonb,
  explanation = '누가 저장했거나 공유했다면 지워도 남을 수 있어요.',
  updated_at = now()
WHERE id = 'q23';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '인터넷에 있는 정보는 모두 사실이다.',
  payload = '{"scene":"chat:🌐 인터넷 글 / 바나나를 먹으면 하루에 키가 10cm 커져요!"}'::jsonb,
  explanation = '인터넷 정보는 여러 곳에서 확인해야 해요.',
  updated_at = now()
WHERE id = 'q25';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '모니터는 글자를 입력하는 장치다.',
  payload = '{"scene":"🖥️ 모니터 | ⌨️ 키보드"}'::jsonb,
  explanation = '모니터는 출력 장치, 키보드가 입력 장치예요.',
  updated_at = now()
WHERE id = 'q26';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '집 주소는 개인정보다.',
  payload = '{"scene":"🏠 우리 집 주소 > 🔒 ?"}'::jsonb,
  explanation = '집 주소로 나를 찾을 수 있으니 개인정보예요.',
  updated_at = now()
WHERE id = 'q27';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '회로가 끊기면 불이 켜지지 않는다.',
  payload = '{"scene":"🔋 건전지 > ✂️ 전선 끊김 > 💡 ?"}'::jsonb,
  explanation = '전기는 길이 이어져 있어야 흐를 수 있어요.',
  updated_at = now()
WHERE id = 'q39';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '기어 크기를 바꾸면 도는 속도도 바뀐다.',
  payload = '{"scene":"⚙️ 큰 기어 + ⚙️ 작은 기어"}'::jsonb,
  explanation = '큰 기어와 작은 기어를 맞물리면 속도가 달라져요.',
  updated_at = now()
WHERE id = 'q40';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '센서는 빛, 소리, 거리를 알아챈다.',
  payload = '{"scene":"☀️ 빛 | 🔊 소리 | 📏 거리 > 📡 센서"}'::jsonb,
  explanation = '센서는 로봇의 눈과 귀 역할을 해요.',
  updated_at = now()
WHERE id = 'q41';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '로봇은 프로그램이 없어도 혼자 생각한다.',
  payload = '{"scene":"🤖 로봇 + 📋 프로그램 없음 > ❓"}'::jsonb,
  explanation = '로봇은 프로그램(명령)이 있어야 움직여요.',
  updated_at = now()
WHERE id = 'q42';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '알고리즘은 문제를 해결하는 순서다.',
  payload = '{"scene":"1️⃣ 2️⃣ 3️⃣ 차례대로 > ✅ 해결!"}'::jsonb,
  explanation = '알고리즘 = 문제를 푸는 순서예요.',
  updated_at = now()
WHERE id = 'q51';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '명령 순서를 바꿔도 결과는 항상 같다.',
  payload = '{"scene":"1️⃣ 신발 신기 > 2️⃣ 양말 신기 > 🤔 ?"}'::jsonb,
  explanation = '순서가 바뀌면 결과도 바뀌어요.',
  updated_at = now()
WHERE id = 'q53';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '컴퓨터는 틀린 명령도 그대로 한다.',
  payload = '{"scene":"📋 “벽 쪽으로 3칸” > 🤖 > 🧱 쿵!"}'::jsonb,
  explanation = '컴퓨터는 명령이 맞는지 스스로 판단하지 못해요. 그래서 버그가 생기면 직접 찾아 고쳐야 해요.',
  updated_at = now()
WHERE id = 'q54';

UPDATE questions SET
  difficulty = 'easy',
  prompt = 'AI는 사람이 준 데이터로 배운다.',
  payload = '{"scene":"🧑 사람 > 🖼️🖼️🖼️ 데이터 > 🤖 AI"}'::jsonb,
  explanation = 'AI는 데이터 속 규칙을 찾아 배워요.',
  updated_at = now()
WHERE id = 'q105';

UPDATE questions SET
  difficulty = 'normal',
  prompt = 'AI 챗봇에게 집 주소를 알려 줘도 된다.',
  payload = '{"scene":"chat:🤖 챗봇 / 너희 집 주소가 뭐야?"}'::jsonb,
  explanation = 'AI 서비스에도 개인정보는 함부로 알려 주면 안 돼요.',
  updated_at = now()
WHERE id = 'q108';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '공공 와이파이에서는 비밀번호 입력을 조심한다.',
  payload = '{"scene":"☕ 카페 무료 와이파이 > 🔑 비밀번호 입력?"}'::jsonb,
  explanation = '공공 와이파이는 다른 사람이 엿볼 수 있어 조심해야 해요.',
  updated_at = now()
WHERE id = 'q121';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '마이크는 출력 장치다.',
  payload = '{"scene":"🎤 마이크 > 💻 컴퓨터 안으로"}'::jsonb,
  explanation = '마이크는 소리를 컴퓨터에 넣는 입력 장치예요.',
  updated_at = now()
WHERE id = 'q124';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '모터 전선 두 개를 바꿔 이으면 반대로 돈다.',
  payload = '{"scene":"🔋 + − > 🔁 바꿔 연결 > 🌀 모터"}'::jsonb,
  explanation = '전기가 흐르는 방향이 바뀌면 모터도 반대로 돌아요. 배터리를 거꾸로 끼우면 보드가 고장 날 수 있으니 조심해요!',
  updated_at = now()
WHERE id = 'q135';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '3D 프린터는 종이에만 인쇄한다.',
  payload = '{"scene":"🖨️ 3D 프린터 > 🦖 🔑 🧸"}'::jsonb,
  explanation = '3D 프린터는 플라스틱 등을 한 층씩 쌓아 입체 물건을 만들어요.',
  updated_at = now()
WHERE id = 'q138';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '순서도는 일의 순서를 그림으로 그린 것이다.',
  payload = '{"scene":"⬭ 시작 > ▭ 할 일 > ◇ 맞아? > ⬭ 끝"}'::jsonb,
  explanation = '순서도로 알고리즘을 한눈에 볼 수 있어요.',
  updated_at = now()
WHERE id = 'q149';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '버그가 있으면 생각과 다르게 움직일 수 있다.',
  payload = '{"scene":"🐞 버그 > 🤖 ↩️ 엉뚱한 쪽으로"}'::jsonb,
  explanation = '버그를 찾아 고치는 일을 디버깅이라고 해요.',
  updated_at = now()
WHERE id = 'q150';

UPDATE questions SET
  difficulty = 'normal',
  prompt = 'AI 스피커 근처에서는 비밀 이야기를 조심한다.',
  payload = '{"scene":"🔊 AI 스피커 > 👂 듣고 있을지도?"}'::jsonb,
  explanation = 'AI 스피커는 부르는 말을 기다리며 소리를 들어요. 개인정보는 조심해서 말해요.',
  updated_at = now()
WHERE id = 'q163';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '사진을 올리면 찍은 장소도 퍼질 수 있다.',
  payload = '{"scene":"📸 사진 > 📍 숨은 장소 정보 > 🌐 SNS"}'::jsonb,
  explanation = '사진 파일에는 찍은 장소가 저장될 수 있어요. 올리기 전에 위치 정보를 꺼요.',
  updated_at = now()
WHERE id = 'q172';

UPDATE questions SET
  difficulty = 'hard',
  prompt = 'AI는 정답을 몰라도 비슷한 것끼리 묶을 수 있다.',
  payload = '{"scene":"🍎🍌🍎🍌 이름표 없음 > 🤖 > 🍎🍎 | 🍌🍌"}'::jsonb,
  explanation = '정답 없이 비슷한 것끼리 묶는 것도 AI가 배우는 방법이에요.',
  updated_at = now()
WHERE id = 'q176';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '건전지 2개를 일렬로 이으면 전구가 더 밝다.',
  payload = '{"scene":"🔋 + 🔋 일렬로 > 💡 ?"}'::jsonb,
  explanation = '직렬로 이으면 전압이 커져서 전구가 더 밝아져요.',
  updated_at = now()
WHERE id = 'q178';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '멈추는 조건이 없는 반복은 끝나지 않을 수 있다.',
  payload = '{"scene":"🔁 계속 반복 > ⏹️ 멈춤 조건 없음 > ♾️"}'::jsonb,
  explanation = '끝나지 않는 반복을 무한 반복이라고 해요. 멈추는 조건을 꼭 넣어요.',
  updated_at = now()
WHERE id = 'q181';

UPDATE questions SET
  difficulty = 'normal',
  prompt = 'AI 번역기는 항상 완벽하게 번역한다.',
  payload = '{"scene":"🇰🇷 “눈이 높다” > 🤖 > 🇺🇸 “Eyes are tall” 😅"}'::jsonb,
  explanation = 'AI 번역도 틀리거나 어색할 수 있어요. 중요한 글은 다시 확인해요.',
  updated_at = now()
WHERE id = 'q193';

UPDATE questions SET
  difficulty = 'normal',
  prompt = 'AI가 도운 숙제는 AI를 썼다고 밝힌다.',
  payload = '{"scene":"📝 숙제 + 🤖 AI 도움 > 🙋 말할까?"}'::jsonb,
  explanation = 'AI의 도움을 받았다면 솔직하게 밝히고, 내용이 맞는지도 직접 확인해요.',
  updated_at = now()
WHERE id = 'q194';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '온라인 친구가 만나자고 하면 부모님께 먼저 알린다.',
  payload = '{"scene":"chat:👤 게임 친구 / 우리 직접 만날래? 😊"}'::jsonb,
  explanation = '온라인 친구가 실제로 누구인지는 알 수 없어요. 꼭 어른에게 먼저 알려요.',
  updated_at = now()
WHERE id = 'q199';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '와이파이는 전선 없이 인터넷에 연결해 준다.',
  payload = '{"scene":"📶 와이파이 > 📱 휴대폰 > 🌐 인터넷"}'::jsonb,
  explanation = '와이파이는 전파로 인터넷에 연결해요.',
  updated_at = now()
WHERE id = 'q200';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '2단계 인증을 켜면 비밀번호가 새도 로그인이 어렵다.',
  payload = '{"scene":"🔑 비밀번호 + 📱 인증 번호 > 🔓 로그인"}'::jsonb,
  explanation = '2단계 인증은 비밀번호 말고도 내 휴대폰 확인 같은 단계를 한 번 더 거쳐요.',
  updated_at = now()
WHERE id = 'q202';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '모터는 전기로 돌고, 발전기는 돌아서 전기를 만든다.',
  payload = '{"scene":"⚡ > 🌀 모터 > 🔄 | 🔄 > 🌀 발전기 > ⚡"}'::jsonb,
  explanation = '모터와 발전기는 서로 반대 일을 해요. 자전거 발전기도 바퀴의 움직임으로 전기를 만들어요.',
  updated_at = now()
WHERE id = 'q208';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '가위의 날은 내 몸 반대쪽을 향하게 한다.',
  payload = '{"scene":"✂️ 가위 > 🧒 몸 반대쪽으로?"}'::jsonb,
  explanation = '날이 몸 쪽을 향하면 다칠 수 있어요. 항상 바깥쪽으로 써요.',
  updated_at = now()
WHERE id = 'q217';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '자석은 모든 금속을 끌어당긴다.',
  payload = '{"scene":"🧲 자석 > 📎 클립 | 🥫 알루미늄 캔 | 🪙 동전"}'::jsonb,
  explanation = '자석은 철 같은 금속만 끌어당겨요. 알루미늄 캔이나 구리는 붙지 않아요.',
  updated_at = now()
WHERE id = 'q218';

UPDATE questions SET
  difficulty = 'normal',
  prompt = 'AI가 배우려고 보는 많은 예시는?',
  payload = '{"scene":"🖼️🖼️🖼️ 많은 예시 > 🤖 AI 공부","tiles":["터","정","데","보","이"]}'::jsonb,
  explanation = 'AI는 데이터에서 규칙을 배워요.',
  updated_at = now()
WHERE id = 'q15';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '문제를 푸는 순서를 뭐라고 할까?',
  payload = '{"scene":"1️⃣ 2️⃣ 3️⃣ 차례대로 > ✅ 해결","tiles":["고","즘","로","알","그","리"]}'::jsonb,
  explanation = '알고리즘은 문제를 푸는 순서예요.',
  updated_at = now()
WHERE id = 'q62';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '말을 듣고 글자로 바꾸는 기술은? ○○ 인식',
  payload = '{"scene":"🗣️ “안녕” > 🤖 > 🔤 안녕","tiles":["성","얼","음","굴"]}'::jsonb,
  explanation = '음성 인식은 AI 스피커와 받아쓰기에 쓰여요.',
  updated_at = now()
WHERE id = 'q113';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '나만 아는 로그인 열쇠는?',
  payload = '{"scene":"👤 아이디 + 🔑 ???? > 🔓 로그인","tiles":["번","아","비","호","디","밀"]}'::jsonb,
  explanation = '비밀번호는 나만 알고 있어야 해요.',
  updated_at = now()
WHERE id = 'q128';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '빛·소리·거리를 알아채는 부품은?',
  payload = '{"scene":"☀️ 빛 | 🔊 소리 | 📏 거리 > ? 알아채요","tiles":["서","모","센","터"]}'::jsonb,
  explanation = '센서는 로봇이 세상을 느끼는 부품이에요.',
  updated_at = now()
WHERE id = 'q142';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '프로그램 속 실수를 뭐라고 할까?',
  payload = '{"scene":"🤖 이상하게 움직여요 > 🐞 프로그램 실수","tiles":["레","버","벌","그"]}'::jsonb,
  explanation = '버그를 찾아 고치는 일이 디버깅이에요.',
  updated_at = now()
WHERE id = 'q158';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '0과 1만으로 수를 나타내는 방법은?',
  payload = '{"scene":"💡 켜짐 1 | 🌑 꺼짐 0 > 1 0 1 1","tiles":["수","십","이","삼","진"]}'::jsonb,
  explanation = '컴퓨터는 이진수로 글자, 사진, 소리를 모두 저장해요.',
  updated_at = now()
WHERE id = 'q203';

UPDATE questions SET
  difficulty = 'hard',
  prompt = 'AI가 데이터로 스스로 배우는 것은? 머신 ○○',
  payload = '{"scene":"📊 데이터 > 🤖 규칙 찾기 > 💡 배웠다!","tiles":["닝","로","러","봇"]}'::jsonb,
  explanation = '머신 러닝(기계 학습)은 데이터로 규칙을 배우는 AI의 방법이에요.',
  updated_at = now()
WHERE id = 'q205';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '멈추지 않고 계속 도는 반복은? ○○ 반복',
  payload = '{"scene":"🔁 > 🔁 > 🔁 > ♾️ 끝이 없어요","tiles":["한","두","무","번"]}'::jsonb,
  explanation = '무한 반복을 막으려면 반복을 멈추는 조건을 꼭 넣어요.',
  updated_at = now()
WHERE id = 'q210';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '주차 칸에 차를 세워요!',
  payload = '{"items":["시동 켜기","주차 칸 앞까지 가기","뒤로 천천히 들어가기","멈추기","시동 끄기"],"scene":"🚗 자동차 > 🅿️ 주차 칸"}'::jsonb,
  explanation = '한 단계가 끝나야 다음 단계를 할 수 있어요. 명령도 순서대로 실행돼요.',
  updated_at = now()
WHERE id = 'q59';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '로봇 청소기의 청소 순서는?',
  payload = '{"items":["충전기에서 출발","앞으로 가며 청소","벽을 만나면 돌기","충전기로 돌아가기"],"scene":"🔌 충전기 > 🤖 청소 > 🧱 벽 ↪️ > 🔌 돌아오기"}'::jsonb,
  explanation = '센서가 벽을 느끼면 도는 것도 명령이에요.',
  updated_at = now()
WHERE id = 'q60';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '초록불에 교차로를 지나가요!',
  payload = '{"items":["신호등 보기","초록불이면 출발","앞으로 3칸","멈춤"],"scene":"🚦 신호등 > 🟢 초록불 > 🤖 ➡️ 3칸"}'::jsonb,
  explanation = '조건(초록불)을 확인하고 움직여요.',
  updated_at = now()
WHERE id = 'q61';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '사과 🍎를 바구니 🧺에 담아요!',
  payload = '{"items":["사과 앞까지 가기","집게 벌리기","집게 닫아 사과 잡기","바구니까지 가기","집게 벌려 사과 놓기"],"grid":{"rows":1,"cols":4,"robot":[0,0],"items":{"0,1":"🍎","0,3":"🧺"},"run":[[0,1],[0,2],[0,3]],"collect":[[0,1]],"done":"🧺 사과 넣기 성공!"}}'::jsonb,
  explanation = '집게를 벌려야 잡을 수 있고, 바구니에 가야 놓을 수 있어요. 명령 블록은 쌓은 순서대로 실행돼요.',
  updated_at = now()
WHERE id = 'q155';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '신호등 프로그램을 완성해요!',
  payload = '{"items":["신호등 보기","만약 빨간불이면 멈춤","초록불이 되면 출발","앞으로 3칸"],"scene":"🔴 빨간불 멈춤 | 🟢 초록불 출발"}'::jsonb,
  explanation = '조건(만약)과 순차 실행을 함께 써요.',
  updated_at = now()
WHERE id = 'q156';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '돌 🪨을 만나면 피해 가요!',
  payload = '{"items":["앞으로 가기","만약 앞에 장애물이 있으면","오른쪽으로 돌기","다시 앞으로 가기"],"grid":{"rows":3,"cols":3,"robot":[2,0],"items":{"0,0":"🪨"},"path":[[2,0],[1,0],[1,1],[1,2]],"run":[[1,0],[1,1],[1,2]],"done":"🪨 피했어요!"}}'::jsonb,
  explanation = '조건(만약)을 확인한 다음에 피하는 명령을 실행해요.',
  updated_at = now()
WHERE id = 'q169';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '같은 춤을 3번 추는 프로그램!',
  payload = '{"items":["음악 켜기","3번 반복 시작","점프하고 박수 치기","반복 끝","음악 끄기"],"scene":"🎵 음악 > 🦘👏 × 3 > 🔇 끝"}'::jsonb,
  explanation = '반복할 동작을 반복 시작과 반복 끝 사이에 넣어요.',
  updated_at = now()
WHERE id = 'q170';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '비밀번호가 맞으면 문을 열어요!',
  payload = '{"items":["비밀번호 입력 받기","만약 비밀번호가 맞으면","문 열기","아니면 \"다시 입력하세요\" 말하기"],"scene":"🔢 ✱✱✱✱ > ✅ 🚪 열림 | ❌ 다시 입력"}'::jsonb,
  explanation = '입력을 받고, 조건(만약)으로 확인한 뒤, 맞을 때와 틀릴 때 다르게 움직여요.',
  updated_at = now()
WHERE id = 'q183';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '배터리가 부족하면 충전하러 가요!',
  payload = '{"items":["배터리 확인하기","만약 배터리가 20%보다 적으면","충전기로 가기","충전 시작하기"],"scene":"🪫 20%보다 적으면 > 🔌 충전기로"}'::jsonb,
  explanation = '먼저 확인하고, 조건이 맞을 때만 충전하러 가요.',
  updated_at = now()
WHERE id = 'q184';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '10부터 거꾸로 세고 출발!',
  payload = '{"items":["숫자를 10으로 정하기","숫자가 0이 될 때까지 반복","숫자 말하고 1 빼기","반복 끝","출발하기"],"scene":"🔟 9 8 … 0 > 🚀 출발!"}'::jsonb,
  explanation = '변수를 먼저 정하고, 반복하면서 값을 바꾼 뒤, 반복이 끝나면 출발해요.',
  updated_at = now()
WHERE id = 'q185';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '박수 소리가 들리면 춤춰요!',
  payload = '{"items":["소리 듣기","만약 박수 소리가 들리면","춤추기","춤이 끝나면 인사하기"],"scene":"👏 짝! > 🤖 💃 춤추기"}'::jsonb,
  explanation = '센서로 듣고 → 조건을 확인하고 → 움직여요.',
  updated_at = now()
WHERE id = 'q186';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '더우면 선풍기를 켜요!',
  payload = '{"items":["온도 센서 값 읽기","만약 30도보다 높으면","선풍기 켜기","아니면 선풍기 끄기"],"scene":"🌡️ 30도보다 높으면 > 🌀 선풍기 켜기 | 아니면 끄기"}'::jsonb,
  explanation = '센서 값을 읽고, 조건에 따라 다르게 움직여요.',
  updated_at = now()
WHERE id = 'q211';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '친구 이름을 묻고 인사해요!',
  payload = '{"items":["\"이름이 뭐야?\" 묻기","대답을 \"이름\" 변수에 저장하기","\"안녕, (이름)!\" 말하기","\"또 만나!\" 말하고 끝내기"],"scene":"chat:🤖 도로카 / 이름이 뭐야? / 안녕, 민지! 또 만나!"}'::jsonb,
  explanation = '대답을 변수에 저장해야 나중에 그 이름을 불러 줄 수 있어요.',
  updated_at = now()
WHERE id = 'q212';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '로봇 키트 조립 순서는?',
  payload = '{"items":["🧰 부품 확인","🛞 모터·바퀴 조립","🔋 배터리 연결","🔘 켜서 확인"],"scene":"📦 로봇 키트 > 🤖 완성!"}'::jsonb,
  explanation = '만들기도 순서를 지켜야 잘 움직여요.',
  updated_at = now()
WHERE id = 'q43';

UPDATE questions SET
  difficulty = 'easy',
  prompt = 'LED 불을 켜는 순서는?',
  payload = '{"items":["🧰 재료 준비","〰️ 전선으로 잇기","🔘 스위치 켜기","💡 켜졌는지 확인"],"scene":"🔋 건전지 + 〰️ 전선 + 💡 LED"}'::jsonb,
  explanation = '준비 → 회로 만들기 → 켜기 → 확인 순서예요. 전기가 지나갈 길이 이어져야 불이 켜져요.',
  updated_at = now()
WHERE id = 'q44';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '3D 프린터로 열쇠고리 만들기!',
  payload = '{"items":["✏️ 모양 설계","💾 파일 저장","🖨️ 출력","🪚 다듬기"],"scene":"🖥️ 설계 > 🖨️ 3D 프린터 > 🔑 열쇠고리"}'::jsonb,
  explanation = '설계 → 출력 → 마무리 순서예요.',
  updated_at = now()
WHERE id = 'q45';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '라면 끓이는 순서는?',
  payload = '{"items":["💧 냄비에 물 붓기","🔥 물 끓이기","🍜 면·스프 넣기","⏲️ 3분 뒤 불 끄기"],"scene":"🍜 맛있는 라면"}'::jsonb,
  explanation = '명령은 순서가 바뀌면 결과가 달라져요. 이것이 알고리즘이에요.',
  updated_at = now()
WHERE id = 'q55';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '횡단보도 건너는 순서는?',
  payload = '{"items":["✋ 멈춰 서기","🟢 초록불 확인","👀 왼쪽·오른쪽 보기","🙋 손 들고 건너기"],"scene":"🚸 횡단보도 + 🚦 신호등"}'::jsonb,
  explanation = '초록불이 켜져도 차가 멈췄는지 왼쪽·오른쪽을 꼭 살펴요.',
  updated_at = now()
WHERE id = 'q56';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '고장 난 전광판 고치기!',
  payload = '{"items":["🔍 켜서 고장 난 칸 찾기","⏻ 전원 끄기","🔧 새 칸으로 바꾸기","✅ 다시 켜서 확인"],"scene":"📟 깜빡깜빡 고장!"}'::jsonb,
  explanation = '문제를 찾고, 고치고, 확인하는 것이 디버깅이에요.',
  updated_at = now()
WHERE id = 'q57';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '종이 비행기 만드는 순서는?',
  payload = '{"items":["📄 반으로 접기","📐 모서리 접기","🔻 날개 접기","✈️ 날려 보기"],"scene":"📄 종이 > ✈️ 비행기"}'::jsonb,
  explanation = '만들기도 순서대로 해야 잘 날아요.',
  updated_at = now()
WHERE id = 'q139';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '장애물을 피하는 로봇 만들기!',
  payload = '{"items":["📡 거리 센서 달기","💻 센서 읽는 코드","↪️ 가까우면 방향 바꾸기","🧪 직접 시험"],"scene":"🚗 로봇 자동차 > 📦 장애물"}'::jsonb,
  explanation = '만들기 → 코딩 → 시험의 순서로 고쳐 나가요.',
  updated_at = now()
WHERE id = 'q140';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '발명품을 만드는 순서는?',
  payload = '{"items":["😣 불편한 점 찾기","✏️ 아이디어 그리기","🛠️ 만들어 보기","🔁 써 보고 고치기"],"scene":"😣 불편해! > 💡 아이디어 > 🛠️ 발명품"}'::jsonb,
  explanation = '문제 찾기 → 설계 → 제작 → 개선이 메이킹의 흐름이에요.',
  updated_at = now()
WHERE id = 'q141';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '학교 갈 준비 순서는?',
  payload = '{"items":["👕 잠옷 벗기","👚 옷 입기","👟 신발 신기","🚪 집 나서기"],"scene":"⏰ 아침 > 🏫 학교"}'::jsonb,
  explanation = '하루 일과도 순서대로 나누면 알고리즘이 돼요.',
  updated_at = now()
WHERE id = 'q152';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '샌드위치 만드는 순서는?',
  payload = '{"items":["🍞 빵 놓기","🍓 잼 바르기","🍞 빵 덮기","➗ 반으로 자르기"],"scene":"🥪 샌드위치"}'::jsonb,
  explanation = '순서가 바뀌면 결과가 달라져요.',
  updated_at = now()
WHERE id = 'q153';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '퀴즈 게임 점수 프로그램 순서는?',
  payload = '{"items":["📦 점수 = 0","❓ 문제 내기","➕ 맞히면 +10","📺 점수 보여 주기"],"scene":"🎮 퀴즈 게임 > 📦 점수"}'::jsonb,
  explanation = '변수를 먼저 만들고, 바꾸고, 보여 주는 순서예요.',
  updated_at = now()
WHERE id = 'q154';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '게임 사이트에 로그인하는 순서는?',
  payload = '{"items":["💻 컴퓨터 켜기","🌐 브라우저 열기","⌨️ 주소 입력","🔑 아이디·비밀번호"],"scene":"💻 > 🌐 > 🔑 로그인"}'::jsonb,
  explanation = '앞 단계가 끝나야 다음 단계를 할 수 있어요.',
  updated_at = now()
WHERE id = 'q164';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '학교 컴퓨터를 안전하게 끝내기!',
  payload = '{"items":["💾 작업 저장","🚪 로그아웃","❎ 브라우저 닫기","⏻ 컴퓨터 끄기"],"scene":"🏫 학교 컴퓨터 > 👋 다음 친구 차례"}'::jsonb,
  explanation = '여럿이 쓰는 컴퓨터는 꼭 로그아웃해야 다음 사람이 내 계정을 못 써요.',
  updated_at = now()
WHERE id = 'q165';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '박수에 움직이는 로봇 만들기!',
  payload = '{"items":["🎙️ 소리 센서 달기","💻 센서 읽는 코드","🌀 소리 크면 모터 켜기","👏 박수로 시험"],"scene":"👏 짝! > 🤖 출발!"}'::jsonb,
  explanation = '만들기 → 코딩 → 시험의 순서로 완성해요.',
  updated_at = now()
WHERE id = 'q168';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '사진을 안전하게 보내는 순서는?',
  payload = '{"items":["🖼️ 보낼 사진 고르기","🔍 얼굴·주소 확인","📤 친구에게 보내기","✅ 잘 받았는지 확인"],"scene":"📸 사진 > 🔍 확인 > 📤 보내기"}'::jsonb,
  explanation = '보내기 전에 개인정보가 없는지 먼저 확인해요. 보낸 뒤에는 되돌리기 어려워요.',
  updated_at = now()
WHERE id = 'q173';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '자동문이 움직이는 순서는?',
  payload = '{"items":["📡 사람이 오는지 확인","🌀 문 열기","⏳ 지나갈 때까지 기다리기","🌀 문 닫기"],"scene":"🚶 사람 > 🚪 자동문"}'::jsonb,
  explanation = '센서로 알아채고 → 움직이고 → 기다리고 → 되돌아가요. 많은 기계가 이렇게 움직여요.',
  updated_at = now()
WHERE id = 'q179';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '태양광 정원등의 하루!',
  payload = '{"items":["☀️ 패널이 빛을 받아요","🔋 전기를 모아요","🌙 센서가 어둠을 알아채요","💡 LED를 켜요"],"scene":"☀️ 낮 > 🌙 밤 > 💡"}'::jsonb,
  explanation = '빛 → 전기 저장 → 센서 → 불 켜기. 에너지를 모아 두었다가 필요할 때 써요.',
  updated_at = now()
WHERE id = 'q209';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '종이 바람개비 만들기!',
  payload = '{"items":["📄 정사각형 종이 준비","✂️ 모서리에 가위집","👉 모서리를 가운데로","📌 핀으로 고정"],"scene":"📄 종이 > 🌀 바람개비"}'::jsonb,
  explanation = '앞 단계를 해야 다음 단계를 할 수 있어요. 만들기도 순서가 중요해요.',
  updated_at = now()
WHERE id = 'q219';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '로봇 건전지 바꾸는 순서는?',
  payload = '{"items":["⏻ 전원 끄기","🔓 뚜껑 열기","🔋 +, − 맞춰 넣기","✅ 닫고 켜 보기"],"scene":"🪫 다 쓴 건전지 > 🔋 새 건전지"}'::jsonb,
  explanation = '전원을 끄고 바꿔야 안전해요. +와 -를 꼭 맞춰 넣어요.',
  updated_at = now()
WHERE id = 'q220';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '인터넷 그림을 발표에 쓰는 순서는?',
  payload = '{"items":["🔍 그림 찾기","✅ 써도 되는지 확인","📊 자료에 넣기","✍️ 출처 적기"],"scene":"🌐 인터넷 그림 > 📊 발표 자료"}'::jsonb,
  explanation = '다른 사람이 만든 그림은 써도 되는지 확인하고, 출처를 꼭 밝혀요.',
  updated_at = now()
WHERE id = 'q221';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '새 앱을 안전하게 설치하기!',
  payload = '{"items":["🏪 공식 스토어에서 찾기","👨‍👩‍👧 부모님께 허락","⬇️ 설치하기","✅ 필요한 권한만 허락"],"scene":"📱 새 앱"}'::jsonb,
  explanation = '공식 스토어에서 받고, 어른과 함께 확인하고, 권한은 필요한 것만 허락해요.',
  updated_at = now()
WHERE id = 'q222';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '버그를 고치는 디버깅 순서는?',
  payload = '{"items":["▶️ 실행해서 문제 확인","🔍 문제 명령 찾기","🔧 고치기","▶️ 다시 실행해 확인"],"scene":"🐞 버그 > 🔧 고치기 > ✅"}'::jsonb,
  explanation = '확인 → 찾기 → 고치기 → 다시 확인. 고친 뒤에도 꼭 다시 실행해 봐요.',
  updated_at = now()
WHERE id = 'q225';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '세 과목 평균 구하기!',
  payload = '{"items":["📝 점수 적기","➕ 모두 더하기","➗ 3으로 나누기","📺 평균 보여 주기"],"scene":"📝 국어 80 | 수학 90 | 과학 70"}'::jsonb,
  explanation = '80 + 90 + 70 = 240, 240 ÷ 3 = 80점이에요. 더한 다음에 나눠야 해요.',
  updated_at = now()
WHERE id = 'q226';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '다음에 올 것은?',
  payload = '{"seq":["🐾","🐾","🌿","🐾","🐾","?"],"choices":["🐾","🦁","🌳","🌿"]}'::jsonb,
  explanation = '발자국 2개, 풀 1개가 반복돼요.',
  updated_at = now()
WHERE id = 'q11';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '다음에 올 숫자는?',
  payload = '{"seq":[2,4,8,16,"?"],"choices":[18,24,32,30],"hint":"×2  ×2  ×2"}'::jsonb,
  explanation = '2배씩 커지는 패턴이에요.',
  updated_at = now()
WHERE id = 'q12';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '다음에 올 숫자는?',
  payload = '{"seq":[1,1,2,3,5,"?"],"choices":[7,8,6,9],"hint":"1+1=2 · 1+2=3 · 2+3=5"}'::jsonb,
  explanation = '앞의 두 수를 더하면 다음 수가 돼요. 3 + 5 = 8이에요.',
  updated_at = now()
WHERE id = 'q13';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '다음에 올 모양은?',
  payload = '{"seq":["🔺","🟦","🟦","🔺","🟦","🟦","?"],"choices":["🟦","🔺","🟢","⭐"]}'::jsonb,
  explanation = '🔺 하나, 🟦 둘이 반복돼요.',
  updated_at = now()
WHERE id = 'q14';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '다음에 올 색깔은?',
  payload = '{"seq":["🟥","🟨","🟥","🟨","🟥","?"],"choices":["🟥","🟦","🟨","🟩"]}'::jsonb,
  explanation = '빨강과 노랑이 번갈아 나와요.',
  updated_at = now()
WHERE id = 'q109';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '다음에 올 숫자는?',
  payload = '{"seq":[20,17,14,11,"?"],"choices":[9,7,10,8],"hint":"−3  −3  −3"}'::jsonb,
  explanation = '3씩 작아지는 규칙이에요.',
  updated_at = now()
WHERE id = 'q110';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '다음에 올 동물은?',
  payload = '{"seq":["🦁","🐘","🦒","🦁","🐘","?"],"choices":["🦒","🦁","🐘","🐒"]}'::jsonb,
  explanation = '사자, 코끼리, 기린이 반복돼요.',
  updated_at = now()
WHERE id = 'q111';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '다음에 올 숫자는?',
  payload = '{"seq":[1,4,9,16,25,"?"],"choices":[36,30,35,49],"hint":"1×1 · 2×2 · 3×3 · 4×4 · 5×5"}'::jsonb,
  explanation = '1×1, 2×2, 3×3… 다음은 6×6=36이에요.',
  updated_at = now()
WHERE id = 'q112';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '다음에 올 숫자는?',
  payload = '{"seq":[1,3,6,10,"?"],"choices":[14,16,15,13],"hint":"+2  +3  +4  …"}'::jsonb,
  explanation = '+2, +3, +4… 더하는 수가 1씩 커져요. 10 + 5 = 15예요.',
  updated_at = now()
WHERE id = 'q162';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '다음에 올 숫자는?',
  payload = '{"seq":[2,5,8,11,"?"],"choices":[14,13,15,17],"hint":"+3  +3  +3"}'::jsonb,
  explanation = '3씩 커지는 규칙이에요. 11 + 3 = 14예요.',
  updated_at = now()
WHERE id = 'q195';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '다음에 올 달 모양은?',
  payload = '{"seq":["🌑","🌓","🌕","🌗","🌑","?"],"choices":["🌕","🌓","🌗","🌑"]}'::jsonb,
  explanation = '달은 🌑 → 🌓 → 🌕 → 🌗 순서로 되풀이돼요.',
  updated_at = now()
WHERE id = 'q229';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '다음에 올 숫자는?',
  payload = '{"seq":[1,4,2,5,3,"?"],"choices":[5,7,4,6],"hint":"+3  −2  +3  −2"}'::jsonb,
  explanation = '+3, -2가 번갈아 나와요. 3 + 3 = 6이에요.',
  updated_at = now()
WHERE id = 'q230';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '하트를 똑같이 칠해요!',
  payload = '{"target":["01010","11111","11111","01110","00100"]}'::jsonb,
  explanation = '점(픽셀)을 하나씩 켜면 그림이 돼요.',
  updated_at = now()
WHERE id = 'q28';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '위쪽 화살표를 똑같이 칠해요!',
  payload = '{"target":["00100","01110","10101","00100","00100"]}'::jsonb,
  explanation = '픽셀 그림은 줄마다 세어 보면 쉬워요.',
  updated_at = now()
WHERE id = 'q29';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '웃는 얼굴을 똑같이 칠해요!',
  payload = '{"target":["01010","01010","00000","10001","01110"]}'::jsonb,
  explanation = '디지털 화면도 이렇게 픽셀로 그려요.',
  updated_at = now()
WHERE id = 'q30';

UPDATE questions SET
  difficulty = 'easy',
  prompt = '별을 똑같이 칠해요!',
  payload = '{"target":["00100","01110","11111","01110","01010"]}'::jsonb,
  explanation = '점을 하나씩 켜서 모양을 만드는 게 픽셀 그림이에요.',
  updated_at = now()
WHERE id = 'q125';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '집을 똑같이 칠해요!',
  payload = '{"target":["00100","01110","11111","10101","11111"]}'::jsonb,
  explanation = '작은 점(픽셀)이 모이면 그림이 돼요.',
  updated_at = now()
WHERE id = 'q126';

UPDATE questions SET
  difficulty = 'hard',
  prompt = '로봇 얼굴을 똑같이 칠해요!',
  payload = '{"target":["1111111","1000001","1010101","1000001","1011101","1000001","1111111"]}'::jsonb,
  explanation = '칸이 많을수록 더 자세한 그림을 그릴 수 있어요.',
  updated_at = now()
WHERE id = 'q127';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '오른쪽 화살표를 똑같이 칠해요!',
  payload = '{"target":["00100","00010","11111","00010","00100"]}'::jsonb,
  explanation = '화살표 머리와 몸통을 줄마다 나눠 보면 쉬워요.',
  updated_at = now()
WHERE id = 'q166';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '체크 표시를 똑같이 칠해요!',
  payload = '{"target":["00000","00001","00010","10100","01000"]}'::jsonb,
  explanation = '대각선은 한 줄에 한 칸씩 옆으로 옮겨 가며 칠해요.',
  updated_at = now()
WHERE id = 'q223';

UPDATE questions SET
  difficulty = 'normal',
  prompt = '숫자 2를 똑같이 칠해요!',
  payload = '{"target":["11110","00001","01110","10000","11111"]}'::jsonb,
  explanation = '전광판의 숫자도 작은 점(픽셀)을 켜서 만들어요.',
  updated_at = now()
WHERE id = 'q224';
