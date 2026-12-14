# 코덱스의 시험 (Codex's Trial)

DORO의 학습 플랫폼 **DOROBUS** 안에서 동작하는 학습 미니게임입니다.
아이가 문제를 풀면 펫이 싸우고, 아이가 고른 **모든 답이 PostgreSQL 데이터베이스에 기록**되어 선생님이 분야별 정답률을 볼 수 있습니다.

- 과목: 2026-2학기 데이터베이스 (IC-PBL, 기업: ㈜도로)
- 팀: DodolDoroBus
- 실행 중인 사이트: https://dodol-doro-bus.vercel.app/
- 저장소: https://github.com/haikalfiqri/DodolDoroBus

---

## 1. 실행 방법

### 필요한 것

| 항목 | 버전 |
|---|---|
| Node.js | 20 이상 (CI는 22 사용) |
| PostgreSQL | 14 이상 (CI는 16 사용, 배포는 Neon) |

이 프로젝트는 Python이 아니라 **Node.js(TypeScript)** 프로젝트입니다. 사용한 라이브러리는 `requirements.txt`에 정리했고, 실제 설치는 `package.json` / `package-lock.json`으로 합니다.

### 순서

```bash
npm ci                         # 라이브러리 설치 (package-lock.json 기준, requirements.txt와 같은 목록)
cp .env.example .env           # DATABASE_URL, JWT_SECRET 입력
npm run db:setup               # 마이그레이션 적용 + 게임 콘텐츠·문제·데모 계정 넣기
npm run dev:api                # API 서버  http://localhost:3000
npm run dev                    # 게임 화면 http://localhost:5173
```

`.env` 예시:

```
DATABASE_URL=postgresql://user:password@localhost:5432/codex_trial
JWT_SECRET=아무_긴_랜덤_문자열
PORT=3000
```

| 데모 계정 | 비밀번호 | |
|---|---|---|
| `student1` | `doro1234` | 새 학생 |
| `admin` | `admin1234` | 관리자(선생님) 화면 |

### 테스트와 데모

```bash
npm run typecheck               # TypeScript 타입 검사
npm test                        # API로 1장 전체를 실제로 플레이하며 트랜잭션·트리거·화폐를 검사
npm run demo:race               # 동시성 데모: 같은 보상 메일을 동시에 10번 받기 → 1번만 지급
npm run bench:indexes -- --yes  # 인덱스 벤치마크 (개발용 DB에서만 실행)
```

GitHub Actions(`.github/workflows/ci.yml`)가 모든 변경마다 PostgreSQL 16을 새로 띄워서
타입 검사 → 마이그레이션 → 빌드 → `npm test` → `npm run demo:race`를 실행합니다.

---

## 2. 전체 구조

```
브라우저 (TypeScript + Vite)  →  API (Express 5, Vercel 서버리스)  →  PostgreSQL (Neon)
        src/                           server/ , api/                      db/migrations/
```

```
.
├── api/index.ts        Vercel 진입점: Express 앱 하나를 서버리스 함수로 내보냄
├── server/             API 서버 (게임 규칙과 DB 접근은 모두 여기)
├── src/                게임 화면 (프레임워크 없이 TypeScript + HTML/CSS)
├── db/
│   ├── migrations/     001~029 번호 붙은 SQL 파일 = 데이터베이스 구조 전체
│   └── migrate.mjs     마이그레이션 적용 + 콘텐츠 시드
├── content/            스테이지, 펫, 스킬, 알, 상점 등 게임 데이터 (JSON)
├── questions/          문제 은행 (questions.json)
├── public/art/         펫·적·배경 그림 (SVG, 픽셀 PNG)
├── scripts/            테스트, 동시성 데모, 인덱스 벤치마크, ERD 생성
└── docs/               설계 문서, ERD 그림, 데이터베이스 설명 (docs/db/)
```

---

## 3. 코드 설명

### 3.1 서버 (`server/`)

