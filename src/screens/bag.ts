import { api, type BagEgg } from '../api'
import type { EggSource, Rarity } from '../types'
import { esc, onAct, toast, showError } from '../ui/dom'
import { eggSprite, petImg, RARITY_COL, RARITY_KO } from '../ui/sprites'
import { getMe, go } from '../main'

const RARITIES: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'mythic']
const SOURCE: Record<EggSource, [string, string]> = {
  STARTER: ['🐣', '첫 알 · 도로랜드 입단 선물'],
  STORY: ['📖', '첫 클리어 보상'],
  REPLAY: ['🎲', '다시 깨기 드롭'],
  PITY: ['✨', '코덱스의 호의 (신화 확정)'],
  QUEST: ['📜', '퀘스트 보상'],
  ACHIEVEMENT: ['🏅', '업적 보상'],
  ADMIN: ['🎁', '운영진 선물'],
}
type Filter = 'all' | 'have' | 'hatched' | 'story' | 'drop' | 'admin'
const FILTERS: [Filter, string][] = [['all', '전체'], ['have', '가진 알'], ['hatched', '부화한 알'], ['story', '스토리'], ['drop', '드롭'], ['admin', '운영진 선물']]
let filter: Filter = 'all'

const day = (iso: string) => new Date(iso).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })
const keep = (e: BagEgg) =>
  filter === 'all' ? true
  : filter === 'have' ? !e.hatched
  : filter === 'hatched' ? e.hatched
  : filter === 'story' ? e.source === 'STORY' || e.source === 'STARTER'
  : filter === 'drop' ? e.source === 'REPLAY' || e.source === 'PITY'
  : e.source === 'ADMIN'

/** 가방: every egg the student has received — from which stage / drop / admin gift, when, and what it became. */
export async function bagScreen(body: HTMLElement): Promise<void> {
  const me = getMe()!
  const eggs = await api.eggHistory()
  const have = eggs.filter((e) => !e.hatched)
  const nestFree = have.filter((e) => e.nestSlot !== null).length < me.nestSlots

  const card = (e: BagEgg) => {
    const [ic, src] = SOURCE[e.source] ?? ['🥚', e.source]
    const from = e.stage ? `${esc(e.stage.label)} 「${esc(e.stage.nameKo)}」` : ''
    let status = '', act = ''
    if (e.hatched && e.pet) {
      status = `<div class="bag-pet"><i>${petImg(e.pet.speciesId, 'baby')}</i><span>🐾 <b>${esc(e.pet.speciesKo)}</b> 「${esc(e.pet.nickname)}」(으)로 부화했어요${e.hatchedAt ? ` · ${day(e.hatchedAt)}` : ''}</span></div>`
    } else if (e.hatched) {
      status = `<small class="pv-mute">🍖 같은 등급 펫을 모두 가지고 있어서 파트너의 간식(+100 XP)이 됐어요</small>`
    } else {
      status = `<div class="pv-bar"><i style="width:${Math.min(100, (e.warmth / e.warmthNeeded) * 100)}%;background:${RARITY_COL[e.rarity]}"></i></div>
        <small class="pv-mute">${e.ready ? '✨ 깨어날 준비 완료!' : `따뜻함 ${e.warmth} / ${e.warmthNeeded}`} · ${e.nestSlot === null ? `📦 알 상자${me.unlocked.nest && !nestFree ? ' (둥지가 꽉 찼어요)' : ''}` : '🪺 둥지'}</small>`
      act = e.ready && e.nestSlot !== null ? `<button class="pv-btn sm grn" data-act="room">🐣 부화하러 가기</button>`
        : e.nestSlot === null && me.unlocked.nest && nestFree ? `<button class="pv-btn sm out" data-act="toNest" data-id="${e.id}">둥지로</button>` : ''
    }
    return `<div class="bag-card ${e.hatched ? 'done' : ''}" style="--rc:${RARITY_COL[e.rarity]}">
      <i class="pv-eggic bag-egg ${e.ready ? 'wob' : ''}">${eggSprite(e.rarity)}</i>
      <div class="pv-grow"><div class="bag-top"><b>${RARITY_KO[e.rarity]} 알</b><span class="pv-tag rt" style="background:${RARITY_COL[e.rarity]}">${RARITY_KO[e.rarity]}</span>
          <small class="pv-mute">${day(e.receivedAt)} 받음</small></div>
        <div class="bag-src">${ic} ${src}${from ? ` · ${from}` : ''}</div>${status}</div>${act}</div>`
  }

  const draw = () => {
    const list = eggs.filter(keep)
    body.innerHTML = `<div class="pv ix bag"><div class="ix-head"><div><b class="ix-count">🎒 가방</b>
        <span class="pv-mute">받은 알 <b>${eggs.length}</b>개 · 지금 가진 알 <b>${have.length}</b>개</span></div>
        <div class="pv-chips">${FILTERS.map(([k, ko]) => `<button class="${filter === k ? 'on' : ''}" data-act="filter" data-k="${k}">${ko}</button>`).join('')}</div></div>
      <div class="bag-sum">${RARITIES.map((r) => `<div class="bag-r" style="--rc:${RARITY_COL[r]}"><i class="pv-eggic">${eggSprite(r)}</i><div><b>${eggs.filter((e) => e.rarity === r).length}</b><small>${RARITY_KO[r]}</small></div></div>`).join('')}</div>
      ${list.length ? `<div class="bag-list">${list.map(card).join('')}</div>`
        : `<div class="pv-pnl bag-empty"><p>${eggs.length ? '이 분류에는 알이 없어요.' : '아직 받은 알이 없어요.'}</p><p class="pv-mute">🥚 알 스테이지를 처음 깨거나, ★★ 이상으로 다시 깨면 알이 나올 수 있어요.</p>
          <button class="pv-btn" data-act="map">🗺 지도로 가기</button></div>`}</div>`
  }

  onAct(body, {
    filter: (el) => { filter = el.dataset.k as Filter; draw() },
    room: () => go('room'),
    map: () => go('map'),
    toNest: async (el) => {
      try { await api.moveEggToNest(Number(el.dataset.id)); toast('둥지에 넣었어요 🪺'); go('bag') } catch (e) { showError(e) }
    },
  })
  draw()
}
