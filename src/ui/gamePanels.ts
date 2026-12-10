/**
 * Shared pieces of the game layout: the dark tab bar under the DOROBUS header,
 * the map's side panels (partner, today's rewards, quest card) and the quest popup.
 */
import { tr } from '../i18n'
import { api, type QuestList } from '../api'
import { sfx } from './sound'
import type { Me, Pet, StageSummary } from '../types'
import { esc, modal, closeModal, onAct, toast } from './dom'
import { CAT_KO, FORM_KO, MOOD_COL, MOOD_KO, petImg } from './sprites'
import { go, refreshMe } from '../main'

/** 'quests' is not a page: it opens the quest popup. 'mail' has no tab (the ✉ icon in the header opens it). */
export type Tab = 'map' | 'farm' | 'room' | 'bag' | 'quests' | 'shop' | 'battleroom' | 'report' | 'mail'

/** Why a game area is still locked for this student, or null if it is open. Used by the tab bar and by go(). */
export function lockReason(me: Me, tab: string): string | null {
  switch (tab) {
    case 'farm': return me.unlocked.farm ? null : tr('1장 4스테이지를 깨면 열려요', 'Clear Chapter 1 Stage 4 to unlock')
    case 'room': return me.unlocked.myRoom ? null : tr('1스테이지를 깨면 열려요', 'Clear Stage 1 to unlock')
    case 'shop': return me.unlocked.shop ? null : tr('1스테이지를 깨면 열려요', 'Clear Stage 1 to unlock')
    case 'battleroom': return me.battleRoomUnlocked ? null : tr('1장 보스를 깨면 열려요', 'Beat the Chapter 1 boss to unlock')
    default: return null
  }
}