| 파일 | 하는 일 |
|---|---|
| `app.ts` | Express 앱. 모든 API 경로, 관리자 API(`/api/admin/*`), 에러 처리. 스테이지 클리어·메일 받기·부화 등 **트랜잭션**이 여기 있음 |
| `db.ts` | PostgreSQL 연결 풀(`pg`)과 `tx()` 트랜잭션 도우미 (BEGIN → COMMIT, 에러 시 ROLLBACK) |
| `auth.ts` | 로그인·회원가입. 비밀번호는 scrypt 해시, 로그인은 HMAC 서명 쿠키 또는 `Authorization: Bearer` 토큰 |
| `battle.ts` | 배틀 엔진: 스킬 → 문제 → 채점 → 데미지·콤보, 적의 턴 → 피하기 문제, 남은 에너지로 별 계산. 답 하나하나를 `battle_turns`에 저장 |
| `game.ts` | 게임 규칙 상수와 공통 함수: 하루 제한, 하트 지급(`changeHearts`), 경험치, 알 확률 |
| `farm.ts` | 펫 농장: 목장(클로버 생산), 밭(심기·물 주기·수확), 업그레이드. `SELECT … FOR UPDATE`로 행을 잠그고 처리 |
| `quests.ts` | 일일 퀘스트와 주간 스탬프 |
| `trial.ts` | 배틀룸: 주간 시련(랭킹), 친구 기록과 겨루는 고스트 도전 |
| `sqlLab.ts` | 관리자용 읽기 전용 SQL 실습실 (정해진 쿼리만 실행) |
| `i18n.ts` | 한국어/영어 전환: 서버 응답을 `translations` 테이블로 번역 |
| `selftest.ts` | 배포 후 DB 상태를 점검하는 `/api/selftest` |
| `dev.ts` | 로컬 개발용 서버 실행 (`.env` 읽기) |

주요 API (`/api` 아래):

