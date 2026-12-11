import { tr } from '../i18n'
import { api, type TrialAnswer, type TrialQ } from '../api'
import { $, esc, onAct, splash, talk, toast } from '../ui/dom'
import { CAT_KO } from '../ui/sprites'
import { getMe, go } from '../main'
import { names } from '../names'
import { sfx } from '../ui/sound'

/** Battle Room · Weekly Trial: same 8 questions for everyone this week, best score counts. */
export async function battleRoomScreen(body: HTMLElement): Promise<void> {
  // lobby, friends and names load together (the profile already says whether the room is open,
  // so a locked room doesn't ask for friends and get an error)
  const open = !!getMe()?.battleRoomUnlocked
  const [lobby, fr0, nm0] = await Promise.all([api.battleRoom(), open ? api.friends() : Promise.resolve(null), open ? names() : Promise.resolve(null)])
  const [fr, nm] = lobby.unlocked ? [fr0 ?? (await api.friends()), nm0 ?? (await names())] : [null, null]
  if (!lobby.unlocked) {
    body.innerHTML = `<div class="row between" style="margin-bottom:12px"><h2>${tr('🔒 배틀룸', '🔒 Battle Room')}</h2><button class="btn out sm" data-act="hub">${tr('← 홈', '← Home')}</button></div>
      ${talk('codex', tr('배틀룸은 1장 보스 "사파리 동굴"을 잠재운 대원에게만 열린다.', 'The Battle Room opens only to recruits who have calmed the Ch.1 boss, "Safari Cave".'))}`
    onAct(body, { hub: () => go('hub') })
    return
  }
  body.innerHTML = `<div class="row between" style="margin-bottom:12px"><h2>${tr('⚔ 배틀룸 · 이번 주 시험', '⚔ Battle Room · This week\'s trial')}</h2><button class="btn out sm" data-act="hub">${tr('← 홈', '← Home')}</button></div>
    <div class="grid2"><div style="display:grid;gap:12px;align-content:start">
      ${talk('codex', `${tr(`이번 주 시험은 모두에게 똑같은 ${lobby.questions}문제다.`, `This week's trial has the same ${lobby.questions} questions for everyone.`)}${tr(' 빨리, 연속으로 맞힐수록 점수가 높지. 다른 대원이 접속해 있지 않아도 기록으로 겨룰 수 있다.', ' The faster and longer your streak, the higher your score. You can compete by records even when others are offline.')}`)}
      <div class="box"><h3>${tr('📜 규칙', '📜 Rules')}</h3><div class="small">${tr(`· 문제마다 ${lobby.timeLimitS}초 · 정답 100점 + 남은 초 × 5점`, `· ${lobby.timeLimitS}s per question · correct = 100 pts + seconds left × 5`)}<br>${tr('· 연속 정답으로 콤보 (최대 ×2.0) → 최고 콤보 × 50점 보너스', '· Streaks build combo (max ×2.0) → bonus of best combo × 50 pts')}<br>${tr('· 몇 번이든 도전 가능, ', '· Unlimited attempts, ')}<b>${tr('가장 높은 점수', 'your highest score')}</b>${tr('가 기록돼요 · 매주 월요일 0시 초기화', ' counts · resets Mondays at 00:00')}</div>
        <div class="row" style="margin-top:10px"><button class="btn big gold" data-act="start">${tr('⚔ 도전하기', '⚔ Start')}</button><span class="small">${tr(`내 최고 ${lobby.myBest ?? '-'}점`, `My best: ${lobby.myBest ?? '-'} pts`)} ${lobby.myRank ? `${tr(`· ${lobby.myRank}등`, `· rank #${lobby.myRank}`)}` : ''} · ${tr(`${tr('도전', 'Challenge')} ${lobby.myRuns}번`, `Attempts: ${lobby.myRuns}`)}</span></div></div></div>
      <div class="box"><h3>${tr('🏆 이번 주 랭킹', '🏆 This week\'s ranking')} <small>${tr(`${lobby.weekStart} 주`, `week of ${lobby.weekStart}`)}</small></h3>
        <table class="t"><tr><th>#</th><th>${tr('대원', 'Recruit')}</th><th>${tr('점수', 'Score')}</th></tr>${lobby.top.map((t, i) => `<tr style="${t.me ? 'background:#fef9c3' : ''}"><td>${['🥇', '🥈', '🥉'][i] ?? i + 1}</td><td>${esc(t.nickname)}${t.me ? tr(' (나)', ' (me)') : ''}</td><td><b>${t.score}</b></td></tr>`).join('') || `<tr><td colspan="3" class="mute center">${tr('아직 기록이 없어요. 첫 번째가 되어 봐요!', 'No records yet. Be the first!')}</td></tr>`}</table></div></div>
    <div class="box" style="margin-top:16px"><h3>${tr('👻 친구 기록 도전', '👻 Friend record challenge')} <small>${tr('친구가 접속해 있지 않아도 OK · 같은 문제로 점수 겨루기', 'Friends can be offline · same questions, compare scores')}</small></h3>
      <div class="row between"><span>${tr('내 친구 코드: ', 'My friend code: ')}<b style="font-size:20px;letter-spacing:3px">${fr!.code}</b></span>
        <form class="row" id="ff"><input class="inp" id="fc" maxlength="6" placeholder="${tr('친구 코드 6자리', '6-digit friend code')}" style="width:160px;text-transform:uppercase"><button class="btn sm">${tr('친구 추가', 'Add friend')}</button></form></div>
      ${fr!.friends.length ? `<table class="t" style="margin-top:10px"><tr><th>${tr('친구', 'Friend')}</th><th>${tr('스테이지', 'Stage')}</th><th>${tr('친구 기록', 'Friend\'s record')}</th><th>${tr('내 기록', 'My record')}</th><th></th></tr>
        ${fr!.friends.flatMap((f) => f.records.map((r) => { const mine = fr!.mine.find((m) => m.stageId === r.stageId)
          return `<tr><td>${esc(f.nickname)}</td><td>${esc(nm?.stages[r.stageId] ?? r.stageId)}</td><td>${tr(`<b>${r.score}</b>점`, `<b>${r.score}</b> pts`)} ${'★'.repeat(r.stars)}</td><td>${mine ? tr(`${mine.score}점`, `${mine.score} pts`) : '-'}</td>
            <td><button class="btn sm purple" data-act="ghost" data-stage="${r.stageId}" data-code="${f.friend_code}" ${mine ? '' : `disabled title="${tr('먼저 이 스테이지를 깨요', 'Clear this stage first')}"`}>${tr('도전', 'Challenge')}</button></td></tr>` })).join('') || `<tr><td colspan="5" class="mute center">${tr('친구가 아직 깬 스테이지가 없어요', 'Your friend hasn\'t cleared any stage yet')}</td></tr>`}</table>`
        : `<p class="small mute">${tr('친구 코드를 서로 넣으면 친구의 스테이지 최고 기록에 도전할 수 있어요. 이기면 10셀, 져도 3셀 (친구당 하루 2번).', 'Add each other\'s friend codes to challenge your friend\'s best stage records. Win 10 cells, or 3 if you lose (twice a day per friend).')}</p>`}</div>`
  const ff = body.querySelector<HTMLFormElement>('#ff')
  if (ff) ff.onsubmit = async (e) => { e.preventDefault(); try { const r = await api.addFriend($<HTMLInputElement>('#fc', body).value); toast(tr(`${r.nickname}와(과) ${tr('친구', 'Friend')}가 됐어요!`, `You're now friends with ${r.nickname}!`)); go('battleroom') } catch (er) { toast((er as Error).message, true) } }
  onAct(body, { hub: () => go('hub'), start: () => run(body), ghost: (el) => go('battle', { stageId: el.dataset.stage!, ghost: el.dataset.code! }) })
}

