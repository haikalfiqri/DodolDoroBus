import '../proto.css'
import { api } from '../api'
import type { Pet, Rarity, StageSummary } from '../types'
import { esc, modal, closeModal, onAct, stars, toast } from '../ui/dom'
import { anomalySprite, CAT_KO, eggSprite, petImg, RARITY_COL, RARITY_KO, TYPE_KO } from '../ui/sprites'
import { getMe, go, refreshMe, setChapterProgress } from '../main'
import { mapBgSwiper, preloadStageBgs, stageBg } from '../ui/stageBg'
import { panelHandlers, partnerPanel, questCard, todayPanel } from '../ui/gamePanels'

const POS: Record<number, [number, number]> = { 1: [9, 76], 2: [25, 50], 3: [40, 76], 4: [54, 48], 5: [68, 74], 6: [82, 50], 7: [84, 18] }

/**
 * Chapters 2–5 are not playable yet (docs/story/chapters2-5_outline.md): the map shows their world,
 * 6 stages + a boss and the first-clear eggs, but every stage says "coming soon".
 * When a chapter becomes playable (stages in content/stages.json, status "playable"), it uses the normal map automatically.
 */
interface PlannedChapter { place: string; story: string; mission: string; boss: string; eggs: [Rarity, Rarity, Rarity]; bg: string; pos: Record<number, [number, number]> }
const PLANNED: Record<number, PlannedChapter> = {
  2: { place: '하모니아', story: '하모니아의 거대한 음악 기계가 멈췄어요. 순서가 뒤엉킨 부품을 하나씩 바로잡아요.', mission: '명령 블록 (순서)', boss: '녹슨 오르골 거인',
    eggs: ['uncommon', 'rare', 'epic'], bg: 'act2', pos: { 1: [10, 78], 2: [24, 60], 3: [36, 80], 4: [50, 64], 5: [64, 82], 6: [77, 62], 7: [50, 30] } },
  3: { place: '회전목마', story: '회전목마가 기억을 뒤죽박죽 돌려요. 엉망처럼 보이는 것 속에서 패턴을 찾아요.', mission: '패턴 · 순서 퍼즐', boss: '시간을 삼킨 시계',
    eggs: ['rare', 'rare', 'epic'], bg: 'act3', pos: { 1: [8, 70], 2: [22, 84], 3: [36, 66], 4: [50, 82], 5: [62, 62], 6: [74, 80], 7: [86, 52] } },
  4: { place: '관람차', story: '관람차 꼭대기에서 공원의 숨은 그림이 구름처럼 흩어져 보여요. 작은 조각으로 그림을 완성해요.', mission: '픽셀 아트', boss: '구름 가면',
    eggs: ['rare', 'rare', 'epic'], bg: 'act4', pos: { 1: [12, 84], 2: [26, 70], 3: [40, 84], 4: [52, 68], 5: [62, 84], 6: [72, 66], 7: [72, 24] } },
  5: { place: '코덱스의 성소', story: '코덱스의 마지막 시험. 신입사원들은 자연과의 약속을 지켰을까요?', mission: '모든 미션 종합', boss: '코덱스의 그림자 시험',
    eggs: ['rare', 'epic', 'epic'], bg: 'act5', pos: { 1: [8, 86], 2: [20, 70], 3: [32, 86], 4: [44, 72], 5: [56, 88], 6: [66, 70], 7: [80, 70] } },
}
const CH_NAMES: Record<number, string> = { 1: '신비한 초대, 사파리', 2: '멈춰버린 기계의 노래', 3: '잊혀진 시간 속으로', 4: '구름을 넘어 진실 속으로', 5: '코덱스의 선택' }
const DIFF_KO: Record<string, string> = { easy: '쉬움', normal: '보통', hard: '어려움' }

let currentCh = 1 // kept while the game is open, so coming back from a battle keeps the tab

