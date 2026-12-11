import { tr, lang, aAn } from '../i18n'
import { api } from '../api'
import type { Answer, AnswerEffect, AnswerRes, BattleState, Category, FinishRes, Question, StageSummary } from '../types'
import { $, $$, esc, modal, closeModal, onAct, sleep, splash, talk, toast, showError } from '../ui/dom'
import { enemyHit, enemyKO, floatText, petAttack, petDodge, preloadFaces, resultLose, resultWin } from '../ui/battleFx'
import { anomalySprite, CAT_ICON, CAT_KO, eggSprite, FORM_KO, petImg, RARITY_KO, TYPE_KO } from '../ui/sprites'
import { getMe, go, setChapterProgress } from '../main'
import { sfx } from '../ui/sound'
import { paintScene } from '../ui/stageBg'
import { gridHTML, ic, runGrid, sceneHTML } from '../ui/qpic'

/**
 * Battle: startBattle -> [ useSkill -> answer (pet question) -> answer (anomaly dodge) ] x rounds -> finish.
 * The server picks every question, keeps the answer key and decides every effect. This screen only draws.
 */
/** small pixel props on the question panel's bottom corners (traffic cones and leaves, as in the panel design) */
const CONE = '<svg viewBox="0 0 10 11" shape-rendering="crispEdges" aria-hidden="true"><rect x="4" y="0" width="2" height="2" fill="#f97316"/><rect x="3" y="2" width="4" height="2" fill="#fff"/><rect x="3" y="4" width="4" height="2" fill="#f97316"/><rect x="2" y="6" width="6" height="2" fill="#fff"/><rect x="2" y="8" width="6" height="1" fill="#f97316"/><rect x="0" y="9" width="10" height="2" fill="#c2410c"/></svg>'
const LEAF = '<svg viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><rect x="5" y="1" width="4" height="2" fill="#4ade80"/><rect x="3" y="3" width="5" height="2" fill="#22c55e"/><rect x="2" y="5" width="4" height="2" fill="#16a34a"/><rect x="1" y="7" width="2" height="2" fill="#15803d"/></svg>'
const QX_PROPS = `<span class="qx-prop cone l">${CONE}</span><span class="qx-prop leaf l">${LEAF}</span><span class="qx-prop cone r">${CONE}</span><span class="qx-prop leaf r">${LEAF}</span>`

/**
 * The line under ⭕/❌ after an answer. Korean uses the server's note as it is.
 * English is built here from the effect, because the note has numbers in it
 * and the server's dictionary only swaps whole strings.
 */
const PASSIVE_EN: Record<string, string> = {
  judgment: '⚖ Haechi\'s Fair Judgment! ', easygoing: '🐼 Easygoing: only half! ', revive: '🔥 Phoenix revives! ',
}
function effectNote(e: AnswerEffect): string {
  if (lang !== 'en') return e.noteKo
  const pre = (e.passives ?? []).filter((p) => p !== 'roar').map((p) => PASSIVE_EN[p]).join('')
  if (e.kind === 'DAMAGE') return `${e.skill ?? 'Attack'}! Gauge -${e.amount}${e.passives?.includes('roar') ? ' (King\'s Roar +30%)' : ''}`
  if (e.kind === 'MISS') return 'Missed. The gauge stays the same'
  if (e.kind === 'DODGE') return `${pre}Dodged! Combo ×${e.amount.toFixed(1)}`
  return `${pre}Energy -${e.amount}`
}

/** Report reasons: the Korean text is what gets saved, so the admin page stays consistent. */
const REASONS: Record<string, string> = { '정답이 틀린 것 같아요': 'I think the answer is wrong', '문제가 이상해요': 'The question is strange', '너무 어려워요': 'Too hard', '기타': 'Other' }
const REASON_EN: Record<string, string> = lang === 'en' ? REASONS : {}

