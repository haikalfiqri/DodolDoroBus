import { tr } from '../i18n'
import '../proto.css'
import { api } from '../api'
import type { Pet, Rarity, StageSummary } from '../types'
import { esc, modal, closeModal, onAct, stars, toast } from '../ui/dom'
import { anomalySprite, CAT_KO, eggSprite, isPlaceholderEnemy, petImg, RARITY_COL, RARITY_KO, TYPE_KO } from '../ui/sprites'
import { getMe, go, refreshMe, setChapterProgress } from '../main'
import { mapBgSwiper, preloadStageBgs } from '../ui/stageBg'
import { panelHandlers, partnerPanel, questCard, todayPanel } from '../ui/gamePanels'

/**
 * Full-window map (fixed: the page never scrolls). Chapter tabs on top, the stage path in the middle,
 * the chapter info at the bottom left and a "내 정보" drawer on the right that folds into a thin rail.
 * Chapters 2–5 are playable placeholders: their stage names and enemies are temporary (see content/stages.json).
 */
interface ChapterInfo { place: string; story: string; mission: string; eggs: [Rarity, Rarity, Rarity]; bg: string; pos: [number, number][] }
const CH: Record<number, ChapterInfo> = {
  1: { place: tr('사파리', 'Safari'), story: tr('신입사원들이 도착해요. 폭풍, 로봇 키트, 고장 난 전광판을 지나 사라진 동물들을 찾아요.', 'The new recruits arrive. Get past the storm, the robot kit and the broken billboard to find the missing animals.'), mission: tr('4지선다 · O/X', 'Multiple choice · O/X'),
    eggs: ['common', 'uncommon', 'rare'], bg: 'act1', pos: [[9, 76], [25, 50], [40, 76], [54, 48], [68, 74], [80, 58], [88, 12]] },
  2: { place: tr('하모니아', 'Harmonia'), story: tr('하모니아의 거대한 음악 기계가 멈췄어요. 순서가 뒤엉킨 부품을 하나씩 바로잡아요.', 'Harmonia\'s giant music machine has stopped. Put the jumbled parts back in order one by one.'), mission: tr('명령 블록 (순서)', 'Command blocks (order)'),
    eggs: ['uncommon', 'rare', 'epic'], bg: 'act2', pos: [[10, 78], [24, 60], [36, 80], [50, 64], [64, 82], [77, 62], [50, 30]] },
  3: { place: tr('회전목마', 'Carousel'), story: tr('회전목마가 기억을 뒤죽박죽 돌려요. 엉망처럼 보이는 것 속에서 패턴을 찾아요.', 'The carousel is spinning memories into a jumble. Find the pattern in the mess.'), mission: tr('패턴 · 순서 퍼즐', 'Pattern · order puzzles'),
    eggs: ['rare', 'rare', 'epic'], bg: 'act3', pos: [[8, 70], [22, 84], [36, 66], [50, 82], [62, 62], [74, 80], [86, 52]] },
  4: { place: tr('관람차', 'Ferris Wheel'), story: tr('관람차 꼭대기에서 공원의 숨은 그림이 구름처럼 흩어져 보여요. 작은 조각으로 그림을 완성해요.', 'From the top of the Ferris wheel, the park\'s hidden picture looks scattered like clouds. Complete it piece by piece.'), mission: tr('픽셀 아트', 'Pixel art'),
    eggs: ['rare', 'rare', 'epic'], bg: 'act4', pos: [[12, 84], [26, 70], [40, 84], [52, 68], [62, 84], [72, 66], [72, 24]] },
  5: { place: tr('코덱스의 성소', 'Codex\'s Sanctuary'), story: tr('코덱스의 마지막 시험. 신입사원들은 자연과의 약속을 지켰을까요?', 'Codex\'s final trial. Did the new recruits keep their promise to nature?'), mission: tr('모든 미션 종합', 'All missions combined'),
    eggs: ['rare', 'epic', 'epic'], bg: 'act5', pos: [[8, 86], [20, 70], [32, 86], [44, 72], [56, 88], [66, 70], [80, 70]] },
}
const CH_NAMES: Record<number, string> = { 1: tr('신비한 초대, 사파리', 'A Mysterious Invitation: Safari'), 2: tr('멈춰버린 기계의 노래', 'Song of the Stopped Machine'), 3: tr('잊혀진 시간 속으로', 'Into Forgotten Time'), 4: tr('구름을 넘어 진실 속으로', 'Beyond the Clouds to the Truth'), 5: tr('코덱스의 선택', 'Codex\'s Choice') }
const DIFF_KO: Record<string, string> = { easy: tr('쉬움', 'Easy'), normal: tr('보통', 'Normal'), hard: tr('어려움', 'Hard') }
const RAR: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'mythic']

