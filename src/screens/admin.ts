import { api, type AdminQuestion, type AdminStudent } from '../api'
import { $, esc, modal, closeModal, onAct, toast, showError } from '../ui/dom'
import { CAT_KO, TYPE_KO, RARITY_KO, RARITY_COL, FORM_KO, eggSprite, petImg } from '../ui/sprites'

type MainTab = 'dash' | 'questions' | 'reports' | 'settings' | 'students' | 'sql'
let tab: MainTab = 'dash'
/** Long pages are split into sub-tabs so the admin page never scrolls (fixed layout). */
let sub: Record<string, string> = { dash: 'overview', students: 'story', settings: 'drop' }
let chap = 1 // chapter picked in 스토리 진행 and 게임 설정
let qPage = 0
const Q_PER_PAGE = 8
let stuSearch = ''
let stuId: number | null = null
const LEVEL_OF: Record<string, number> = { baby: 1, junior: 4, adult: 7, shining: 10 }
const UNLOCK_KO: Record<string, string> = { room: '마이룸·상점', quests: '퀘스트', hint: '힌트', nest: '둥지', battle_room: '배틀룸' }
const filters: Record<string, string> = { status: '', category: '', type: '', search: '' }
const STATUS_KO: Record<string, string> = { draft: '초안', approved: '승인', hidden: '숨김' }
const MAINS: [MainTab, string][] = [['dash', '📊 현황'], ['questions', '📝 문제 관리'], ['reports', '🚩 신고'], ['settings', '⚙ 게임 설정'], ['students', '👤 학생 도구'], ['sql', '🧪 SQL 실험실']]
const SUBS: Record<string, [string, string][]> = {
  dash: [['overview', '한눈에 보기'], ['progress', '학생 진행']],
  students: [['story', '📖 스토리 진행'], ['egg', '🥚 알 주기'], ['dex', '🐾 도감 열기'], ['owned', '🧸 가진 펫'], ['pity', '🎲 신화 알 테스트'], ['farm', '🌱 농장']],
  settings: [['stage', '🗺 스테이지'], ['first', '🥚 첫 클리어 알'], ['drop', '🎲 드롭 확률'], ['shop', '🛍 상점 가격']],
}
const SLOT_KO: Record<string, string> = { stage1: '1스테이지', stage2: '2스테이지', stage3: '3스테이지', stage4: '4스테이지', stage5: '5스테이지', stage6: '6스테이지', boss: '보스' }
const chips = (act: string, cur: number) => `<div class="adm-chips">${[1, 2, 3, 4, 5].map((n) => `<button class="adm-chip ${n === cur ? 'on' : ''}" data-act="${act}" data-n="${n}">${n}장</button>`).join('')}</div>`