export async function battleScreen(body: HTMLElement, params: Record<string, string>): Promise<void> {
  const me = getMe()!
  const chN = Number(/^c(\d+)s/.exec(params.stageId)?.[1] ?? 1)
  const [stages, start] = await Promise.all([api.stages(chN), api.startBattle(params.ghost ? { stageId: params.stageId, petId: me.partner!.id, mode: 'GHOST', ghostOf: params.ghost } : { stageId: params.stageId, petId: me.partner!.id, mode: 'STORY' })])
  const stage = stages.find((s) => s.id === params.stageId) as StageSummary
  let state: BattleState = start.state
  let question: Question | null = null
  let picks: number[] = []
  let pixels: number[] = []
  let gone: number[] = []
  let tileFill: (number | null)[] = []   // keyword tiles: tile index in each letter box
  let puzHint = false                    // number puzzle: hint opened
  let busy = false
  let timer: ReturnType<typeof setInterval> | null = null
  let deadline = 0
  let lastQ: Question | null = null
  const say = (t: string) => t.replaceAll('{pet}', state.pet.nickname).replaceAll('{player}', me.nickname)

  body.innerHTML = `<div class="battle">
    <div class="btop"><span class="bt-stage">${state.ghost ? tr(`👻 ${esc(state.ghost.nickname)}의 기록 ${state.ghost.score}점에 도전 · `, `👻 Challenging ${esc(state.ghost.nickname)}'s ${state.ghost.score} pts · `) : `<b>${tr(`${chN}장`, `Ch.${chN}`)}</b>`}${esc(stage.nameKo)}</span>
      <div class="c"><div class="bt-round"><span class="bt-rl">ROUND</span><b id="round"></b><span class="bt-pips" id="pips"></span></div></div>
      <div class="timer" id="tmr" style="visibility:hidden"><span class="bt-ic" aria-hidden="true">⏱</span><span id="tl"></span><div class="tb"><i id="tf"></i></div><b id="ts"></b></div>
      <button class="tb-btn" data-act="sound" id="snd">${sfx.on ? '🔊' : '🔇'}</button><button class="tb-btn" data-act="report" title="${tr('문제 신고', 'Report question')}">🚩</button><button class="tb-btn" data-act="exit">${tr('나가기', 'Exit')}</button></div>
    <div class="scene ${stage.isBoss ? 'boss' : ''}" id="scene">
      <div class="plat o"></div><div class="anomaly" id="op">${anomalySprite(stage.id, stage.isBoss)}</div>
      <div class="plat m"></div><div class="me" id="mePet">${petImg(state.pet.speciesId, state.pet.form)}</div>
      <div class="panel o"><div class="nm"><b>${esc(stage.anomalyKo)}</b><span class="tag">${stage.isBoss ? 'BOSS' : tr('이상 현상', 'Anomaly')}</span></div>
        <div class="hp"><em class="g">${tr('불안정', 'Unstable')}</em><div class="bar gauge"><i id="gBar"></i></div></div><div class="num" id="gNum"></div></div>
      <div class="panel m"><div class="nm"><b>${esc(state.pet.nickname)}</b><span class="tag">Lv.${state.pet.level} ${FORM_KO[state.pet.form]}</span></div>
        <div class="hp"><em>${tr('에너지', 'Energy')}</em><div class="bar"><i id="eBar"></i></div></div><div class="row between small"><span class="combo" id="combo"></span><b id="eNum"></b></div></div>
    </div>
    <div class="bottom" id="bottom"></div></div>`
  const scene = $('#scene', body), bottom = $('#bottom', body)
  void paintScene(scene, stage.id)
  preloadFaces($('#mePet', body))
  sfx.music(stage.isBoss ? 'boss' : 'normal')

  function panels(): void {
    const s = state
    const rnd = Math.min(s.round, s.maxRounds)
    $('#round', body).textContent = `${rnd} / ${s.maxRounds}`
    // one pip per round: done (gold), now (glowing), still to come (dim)
    $('#pips', body).innerHTML = Array.from({ length: s.maxRounds }, (_, i) => `<i class="${i + 1 < rnd ? 'done' : i + 1 === rnd ? 'now' : ''}"></i>`).join('')
    $('#gBar', body).style.width = `${(Math.max(0, s.gauge) / s.maxGauge) * 100}%`
    $('#gNum', body).textContent = `${Math.max(0, s.gauge)} / ${s.maxGauge}`
    const e = $('#eBar', body)
    e.style.width = `${(Math.max(0, s.energy) / s.maxEnergy) * 100}%`
    e.style.background = s.energy / s.maxEnergy <= 0.25 ? '#dc2626' : s.energy / s.maxEnergy <= 0.5 ? '#f59e0b' : ''
    $('#eNum', body).textContent = `${Math.max(0, s.energy)} / ${s.maxEnergy}`
    $('#combo', body).innerHTML = `${tr('콤보 ', 'Combo ')}<b>×${s.combo.toFixed(1)}</b>`
  }
  function callout(t: string, warn = false): void {
    $$('.callout', scene).forEach((c) => c.remove())
    const d = document.createElement('div'); d.className = 'callout' + (warn ? ' warn' : ''); d.textContent = t
    scene.appendChild(d); setTimeout(() => d.remove(), 2200)
  }
  function anim(who: 'me' | 'op', cls: string): void {
    const el = who === 'me' ? $('#mePet', body) : $('#op', body)
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), 600)
  }

  /* ---------- timer ---------- */
  function startTimer(sec: number, label: string): void {
    stopTimer()
    deadline = Date.now() + sec * 1000
    let lastSec = sec + 1
    const t = $('#tmr', body); t.style.visibility = 'visible'; $('#tl', body).textContent = label
    const tick = () => {
      const left = Math.max(0, deadline - Date.now())
      $('#tf', body).style.width = `${(left / (sec * 1000)) * 100}%`
      $('#ts', body).textContent = `${Math.ceil(left / 1000)}${tr('초', 's')}`
      t.classList.toggle('low', left < 5000)
      t.classList.toggle('mid', left >= 5000 && left < sec * 500)   // under half the time: gold, under 5 s: red
      // last 5 seconds: one tick per second, then a time-up beep
      const sl = Math.ceil(left / 1000)
      if (sl !== lastSec) { lastSec = sl; if (sl >= 1 && sl <= 5 && left > 0) sfx.count(sl) }
      if (left <= 0) { sfx.timeUp(); stopTimer(); void submit(null) }
    }
    tick(); timer = setInterval(tick, 250)
  }
  function stopTimer(): void { if (timer) clearInterval(timer); timer = null; const t = body.querySelector<HTMLElement>('#tmr'); if (t) t.style.visibility = 'hidden' }

  /* ---------- drawing the bottom panel ---------- */
  function drawSkills(): void {
    question = null
    bottom.classList.remove('dodge')
    bottom.innerHTML = `<div class="qhead"><b>${tr('⚔ 내 차례: 스킬을 골라요', '⚔ Your turn: pick a skill')}</b><span class="small mute">${tr('맞히면 게이지 -(위력 × 콤보 ×', 'Correct: gauge -(power × combo ×')}${state.combo.toFixed(1)}${tr(') · 틀려도 벌칙 없음', ') · no penalty if wrong')}</span></div>
      ${QX_PROPS}<div class="skills">${state.pet.skills.map((k) => `<button class="skill sk-${k.category} ${k.category === state.pet.type ? 'match' : ''} ${k.signature ? 'sig' : ''}" data-act="skill" data-id="${k.id}">
        <span class="row between"><b>${CAT_ICON[k.category]} ${esc(k.nameKo)}</b>${k.signature ? `<span class="qt">${tr('⭐ 시그니처', '⭐ Signature')}</span>` : ''}</span>
        <span class="small"><span class="qt">${CAT_KO[k.category]}</span> ${k.category === state.pet.type ? tr('타입 보너스 +20%', 'Type bonus +20%') : ''}</span>
        <span class="pw">${tr('위력 ', 'Power ')}${Math.round(k.power * state.combo)}</span></button>`).join('')}</div>`
  }
  function drawQuestion(): void {
    const q = question!
    const p = q.payload
    const dodge = state.phase === 'ANOMALY_QUESTION'
    let inner = ''
    // picture on the left (question makeover): emoji scene, command-block map, or the number sequence
    let pic = ''
    if (p.kind === 'command_order' && p.grid) pic = gridHTML(p.grid)
    else if (p.kind === 'puzzle') pic = `<div class="puzseq">${p.seq.map((x) => `<span class="${x === '?' ? 'q' : ''}">${ic(String(x))}</span>`).join('')}</div>
      ${p.hint ? (puzHint ? `<div class="qp-hint">💡 ${esc(p.hint)}</div>` : `<button class="btn out sm" data-act="puzHint">${tr('💡 힌트 보기', '💡 Show hint')}</button>`) : ''}`
    else if (p.kind !== 'pixel_art' && p.scene) pic = sceneHTML(p.scene)
    switch (p.kind) {
      case 'choice4':
        // answers are plain text (no icons); bigger text when the question has a picture
        inner = `<div class="choices ${pic ? 'big' : ''} ${p.choices.some((c) => [...c].length > 12) ? 'long' : ''}">${p.choices.map((c, i) => `<button class="ch c${(i % 4) + 1} ${gone.includes(i) ? 'gone' : ''}" data-act="ans" data-v="${i}"><b>${i + 1}</b><span>${esc(c)}</span></button>`).join('')}</div>`; break
      case 'ox':
        inner = `<div class="choices"><button class="ch ox o" data-act="ox" data-v="O">O</button><button class="ch ox x" data-act="ox" data-v="X">X</button></div>`; break
      case 'puzzle':
        inner = `<div class="choices">${p.choices.map((c, i) => `<button class="ch c${(i % 4) + 1} ${gone.includes(i) ? 'gone' : ''}" data-act="ans" data-v="${i}"><b>${i + 1}</b><span>${ic(String(c))}</span></button>`).join('')}</div>`; break
      case 'keyword':
        if (p.tiles && p.len) {
          // tap letters into the boxes; tap a filled box to take the letter back
          const tiles = p.tiles
          if (tileFill.length !== p.len) tileFill = Array<number | null>(p.len).fill(null)
          inner = `<div class="kw-slots">${tileFill.map((t, k) => `<button class="kw-slot ${t !== null ? 'f' : ''}" data-act="untile" data-k="${k}" aria-label="${tr(`${k + 1}번째 칸`, `Box ${k + 1}`)}">${t !== null ? esc(tiles[t]) : ''}</button>`).join('')}</div>
            <div class="kw-row"><div class="kw-tiles">${tiles.map((t, i) => `<button class="kw-tile" data-act="tile" data-v="${i}" ${tileFill.includes(i) ? 'disabled' : ''}>${esc(t)}</button>`).join('')}</div>
              <button class="btn" data-act="sendKw" ${tileFill.includes(null) ? 'disabled' : ''}>${tr('확인 ▶', 'Submit ▶')}</button></div>`
        } else inner = `<form class="row" id="kwf"><input class="inp" id="kw" style="max-width:320px" autocomplete="off" placeholder="${tr('정답을 입력해요', 'Type your answer')}"><button class="btn">${tr('확인 ▶', 'Submit ▶')}</button></form>`
        break
      case 'order': case 'command_order': {
        const cmd = p.kind === 'command_order'
        // answer slots read left to right as one sequence (1 → 2 → 3 …); the blocks to pick sit in a grid below
        inner = `<div class="small mute order-hint">${cmd ? ic('🤖') + tr(' 명령 블록을 실행할 순서대로 눌러요', ' Tap the command blocks in the order to run them') : tr('순서대로 눌러서 칸을 채워요', 'Tap in order to fill the boxes')} ${tr('· 채운 칸을 누르면 빠져요', '· tap a filled box to remove it')}</div>
          <div class="slots flow">${p.items.map((_, k) => { const x = picks[k]; return `${k ? '<i class="arrow">→</i>' : ''}<button class="slot ${x !== undefined ? 'on' : ''} ${cmd ? 'cmd' : ''}" data-act="unpick" data-k="${k}"><b>${k + 1}</b>${x !== undefined ? ic(p.items[x]) : '<span class="mute">?</span>'}</button>` }).join('')}</div>
          <div class="ordwrap">
            <div class="choices">${p.items.map((t, i) => picks.includes(i) ? '' : `<button class="ch c${(i % 4) + 1}" data-act="pick" data-v="${i}">${cmd ? '▶ ' : ''}${ic(t)}</button>`).join('')}</div>
            <div class="ord-btns"><button class="btn out sm" data-act="reset">${tr('↺ 다시', '↺ Reset')}</button><button class="btn" data-act="send" ${picks.length < p.items.length ? 'disabled' : ''}>${tr('확인 ▶', 'Submit ▶')}</button></div>
          </div>`; break
      }
      case 'pixel_art': {
        const n = p.size
        if (pixels.length !== n * n) pixels = Array(n * n).fill(0)
        inner = `<div class="pix"><div><div class="small mute">${tr('목표', 'Target')}</div><div class="pgrid target" style="grid-template-columns:repeat(${n},14px)">${p.target.join('').split('').map((c) => `<i class="${c === '1' ? 'on' : ''}"></i>`).join('')}</div></div>
          <div><div class="small mute">${tr('칸을 눌러 색칠해요', 'Tap the squares to color them')}</div><div class="pgrid" style="grid-template-columns:repeat(${n},30px)">${pixels.map((v, i) => `<i class="${v ? 'on' : ''}" data-act="px" data-i="${i}"></i>`).join('')}</div></div>
          <div style="align-self:end"><button class="btn" data-act="sendPx">${tr('확인 ▶', 'Submit ▶')}</button></div></div>`; break
      }
    }
    // question panel (pixel frame): tab on the frame, then picture sign | question plaque | answers. Styled in theme.css ("question panel").
    const n = [...q.prompt].length
    bottom.classList.toggle('dodge', dodge)
    bottom.innerHTML = `<div class="qx-tab"><span class="qt ${dodge ? 'dge' : 'atk'}">${dodge ? tr('💨 피하기', '💨 Dodge') : tr('⚔ 공격', '⚔ Attack')}</span>
        <span class="qt">${CAT_ICON[q.category]} ${CAT_KO[q.category]}</span><span class="qt">${TYPE_KO[q.missionType]}</span></div>
      <div class="qx-rule">${dodge ? `${tr('맞히면 회피 + 콤보 · 틀리면 ', 'Correct: dodge + combo · wrong: ')}${tr('에너지 -', 'energy -')}${stage.isBoss ? 20 : 15}` : tr('맞히면 게이지가 내려가요', 'Correct answers lower the gauge')}</div>
      <div class="qx-cols ${pic ? '' : 'nopic'}">
        ${pic ? `<div class="qx-sign px"><div class="qp px">${pic}</div></div>` : ''}
        <div class="qx-mid"><div class="qx-plaque px"><div class="px"><div class="qtext ${n > 34 ? 'l' : n > 24 ? 'm' : ''}">${esc(q.prompt)}</div></div></div>
          ${q.hintAvailable && !dodge && !gone.length ? `<button class="qx-hint px" data-act="hint">${tr('🔎 리코의 분석 (3셀) : 오답 하나 지우기', '🔎 Rico\'s analysis (3 cells): remove one wrong choice')}</button>` : ''}</div>
        <div class="qx-ans">${inner}</div>
      </div>${QX_PROPS}`
    const f = bottom.querySelector<HTMLFormElement>('#kwf')
    if (f) { f.onsubmit = (e) => { e.preventDefault(); void submit($<HTMLInputElement>('#kw', body).value) }; $<HTMLInputElement>('#kw', body).focus() }
  }
  function answerText(q: Question, a: Answer): string {
    const p = q.payload
    if (a === null) return '-'
    if ((p.kind === 'choice4' || p.kind === 'puzzle') && typeof a === 'number') return String(p.choices[a])
    if ((p.kind === 'order' || p.kind === 'command_order') && Array.isArray(a)) return a.map((i, k) => `${k + 1}. ${p.items[i as number]}`).join('  →  ')
    if (p.kind === 'pixel_art') return tr('목표 그림과 똑같이', 'Match the target picture')
    return String(a)
  }
  function drawFeedback(r: AnswerRes, q: Question): void {
    const over = r.state.phase === 'WON' || r.state.phase === 'LOST'
    bottom.classList.remove('dodge')
    // same frame as the question: verdict board | explanation plaque | next button
    bottom.innerHTML = `<div class="qx-tab"><span class="qt ${r.correct ? 'ok' : 'no'}">${r.correct ? tr('⭕ 정답', '⭕ Correct') : tr('❌ 오답', '❌ Wrong')}</span><span class="qt">${tr('📘 해설', '📘 Explanation')}</span></div>
      <div class="feedback fb">
        <div class="fb-verdict px ${r.correct ? 'ok' : 'no'}"><div class="fb-big">${r.correct ? tr('⭕ 정답!', '⭕ Correct!') : tr('❌ 아쉬워요', '❌ Not quite')}</div>
          <div class="fb-note">${esc(effectNote(r.effect))}</div>
          ${r.correct ? '' : `<div class="fb-cheer">${tr('틀려도 괜찮아요! 해설을 읽고 다음에 맞혀 봐요.', 'It\'s okay to be wrong! Read the explanation and get it next time.')}</div>`}</div>
        <div class="qx-plaque px"><div class="px fb-explain"><p>${esc(r.explanation)}</p>
          <p class="fb-ans"><span class="qt atk">${tr('정답', 'Answer')}</span> ${ic(answerText(q, r.correctAnswer))}</p></div></div>
        <div class="fb-next"><button class="btn big ${over ? 'gold' : ''}" data-act="next" id="nextBtn">${over ? tr('결과 보기 ▶', 'See results ▶') : r.nextQuestion ? tr('⚠ 상대 차례 ▶', '⚠ Enemy\'s turn ▶') : tr('다음 라운드 ▶', 'Next round ▶')}</button></div>
      </div>${QX_PROPS}`
    setTimeout(() => body.querySelector<HTMLButtonElement>('#nextBtn')?.focus(), 50)
  }

  /* ---------- flow ---------- */
  let pending: AnswerRes | null = null
  let skillCat: Category | null = null   // colour of the attack orb
  async function turnStart(): Promise<void> {
    panels()
    if (state.phase === 'PICK_SKILL') {
      if (state.round === state.maxRounds) sfx.lastRound(); else sfx.round()
      await splash(scene, `ROUND ${state.round}`, state.round === state.maxRounds ? tr('마지막 라운드!', 'Final round!') : '', 900)
      drawSkills()
    }
  }
  async function submit(a: Answer): Promise<void> {
    if (!question || busy) return
    busy = true; stopTimer()
    const q = question
    try {
      const r = await api.answer(state.battleId, q.id, a)
      lastQ = q
      const dodge = state.phase === 'ANOMALY_QUESTION'
      const comboUsed = state.combo
      if (r.correct) sfx.good(); else sfx.bad()
      // right command blocks: the robot drives the route on the map first
      if (r.correct && q.payload.kind === 'command_order' && q.payload.grid) await runGrid(bottom, q.payload.grid)
      const pet = $('#mePet', body), op = $('#op', body)
      if (!dodge) {
        const hit = r.effect.kind === 'DAMAGE'
        await petAttack(scene, pet, op, skillCat ?? q.category, hit, r.effect.amount ?? 0, comboUsed, () => sfx.hit())
      } else if (r.effect.kind === 'DODGE') await petDodge(scene, pet, op)
      else await enemyHit(scene, pet, op, r.effect.amount ?? 0, () => sfx.hit())
      if (r.heartsEarned) floatText(scene, pet, `+${r.heartsEarned} ❤`, 'heart', 0.75)
      state = r.state; pending = r; question = null; picks = []; pixels = []; gone = []; tileFill = []; puzHint = false
      panels()
      drawFeedback(r, q)
      if (state.phase === 'WON') { await sleep(300); await enemyKO(scene, op); void splash(scene, tr('잠재웠다!', 'Calmed!'), '', 1300) }
      if (state.phase === 'LOST') { void splash(scene, state.energy <= 0 ? tr('에너지 0', 'Out of energy') : tr('라운드 끝', 'Out of rounds'), tr('괜찮아, 다시 도전!', 'It\'s okay, try again!'), 1300) }
    } catch (e) { showError(e) } finally { busy = false }
  }
  async function next(): Promise<void> {
    if (busy || !pending) return
    const r = pending
    pending = null
    if (state.phase === 'WON' || state.phase === 'LOST') return finish()
    if (r.nextQuestion) {
      question = r.nextQuestion
      callout(tr(`${stage.anomalyKo}의 공격! 문제를 맞혀서 피해요!`, `${stage.anomalyKo} attacks! Answer correctly to dodge!`), true); anim('op', 'lunge-op'); sfx.warn()
      drawQuestion(); startTimer(question.timeLimitS, tr('피하기', 'Dodge'))
      return
    }
    await turnStart()
  }
  async function finish(): Promise<void> {
    stopTimer()
    busy = true
    try {
      const r = await api.finish(state.battleId)
      sfx.music(null)   // the result screen plays its own jingle
      drawResult(r)
      if (r.levelUp) setTimeout(() => sfx.level(), 2200)
    } catch (e) { showError(e); busy = false }
  }

  /* ---------- result ---------- */
  function drawResult(r: FinishRes): void {
    const nextStage = stages.find((s) => s.order === stage.order + 1)
    // keep the top bar's "Ch.N · x / 7" right after a first clear (it was only updated on Map and Home)
    if (!r.ghost) setChapterProgress(stages.filter((s) => s.firstCleared || (r.won && s.id === stage.id)).length, chN, stages.length || 7)
    const p = r.pet
    const pct = p.xpToNext ? Math.round((p.xp / p.xpToNext) * 100) : 100
    const lines = r.dialogue.map((l) => talk(l.speaker, say(l.text))).join('')
    // the new signature skill is already in the pet's skill list, named by the server in the player's language
    const sk = r.levelUp?.newSkillId ? { name: p.skills.find((s) => s.id === r.levelUp!.newSkillId)?.nameKo ?? r.levelUp.newSkillId } : null
    body.innerHTML = `<div class="result"><div class="conf" id="conf"></div>
      <div class="left"><div class="big ${r.won ? '' : 'lose'}">${r.won ? tr('클리어!', 'Clear!') : tr('다시 도전!', 'Try again!')}</div>
        ${r.won ? `<div class="stars">${'★'.repeat(r.stars)}<span>${'★'.repeat(3 - r.stars)}</span></div>` : ''}
        <div class="rpet">${petImg(p.speciesId, p.form)}</div>
        <div><b>${esc(p.nickname)}</b> · ${tr('남은 에너지 ', 'Energy left ')}${r.record.energyLeft} · ${tr('정답률 ', 'Accuracy ')}${r.record.accuracy}%</div>
        <div class="small">${r.ghost ? `${tr('점수 = 남은 에너지 × 10 + 정답률 × 5 + 남은 라운드 × 50', 'Score = energy left × 10 + accuracy × 5 + rounds left × 50')}` : r.won ? (r.stars === 3 ? tr('에너지 80 이상 → ★★★', 'Energy 80+ → ★★★') : r.stars === 2 ? tr('에너지 50 이상 → ★★ (80 이상이면 ★★★)', 'Energy 50+ → ★★ (80+ for ★★★)') : tr('클리어 ★ (에너지 50 이상이면 ★★)', 'Clear ★ (energy 50+ for ★★)')) : tr('실패해도 잃는 건 없어요', 'You lose nothing if you fail')}</div>
      </div>
      <div class="right">
        ${lines}
        ${r.ghost ? `<div class="box"><h3>${tr('👻 친구 기록 도전', '👻 Friend record challenge')}</h3><div class="rw"><span>${tr('내 점수', 'My score')}</span><b>${r.ghost.mine}</b></div><div class="rw"><span>${tr(`${esc(state.ghost?.nickname ?? '친구')}의 기록`, `${esc(state.ghost?.nickname ?? 'Friend')}'s record`)}</span><b>${r.ghost.theirs}</b></div>
          <p><b style="color:${r.ghost.won ? '#16a34a' : '#b45309'}">${r.ghost.won ? tr('🏆 이겼어요!', '🏆 You won!') : tr('아쉽게 졌어요. 다시 도전!', 'So close. Try again!')}</b></p></div>` : ''}
        <div class="box"><h3>${tr('🎁 보상', '🎁 Rewards')}</h3>
          <div class="rw"><span>${tr('경험치', 'XP')}</span><b>+${r.xpGained} XP</b></div>
          ${r.won ? (r.practiceMode ? `<div class="rw"><span>${tr('셀', 'Cells')}</span><b>${tr('오늘 보상 한도 도달 (연습 모드)', 'Today\'s reward limit reached (practice mode)')}</b></div>` : `<div class="rw"><span>${tr('셀 → 우편함 ✉', 'Cells → Mailbox ✉')}</span><b>${r.cellsMailed}${tr(' 셀', ' cells')}${r.firstClearOfDayBonus ? tr(' (오늘 첫 클리어 +5 포함)', ' (includes today\'s first clear +5)') : ''}</b></div>`) : ''}
          ${r.egg ? `<div class="egg-got" style="margin-top:6px"><i class="e">${eggSprite(r.egg.rarity)}</i><div><b>${tr(`${RARITY_KO[r.egg.rarity]} 알 획득!`, `You got ${aAn(RARITY_KO[r.egg.rarity])} ${RARITY_KO[r.egg.rarity]} egg!`)}</b><div class="small">${esc(r.eggNoteKo)} · ${r.egg.inNest ? tr('둥지에 넣었어요', 'Placed in the nest') : tr('알 상자로 갔어요', 'Sent to the egg box')}</div></div></div>` : r.eggNoteKo ? `<div class="small mute">🥚 ${esc(r.eggNoteKo)}</div>` : ''}
          ${r.unlocksKo.map((u) => `<div class="rw"><b>${esc(u)}</b></div>`).join('')}
        </div>
        <div class="box"><h3>${esc(p.nickname)} <span class="tag">Lv.${p.level} ${FORM_KO[p.form]}</span><small>${p.xp} / ${p.xpToNext || 'MAX'} XP</small></h3>
          <div class="bar xp"><i style="width:${pct}%"></i></div>
          ${r.levelUp ? `<p><b style="color:#16a34a">${tr('🎉 레벨 업!', '🎉 Level up!')} Lv.${r.levelUp.from} → Lv.${r.levelUp.to}</b>${r.levelUp.newForm ? ` · <b style="color:#7c3aed">✨ ${tr(`${FORM_KO[r.levelUp.newForm]} 모습으로 성장!`, `Grew into ${FORM_KO[r.levelUp.newForm]} form!`)}</b>` : ''}${sk ? ` · <b style="color:#b45309">${tr('⚡ 시그니처 스킬: ', '⚡ Signature skill: ')}${esc(sk.name)}</b>` : ''}</p>` : ''}
        </div>
        <div class="row">${r.won && r.cellsMailed ? `<button class="btn gold" data-act="mail">${tr('✉ 우편함', '✉ Mailbox')}</button>` : ''}
          ${r.egg ? `<button class="btn purple" data-act="room">${tr('📖 도감 · 둥지', '📖 Collection · Nest')}</button>` : ''}
          ${r.ghost ? `<button class="btn purple" data-act="br">${tr('⚔ 배틀룸', '⚔ Battle Room')}</button>` : r.won && nextStage ? `<button class="btn" data-act="again" data-id="${nextStage.id}">${tr('다음: ', 'Next: ')}${esc(nextStage.nameKo)} ▶</button>` : ''}
          ${!r.won && !r.ghost ? `<button class="btn" data-act="again" data-id="${stage.id}">${tr('다시 도전', 'Try again')}</button>` : ''}
          <button class="btn out" data-act="map">${tr(`${chN}장 지도`, `Chapter ${chN} map`)}</button></div>
      </div></div>`
    const res = $('.result', body)
    void (r.won ? resultWin(res) : resultLose(res))
    if (r.won) {
      const col = ['#fbbf24', '#3b82f6', '#14b8a6', '#f472b6', '#a78bfa', '#fff']
      $('#conf', body).innerHTML = Array.from({ length: 50 }, () => `<i style="left:${Math.random() * 100}%;background:${col[Math.floor(Math.random() * 6)]};animation-duration:${3 + Math.random() * 4}s;animation-delay:${Math.random() * 3}s"></i>`).join('')
    }
  }

  /* ---------- clicks ---------- */
  onAct(body, {
    skill: async (el) => {
      if (busy || state.phase !== 'PICK_SKILL') return
      busy = true
      try {
        const k = state.pet.skills.find((s) => s.id === el.dataset.id)!
        const r = await api.useSkill(state.battleId, k.id)
        state = r.state; question = r.question; gone = []; picks = []; pixels = []; tileFill = []; puzHint = false; skillCat = k.category
        callout(tr(`${state.pet.nickname}의 ${k.nameKo}!`, `${state.pet.nickname}: ${k.nameKo}!`)); sfx.go()
        drawQuestion(); startTimer(question.timeLimitS, tr('미션', 'Mission'))
      } catch (e) { showError(e) } finally { busy = false }
    },
    ans: (el) => { submitMark(el); void submit(Number(el.dataset.v)) },
    ox: (el) => { submitMark(el); void submit(el.dataset.v as 'O' | 'X') },
    pick: (el) => { picks.push(Number(el.dataset.v)); sfx.tick(); drawQuestion() },
    unpick: (el) => { const k = Number(el.dataset.k); if (picks[k] !== undefined) { picks.splice(k, 1); drawQuestion() } },
    reset: () => { picks = []; drawQuestion() },
    send: () => void submit([...picks]),
    px: (el) => { const i = Number(el.dataset.i); pixels[i] = pixels[i] ? 0 : 1; el.classList.toggle('on') },
    sendPx: () => void submit([...pixels]),
    tile: (el) => { const k = tileFill.indexOf(null); if (k < 0) return; tileFill[k] = Number(el.dataset.v); sfx.tick(); drawQuestion() },
    untile: (el) => { const k = Number(el.dataset.k); if (tileFill[k] !== null) { tileFill[k] = null; drawQuestion() } },
    sendKw: () => { const p = question?.payload; if (p?.kind === 'keyword' && p.tiles && !tileFill.includes(null)) void submit(tileFill.map((i) => p.tiles![i!]).join('')) },
    puzHint: () => { puzHint = true; drawQuestion() },
    hint: async () => {
      try { const h = await api.hint(state.battleId); sfx.hint(); gone.push(h.removeChoiceIndex); toast(tr(`리코: 이건 확실히 아니야! (보유 ${h.cells}${tr('셀', 'Cells')})`, `Rico: It's definitely not this one! (you have ${h.cells} cells)`)); drawQuestion() } catch (e) { showError(e) }
    },
    next: () => void next(),
    sound: (el) => { sfx.toggle(); el.textContent = sfx.on ? '🔊' : '🔇' },
    report: () => {
      const q = question ?? lastQ
      if (!q) { toast(tr('신고할 문제가 아직 없어요', 'No question to report yet')); return }
      const m = modal(`<h2>${tr('🚩 이 문제를 신고할까요?', '🚩 Report this question?')}</h2><p class="mute">${esc(q.prompt)}</p>
        ${Object.keys(REASONS).map((r, i) => `<label class="row"><input type="radio" name="rr" value="${r}" ${i ? '' : 'checked'}>${REASON_EN[r] ?? r}</label>`).join('')}
        <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn out" data-act="close">${tr('취소', 'Cancel')}</button><button class="btn red" data-act="send">${tr('신고하기', 'Report')}</button></div>`)
      onAct(m, { close: closeModal, send: async () => { await api.reportQuestion(q.id, (m.querySelector<HTMLInputElement>('input[name=rr]:checked')!).value); closeModal(); toast(tr('신고했어요. 운영팀이 확인할 거예요', 'Reported. The team will check it')) } })
    },
    exit: () => {
      const m = modal(`<h2>${tr('배틀에서 나갈까요?', 'Leave the battle?')}</h2><p>${tr('이번 배틀은 기록되지 않아요. ', 'This battle won\'t be recorded. ')}<b>${tr('벌칙은 없어요.', 'No penalty.')}</b></p><div class="row" style="justify-content:flex-end"><button class="btn out" data-act="close">${tr('계속하기', 'Keep playing')}</button><button class="btn red" data-act="leave">${tr('나가기', 'Exit')}</button></div>`)
      onAct(m, { close: closeModal, leave: () => { closeModal(); stopTimer(); go('map') } })
    },
    mail: () => go('mail'), room: () => go('room'), map: () => go('map', { ch: String(chN) }), br: () => go('battleroom'),
    again: (el) => go('battle', { stageId: el.dataset.id! }),
  })
  function submitMark(el: HTMLElement): void { el.classList.add('picked') }

  // keyboard: 1-4 for choices / skills, O/X, Enter = next
  const onKey = (e: KeyboardEvent) => {
    if (!body.isConnected) { document.removeEventListener('keydown', onKey); return }
    if (document.getElementById('modal') || (e.target as HTMLElement).tagName === 'INPUT') return
    const n = Number(e.key)
    if (question && (question.payload.kind === 'choice4' || question.payload.kind === 'puzzle') && n >= 1 && n <= 4 && !gone.includes(n - 1)) void submit(n - 1)
    else if (question?.payload.kind === 'ox' && /^[oOxX]$/.test(e.key)) void submit(e.key.toUpperCase() as 'O' | 'X')
    else if (!question && state.phase === 'PICK_SKILL' && n >= 1 && n <= 4 && bottom.querySelector('.skills')) (bottom.querySelectorAll<HTMLElement>('.skill')[n - 1])?.click()
    else if (e.key === 'Enter' && pending) void next()
  }
  document.addEventListener('keydown', onKey)

  // intro lines (first attempt only), then round 1
  panels()
  if (start.intro.length) {
    let i = 0
    const ov = document.createElement('div'); ov.className = 'intro-ov'
    const show = () => { ov.innerHTML = `<div style="width:min(720px,100%);display:grid;gap:10px">${talk(start.intro[i].speaker, say(start.intro[i].text))}<div class="row" style="justify-content:flex-end"><button class="btn gold" id="ib">${i < start.intro.length - 1 ? tr('다음 ▶', 'Next ▶') : tr('시험 시작! ⚔', 'Start the trial! ⚔')}</button></div></div>` ; ov.querySelector<HTMLButtonElement>('#ib')!.onclick = () => { if (++i < start.intro.length) show(); else { ov.remove(); void turnStart() } } }
    show(); scene.appendChild(ov)
  } else await turnStart()
}