export async function mapScreen(body: HTMLElement, params: Record<string, string> = {}): Promise<void> {
  if (params.ch) currentCh = Number(params.ch) || 1
  if (params.stage) currentCh = 1
  const me = getMe()!
  const [chapters, stages, qs] = await Promise.all([api.chapters().catch(() => []), api.stages(1), me.unlocked.quests ? api.quests() : Promise.resolve(null)])
  const name = (n: number) => chapters.find((c) => c.id === n)?.nameKo ?? CH_NAMES[n]
  const playable = (n: number) => n === 1 || chapters.find((c) => c.id === n)?.status === 'playable'
  const cleared = stages.filter((s) => s.firstCleared).length
  const next = stages.find((s) => !s.locked && !s.firstCleared) ?? null
  const base = panelHandlers(me, qs, () => go('map'))
  setChapterProgress(cleared)

  function draw(): void {
    const tabs = `<div class="pv-chtabs">${[1, 2, 3, 4, 5].map((n) => `<button class="pv-chtab ${n === currentCh ? 'on' : ''} ${playable(n) ? '' : 'lock'}" data-act="ch" data-ch="${n}">
      ${n}장 ${playable(n) ? '' : '🔒'}<small>${esc(name(n))}</small></button>`).join('')}</div>`
    const main = playable(currentCh) ? playableMap() : plannedMap(currentCh)
    body.innerHTML = `<div class="pv">
      <div class="pv-page"><div class="pv-two"><div>${tabs}${main.html}</div>
      <aside class="pv-side">${partnerPanel(me.partner!)}<div class="pv-pair">${todayPanel(me, next)}${questCard(me, qs)}</div></aside></div></div></div>`
    body.querySelector('.pv-chtab.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    main.after()
  }

  /* ---------- chapter 1: real stages ---------- */
  function playableMap() {
    const state = (s: StageSummary) => (s.locked ? 'lock' : s.firstCleared ? 'done' : 'open')
    const pts = stages.map((s) => POS[s.order].join(',')).join(' ')
    const nodes = stages.map((s) => {
      const [x, y] = POS[s.order], st = state(s)
      return `<button class="pv-node ${st} ${s.isBoss ? 'boss' : ''}" style="left:${x}%;top:${y}%" data-act="stage" data-id="${s.id}">
        <span class="c">${st === 'lock' ? '🔒' : s.isBoss ? '👑' : s.order}${s.eggSlot ? `<i class="egg">${eggSprite(s.firstClearEgg ?? 'common')}</i>` : ''}</span>
        <span class="lbl">${esc(s.nameKo)}</span>${st === 'lock' ? '' : `<span class="st">${stars(s.bestStars)}</span>`}
        ${s.isBoss && s.firstCleared ? `<span class="pity">코덱스의 호의 ${me.mythicPity} / 50</span>` : ''}</button>`
    }).join('')
    const list = stages.map((s) => `<button class="pv-srow ${state(s)}" data-act="stage" data-id="${s.id}"><span class="n">${state(s) === 'lock' ? '🔒' : s.isBoss ? '👑' : s.order}</span>
      <span class="pv-grow"><b>${esc(s.nameKo)}</b><small class="pv-mute">${esc(s.anomalyKo)}${s.eggSlot ? ' · 🥚' : ''}</small></span><span class="pv-stars">${stars(s.bestStars)}</span></button>`).join('')
    return {
      html: `<div class="pv-map"><span class="pv-chname">1장 · ${esc(name(1))}</span>
          <svg class="path" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="#a16207" stroke-width="4" stroke-dasharray="8 8" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>${nodes}</div>
        <div class="pv-slist">${list}</div>
        <p class="pv-legend">★ 잠재움 · ★★ 남은 에너지 50 이상 · ★★★ 80 이상 · 🥚 알 스테이지 · 실패해도 벌칙 없이 다시 도전할 수 있어요</p>`,
      after: () => {
        const bg = mapBgSwiper(body.querySelector<HTMLElement>('.pv-map')!)
        void bg.show((next ?? stages[0]).id, true)
        preloadStageBgs(stages.map((s) => s.id))
        let peekT = 0
        body.querySelectorAll<HTMLElement>('.pv-node').forEach((n) => {
          const peek = () => { clearTimeout(peekT); peekT = window.setTimeout(() => void bg.show(n.dataset.id!), 70) }
          n.addEventListener('mouseenter', peek); n.addEventListener('focus', peek)
        })
        onAct(body, {
          ...base, ch: switchCh,
          next: (el) => openStage(el.dataset.id!),
          stage: (el) => {
            const s = stages.find((x) => x.id === el.dataset.id)!
            void bg.show(s.id)
            if (s.locked) { toast('앞 스테이지를 먼저 잠재워요'); return }
            void openCard(s)
          },
        })
      },
    }
  }

  /* ---------- chapters 2–5: world preview, all locked ---------- */
  function plannedMap(n: number) {
    const c = PLANNED[n]
    const eggAt: Record<number, Rarity> = { 3: c.eggs[0], 6: c.eggs[1], 7: c.eggs[2] }
    const ords = [1, 2, 3, 4, 5, 6, 7]
    const label = (o: number) => (o === 7 ? c.boss : `스테이지 ${o}`)
    const at = (o: number): [number, number] => [c.pos[o][0], Math.round(14 + c.pos[o][1] * 0.66)] // keep clear of the info strip at the bottom
    const nodes = ords.map((o) => `<button class="pv-node lock ${o === 7 ? 'boss' : ''}" style="left:${at(o)[0]}%;top:${at(o)[1]}%" data-act="soon" data-o="${o}">
        <span class="c">🔒${eggAt[o] ? `<i class="egg">${eggSprite(eggAt[o])}</i>` : ''}</span><span class="lbl">${esc(label(o))}</span></button>`).join('')
    const list = ords.map((o) => `<button class="pv-srow lock" data-act="soon" data-o="${o}"><span class="n">🔒</span><span class="pv-grow"><b>${esc(label(o))}</b><small class="pv-mute">준비 중${eggAt[o] ? ' · 🥚' : ''}</small></span></button>`).join('')
    return {
      html: `<div class="pv-map planned ch${n}"><span class="pv-chname">${n}장 · ${esc(name(n))}</span>
          <svg class="path" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${ords.map((o) => at(o).join(',')).join(' ')}" fill="none" stroke="#e5e7eb" stroke-width="4" stroke-dasharray="8 8" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>${nodes}
          <span class="pv-soon">🚧 COMING SOON · 준비 중</span>
          <div class="pv-mapinfo"><b>📍 ${esc(c.place)}</b> · ${esc(c.story)}<br><span class="pv-mute">대표 미션</span> ${esc(c.mission)} · <span class="pv-mute">첫 클리어 알</span> ${c.eggs.map((r) => `<i class="pv-eggic sm">${eggSprite(r)}</i>`).join('')}</div></div>
        <div class="pv-slist"><span class="pv-soonnote">🚧 COMING SOON · ${n}장은 준비 중이에요</span>${list}</div>
        <p class="pv-legend">${n === 2 ? (stages.every((s) => s.firstCleared) ? '🎉 1장을 모두 깼어요! 2장은 곧 열려요.' : '🔒 1장 보스 「사파리 동굴」을 깨면 열릴 예정이에요.') : `🔒 ${n - 1}장을 끝내면 열릴 예정이에요.`}</p>`,
      after: () => {
        const bg = mapBgSwiper(body.querySelector<HTMLElement>('.pv-map')!)
        void stageBg(`ch${n}`).then((own) => bg.show(own ? `ch${n}` : c.bg, true))
        preloadStageBgs(ords.map((o) => `c${n}s${o}`))
        let peekT = 0
        body.querySelectorAll<HTMLElement>('.pv-node').forEach((el) => {
          const peek = () => { clearTimeout(peekT); peekT = window.setTimeout(() => void bg.show(`c${n}s${el.dataset.o}`), 70) }
          el.addEventListener('mouseenter', peek); el.addEventListener('focus', peek)
        })
        onAct(body, {
          ...base, ch: switchCh,
          next: (el) => { currentCh = 1; draw(); openStage(el.dataset.id!) },
          soon: (el) => toast(el.dataset.o === '7' ? `🔒 ${n}장 보스는 아직 잠겨 있어요 · Coming soon!` : `🚧 ${n}장은 준비 중이에요 · Coming soon!`),
        })
      },
    }
  }

  function switchCh(el: HTMLElement) { const n = Number(el.dataset.ch); if (n !== currentCh) { currentCh = n; draw() } }
  function openStage(id: string) { const s = stages.find((x) => x.id === id); if (s && !s.locked) void openCard(s) }

  /* ---------- stage card (prototype layout) with the pet picker ---------- */
  async function openCard(s: StageSummary) {
    const pets: Pet[] = await api.pets().catch(() => [me.partner!])
    let chosen = me.partner!.id
    const tot = (s.dropRates ?? []).reduce((a, d) => a + d.percent, 0)
    const m = modal(`<div class="pv-modal pv-stage">
      <div class="pv-shd"><div class="pv-anbox ${s.isBoss ? 'boss' : ''}">${anomalySprite(s.id, s.isBoss)}</div>
        <div><small class="pv-mute"><b>1장 · ${s.isBoss ? '보스' : `${s.order}스테이지`}${s.eggSlot ? ' · 🥚 알 스테이지' : ''}</b></small><h3>${esc(s.nameKo)}</h3><div>이상 현상: <b>${esc(s.anomalyKo)}</b></div></div></div>
      <div class="pv-kv"><span>불안정 게이지 / 라운드</span><b>${s.gauge} · ${s.maxRounds}라운드</b></div>
      <div class="pv-kv"><span>문제 분야</span><span>${s.categories.map((c) => `<span class="pv-tag cat-${c}">${CAT_KO[c]}</span>`).join(' ')}</span></div>
      <div class="pv-kv"><span>미션</span><span>${s.missionTypes.map((t) => `<span class="pv-tag">${TYPE_KO[t]}</span>`).join(' ')}</span></div>
      <div class="pv-kv"><span>난이도 · 내 최고 기록</span><b>${DIFF_KO[s.difficulty] ?? s.difficulty} · <span class="pv-stars">${stars(s.bestStars)}</span></b></div>
      <div class="pv-kv"><span>첫 클리어 보상</span><b>${s.firstCleared ? '받았어요 ✓' : s.firstClearEgg ? `${RARITY_KO[s.firstClearEgg]} 알 확정 🥚 + 셀 + XP` : '셀 + XP'}</b></div>
      ${s.eggSlot && s.dropRates && (s.firstCleared || !s.firstClearEgg) ? `<div class="pv-drops"><b>🎲 ${s.firstCleared ? '다시 깨기 ' : ''}알 드롭 확률</b> <small class="pv-mute">(★★ 이상, 보상 받는 클리어)</small>
        ${s.dropRates.map((d) => `<div class="pv-drop"><span class="pv-tag rt" style="background:${RARITY_COL[d.rarity]}">${RARITY_KO[d.rarity]}</span><div class="pv-bar"><i style="width:${Math.min(100, d.percent * 2)}%;background:${RARITY_COL[d.rarity]}"></i></div><b>${d.percent}%</b></div>`).join('')}
        <div class="pv-drop"><span class="pv-mute">알 없음</span><div class="pv-bar"><i style="width:${Math.min(100, (100 - tot) * 2)}%;background:#cbd5e1"></i></div><b>${100 - tot}%</b></div>
        ${s.isBoss ? `<div class="pv-note">🔮 코덱스의 호의 <b>${me.mythicPity} / 50</b> · 신화 없이 보스를 50번 깨면 신화 알 확정</div>` : ''}</div>` : ''}
      <div class="pv-pick"><b>출전할 펫</b> <small class="pv-mute">(파트너만 경험치를 받아요 · 같은 타입 스킬 +20%)</small>
        <div class="pv-pets">${pets.map((q) => `<button class="${q.id === chosen ? 'on' : ''}" data-act="pick" data-id="${q.id}"><span class="im">${petImg(q.speciesId, q.form)}</span>${esc(q.nickname)}<small>Lv.${q.level} · ${CAT_KO[q.type]}</small></button>`).join('')}</div></div>
      <div class="pv-act"><button class="pv-btn out" data-act="close">닫기</button><button class="pv-btn big" data-act="go">⚔ 출전!</button></div></div>`, true)
    onAct(m, {
      close: closeModal,
      pick: (el) => { chosen = Number(el.dataset.id); m.querySelectorAll('.pv-pets button').forEach((b) => b.classList.toggle('on', b === el)) },
      go: async () => {
        if (chosen !== me.partner!.id) { await api.setPartner(chosen); await refreshMe() }
        closeModal(); go('battle', { stageId: s.id })
      },
    })
  }

  draw()
  if (params.stage) openStage(params.stage)
}
