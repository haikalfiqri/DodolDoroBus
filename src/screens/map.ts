import '../proto.css'
import { api } from '../api'
import type { Pet, Rarity, StageSummary } from '../types'
import { esc, modal, closeModal, onAct, stars, toast } from '../ui/dom'
import { anomalySprite, CAT_KO, eggSprite, isPlaceholderEnemy, petImg, RARITY_COL, RARITY_KO, TYPE_KO } from '../ui/sprites'
import { getMe, go, refreshMe, setChapterProgress } from '../main'
import { mapBgSwiper, preloadStageBgs, stageBg } from '../ui/stageBg'
import { panelHandlers, partnerPanel, questCard, todayPanel } from '../ui/gamePanels'

/**
 * Full-window map (fixed: the page never scrolls). Chapter tabs on top, the stage path in the middle,
 * the chapter info at the bottom left and a "내 정보" drawer on the right that folds into a thin rail.
 * Chapters 2–5 are playable placeholders: their stage names and enemies are temporary (see content/stages.json).
 */
interface ChapterInfo { place: string; story: string; mission: string; eggs: [Rarity, Rarity, Rarity]; bg: string; pos: [number, number][] }
const CH: Record<number, ChapterInfo> = {
  1: { place: '사파리', story: '신입사원들이 도착해요. 폭풍, 로봇 키트, 고장 난 전광판을 지나 사라진 동물들을 찾아요.', mission: '4지선다 · O/X',
    eggs: ['common', 'uncommon', 'rare'], bg: 'act1', pos: [[9, 76], [25, 50], [40, 76], [54, 48], [68, 74], [80, 58], [88, 12]] },
  2: { place: '하모니아', story: '하모니아의 거대한 음악 기계가 멈췄어요. 순서가 뒤엉킨 부품을 하나씩 바로잡아요.', mission: '명령 블록 (순서)',
    eggs: ['uncommon', 'rare', 'epic'], bg: 'act2', pos: [[10, 78], [24, 60], [36, 80], [50, 64], [64, 82], [77, 62], [50, 30]] },
  3: { place: '회전목마', story: '회전목마가 기억을 뒤죽박죽 돌려요. 엉망처럼 보이는 것 속에서 패턴을 찾아요.', mission: '패턴 · 순서 퍼즐',
    eggs: ['rare', 'rare', 'epic'], bg: 'act2', pos: [[8, 70], [22, 84], [36, 66], [50, 82], [62, 62], [74, 80], [86, 52]] },
  4: { place: '관람차', story: '관람차 꼭대기에서 공원의 숨은 그림이 구름처럼 흩어져 보여요. 작은 조각으로 그림을 완성해요.', mission: '픽셀 아트',
    eggs: ['rare', 'rare', 'epic'], bg: 'act3', pos: [[12, 84], [26, 70], [40, 84], [52, 68], [62, 84], [72, 66], [72, 24]] },
  5: { place: '코덱스의 성소', story: '코덱스의 마지막 시험. 신입사원들은 자연과의 약속을 지켰을까요?', mission: '모든 미션 종합',
    eggs: ['rare', 'epic', 'epic'], bg: 'act4', pos: [[8, 86], [20, 70], [32, 86], [44, 72], [56, 88], [66, 70], [80, 70]] },
}
const CH_NAMES: Record<number, string> = { 1: '신비한 초대, 사파리', 2: '멈춰버린 기계의 노래', 3: '잊혀진 시간 속으로', 4: '구름을 넘어 진실 속으로', 5: '코덱스의 선택' }
const DIFF_KO: Record<string, string> = { easy: '쉬움', normal: '보통', hard: '어려움' }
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
      <b>${k}장${chapterLocked(k) ? ' 🔒' : ''}</b><small>${esc(name(k))}</small></button>`).join('')

    const nodes = stages.map((s) => {
      const [x, y] = c.pos[s.order - 1] ?? [50, 50], st = state(s), egg = bestEgg(s)
      return `<button class="mp-node ${st} ${s.isBoss ? 'boss' : ''}" style="left:${x}%;top:${y}%" data-act="stage" data-id="${s.id}" aria-label="${esc(s.nameKo)}${st === 'lock' ? ' (잠김)' : ''}">
        <span class="c">${st === 'lock' ? '🔒' : s.isBoss ? '👑' : s.order}${egg ? `<i class="egg" title="최고 ${RARITY_KO[egg]} 알">${eggSprite(egg)}</i>` : ''}</span>
        <span class="lbl">${esc(s.nameKo)}</span>${s.bestStars ? `<span class="st">${stars(s.bestStars)}</span>` : ''}
        ${s.isBoss && s.firstCleared ? `<span class="pity">코덱스의 호의 ${me.mythicPity} / 50</span>` : ''}</button>`
    }).join('')
    const list = stages.map((s) => { const egg = bestEgg(s)
      return `<button class="pv-srow ${state(s)}" data-act="stage" data-id="${s.id}"><span class="n">${state(s) === 'lock' ? '🔒' : s.isBoss ? '👑' : s.order}</span>
      <span class="pv-grow"><b>${esc(s.nameKo)}</b><small class="pv-mute">${esc(s.anomalyKo)}${egg ? ` · 최고 ${RARITY_KO[egg]} 알` : ''}</small></span>
      ${egg ? `<i class="pv-eggic sm">${eggSprite(egg)}</i>` : ''}<span class="pv-stars">${stars(s.bestStars)}</span></button>` }).join('')
    const pts = stages.map((s) => (c.pos[s.order - 1] ?? [50, 50]).join(',')).join(' ')

    const cta = chNext ? { label: `다음: ${chNext.nameKo}`, act: 'next', id: chNext.id }
      : chapterLocked(n) ? { label: `${n - 1}장 보스를 먼저 깨요`, act: 'lockedCh', id: '' }
      : n < 5 ? { label: `${n + 1}장으로 가기`, act: 'ch', id: '' } : null
    const p = me.partner!, t = me.today
    const ready = qs ? qs.quests.filter((x) => !x.claimed && x.progress >= x.target).length : 0

    body.innerHTML = `<div class="pv mp ${open ? 'open' : 'closed'}">
      <nav class="mp-chtabs" aria-label="장 선택">${tabs}</nav>
      <div class="mp-area">
        <svg class="path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="8 8" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
        ${nodes}<div class="pv-slist">${list}</div>
      </div>
      <div class="mp-info"><b class="t">${n}장 · ${esc(c.place)}</b><span class="s">${esc(c.story)}</span>
        <span class="e">첫 클리어 알 ${c.eggs.map((r) => `<i class="pv-eggic sm" title="${RARITY_KO[r]}">${eggSprite(r)}</i>`).join('')}</span>
        ${n > 1 ? '<span class="tmp">임시 스테이지 · 그림 준비 중</span>' : ''}</div>
      ${open ? `<aside class="mp-drawer" aria-label="내 정보">
          <div class="mp-dhead"><b>내 정보</b><button class="mp-fold" data-act="fold" aria-label="정보 패널 접기">접기 ›</button></div>
          <div class="mp-dbody">${partnerPanel(p)}${todayPanel(me, next)}${questCard(me, qs)}</div></aside>`
        : `<aside class="mp-rail" aria-label="내 정보 (접힘)">
          <button data-act="fold" aria-label="정보 패널 펼치기">‹</button>
          <button class="face" data-act="fold" aria-label="나의 파트너">${petImg(p.speciesId, p.form)}<u>Lv.${p.level}</u></button>
          <button data-act="fold" aria-label="오늘의 보상 ${t.rewardedBattles} / 10">📅<small>${t.rewardedBattles}/10</small></button>
          <button data-act="fold" aria-label="퀘스트">📜<small>${qs ? `${qs.quests.filter((x) => x.claimed).length}/${qs.quests.length}` : '🔒'}</small>${ready ? `<u class="dot">${ready}</u>` : ''}</button></aside>`}
      ${cta ? `<button class="mp-cta" data-act="${cta.act}" ${cta.id ? `data-id="${cta.id}"` : `data-ch="${n + 1}"`}>▶ ${esc(cta.label)}</button>` : ''}
    </div>`

    const bg = mapBgSwiper(body.querySelector<HTMLElement>('.mp')!)
    if (n === 1) {
      void bg.show((chNext ?? stages[0])?.id ?? c.bg, true)
      preloadStageBgs(stages.map((s) => s.id))
      let peekT = 0
      body.querySelectorAll<HTMLElement>('.mp-node').forEach((el) => {
        const peek = () => { clearTimeout(peekT); peekT = window.setTimeout(() => void bg.show(el.dataset.id!), 70) }
        el.addEventListener('mouseenter', peek); el.addEventListener('focus', peek)
      })
    } else {
      void stageBg(`ch${n}`).then((own) => bg.show(own ? `ch${n}` : c.bg, true))
    }
  }

  function switchCh(el: HTMLElement) { const k = Number(el.dataset.ch); if (k && k !== currentCh) { currentCh = k; draw() } }
  function openStage(id: string) { const s = all.find((x) => x.id === id); if (s && !s.locked) void openCard(s) }

  onAct(body, {
    ...base,
    ch: switchCh,
    fold: () => { open = !open; store.set('map-drawer', open ? 'open' : 'closed'); draw() },
    next: (el) => openStage(el.dataset.id!),
    lockedCh: () => toast(`🔒 ${currentCh - 1}장 보스를 깨면 ${currentCh}장이 열려요`),
    stage: (el) => {
      const s = all.find((x) => x.id === el.dataset.id)!
      if (s.locked) { toast(s.order === 1 && s.chapterId > 1 ? `🔒 ${s.chapterId - 1}장 보스를 먼저 깨요` : '앞 스테이지를 먼저 잠재워요'); return }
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
      <div class="pv-shd"><div class="pv-anbox ${s.isBoss ? 'boss' : ''}">${anomalySprite(s.id, s.isBoss)}${tmp ? '<span class="pv-tmp">임시 그림</span>' : ''}</div>
        <div><small class="pv-mute"><b>${s.chapterId}장 · ${s.isBoss ? '보스' : `${s.order}스테이지`}${s.eggSlot ? ' · 🥚 알 스테이지' : ''}</b></small><h3>${esc(s.nameKo)}</h3><div>이상 현상: <b>${esc(s.anomalyKo)}</b></div></div></div>
      ${tmp ? '<div class="pv-note">🚧 임시 스테이지예요. 적 그림과 이름은 팀이 새로 그리면 바뀌어요. 문제와 보상은 진짜예요!</div>' : ''}
      <div class="pv-kv"><span>불안정 게이지 / 라운드</span><b>${s.gauge} · ${s.maxRounds}라운드</b></div>
      <div class="pv-kv"><span>문제 분야</span><span>${s.categories.map((c) => `<span class="pv-tag cat-${c}">${CAT_KO[c]}</span>`).join(' ')}</span></div>
      <div class="pv-kv"><span>미션</span><span>${s.missionTypes.map((t) => `<span class="pv-tag">${TYPE_KO[t]}</span>`).join(' ')}</span></div>
      <div class="pv-kv"><span>난이도 · 내 최고 기록</span><b>${DIFF_KO[s.difficulty] ?? s.difficulty} · <span class="pv-stars">${stars(s.bestStars)}</span></b></div>
      <div class="pv-kv"><span>첫 클리어 보상</span><b>${s.firstCleared ? '받았어요 ✓' : s.firstClearEgg ? `${RARITY_KO[s.firstClearEgg]} 알 확정 🥚 + 셀 + XP` : '셀 + XP'}</b></div>
      ${top ? `<div class="pv-topegg"><i class="pv-eggic">${eggSprite(top)}</i><span>이 스테이지 최고 알 · <b style="color:${RARITY_COL[top]}">${RARITY_KO[top]}</b></span></div>` : ''}
      ${s.eggSlot && s.dropRates?.length && (s.firstCleared || !s.firstClearEgg) ? `<div class="pv-drops"><b>🎲 ${s.firstCleared ? '다시 깨기 ' : ''}알 드롭 확률</b> <small class="pv-mute">(★★ 이상, 보상 받는 클리어)</small>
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