/** DORO operator page: question management (draft -> approved / hidden), reports, settings, student tools and live SQL stats. */
export async function adminScreen(body: HTMLElement): Promise<void> {
  const draw = async () => {
    const subs = SUBS[tab]
    body.innerHTML = `<div class="adm-fix">
      <div class="row between adm-top"><h2>🛠 코덱스의 시험 · 운영 관리</h2>
        <div class="tabs" style="margin:0">${MAINS.map(([k, ko]) => `<button class="tab ${tab === k ? 'on' : ''}" data-act="tab" data-t="${k}">${ko}</button>`).join('')}</div></div>
      ${subs ? `<nav class="adm-sub" aria-label="하위 탭">${subs.map(([k, ko]) => `<button class="adm-subtab ${sub[tab] === k ? 'on' : ''}" data-act="sub" data-s="${k}">${ko}</button>`).join('')}</nav>` : ''}
      <div class="adm-main"><div class="empty">불러오는 중…</div></div></div>`
    const main = $<HTMLElement>('.adm-main', body)
    const s2 = sub[tab]
    if (tab === 'dash') {
      const s = await api.admin.stats()
      const t = s.totals
      main.innerHTML = s2 === 'overview' ? `<div class="adm">
        <div class="tiles">${[['학생', t.students], ['승인된 문제', t.approved], ['초안', t.drafts], ['미확인 신고', t.reports], ['배틀', t.battles], ['답한 문제', t.answers], ['펫', t.pets], ['부화한 알', t.hatched]].map(([k, v]) => `<div class="tile"><small>${k}</small><b>${v}</b></div>`).join('')}</div>
        <div class="grid2"><div class="box"><h3>분야별 (DIMC) <small>문제 수 · 학생 정답률</small></h3>
            <table class="t"><tr><th>분야</th><th>승인 문제</th><th>정답률</th></tr>${s.byCat.map((c: any) => `<tr><td>${c.name_ko}</td><td>${c.approved}</td><td>${c.accuracy}%</td></tr>`).join('')}</table>
            <div class="sql">SELECT c.name_ko, count(q.*) FILTER (WHERE q.status='approved'),
  avg(t.is_correct::int) FROM question_categories c
  LEFT JOIN questions q ON q.category_id = c.id ...</div></div>
          <div class="box"><h3>가장 어려운 문제 <small>2번 이상 나온 문제</small></h3>
            <table class="t"><tr><th>문제</th><th>답변</th><th>정답률</th></tr>${s.hardest.map((h: any) => `<tr><td>${esc(h.prompt)}</td><td>${h.answered}</td><td>${h.accuracy}%</td></tr>`).join('') || '<tr><td colspan="3" class="mute">아직 데이터가 없어요</td></tr>'}</table>
            <div class="sql">SELECT q.prompt, count(*), avg(t.is_correct::int) FROM battle_turns t
  JOIN questions q ON q.id = t.question_id GROUP BY q.id HAVING count(*) >= 2
  ORDER BY 3 LIMIT 5</div></div></div></div>`
        : `<div class="box"><h3>학생 진행 <small>stage_progress · pets (1~5장, 모두 35 스테이지)</small></h3><table class="t"><tr><th>닉네임</th><th>아이디</th><th>클리어 스테이지</th><th>펫</th><th>셀</th></tr>
          ${s.students.map((x: any) => `<tr><td>${esc(x.nickname)}</td><td>${esc(x.username)}</td><td>${x.stages} / 35</td><td>${x.pets}</td><td>${x.cells}</td></tr>`).join('')}</table></div>`
    } else if (tab === 'questions') {
      const rows = await api.admin.questions(filters)
      const pages = Math.max(1, Math.ceil(rows.length / Q_PER_PAGE))
      qPage = Math.min(qPage, pages - 1)
      const shown = rows.slice(qPage * Q_PER_PAGE, (qPage + 1) * Q_PER_PAGE)
      main.innerHTML = `<div class="row" style="margin-bottom:10px">
          <select class="inp" style="width:auto" data-f="status"><option value="">모든 상태</option>${Object.entries(STATUS_KO).map(([k, v]) => `<option value="${k}" ${filters.status === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
          <select class="inp" style="width:auto" data-f="category"><option value="">모든 분야</option>${Object.entries(CAT_KO).map(([k, v]) => `<option value="${k}" ${filters.category === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
          <select class="inp" style="width:auto" data-f="type"><option value="">모든 유형</option>${Object.entries(TYPE_KO).map(([k, v]) => `<option value="${k}" ${filters.type === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
          <input class="inp" style="width:200px" placeholder="문제 검색" value="${esc(filters.search)}" data-f="search">
          <span class="sp" style="flex:1"></span>
          <span class="small mute">${rows.length}개</span>
          <button class="btn sm out" data-act="qpage" data-p="${qPage - 1}" ${qPage ? '' : 'disabled'} aria-label="이전 쪽">‹</button>
          <b class="small">${qPage + 1} / ${pages}</b>
          <button class="btn sm out" data-act="qpage" data-p="${qPage + 1}" ${qPage < pages - 1 ? '' : 'disabled'} aria-label="다음 쪽">›</button>
          <button class="btn gold" data-act="new">+ 문제 추가</button></div>
        <table class="t"><tr><th>ID</th><th>분야</th><th>유형</th><th>문제</th><th>정답률</th><th>상태</th><th></th></tr>
        ${shown.map((q) => `<tr class="${q.status}"><td class="small">${q.id}</td><td><span class="tag cat-${q.category_id}">${CAT_KO[q.category_id]}</span></td><td class="small">${TYPE_KO[q.mission_type_id]}</td>
          <td>${esc(q.prompt)}${q.reports ? ` <span class="tag" style="background:#fecaca">🚩${q.reports}</span>` : ''}</td><td class="small">${q.answered ? `${q.accuracy}% (${q.answered})` : '-'}</td>
          <td class="st-${q.status}">${STATUS_KO[q.status]}</td>
          <td style="white-space:nowrap">${q.status !== 'approved' ? `<button class="btn sm green" data-act="st" data-id="${q.id}" data-s="approved">승인</button>` : `<button class="btn sm out" data-act="st" data-id="${q.id}" data-s="hidden">숨김</button>`}
            <button class="btn sm out" data-act="edit" data-id="${q.id}">수정</button></td></tr>`).join('')}</table>
        <p class="small mute" style="margin:8px 0 0">승인된 문제만 배틀에 나와요. 학생 화면에는 정답이 절대 가지 않아요 (서버가 채점).</p>`
      main.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-f]').forEach((el) => {
        el.addEventListener('change', () => { filters[el.dataset.f!] = el.value; qPage = 0; void draw() })
      })
      ;(window as any).__rows = rows
    } else if (tab === 'students') {
      const list = await api.admin.students(stuSearch)
      if (stuId === null && list.length) stuId = list[0].id
      const d: AdminStudent | null = stuId === null ? null : await api.admin.student(stuId).catch(() => null)
      const owned = new Set((d?.pets ?? []).map((p) => p.speciesId))
      const rarities = ['common', 'uncommon', 'rare', 'epic', 'mythic'] as const
      let panel = ''
      if (d && s2 === 'story') {
        const inCh = d.stages.filter((s) => s.chapterId === chap)
        const ord = inCh.filter((s) => s.stars > 0).reduce((m, s) => Math.max(m, s.ord), 0)
        panel = `<h3>📖 스토리 진행</h3>${chips('stuCh', chap)}
          <div class="adm-stages">${inCh.map((s) => `<div class="adm-stage ${s.stars ? 'done' : ''}"><b>${s.isBoss ? '👑 보스' : s.ord + '스테이지'}</b><span class="small mute">${esc(s.nameKo)}</span><span class="st">${s.stars ? '★'.repeat(s.stars) : '—'}</span></div>`).join('')}</div>
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">
            <select class="inp" style="width:auto" id="upTo">${[0, 1, 2, 3, 4, 5, 6, 7].map((n) => `<option value="${n}" ${n === ord ? 'selected' : ''}>${n === 0 ? (chap === 1 ? '처음부터 (진행 초기화)' : `${chap}장 시작 전 (${chap - 1}장까지 클리어)`) : n === 7 ? `${chap}장 보스까지 모두 클리어` : `${chap}장 ${n}스테이지까지 클리어`}</option>`).join('')}</select>
            <select class="inp" style="width:auto" id="upStars">${[3, 2, 1].map((n) => `<option value="${n}">${'★'.repeat(n)}</option>`).join('')}</select>
            <button class="btn" data-act="setProg">적용</button></div>
          <p class="small mute">앞의 장은 모두 클리어, 이 장은 고른 스테이지까지 클리어, 그 뒤 기록은 지워요. 마이룸·상점·퀘스트·힌트·둥지·배틀룸도 실제 클리어와 똑같이 열리거나 닫혀요. 셀·알 보상은 주지 않아요.</p>`
      } else if (d && s2 === 'egg') {
        panel = `<h3>🥚 알 주기 <small>지금 가진 알 ${d.eggs.length}개</small></h3>
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">
            <select class="inp" style="width:auto" id="eggR">${rarities.map((r) => `<option value="${r}">${RARITY_KO[r]}</option>`).join('')}</select>
            <input class="inp" style="width:70px" type="number" min="1" max="20" value="1" id="eggN"> 개
            <label class="small"><input type="checkbox" id="eggReady" checked> 바로 부화할 수 있게</label>
            <button class="btn" data-act="giveEgg">주기</button></div>
          <div class="row" style="gap:10px;flex-wrap:wrap;margin-top:10px">${d.eggs.map((e) => `<div class="center small" style="width:64px"><div style="width:40px;height:44px;margin:auto">${eggSprite(e.rarity)}</div>
            ${RARITY_KO[e.rarity]}<br><span class="mute">${e.ready ? '부화 가능' : `${e.warmth}/${e.warmthNeeded}`} · ${e.nestSlot === null ? '상자' : '둥지'}</span></div>`).join('') || '<span class="small mute">없음</span>'}</div>
          <p class="small mute">알은 둥지가 열려 있으면 둥지로, 아니면 알 상자로 가요. 학생이 마이룸이나 가방에서 부화시켜요.</p>`
      } else if (d && s2 === 'dex') {
        panel = `<h3>🐾 도감 열기 <small>도감 ${owned.size} / ${d.species.length}</small></h3>
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px">
            <span class="small">새 펫 모습</span><select class="inp" style="width:auto" id="petLv">${Object.entries(LEVEL_OF).map(([f, lv]) => `<option value="${lv}">${FORM_KO[f as 'baby']} (Lv.${lv})</option>`).join('')}</select>
            <button class="btn gold" data-act="giveAll">📖 도감 모두 열기 (없는 펫 전부 주기)</button></div>
          <div class="adm-dex">${d.species.map((sp) => `<button class="box" data-act="givePet" data-sp="${sp.id}" ${owned.has(sp.id) ? 'disabled' : ''}
              style="padding:6px;text-align:center;cursor:${owned.has(sp.id) ? 'default' : 'pointer'};${owned.has(sp.id) ? '' : 'opacity:.55'};border-color:${RARITY_COL[sp.rarity]}">
              <div style="width:48px;height:48px;margin:auto">${petImg(sp.id, 'baby')}</div><b class="small">${esc(sp.nameKo)}</b><br><span class="small" style="color:${RARITY_COL[sp.rarity]}">${RARITY_KO[sp.rarity]}</span>
              <span class="small mute"> · ${owned.has(sp.id) ? '✓ 있음' : '+ 주기'}</span></button>`).join('')}</div>`
      } else if (d && s2 === 'owned') {
        panel = `<h3>🧸 가진 펫 <small>모습(레벨)을 바로 바꿀 수 있어요</small></h3>${d.pets.length ? `<table class="t"><tr><th></th><th>이름</th><th>종류</th><th>모습</th></tr>
          ${d.pets.map((p) => `<tr><td style="width:44px"><div style="width:40px;height:40px">${petImg(p.speciesId, p.form)}</div></td><td>${p.isPartner ? '★ ' : ''}${esc(p.nickname)}</td><td class="small">${esc(d.species.find((s) => s.id === p.speciesId)?.nameKo ?? p.speciesId)}</td>
            <td><select class="inp" style="width:auto" data-petlv="${p.id}">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((lv) => `<option value="${lv}" ${lv === p.level ? 'selected' : ''}>Lv.${lv} · ${FORM_KO[lv >= 10 ? 'shining' : lv >= 7 ? 'adult' : lv >= 4 ? 'junior' : 'baby']}</option>`).join('')}</select></td></tr>`).join('')}</table>` : '<p class="mute">아직 펫이 없어요.</p>'}`
      } else if (d && s2 === 'farm') {
        panel = `<h3>🌱 농장 테스트 <small>클로버 ${d.clover ?? 0}개</small></h3>
          ${d.unlocks.includes('farm') ? `<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><input class="inp" style="width:100px" type="number" min="-10000" max="10000" id="clv" value="100"> 클로버
            <button class="btn" data-act="giveClover">주기 (빼려면 음수)</button>
            <button class="btn gold" data-act="growAll">🌾 심은 작물 모두 바로 다 자라게</button></div>
          <p class="small mute">클로버는 clover_ledger에 ADMIN으로 기록돼요. 작물은 다음 화면 새로고침 때 "수확해요!"로 바뀌어요.</p>`
          : '<p class="mute">이 학생은 아직 농장이 열리지 않았어요. 📖 스토리 진행에서 1장 4스테이지까지 클리어로 바꾸면 열려요.</p>'}`
      } else if (d) {
        panel = `<h3>🎲 신화 알 테스트 <small>코덱스의 호의 (보스 다시 깨기 50번이면 신화 확정)</small></h3>
          <div class="row" style="gap:8px;align-items:center"><input class="inp" style="width:80px" type="number" min="0" max="49" id="pity" value="${d.mythicPity}"> / 50
            <button class="btn out" data-act="setPity">저장</button></div>
          <p class="small mute">49로 두면 다음 보스 ★★ 클리어에서 신화 알이 확정이에요. 어느 장의 보스든 같은 카운터를 써요.</p>`
      }
      main.innerHTML = `<div class="adm-split">
          <div class="box adm-list">
            <input class="inp" id="stuQ" placeholder="아이디·닉네임 검색" value="${esc(stuSearch)}">
            <div class="adm-listbody">${list.map((s) => `<button class="srow" data-act="pickStu" data-id="${s.id}" style="${s.id === stuId ? 'outline:3px solid var(--blue, #3b82f6)' : ''}">
              <span style="flex:1;text-align:left"><b>${esc(s.nickname)}</b><br><span class="small mute">${esc(s.username)}${s.onboarded ? '' : ' · 온보딩 전'}</span></span>
              <span class="small">📖 ${s.stages}/35<br>🐾 ${s.species}/15</span></button>`).join('') || '<p class="small mute">학생이 없어요</p>'}</div>
          </div>
          ${!d ? '<div class="box"><p class="mute">왼쪽에서 학생을 골라요.</p></div>' : `<div class="adm-detail">
            <div class="box adm-who"><h3>${esc(d.nickname)} <small>${esc(d.username)} · 셀 ${d.cells} · 하트 ${d.hearts} · 둥지 ${d.nestSlots}칸 · 코덱스의 호의 ${d.mythicPity}/50</small></h3>
              ${d.onboarded ? '' : '<p class="err">아직 첫 알을 부화하지 않은 학생이에요 (온보딩 전). 알은 줄 수 있지만, 펫과 스토리 진행은 온보딩 뒤에 바꿀 수 있어요.</p>'}
              <p class="small" style="margin:0">열린 기능: ${d.unlocks.map((u) => `<span class="tag">${UNLOCK_KO[u] ?? u}</span>`).join(' ') || '<span class="mute">없음</span>'}</p></div>
            <div class="box adm-panel">${panel}</div></div>`}
        </div>`
      $<HTMLInputElement>('#stuQ', main).addEventListener('change', (e) => { stuSearch = (e.target as HTMLInputElement).value; stuId = null; void draw() })
      main.querySelectorAll<HTMLSelectElement>('[data-petlv]').forEach((el) => el.addEventListener('change', async () => {
        try { await api.admin.setPetLevel(stuId!, Number(el.dataset.petlv), Number(el.value)); toast('모습을 바꿨어요'); await draw() } catch (e) { showError(e) }
      }))
    } else if (tab === 'sql') {
      const list = await api.admin.sqlList()
      main.innerHTML = `<p class="small mute">정해진 읽기 전용 쿼리만 실행돼요 (READ ONLY 트랜잭션). 발표 때 실제 DB 값을 바로 보여 줄 수 있어요.</p>
        <div class="grid2" style="grid-template-columns:280px 1fr"><div style="display:grid;gap:8px;align-content:start">${list.map((x) => `<button class="mbtn" data-act="runSql" data-id="${x.id}" style="padding:8px 10px"><span><b style="font-size:13px">${esc(x.title)}</b><small>${esc(x.why)}</small></span></button>`).join('')}</div>
        <div class="box" id="sqlOut"><p class="mute">왼쪽에서 쿼리를 골라요.</p></div></div>`
    } else if (tab === 'settings') {
      const st = await api.admin.settings(chap)
      const slots = ['stage3', 'stage6', 'boss']   // stages with a guaranteed first-clear egg
      const dropSlots = ['stage1', 'stage2', 'stage3', 'stage4', 'stage5', 'stage6', 'boss']   // every stage can drop on replay
      const note = '<p class="small mute">코드를 고치지 않고 숫자를 바꿀 수 있어요. 바꾸면 바로 DB에 저장되고, 게임 서버는 1분 안에 새 값을 읽어요.</p>'
      if (s2 === 'stage') {
        main.innerHTML = `<div class="box">${chips('setCh', chap)}<h3>🗺 ${chap}장 스테이지${chap > 1 ? ' <small>임시 스테이지 (이름·그림은 팀이 정해요)</small>' : ''}</h3>${note}<table class="t"><tr><th>스테이지</th><th>게이지</th><th>라운드</th><th></th></tr>
          ${st.stages.map((s) => `<tr><td>${s.is_boss ? '👑 ' : ''}${esc(s.name_ko)} <span class="small mute">${esc(s.anomaly_ko)}</span></td>
            <td><input class="inp" style="width:70px" type="number" id="g-${s.id}" value="${s.gauge}"></td><td><input class="inp" style="width:56px" type="number" id="r-${s.id}" value="${s.max_rounds}"></td>
            <td><button class="btn sm" data-act="saveStage" data-id="${s.id}">저장</button></td></tr>`).join('')}</table></div>`
      } else if (s2 === 'first') {
        main.innerHTML = `<div class="box">${chips('setCh', chap)}<h3>🥚 ${chap}장 첫 클리어 알 <small>처음 깨면 확정으로 받는 알</small></h3>${note}<table class="t" style="max-width:480px">${slots.map((sl) => { const cur = st.eggs.find((e) => e.slot === sl)?.rarity_id
            return `<tr><td>${SLOT_KO[sl]}</td><td><select class="inp" data-egg="${sl}">${st.rarities.map((r) => `<option value="${r}" ${r === cur ? 'selected' : ''}>${RARITY_KO[r as 'common']}</option>`).join('')}</select></td></tr>` }).join('')}</table></div>`
      } else if (s2 === 'drop') {
        main.innerHTML = `<div class="box">${chips('setCh', chap)}<h3>🎲 ${chap}장 드롭 확률 (%) <small>★★ 이상으로 보상 받는 클리어마다 굴려요</small></h3>${note}
          <table class="t"><tr><th></th>${st.rarities.map((r) => `<th><span class="adm-eggh">${eggSprite(r as 'common')}</span>${RARITY_KO[r as 'common']}</th>`).join('')}<th>합계</th></tr>
            ${dropSlots.map((sl) => { const row = st.rarities.map((r) => st.drops.find((d) => d.slot === sl && d.rarity_id === r)?.percent ?? 0)
              return `<tr><td>${SLOT_KO[sl]}</td>${st.rarities.map((r, i) => `<td><input class="inp" style="width:64px;padding:4px" type="number" step="0.5" min="0" max="100" data-drop="${sl}:${r}" value="${row[i]}"></td>`).join('')}<td><b>${row.reduce((a, b) => a + Number(b), 0)}%</b></td></tr>` }).join('')}</table>
          <p class="small mute">칸을 바꾸면 바로 저장돼요. 학생 지도의 알 배지(최고 알)와 스테이지 카드에 그대로 보여요. 한 줄의 합계는 100%를 넘을 수 없어요.</p></div>`
      } else {
        main.innerHTML = `<div class="box"><h3>🛍 상점 가격</h3>${note}<table class="t" style="max-width:480px">${st.shop.map((i) => `<tr><td>${esc(i.name_ko)}</td><td><input class="inp" style="width:70px" type="number" data-price="${i.id}" value="${i.price}"></td></tr>`).join('')}</table></div>`
      }
      main.querySelectorAll<HTMLSelectElement>('[data-egg]').forEach((el) => el.addEventListener('change', async () => { try { await api.admin.setFirstEgg(el.dataset.egg!, el.value, chap); toast('저장했어요') } catch (e) { showError(e) } }))
      main.querySelectorAll<HTMLInputElement>('[data-drop]').forEach((el) => el.addEventListener('change', async () => { const [sl, r] = el.dataset.drop!.split(':'); try { await api.admin.setDrop(sl, r, Number(el.value), chap); toast('저장했어요'); await draw() } catch (e) { showError(e); await draw() } }))
      main.querySelectorAll<HTMLInputElement>('[data-price]').forEach((el) => el.addEventListener('change', async () => { try { await api.admin.setPrice(el.dataset.price!, Number(el.value)); toast('저장했어요') } catch (e) { showError(e) } }))
    } else {
      const reps = await api.admin.reports()
      main.innerHTML = `<table class="t"><tr><th>언제</th><th>학생</th><th>문제</th><th>이유</th><th></th></tr>
        ${reps.map((r) => `<tr><td class="small">${new Date(r.created_at).toLocaleString('ko-KR')}</td><td>${esc(r.nickname)}</td><td>${esc(r.prompt)} <span class="small mute">(${r.question_id})</span></td><td>${esc(r.reason)}</td>
          <td style="white-space:nowrap"><button class="btn sm out" data-act="editId" data-id="${r.question_id}">문제 수정</button><button class="btn sm green" data-act="resolve" data-id="${r.id}">확인함</button></td></tr>`).join('') || '<tr><td colspan="5" class="mute center">신고가 없어요 🎉</td></tr>'}</table>`
    }
  }

  function editor(q: AdminQuestion | null): void {
    const v = q ?? { id: '', category_id: 'ai', difficulty: 'easy', mission_type_id: 'choice4', prompt: '', payload: null, answer: 0, explanation: '', status: 'draft' } as unknown as AdminQuestion
    const P = v.payload ?? {}
    const m = modal(`<h2>${q ? `문제 수정 (${q.id})` : '문제 추가'}</h2><form id="qf">
      <div class="grid3"><div><label class="lb">분야</label><select class="inp" name="category">${Object.entries(CAT_KO).map(([k, n]) => `<option value="${k}" ${v.category_id === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div><label class="lb">유형</label><select class="inp" name="missionType" id="mt">${Object.entries(TYPE_KO).map(([k, n]) => `<option value="${k}" ${v.mission_type_id === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div><label class="lb">난이도</label><select class="inp" name="difficulty">${['easy', 'normal', 'hard'].map((d) => `<option ${v.difficulty === d ? 'selected' : ''}>${d}</option>`).join('')}</select></div></div>
      <label class="lb">문제</label><textarea class="inp" name="prompt" rows="2" required>${esc(v.prompt)}</textarea>
      <div data-t="choice4 puzzle"><label class="lb">보기 4개 (한 줄에 하나)</label><textarea class="inp" name="choices" rows="4">${esc((P.choices ?? []).join('\n'))}</textarea>
        <label class="lb">정답 보기 번호 (1~4)</label><input class="inp" name="answerIdx" type="number" min="1" max="4" value="${typeof v.answer === 'number' ? v.answer + 1 : 1}"></div>
      <div data-t="puzzle"><label class="lb">수열 (쉼표로, 모르는 칸은 ?)</label><input class="inp" name="seq" value="${esc((P.seq ?? []).join(', '))}"></div>
      <div data-t="ox"><label class="lb">정답</label><select class="inp" name="ox"><option ${v.answer === 'O' ? 'selected' : ''}>O</option><option ${v.answer === 'X' ? 'selected' : ''}>X</option></select></div>
      <div data-t="order command_order"><label class="lb">단계 (정답 순서대로, 한 줄에 하나 · 학생에게는 섞여서 보여요)</label><textarea class="inp" name="items" rows="5">${esc((P.items ?? []).join('\n'))}</textarea></div>
      <div data-t="keyword"><label class="lb">인정하는 정답 (쉼표로)</label><input class="inp" name="answers" value="${esc(Array.isArray(v.answer) ? v.answer.join(', ') : '')}"></div>
      <div data-t="pixel_art"><label class="lb">목표 그림 (0/1, 정사각형, 한 줄에 한 행)</label><textarea class="inp" name="target" rows="5" style="font-family:monospace">${esc((P.target ?? ['00100', '01110', '11111', '01110', '00100']).join('\n'))}</textarea></div>
      <label class="lb">해설 (학생이 답한 뒤 보여요)</label><input class="inp" name="explanation" value="${esc(v.explanation)}">
      <label class="lb">상태</label><select class="inp" name="status">${Object.entries(STATUS_KO).map(([k, n]) => `<option value="${k}" ${v.status === k ? 'selected' : ''}>${n}${k === 'approved' ? ' (바로 배틀에 나옴)' : ''}</option>`).join('')}</select>
      <p class="err" id="qerr"></p>
      <div class="row" style="justify-content:flex-end"><button type="button" class="btn out" data-act="close">취소</button><button class="btn">저장</button></div></form>`, true)
    const sync = () => { const t = $<HTMLSelectElement>('#mt', m).value; m.querySelectorAll<HTMLElement>('[data-t]').forEach((d) => { d.style.display = d.dataset.t!.split(' ').includes(t) ? '' : 'none' }) }
    $('#mt', m).addEventListener('change', sync); sync()
    onAct(m, { close: closeModal })
    $<HTMLFormElement>('#qf', m).onsubmit = async (e) => {
      e.preventDefault()
      const f = new FormData(e.target as HTMLFormElement), g = (k: string) => String(f.get(k) ?? '')
      const type = g('missionType'), lines = (k: string) => g(k).split('\n').map((s) => s.trim()).filter(Boolean)
      const b: Record<string, unknown> = { category: g('category'), missionType: type, difficulty: g('difficulty'), prompt: g('prompt'), explanation: g('explanation'), status: g('status') }
      if (type === 'choice4' || type === 'puzzle') { b.choices = lines('choices'); b.answer = Number(g('answerIdx')) - 1 }
      if (type === 'puzzle') b.seq = g('seq').split(',').map((s) => s.trim())
      if (type === 'ox') b.answer = g('ox')
      if (type === 'order' || type === 'command_order') b.items = lines('items')
      if (type === 'keyword') b.answers = g('answers').split(',').map((s) => s.trim())
      if (type === 'pixel_art') b.target = lines('target')
      try {
        if (q) await api.admin.update(q.id, b); else await api.admin.create(b)
        closeModal(); toast('저장했어요'); tab = 'questions'; await draw()
      } catch (er) { $('#qerr', m).textContent = (er as Error).message }
    }
  }

  onAct(body, {
    tab: async (el) => { tab = el.dataset.t as typeof tab; if (el.dataset.s) sub[tab] = el.dataset.s; await draw() },
    sub: async (el) => { sub[tab] = el.dataset.s!; await draw() },
    stuCh: async (el) => { chap = Number(el.dataset.n); await draw() },
    setCh: async (el) => { chap = Number(el.dataset.n); await draw() },
    qpage: async (el) => { qPage = Number(el.dataset.p); await draw() },
    new: () => editor(null),
    edit: (el) => editor(((window as any).__rows as AdminQuestion[]).find((q) => q.id === el.dataset.id)!),
    editId: async (el) => { const rows = await api.admin.questions({}); const q = rows.find((x) => x.id === el.dataset.id); if (q) editor(q) },
    st: async (el) => { await api.admin.setStatus(el.dataset.id!, el.dataset.s!); toast(el.dataset.s === 'approved' ? '승인했어요: 이제 배틀에 나와요' : '숨겼어요'); await draw() },
    resolve: async (el) => { await api.admin.resolve(Number(el.dataset.id)); await draw() },
    runSql: async (el) => {
      const r = await api.admin.sqlRun(el.dataset.id!)
      $('#sqlOut', body).innerHTML = `<h3>${esc(r.title)} <small>${r.rowCount}행 · ${r.ms}ms</small></h3><div class="sql">${esc(r.sql)}</div>
        <table class="t" style="margin-top:10px"><tr>${r.columns.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>
        ${r.rows.map((row) => `<tr>${r.columns.map((c) => `<td>${esc(row[c] ?? '')}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${r.columns.length}" class="center mute">0행 (문제가 없다는 뜻이에요 ✓)</td></tr>`}</table>`
    },
    pickStu: async (el) => { stuId = Number(el.dataset.id); await draw() },
    setProg: async () => {
      const upTo = Number($<HTMLSelectElement>('#upTo', body).value), stars = Number($<HTMLSelectElement>('#upStars', body).value)
      try { await api.admin.setProgress(stuId!, upTo, stars, chap); toast(upTo === 0 && chap === 1 ? '스토리 진행을 초기화했어요' : upTo === 0 ? `${chap - 1}장까지 클리어로 바꿨어요` : `${chap}장 ${upTo === 7 ? '보스' : upTo + '스테이지'}까지 클리어로 바꿨어요`); await draw() } catch (e) { showError(e) }
    },
    giveEgg: async () => {
      const r = $<HTMLSelectElement>('#eggR', body).value, n = Number($<HTMLInputElement>('#eggN', body).value), ready = $<HTMLInputElement>('#eggReady', body).checked
      try { await api.admin.giveEggs(stuId!, r, n, ready); toast(`${RARITY_KO[r as 'common']} 알 ${n}개를 줬어요`); await draw() } catch (e) { showError(e) }
    },
    givePet: async (el) => {
      try { await api.admin.givePets(stuId!, el.dataset.sp!, Number($<HTMLSelectElement>('#petLv', body).value)); toast('펫을 줬어요'); await draw() } catch (e) { showError(e) }
    },
    giveAll: async () => {
      try { await api.admin.givePets(stuId!, 'ALL', Number($<HTMLSelectElement>('#petLv', body).value)); toast('도감을 모두 열었어요'); await draw() } catch (e) { showError(e) }
    },
    giveClover: async () => {
      try { await api.admin.farm(stuId!, { clover: Number($<HTMLInputElement>('#clv', body).value) }); toast('클로버를 바꿨어요'); await draw() } catch (e) { showError(e) }
    },
    growAll: async () => {
      try { await api.admin.farm(stuId!, { grow: true }); toast('심은 작물이 모두 다 자랐어요'); await draw() } catch (e) { showError(e) }
    },
    setPity: async () => {
      try { await api.admin.setPity(stuId!, Number($<HTMLInputElement>('#pity', body).value)); toast('저장했어요'); await draw() } catch (e) { showError(e) }
    },
    saveStage: async (el) => { const id = el.dataset.id!; await api.admin.setStage(id, Number($<HTMLInputElement>('#g-' + id, body).value), Number($<HTMLInputElement>('#r-' + id, body).value)); toast('스테이지를 저장했어요') },
  })
  try { await draw() } catch (e) { showError(e) }
}
