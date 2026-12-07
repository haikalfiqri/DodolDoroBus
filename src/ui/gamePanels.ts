/**
 * Shared pieces of the game layout: the dark tab bar under the DOROBUS header,
 * the map's side panels (partner, today's rewards, quest card) and the quest popup.
 */
import { api, type QuestList } from '../api'
import type { Me, Pet, StageSummary } from '../types'
import { esc, modal, closeModal, onAct, toast } from './dom'
import { CAT_KO, FORM_KO, MOOD_COL, MOOD_KO, petImg } from './sprites'
import { go, refreshMe } from '../main'

/** 'quests' is not a page: it opens the quest popup. 'mail' has no tab (the ✉ icon in the header opens it). */
export type Tab = 'map' | 'farm' | 'room' | 'bag' | 'quests' | 'shop' | 'battleroom' | 'report' | 'mail'

/** Dark tab bar with the game areas; locked areas show 🔒 and explain how to open them. */
export function gameTabs(me: Me, active: Tab, progress = '1장 · 0 / 7'): string {
  const tabs: [Tab, string, string, boolean, string][] = [
    ['map', '🗺', '지도', false, ''],
    ['farm', '🌱', '농장', !me.unlocked.farm, '1장 4스테이지를 깨면 열려요'],
    ['room', '📖', '도감', !me.unlocked.myRoom, '1스테이지를 깨면 열려요'],
    ['bag', '🎒', '가방', false, ''],
    ['shop', '🛍', '자일로 상점', !me.unlocked.shop, '1스테이지를 깨면 열려요'],
    ['battleroom', '⚔', '배틀룸', !me.battleRoomUnlocked, '1장 보스를 깨면 열려요'],
    ['report', '📊', '리포트', false, ''],
  ]
  return `<div class="pv-gbar"><span class="pv-ttl">코덱스의 시험<small>${esc(progress)}</small></span>
    ${tabs.map(([id, ic, ko, lock, why]) => `<button class="pv-gtab ${active === id ? 'on' : ''} ${lock ? 'lock' : ''}" data-act="tab" data-to="${id}" ${lock ? `data-why="${esc(why)}"` : ''}>${lock ? '🔒' : ic} ${ko}</button>`).join('')}</div>`
}

/** Click handlers for the side panels (`tab` = quest card / 도감 link, `feed`). `redraw` reloads the screen. */
export function panelHandlers(me: Me, qs: QuestList | null, redraw: () => void): Record<string, (el: HTMLElement) => unknown> {
  return {
    tab: (el) => {
      if (el.dataset.why) { toast(el.dataset.why); return }
      const to = el.dataset.to as Tab
      if (to === 'quests') { if (qs) questPopup(qs, redraw); return }
      go(to)
    },
    feed: async () => {
      const p = me.partner!
      const r = await api.feed(p.id)
      toast(`🍖 ${p.nickname} 냠냠! 오늘 XP +10% · ${r.usedFood ? '가방의 펫 먹이를 썼어요' : `남은 하트 ❤ ${r.hearts}`}`)
      await refreshMe()
      redraw()
    },
  }
}

const moodChip = (m: string) =>
  `<span class="pv-mood"><i style="background:${MOOD_COL[m] ?? '#86EFAC'}"></i>${MOOD_KO[m] ?? m}</span>`
const pct = (a: number, b: number) => (b ? Math.min(100, Math.round((a / b) * 100)) : 100)

export function partnerPanel(p: Pet): string {
  return `<div class="pv-pnl"><h4>⭐ 나의 파트너 <small><a data-act="tab" data-to="room">도감 ›</a></small></h4>
    <div class="pv-row"><div class="pv-halo" style="--mc:${MOOD_COL[p.mood] ?? '#86EFAC'}">${petImg(p.speciesId, p.form)}</div>
      <div class="pv-grow"><b class="pv-big">${esc(p.nickname)}</b> <span class="pv-tag">Lv.${p.level}</span>
        <div class="pv-tags"><span class="pv-tag cat-${p.type}">${CAT_KO[p.type]} 타입</span>${moodChip(p.mood)}</div>
        <div class="pv-bar"><i style="width:${p.xpToNext ? pct(p.xp, p.xpToNext) : 100}%"></i></div>
        <small class="pv-mute">${p.xpToNext ? `${p.xp} / ${p.xpToNext} XP` : '최고 레벨!'} · ${FORM_KO[p.form]}</small></div></div>
    <button class="pv-btn out w" data-act="feed" ${p.fedToday ? 'disabled' : ''}>${p.fedToday ? '🍖 오늘 먹이 줬어요' : '🍖 먹이 주기 (❤ 3)'}</button></div>`
}