/** The best egg a stage can ever give: its guaranteed first-clear egg or the rarest egg in its drop table. */
export function bestEgg(s: StageSummary): Rarity | null {
  let top = s.firstClearEgg ? RAR.indexOf(s.firstClearEgg) : -1
  for (const d of s.dropRates ?? []) if (d.percent > 0) top = Math.max(top, RAR.indexOf(d.rarity))
  return top < 0 ? null : RAR[top]
}

let currentCh = 0 // kept while the game is open, so coming back from a battle keeps the tab (0 = pick the chapter you are on)
const store = { get: (k: string) => { try { return localStorage.getItem(k) } catch { return null } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } } }

export async function mapScreen(body: HTMLElement, params: Record<string, string> = {}): Promise<void> {
  const me = getMe()!
  const [chapters, qs, ...lists] = await Promise.all([
    api.chapters().catch(() => []), me.unlocked.quests ? api.quests() : Promise.resolve(null),
    ...[1, 2, 3, 4, 5].map((n) => api.stages(n).catch(() => [] as StageSummary[])),
  ])
  const stagesOf = (n: number) => lists[n - 1] ?? []
  const name = (n: number) => chapters.find((c) => c.id === n)?.nameKo ?? CH_NAMES[n]
  const all = lists.flat()
  const next = all.find((s) => !s.locked && !s.firstCleared) ?? null
  const chapterLocked = (n: number) => !stagesOf(n).length || stagesOf(n)[0].locked
  if (params.stage) currentCh = Number(/^c(\d+)s/.exec(params.stage)?.[1] ?? 1)
  else if (params.ch) currentCh = Number(params.ch) || 1
  if (!currentCh) currentCh = next?.chapterId ?? 1
  const base = panelHandlers(me, qs, () => go('map'))
  let open = store.get('map-drawer') !== 'closed' && window.innerWidth > 900

  function draw(): void {
    const n = currentCh, c = CH[n], stages = stagesOf(n)
    const cleared = stages.filter((s) => s.firstCleared).length
    setChapterProgress(cleared, n, stages.length || 7)
    const chNext = stages.find((s) => !s.locked && !s.firstCleared) ?? null
    const state = (s: StageSummary) => (s.locked ? 'lock' : s.firstCleared ? 'done' : 'open')

    const tabs = [1, 2, 3, 4, 5].map((k) => `<button class="mp-chtab ${k === n ? 'on' : ''} ${chapterLocked(k) ? 'lock' : ''}" data-act="ch" data-ch="${k}" aria-pressed="${k === n}">
      <b>${tr(`${k}장`, `Ch.${k}`)}${chapterLocked(k) ? ' 🔒' : ''}</b><small>${esc(name(k))}</small></button>`).join('')

    const nodes = stages.map((s) => {
      const [x, y] = c.pos[s.order - 1] ?? [50, 50], st = state(s), egg = bestEgg(s)
      return `<button class="mp-node ${st} ${s.isBoss ? 'boss' : ''}" style="left:${x}%;top:${y}%" data-act="stage" data-id="${s.id}" aria-label="${esc(s.nameKo)}${st === 'lock' ? tr(' (잠김)', ' (locked)') : ''}">
        <span class="c">${st === 'lock' ? '🔒' : s.isBoss ? '👑' : s.order}${egg ? `<i class="egg" title="${tr(`최고 ${RARITY_KO[egg]} 알`, `Best: ${RARITY_KO[egg]} egg`)}">${eggSprite(egg)}</i>` : ''}</span>
        <span class="lbl">${esc(s.nameKo)}</span>${s.bestStars ? `<span class="st">${stars(s.bestStars)}</span>` : ''}
        ${s.isBoss && s.firstCleared ? `<span class="pity">${tr('코덱스의 호의', 'Codex\'s favor')} ${me.mythicPity} / 50</span>` : ''}</button>`
    }).join('')
    const list = stages.map((s) => { const egg = bestEgg(s)
      return `<button class="pv-srow ${state(s)}" data-act="stage" data-id="${s.id}"><span class="n">${state(s) === 'lock' ? '🔒' : s.isBoss ? '👑' : s.order}</span>
      <span class="pv-grow"><b>${esc(s.nameKo)}</b><small class="pv-mute">${esc(s.anomalyKo)}${egg ? ` · ${tr(`최고 ${RARITY_KO[egg]} 알`, `Best: ${RARITY_KO[egg]} egg`)}` : ''}</small></span>
      ${egg ? `<i class="pv-eggic sm">${eggSprite(egg)}</i>` : ''}<span class="pv-stars">${stars(s.bestStars)}</span></button>` }).join('')
    const pts = stages.map((s) => (c.pos[s.order - 1] ?? [50, 50]).join(',')).join(' ')

    const cta = chNext ? { label: `${tr('다음: ', 'Next: ')}${chNext.nameKo}`, act: 'next', id: chNext.id }
      : chapterLocked(n) ? { label: tr(`${n - 1}장 ${tr('보스', 'Boss')}를 먼저 깨요`, `Beat the Ch.${n - 1} boss first`), act: 'lockedCh', id: '' }
      : n < 5 ? { label: tr(`${n + 1}장으로 가기`, `Go to Chapter ${n + 1}`), act: 'ch', id: '' } : null
    const p = me.partner!, t = me.today
    const ready = qs ? qs.quests.filter((x) => !x.claimed && x.progress >= x.target).length : 0

    body.innerHTML = `<div class="pv mp ${open ? 'open' : 'closed'}">
      <nav class="mp-chtabs" aria-label="${tr('장 선택', 'Choose chapter')}">${tabs}</nav>
      <div class="mp-area">
        <svg class="path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="8 8" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
        ${nodes}<div class="pv-slist">${list}</div>
      </div>
      <div class="mp-info"><b class="t">${tr(`${n}장`, `Ch.${n}`)} · ${esc(c.place)}</b><span class="s">${esc(c.story)}</span>
        <span class="e">${tr('첫 클리어 알', 'First-clear eggs')} ${c.eggs.map((r) => `<i class="pv-eggic sm" title="${RARITY_KO[r]}">${eggSprite(r)}</i>`).join('')}</span>
        ${n > 1 ? `<span class="tmp">${tr('임시 스테이지 · 그림 준비 중', 'Temporary stage · art coming soon')}</span>` : ''}</div>
      ${open ? `<aside class="mp-drawer" aria-label="${tr('내 정보', 'My info')}">
          <div class="mp-dhead"><b>${tr('내 정보', 'My info')}</b><button class="mp-fold" data-act="fold" aria-label="${tr('정보 패널 접기', 'Fold info panel')}">${tr('접기 ›', 'Fold ›')}</button></div>
          <div class="mp-dbody">${partnerPanel(p)}${todayPanel(me, next)}${questCard(me, qs)}</div></aside>`
        : `<aside class="mp-rail" aria-label="${tr('내 정보 (접힘)', 'My info (folded)')}">
          <button data-act="fold" aria-label="${tr('정보 패널 펼치기', 'Open info panel')}">‹</button>
          <button class="face" data-act="fold" aria-label="${tr('나의 파트너', 'My partner')}">${petImg(p.speciesId, p.form)}<u>Lv.${p.level}</u></button>
          <button data-act="fold" aria-label="${tr('오늘의 보상', 'Today\'s rewards')} ${t.rewardedBattles} / 10">📅<small>${t.rewardedBattles}/10</small></button>
          <button data-act="fold" aria-label="${tr('퀘스트', 'Quests')}">📜<small>${qs ? `${qs.quests.filter((x) => x.claimed).length}/${qs.quests.length}` : '🔒'}</small>${ready ? `<u class="dot">${ready}</u>` : ''}</button></aside>`}
      ${cta ? `<button class="mp-cta" data-act="${cta.act}" ${cta.id ? `data-id="${cta.id}"` : `data-ch="${n + 1}"`}>▶ ${esc(cta.label)}</button>` : ''}
    </div>`

    const bg = mapBgSwiper(body.querySelector<HTMLElement>('.mp')!)
    // every stage has its own picture (src/ui/stageBg.ts); hovering a stage swipes to it.
    // Direction follows the stage number: lower -> higher slides right-to-left, higher -> lower slides left-to-right.
    const first = chNext ?? stages[0]
    void bg.show(first?.id ?? c.bg, true)
    preloadStageBgs(stages.map((s) => s.id))
    const orderOf = (id: string) => stages.find((s) => s.id === id)?.order ?? 0
    let lastOrder = first?.order ?? 0
    let peekT = 0
    body.querySelectorAll<HTMLElement>('.mp-node').forEach((el) => {
      const peek = () => {
        clearTimeout(peekT)
        peekT = window.setTimeout(() => {
          const id = el.dataset.id!, order = orderOf(id)
          if (order === lastOrder) return
          const dir: 1 | -1 = order > lastOrder ? 1 : -1
          lastOrder = order
          void bg.show(id, false, dir)
        }, 70)
      }
      el.addEventListener('mouseenter', peek); el.addEventListener('focus', peek)
    })
  }

  function switchCh(el: HTMLElement) { const k = Number(el.dataset.ch); if (k && k !== currentCh) { currentCh = k; draw() } }
  function openStage(id: string) { const s = all.find((x) => x.id === id); if (s && !s.locked) void openCard(s) }

  onAct(body, {
    ...base,
    ch: switchCh,
    fold: () => { open = !open; store.set('map-drawer', open ? 'open' : 'closed'); draw() },
    next: (el) => openStage(el.dataset.id!),
    lockedCh: () => toast(tr(`🔒 ${currentCh - 1}장 ${tr('보스', 'Boss')}를 깨면 ${currentCh}장이 열려요`, `🔒 Beat the Ch.${currentCh - 1} boss to open Ch.${currentCh}`)),
    stage: (el) => {
      const s = all.find((x) => x.id === el.dataset.id)!
      if (s.locked) { toast(s.order === 1 && s.chapterId > 1 ? tr(`🔒 ${s.chapterId - 1}장 ${tr('보스', 'Boss')}를 먼저 깨요`, `🔒 Beat the Ch.${s.chapterId - 1} boss first`) : tr('앞 스테이지를 먼저 잠재워요', 'Calm the previous stage first')); return }
      void openCard(s)
    },
  })

  /* ---------- stage card with the pet picker ---------- */
  async function openCard(s: StageSummary) {
    const pets: Pet[] = await api.pets().catch(() => [me.partner!])
    let chosen = me.partner!.id
    const tot = (s.dropRates ?? []).reduce((a, d) => a + d.percent, 0)
    const top = bestEgg(s)
    const tmp = isPlaceholderEnemy(s.id)
    const m = modal(`<div class="pv-modal pv-stage">
      <div class="pv-shd"><div class="pv-anbox ${s.isBoss ? 'boss' : ''}">${anomalySprite(s.id, s.isBoss)}${tmp ? `<span class="pv-tmp">${tr('임시 그림', 'Temp art')}</span>` : ''}</div>
        <div><small class="pv-mute"><b>${tr(`${s.chapterId}장`, `Ch.${s.chapterId}`)} · ${s.isBoss ? tr('보스', 'Boss') : tr(`${s.order}스테이지`, `Stage ${s.order}`)}${s.eggSlot ? tr(' · 🥚 알 스테이지', ' · 🥚 Egg stage') : ''}</b></small><h3>${esc(s.nameKo)}</h3><div>${tr('이상 현상: ', 'Anomaly: ')}<b>${esc(s.anomalyKo)}</b></div></div></div>
      ${tmp ? `<div class="pv-note">${tr('🚧 임시 스테이지예요. 적 그림과 이름은 팀이 새로 그리면 바뀌어요. 문제와 보상은 진짜예요!', '🚧 This is a temporary stage. The enemy art and name will change later. Questions and rewards are real!')}</div>` : ''}
      <div class="pv-kv"><span>${tr('불안정 게이지 / 라운드', 'Instability gauge / rounds')}</span><b>${s.gauge} · ${s.maxRounds}${tr('라운드', ' rounds')}</b></div>
      <div class="pv-kv"><span>${tr('문제 분야', 'Categories')}</span><span>${s.categories.map((c) => `<span class="pv-tag cat-${c}">${CAT_KO[c]}</span>`).join(' ')}</span></div>
      <div class="pv-kv"><span>${tr('미션', 'Missions')}</span><span>${s.missionTypes.map((t) => `<span class="pv-tag">${TYPE_KO[t]}</span>`).join(' ')}</span></div>
      <div class="pv-kv"><span>${tr('난이도 · 내 최고 기록', 'Difficulty · my best')}</span><b>${DIFF_KO[s.difficulty] ?? s.difficulty} · <span class="pv-stars">${stars(s.bestStars)}</span></b></div>
      <div class="pv-kv"><span>${tr('첫 클리어 보상', 'First-clear reward')}</span><b>${s.firstCleared ? tr('받았어요 ✓', 'Claimed ✓') : s.firstClearEgg ? tr(`${RARITY_KO[s.firstClearEgg]} 알 확정 🥚 + ${tr('셀 + XP', 'Cells + XP')}`, `Guaranteed ${RARITY_KO[s.firstClearEgg]} egg 🥚 + cells + XP`) : tr('셀 + XP', 'Cells + XP')}</b></div>
      ${top ? `<div class="pv-topegg"><i class="pv-eggic">${eggSprite(top)}</i><span>${tr('이 스테이지 최고 알 · ', 'Best egg in this stage · ')}<b style="color:${RARITY_COL[top]}">${RARITY_KO[top]}</b></span></div>` : ''}
      ${s.eggSlot && s.dropRates?.length && (s.firstCleared || !s.firstClearEgg) ? `<div class="pv-drops"><b>🎲 ${s.firstCleared ? tr('다시 깨기 ', 'Replay ') : ''}${tr('알 드롭 확률', 'egg drop rates')}</b> <small class="pv-mute">${tr('(★★ 이상, 보상 받는 클리어)', '(★★ or higher, rewarded clears)')}</small>
        ${s.dropRates.map((d) => `<div class="pv-drop"><span class="pv-tag rt" style="background:${RARITY_COL[d.rarity]}">${RARITY_KO[d.rarity]}</span><div class="pv-bar"><i style="width:${Math.min(100, d.percent * 2)}%;background:${RARITY_COL[d.rarity]}"></i></div><b>${d.percent}%</b></div>`).join('')}
        <div class="pv-drop"><span class="pv-mute">${tr('알 없음', 'No egg')}</span><div class="pv-bar"><i style="width:${Math.min(100, (100 - tot) * 2)}%;background:#cbd5e1"></i></div><b>${100 - tot}%</b></div>
        ${s.isBoss ? `<div class="pv-note">🔮 ${tr('코덱스의 호의', 'Codex\'s favor')} <b>${me.mythicPity} / 50</b> · ${tr('신화 없이 보스를 50번 깨면 신화 알 확정', 'beat the boss 50 times without a Mythic and a Mythic egg is guaranteed')}</div>` : ''}</div>` : ''}
      <div class="pv-pick"><b>${tr('출전할 펫', 'Choose a pet')}</b> <small class="pv-mute">${tr('(파트너만 경험치를 받아요 · 같은 타입 스킬 +20%)', '(only the partner gets XP · same-type skills +20%)')}</small>
        <div class="pv-pets">${pets.map((q) => `<button class="${q.id === chosen ? 'on' : ''}" data-act="pick" data-id="${q.id}"><span class="im">${petImg(q.speciesId, q.form)}</span>${esc(q.nickname)}<small>Lv.${q.level} · ${CAT_KO[q.type]}${q.grazing ? tr(' · 🌱쉬는 중', ' · 🌱 resting') : ''}</small></button>`).join('')}</div></div>
      <div class="pv-act"><button class="pv-btn out" data-act="close">${tr('닫기', 'Close')}</button><button class="pv-btn big" data-act="go">${tr('⚔ 출전!', '⚔ Battle!')}</button></div></div>`, true)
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