/** Dark tab bar with the game areas; locked areas show 🔒 and explain how to open them. */
export function gameTabs(me: Me, active: Tab, progress = tr('1장 · 0 / 7', 'Ch.1 · 0 / 7')): string {
  const tab = (id: Tab, icon: string, name: string): [Tab, string, string, boolean, string] => {
    const why = lockReason(me, id)
    return [id, icon, name, why !== null, why ?? '']
  }
  const tabs = [
    tab('map', '🗺', tr('지도', 'Map')),
    tab('farm', '🌱', tr('농장', 'Farm')),
    tab('room', '📖', tr('도감', 'Collection')),
    tab('bag', '🎒', tr('가방', 'Bag')),
    tab('shop', '🛍', tr('자일로 상점', 'Xylo\'s Shop')),
    tab('battleroom', '⚔', tr('배틀룸', 'Battle Room')),
    tab('report', '📊', tr('리포트', 'Report')),
  ]
  return `<div class="pv-gbar"><span class="pv-ttl">${tr('코덱스의 시험', 'Codex\'s Trial')}<small>${esc(progress)}</small></span>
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
      toast(`🍖 ${p.nickname} ${tr('냠냠! 오늘 XP +10%', 'yum! XP +10% today')} · ${r.usedFood ? tr('가방의 펫 먹이를 썼어요', 'used pet food from your bag') : tr(`남은 하트 ❤ ${r.hearts}`, `Hearts left ❤ ${r.hearts}`)}`)
      await refreshMe()
      redraw()
    },
  }
}

const moodChip = (m: string) =>
  `<span class="pv-mood"><i style="background:${MOOD_COL[m] ?? '#86EFAC'}"></i>${MOOD_KO[m] ?? m}</span>`
const pct = (a: number, b: number) => (b ? Math.min(100, Math.round((a / b) * 100)) : 100)

export function partnerPanel(p: Pet): string {
  return `<div class="pv-pnl"><h4>${tr('⭐ 나의 파트너', '⭐ My Partner')} <small><a data-act="tab" data-to="room">${tr('도감 ›', 'Collection ›')}</a></small></h4>
    <div class="pv-row"><div class="pv-halo" style="--mc:${MOOD_COL[p.mood] ?? '#86EFAC'}">${petImg(p.speciesId, p.form)}</div>
      <div class="pv-grow"><b class="pv-big">${esc(p.nickname)}</b> <span class="pv-tag">Lv.${p.level}</span>
        <div class="pv-tags"><span class="pv-tag cat-${p.type}">${CAT_KO[p.type]} ${tr('타입', 'type')}</span>${moodChip(p.mood)}</div>
        <div class="pv-bar"><i style="width:${p.xpToNext ? pct(p.xp, p.xpToNext) : 100}%"></i></div>
        <small class="pv-mute">${p.xpToNext ? `${p.xp} / ${p.xpToNext} XP` : tr('최고 레벨!', 'Max level!')} · ${FORM_KO[p.form]}</small></div></div>
    <button class="pv-btn out w" data-act="feed" ${p.fedToday ? 'disabled' : ''}>${p.fedToday ? tr('🍖 오늘 먹이 줬어요', '🍖 Fed today') : tr('🍖 먹이 주기 (❤ 3)', '🍖 Feed (❤ 3)')}</button></div>`
}

export function todayPanel(me: Me, next: StageSummary | null): string {
  const t = me.today, done = t.rewardedBattles >= 10 || t.cellsEarned >= 60
  return `<div class="pv-pnl"><h4>${tr('📅 오늘의 보상', '📅 Today\'s rewards')} <small>${tr('매일 초기화', 'resets daily')}</small></h4>
    <div class="pv-kv"><span>${tr('보상 받은 배틀', 'Rewarded battles')}</span><b>${t.rewardedBattles} / 10</b></div>
    <div class="pv-kv"><span>${tr('받은 셀', 'Cells earned')}</span><b>${t.cellsEarned} / 60</b></div>
    ${t.firstClearBonusAvailable ? `<div class="pv-note">${tr('🎁 오늘 첫 클리어 +5셀', '🎁 First clear today: +5 cells')}</div>` : ''}
    ${done ? `<div class="pv-note blue">${tr('네이티: 오늘 보상은 다 받았어! 쉬었다가 내일 또 만나자.', "Naty: You've got all of today's rewards! Rest up and see you tomorrow.")}</div>` : ''}
    ${next ? `<button class="pv-btn w" data-act="next" data-id="${next.id}">▶ ${tr('다음', 'Next')}: ${esc(next.nameKo)}</button>` : ''}</div>`
}

function questPanel(qs: QuestList | null): string {
  if (!qs) return ''
  return `<div class="pv-pnl"><h4>${tr('📜 오늘의 퀘스트', '📜 Today\'s quests')} <small>${tr('스탬프', 'Stamps')} ${qs.stamps} / ${qs.stampsNeeded}</small></h4>
    ${qs.quests.map((x) => {
      const ok = x.progress >= x.target
      return `<div class="pv-kv"><span>${x.claimed ? '✅' : ok ? '🎁' : '⬜'} ${esc(x.textKo)}</span>${x.claimed || !ok ? `<b>${Math.min(x.progress, x.target)} / ${x.target}</b>` : `<button class="pv-btn sm grn" data-act="quest" data-id="${x.id}">${qs.reward}${tr('셀', ' cells')}</button>`}</div>`
    }).join('')}</div>`
}

/** Small quest card beside 오늘의 보상 on the map: just a summary and a button that opens the quest popup. */
export function questCard(me: Me, qs: QuestList | null): string {
  if (!me.unlocked.quests || !qs) return `<div class="pv-pnl pv-qcard lock"><h4>📜 ${tr('퀘스트', 'Quests')}</h4><i class="pv-qic">🔒</i><small class="pv-mute">${tr('2스테이지를 깨면 열려요', 'Clear Stage 2 to unlock')}</small></div>`
  const ready = qs.quests.filter((x) => !x.claimed && x.progress >= x.target).length
  const done = qs.quests.filter((x) => x.claimed).length
  return `<div class="pv-pnl pv-qcard"><h4>📜 ${tr('퀘스트', 'Quests')}</h4><i class="pv-qic">📜${ready ? `<u>${ready}</u>` : ''}</i>
    <small class="pv-mute">${tr('완료', 'Done')} ${done} / ${qs.quests.length}<br>${tr('스탬프', 'Stamps')} ${qs.stamps} / ${qs.stampsNeeded}</small>
    <button class="pv-btn w ${ready ? 'grn' : 'out'}" data-act="tab" data-to="quests">${ready ? tr('🎁 보상 받기', '🎁 Claim reward') : tr('퀘스트 보기', 'View quests')}</button></div>`
}

export function questPopup(qs: QuestList, redraw: () => void): void {
  const m = modal(`<div class="pv-modal"><h3>${tr('📜 오늘의 퀘스트', '📜 Today\'s quests')}</h3><p class="pv-mute">${tr(`완료마다 ${qs.reward}셀 · 3개를 모두 받으면 스탬프 1개 · 스탬프 ${qs.stampsNeeded}개 = 주간 알`, `${qs.reward} cells per quest · claim all 3 for 1 stamp · ${qs.stampsNeeded} stamps = weekly egg`)}</p>
    ${questPanel(qs)}<div class="pv-act"><button class="pv-btn out" data-act="close">${tr('닫기', 'Close')}</button></div></div>`)
  onAct(m, {
    close: () => closeModal(),
    quest: async (el) => {
      const r = await api.claimQuest(el.dataset.id!)
      sfx.coin()
      toast(tr(`📜 퀘스트 완료! ${r.cellsMailed}셀이 우편함으로`, `📜 Quest complete! ${r.cellsMailed} cells sent to your mailbox`))
      closeModal()
      redraw()
    },
  })
}