export function todayPanel(me: Me, next: StageSummary | null): string {
  const t = me.today, done = t.rewardedBattles >= 10 || t.cellsEarned >= 60
  return `<div class="pv-pnl"><h4>📅 오늘의 보상 <small>매일 초기화</small></h4>
    <div class="pv-kv"><span>보상 받은 배틀</span><b>${t.rewardedBattles} / 10</b></div>
    <div class="pv-kv"><span>받은 셀</span><b>${t.cellsEarned} / 60</b></div>
    ${t.firstClearBonusAvailable ? '<div class="pv-note">🎁 오늘 첫 클리어 +5셀</div>' : ''}
    ${done ? '<div class="pv-note blue">네이티: 오늘 보상은 다 받았어! 쉬었다가 내일 또 만나자.</div>' : ''}
    ${next ? `<button class="pv-btn w" data-act="next" data-id="${next.id}">▶ 다음: ${esc(next.nameKo)}</button>` : ''}</div>`
}

function questPanel(qs: QuestList | null): string {
  if (!qs) return ''
  return `<div class="pv-pnl"><h4>📜 오늘의 퀘스트 <small>스탬프 ${qs.stamps} / ${qs.stampsNeeded}</small></h4>
    ${qs.quests.map((x) => {
      const ok = x.progress >= x.target
      return `<div class="pv-kv"><span>${x.claimed ? '✅' : ok ? '🎁' : '⬜'} ${esc(x.textKo)}</span>${x.claimed || !ok ? `<b>${Math.min(x.progress, x.target)} / ${x.target}</b>` : `<button class="pv-btn sm grn" data-act="quest" data-id="${x.id}">${qs.reward}셀</button>`}</div>`
    }).join('')}</div>`
}

/** Small quest card beside 오늘의 보상 on the map: just a summary and a button that opens the quest popup. */
export function questCard(me: Me, qs: QuestList | null): string {
  if (!me.unlocked.quests || !qs) return `<div class="pv-pnl pv-qcard lock"><h4>📜 퀘스트</h4><i class="pv-qic">🔒</i><small class="pv-mute">2스테이지를 깨면 열려요</small></div>`
  const ready = qs.quests.filter((x) => !x.claimed && x.progress >= x.target).length
  const done = qs.quests.filter((x) => x.claimed).length
  return `<div class="pv-pnl pv-qcard"><h4>📜 퀘스트</h4><i class="pv-qic">📜${ready ? `<u>${ready}</u>` : ''}</i>
    <small class="pv-mute">완료 ${done} / ${qs.quests.length}<br>스탬프 ${qs.stamps} / ${qs.stampsNeeded}</small>
    <button class="pv-btn w ${ready ? 'grn' : 'out'}" data-act="tab" data-to="quests">${ready ? '🎁 보상 받기' : '퀘스트 보기'}</button></div>`
}

export function questPopup(qs: QuestList, redraw: () => void): void {
  const m = modal(`<div class="pv-modal"><h3>📜 오늘의 퀘스트</h3><p class="pv-mute">완료마다 ${qs.reward}셀 · 3개를 모두 받으면 스탬프 1개 · 스탬프 ${qs.stampsNeeded}개 = 주간 알</p>
    ${questPanel(qs)}<div class="pv-act"><button class="pv-btn out" data-act="close">닫기</button></div></div>`)
  onAct(m, {
    close: () => closeModal(),
    quest: async (el) => {
      const r = await api.claimQuest(el.dataset.id!)
      toast(`📜 퀘스트 완료! ${r.cellsMailed}셀이 우편함으로`)
      closeModal()
      redraw()
    },
  })
}