| 분류 | 경로 |
|---|---|
| 로그인 | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/session`, `GET /me` |
| 스토리·배틀 | `GET /chapters`, `GET /chapters/:id/stages`, `POST /battles`, `POST /battles/:id/skill`, `POST /battles/:id/answer`, `POST /battles/:id/hint`, `POST /battles/:id/finish` |
| 펫·알 | `GET /pets`, `PATCH /pets/:id`, `POST /pets/:id/feed`, `GET /eggs`, `POST /eggs/:id/nest`, `POST /eggs/:id/hatch`, `GET /dex` |
| 보상·상점 | `GET /mail`, `POST /mail/:id/claim`, `POST /mail/claim-all`, `GET /shop`, `POST /shop/buy`, `GET /ledger` |
| 농장 | `GET /farm`, `POST /farm/pasture`, `/farm/collect`, `/farm/plant`, `/farm/water`, `/farm/harvest`, `/farm/feed`, `/farm/upgrade`, `/farm/rain` |
| 기타 | `GET /quests`, `POST /quests/:id/claim`, `GET /report/weekly`, `GET /battle-room`, `POST /trial/start`, `POST /trial/:id/answer`, `GET/POST /friends` |
| 관리자 | `GET /admin/stats`, 문제 관리 `/admin/questions`, 학생 관리 `/admin/students`, 게임 설정 `/admin/settings`, 신고 `/admin/reports`, SQL 실습실 `/admin/sql` |

### 3.2 화면 (`src/`)

| 파일 | 하는 일 |
|---|---|
| `main.ts` | 화면 전환(라우터), 상단 바(셀·하트·메일·프로필), 잠긴 메뉴 처리 |
| `api.ts`, `types.ts` | 서버 API 호출 함수와 응답 타입 (서버와 화면 사이의 약속) |
| `screens/login.ts`, `onboarding.ts` | 로그인, 첫 알 부화와 펫 이름 짓기 |
| `screens/hub.ts`, `map.ts` | DOROBUS 미니게임 페이지 모양의 허브, 장·스테이지 지도와 스테이지 카드 |
| `screens/battle.ts` | 배틀 화면: 문제 7유형(4지선다, O/X, 순서, 명령 블록, 패턴 퍼즐, 키워드, 픽셀 아트), 결과 화면 |
| `screens/room.ts`, `bag.ts`, `farm.ts` | 도감·둥지·먹이, 가방, 펫 농장 |
| `screens/economy.ts`, `battleroom.ts` | 메일함·상점·리포트, 배틀룸 |
| `screens/admin.ts` | 관리자 화면: 통계(뷰에서 읽음, 실행된 SQL 표시), 문제·학생·설정 관리 |
| `ui/battleFx.ts`, `sprites.ts`, `qpic.ts` | 공격·피격 애니메이션, 펫·적 그림, 문제 그림과 아이콘 |
| `i18n.ts` | 화면 글자의 한국어/영어 전환 |

### 3.3 데이터베이스 (`db/`)

데이터베이스 구조는 모두 `db/migrations/`의 번호 붙은 SQL 파일로 관리합니다.
`migrate.mjs`가 아직 적용하지 않은 파일을 **파일마다 하나의 트랜잭션**으로, **advisory lock** 아래에서 순서대로 적용하고 `schema_migrations`에 기록합니다. 그래서 어느 컴퓨터의 DB든 구조가 같습니다.

| 마이그레이션 | 내용 |
|---|---|
| `001_init.sql` | 기본 테이블: 학생, 펫·종, 알, 문제·분야, 스토리, 배틀, 보상 메일, 셀 원장 등 |
| `002`~`004` | 주간 시련, 일일 퀘스트, 친구·고스트 도전 |
| `005_indexes.sql` | 성능 인덱스 5개 (부분 인덱스 2개 포함) |
| `006_views.sql` | 뷰 3개: 문제별·분야별 정답률, 학생별 진행 |
| `007`~`016`, `018`, `020`, `027`, `028` | 문제 내용 수정, 2~5장 스테이지 |
| `017_hearts.sql` | 하트 화폐: `heart_ledger` + 트리거 3개 |
| `019_farm.sql` | 펫 농장: 농장 테이블 4개 + `clover_ledger` + 트리거 3개 |
| `021`~`026`, `029` | 한국어/영어 번역 테이블과 데이터, 2~5장 적 |

자세한 설명은 `docs/db/`에 있습니다: `NORMALIZATION.md`(정규화), `INDEXES.md`(인덱스 벤치마크), `VIEWS.md`, `TRIGGERS.md`. ERD 그림은 `docs/erd/erd.png`(전체), `docs/erd/erd_core.png`(핵심)입니다.

---

## 4. 데이터베이스 설계 요약

| 항목 | 내용 |
|---|---|
| 테이블 | **37개**, 8개 그룹 (+ 마이그레이션 기록 `schema_migrations`) |
| 정규화 | 모든 테이블 **3NF**. 의도적인 예외(잔액, `battle_turns.category_id` 등)는 이유와 함께 `NORMALIZATION.md`에 정리 |
| 인덱스 | 5개. 관리자 "문제별 정답률" 쿼리: **3,718 ms → 143 ms (26배)**, Seq Scan → Index Only Scan |
| 뷰 | 3개: `v_question_accuracy`, `v_category_accuracy`, `v_student_progress` (관리자 화면이 사용) |
| 트리거 | **6개**: 하트·클로버 각각 ① 잔액 직접 수정 금지 ② 원장 행 수정 금지 ③ 원장 추가 시 잔액 갱신. 여기에 `CHECK (잔액 >= 0)` |
| 트랜잭션 | 스테이지 클리어, 메일 받기, 부화, 농장 작업. 메일 받기는 `UPDATE … WHERE claimed_at IS NULL` 한 문장으로 동시에 10번 와도 1번만 지급 |

### 정규화 예시

배틀 기록을 한 표(학생 이름, 펫, 종, 문제 글, 분야 이름, 답, 정답 여부)에 모두 넣으면
문제 글과 분야 이름이 답마다 반복되어 **수정 이상**과 **삽입 이상**이 생깁니다. 그래서:

- **1NF**: 한 칸에 한 값
- **2NF**: 답의 키는 (배틀, 문제). 문제 글은 문제에만 의존 → `questions`
- **3NF**: 분야 이름은 분야 id에 의존 → `question_categories`, 종 이름 → `pet_species`

### 화폐 원장과 트리거

셀·하트·클로버 잔액은 화면에 바로 보여주기 위해 `students`에도 저장하지만, 진짜 기록은 원장(`cell_ledger`, `heart_ledger`, `clover_ledger`)입니다.
하트와 클로버는 원장에 행을 추가할 때만 트리거가 잔액을 바꾸고, 잔액을 직접 수정하거나 원장을 고치려 하면 DB가 거부합니다. 셀은 서버의 트랜잭션 안에서 원장 기록과 잔액 변경을 함께 처리합니다. `npm test`가 이 규칙들을 매번 확인합니다.

---

## 5. 팀

| 이름 | 역할 |
|---|---|
| AHMAD ZARITH IMRAN BIN RADZUAN (임란) | 팀장, 기획, 개발·통합 |
| MUHAMMAD HAIKAL FIQRI BIN MOHD RAMDHAN (하이칼) | 배포(Vercel·Neon), 관리자 화면, 문서 |
| AKIF NAJWAN BIN ADI MOHAJIR (아키프) | 데이터베이스 |
| MUHAMMAD IKHWAN ZARIF BIN SABAR (이크완) | 펫·아트, 데모 |
| MUHAMMAD WAFI BIN SAPUAN (와피) | 화면, 배틀 UI |
| MUHAMMAD ASYRAFUDDIN FADHIL BIN SAMSURIN (아시라푸딘) | 문제 콘텐츠, 테스트 |

이야기와 캐릭터(DOROLAND, 코덱스, 나티 등)는 ㈜도로의 것입니다. 이 프로젝트는 대학 수업 과제이며 DORO의 공식 제품이 아닙니다.