async function run(body: HTMLElement): Promise<void> {
  const st = await api.trialStart()
  const runId = st.runId
  let cur: TrialQ | null = st
  let score = 0, combo = 1, timer: ReturnType<typeof setInterval> | null = null, busy = false
  body.innerHTML = `<div class="row between" style="margin-bottom:10px"><h2>${tr('⚔ 이번 주 시험', '⚔ This week\'s trial')}</h2><div class="row"><span class="chip" style="background:#1f1a30;color:#fff">${tr('점수 ', 'Score ')}<b id="sc">0</b></span><span class="chip" style="background:#1f1a30;color:#fff">${tr('콤보 ', 'Combo ')}<b id="cb">×1.0</b></span></div></div>
    <div class="box" id="tq" style="position:relative;min-height:300px"></div>`
  const box = $('#tq', body)
  const stop = () => { if (timer) clearInterval(timer); timer = null }
  const draw = (q: TrialQ) => {
    const p = q.question.payload
    box.innerHTML = `<div class="qhead"><span><span class="tag">${q.index + 1} / ${q.total}</span> <span class="tag cat-${q.question.category}">${CAT_KO[q.question.category]}</span></span>
        <div class="timer" style="color:#1f1a30"><div class="tb" style="border-color:#1f1a30"><i id="tf"></i></div><b id="ts"></b></div></div>
      <div class="qtext">${esc(q.question.prompt)}</div>
      ${p.kind === 'choice4' ? `<div class="choices">${p.choices.map((c, i) => `<button class="ch" data-act="a" data-v="${i}"><b>${i + 1}</b>${esc(c)}</button>`).join('')}</div>`
        : '<div class="choices"><button class="ch ox" data-act="a" data-v="O">O</button><button class="ch ox" data-act="a" data-v="X">X</button></div>'}`
    const end = Date.now() + q.question.timeLimitS * 1000
    stop()
    const tick = () => { const left = Math.max(0, end - Date.now()); const f = box.querySelector<HTMLElement>('#tf'); if (!f) return stop(); f.style.width = `${(left / (q.question.timeLimitS * 1000)) * 100}%`; $('#ts', box).textContent = `${Math.ceil(left / 1000)}${tr('초', 's')}`; if (left <= 0) { stop(); void answer(null) } }
    tick(); timer = setInterval(tick, 200)
  }
  const answer = async (a: string | number | null) => {
    if (busy || !cur) return
    busy = true; stop()
    try {
      const r: TrialAnswer = await api.trialAnswer(runId, a)
      score = r.score; combo = r.combo
      $('#sc', body).textContent = String(score); $('#cb', body).textContent = `×${combo.toFixed(1)}`
      if (r.correct) sfx.good(); else sfx.bad()
      box.querySelectorAll<HTMLButtonElement>('.ch').forEach((b) => {
        b.disabled = true
        const v = b.dataset.v!
        if (String(r.correctAnswer) === v) b.classList.add('right'); else if (String(a) === v) b.classList.add('wrong')
      })
      box.insertAdjacentHTML('beforeend', `<div class="explain">${r.correct ? `${tr(`⭕ +${100 + r.timeLeft * 5}점 (남은 ${r.timeLeft}초)`, `⭕ +${100 + r.timeLeft * 5} pts (${r.timeLeft}s left)`)}` : '❌'} · ${esc(r.explanation)}</div>
        <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn ${r.done ? 'gold' : ''}" data-act="next">${r.done ? tr('결과 보기 ▶', 'See results ▶') : tr('다음 ▶', 'Next ▶')}</button></div>`)
      cur = r.next
      if (r.done) cur = null
      nextDone = r.done
    } finally { busy = false }
  }
  let nextDone = false
  onAct(body, {
    a: (el) => void answer(el.dataset.v === 'O' || el.dataset.v === 'X' ? el.dataset.v : Number(el.dataset.v)),
    next: async () => {
      if (nextDone) {
        await splash(body, tr(`${score}점!`, `${score} pts!`), tr('이번 주 기록', 'This week\'s record'), 1100)
        toast(tr(`이번 주 시험 ${score}점`, `This week's trial: ${score} pts`))
        go('battleroom')
      } else if (cur) draw(cur)
    },
  })
  draw(st)
}
