import '../proto.css'
import { api } from '../api'
import type { Egg, Rarity } from '../types'
import { $, esc, modal, closeModal, onAct, sleep, toast, talk, showError } from '../ui/dom'
import { CAT_KO, eggSprite, FORM_KO, MOOD_COL, MOOD_KO, petImg, RARITY_COL, RARITY_KO } from '../ui/sprites'
import { getMe, go, refreshMe } from '../main'
import petsJson from '../../content/pets.json'

/**
 * 도감 (index, like a Pokédex): every pet in the game. Pets you own are shown in colour and can be equipped
 * as your partner; pets you have not met yet are dark shadows. The nest (eggs + hatching) lives here too.
 * Replaces the old My Room screen (route name 'room' kept so links still work).
 */
const SPECIES = Object.fromEntries(petsJson.pets.map((p) => [p.id, p]))
const ORDER = (sp: string) => petsJson.pets.findIndex((x) => x.id === sp)
const RARITIES: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'mythic']
const HOW: Record<Rarity, string> = {
  common: '새싹알에서 태어나요 · 1장 1·3스테이지 첫 클리어, 다시 깨기 드롭',
  uncommon: '물방울알에서 태어나요 · 1장 6스테이지 첫 클리어, 주간 스탬프 알',
  rare: '회로알에서 태어나요 · 1장 보스 첫 클리어, 업적 보상',
  epic: '황금갈기알에서 태어나요 · 업적 보상, 보스 다시 깨기 드롭',
  mythic: '코덱스의 알에서 태어나요 · 보스 다시 깨기 드롭(드물게), 코덱스의 호의 50',
}
let filter: 'all' | 'own' | 'none' = 'all'
let sel: string | null = null

export async function roomScreen(body: HTMLElement): Promise<void> {
  const me = getMe()!
  const [pets, eggs, dex] = await Promise.all([api.pets(), api.eggs(), api.dex()])
  const mine = (sp: string) => pets.find((p) => p.speciesId === sp)
  const ownedN = dex.filter((d) => d.owned).length
  if (!sel || !dex.some((d) => d.speciesId === sel)) sel = me.partner?.speciesId ?? dex[0]?.speciesId ?? null

  const cell = (sp: string, r: Rarity) => {
    const p = mine(sp), s = SPECIES[sp]
    return `<button class="ix-cell ${p ? 'own' : 'no'} ${sel === sp ? 'on' : ''}" style="--rc:${RARITY_COL[r]}" data-act="sel" data-sp="${sp}" aria-label="${p ? esc(s.name_ko) : '아직 못 만난 펫'}">
      ${p?.isPartner ? '<span class="ix-star" title="파트너">★</span>' : ''}
      <span class="ix-no">No.${String(ORDER(sp) + 1).padStart(2, '0')}</span>
      <span class="ix-im">${petImg(sp, p ? p.form : 'baby')}</span>
      <b>${p ? esc(s.name_ko) : '???'}</b><small>${p ? `Lv.${p.level} · ${FORM_KO[p.form]}` : RARITY_KO[r]}</small></button>`
  }
  const grid = () => RARITIES.map((r) => {
    const list = dex.filter((d) => d.rarity === r && (filter === 'all' || (filter === 'own') === d.owned)).sort((a, b) => ORDER(a.speciesId) - ORDER(b.speciesId))
    if (!list.length) return ''
    return `<div class="ix-row"><div class="ix-rl" style="color:${RARITY_COL[r]}"><i style="background:${RARITY_COL[r]}"></i>${RARITY_KO[r]} <small>${dex.filter((d) => d.rarity === r && d.owned).length} / ${dex.filter((d) => d.rarity === r).length}</small></div>
      <div class="ix-grid">${list.map((d) => cell(d.speciesId, d.rarity)).join('')}</div></div>`
  }).join('') || '<div class="empty">여기에 보여줄 펫이 없어요.</div>'

  const detail = () => {
    if (!sel) return ''
    const s = SPECIES[sel], d = dex.find((x) => x.speciesId === sel)!, p = mine(sel)
    if (!p) return `<div class="pv-pnl ix-detail"><div class="ix-pic no" style="--rc:${RARITY_COL[d.rarity]}">${petImg(sel, 'baby')}</div>
      <h3>??? <span class="pv-tag rt" style="background:${RARITY_COL[d.rarity]}">${RARITY_KO[d.rarity]}</span></h3>
      <p class="pv-mute">아직 만나지 못한 펫이에요.</p>
      <div class="ix-how"><i class="pv-eggic">${eggSprite(d.rarity)}</i><span>${HOW[d.rarity]}</span></div></div>`
    const pct = p.xpToNext ? Math.round((p.xp / p.xpToNext) * 100) : 100
    return `<div class="pv-pnl ix-detail"><div class="ix-pic" style="--rc:${RARITY_COL[p.rarity]};--mc:${MOOD_COL[p.mood]}">${petImg(p.speciesId, p.form)}</div>
      <h3>${esc(p.nickname)} ${p.isPartner ? '<span class="pv-tag" style="background:#fde047;color:#14213d">★ 파트너</span>' : ''}</h3>
      <div class="pv-tags"><span class="pv-tag rt" style="background:${RARITY_COL[p.rarity]}">${RARITY_KO[p.rarity]}</span><span class="pv-tag cat-${p.type}">${CAT_KO[p.type]} 타입</span><span class="pv-tag">${esc(s.name_ko)}</span><span class="pv-tag">Lv.${p.level} ${FORM_KO[p.form]}</span></div>
      <div class="pv-bar"><i style="width:${pct}%"></i></div><small class="pv-mute">${p.xpToNext ? `${p.xp} / ${p.xpToNext} XP` : '최고 레벨!'} · <span class="pv-mood"><i style="background:${MOOD_COL[p.mood]}"></i>${MOOD_KO[p.mood]}</span></small>
      <div class="ix-sk">${p.skills.map((k) => `<div class="pv-kv"><span>${esc(k.nameKo)} ${k.signature ? '⭐' : ''}</span><span><span class="pv-tag cat-${k.category}">${CAT_KO[k.category]}</span> 위력 <b>${k.power}</b></span></div>`).join('')}</div>
      ${p.passiveKo ? `<p class="ix-pass">✨ ${esc(p.passiveKo)}</p>` : ''}
      <form class="ix-rn" id="rn"><input id="rnv" maxlength="8" value="${esc(p.nickname)}" aria-label="펫 이름"><button class="pv-btn sm out">이름 바꾸기</button></form>
      <div class="ix-act">${p.isPartner ? '<button class="pv-btn big w" disabled>★ 장착 중</button>' : `<button class="pv-btn big w" data-act="equip" data-id="${p.id}">⚔ 파트너로 장착</button>`}
        <button class="pv-btn out w" data-act="feed" data-id="${p.id}" ${p.fedToday ? 'disabled' : ''}>${p.fedToday ? '🍖 오늘 먹이 줬어요' : '🍖 먹이 주기 (❤ 3)'}</button></div></div>`
  }

  const nestPanel = () => {
    const nest = eggs.filter((e) => e.nestSlot !== null), box = eggs.filter((e) => e.nestSlot === null)
    const row = (e: Egg) => `<div class="pv-egg"><i class="pv-eggic ${e.ready ? 'wob' : ''}">${eggSprite(e.rarity)}</i><div class="pv-grow"><b>${RARITY_KO[e.rarity]} 알</b>
      <div class="pv-bar"><i style="width:${Math.min(100, (e.warmth / e.warmthNeeded) * 100)}%;background:${RARITY_COL[e.rarity]}"></i></div><small class="pv-mute">${e.ready ? '깨어날 준비 완료!' : `따뜻함 ${e.warmth} / ${e.warmthNeeded}`}</small></div>
      ${e.ready ? `<button class="pv-btn sm grn" data-act="hatch" data-id="${e.id}">🐣 부화</button>` : e.nestSlot === null ? `<button class="pv-btn sm out" data-act="toNest" data-id="${e.id}">둥지로</button>` : e.ready ? `<button class="pv-btn sm grn" data-act="hatch" data-id="${e.id}">🐣 부화</button>` : ''}</div>`
    return `<div class="pv-pnl"><h4>🪺 둥지 <small>${nest.length} / ${me.nestSlots} · 정답 1개 = 따뜻함 +1</small></h4>
      ${me.unlocked.nest ? (nest.map(row).join('') || '<p class="pv-mute" style="margin:0;font-size:12px">둥지가 비어 있어요. 🥚 알 스테이지를 깨 봐요!</p>') : '<p class="pv-mute" style="margin:0;font-size:12px">3스테이지 「로봇 키트」를 깨면 열려요.</p>'}
      ${box.length ? `<h4 style="margin-top:10px">📦 알 상자 <small>${box.length}</small></h4>${box.map(row).join('')}` : ''}</div>`
  }

  const draw = () => {
    body.innerHTML = `<div class="pv ix"><div class="pv-two"><div>
        <div class="ix-head"><div><b class="ix-count">${ownedN} / ${dex.length}</b> <span class="pv-mute">수집</span><div class="pv-bar" style="width:220px"><i style="width:${(ownedN / dex.length) * 100}%"></i></div></div>
          <div class="pv-chips">${[['all', '전체'], ['own', '보유'], ['none', '미발견']].map(([k, ko]) => `<button class="${filter === k ? 'on' : ''}" data-act="filter" data-k="${k}">${ko}</button>`).join('')}</div></div>
        ${grid()}</div>
      <aside class="pv-side">${detail()}${nestPanel()}</aside></div></div>`
    const rn = body.querySelector<HTMLFormElement>('#rn')
    if (rn) rn.onsubmit = async (e) => { e.preventDefault(); try { await api.renamePet(mine(sel!)!.id, $<HTMLInputElement>('#rnv', body).value); toast('이름을 바꿨어요!'); go('room') } catch (er) { showError(er) } }
  }

  async function hatch(e: Egg): Promise<void> {
    const m = modal(`<div class="center"><h2>알이 흔들려요…</h2><div style="width:160px;height:180px;margin:20px auto" class="egg-tap shake" id="he">${eggSprite(e.rarity)}</div></div>`)
    const el = $('#he', m)
    const anim = setInterval(() => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake') }, 400)
    try {
      const [r] = await Promise.all([api.hatch(e.id), sleep(1600)])
      clearInterval(anim)
      if (r.result === 'PET' && r.pet) {
        sel = r.pet.speciesId
        m.innerHTML = `<div class="center"><h2 style="color:${RARITY_COL[e.rarity]}">✨ ${RARITY_KO[e.rarity]} 펫 탄생! ✨</h2><div class="hatch-pet" style="margin:10px auto">${petImg(r.pet.speciesId, 'baby')}</div>
          <p><b>${SPECIES[r.pet.speciesId].name_ko}</b> · ${CAT_KO[r.pet.type]} 타입 · 도감에 등록됐어요!${r.pet.passiveKo ? `<br><span class="small">✨ ${esc(r.pet.passiveKo)}</span>` : ''}</p>
          <form class="row" id="nf" style="justify-content:center"><input class="inp" id="nv" maxlength="8" value="${esc(r.pet.nickname)}" style="max-width:180px"><button class="btn">이름 짓기</button></form>
          <div class="row" style="justify-content:center;margin-top:10px"><button class="btn sm out" data-act="close">나중에</button><button class="btn sm gold" data-act="partner">⚔ 파트너로 장착!</button></div></div>`
        $<HTMLFormElement>('#nf', m).onsubmit = async (ev) => { ev.preventDefault(); await api.renamePet(r.pet!.id, $<HTMLInputElement>('#nv', m).value); toast('이름을 지었어요!'); closeModal(); go('room') }
        onAct(m, { close: () => { closeModal(); go('room') }, partner: async () => { await api.setPartner(r.pet!.id); await refreshMe(); closeModal(); go('room') } })
      } else {
        m.innerHTML = `<div class="center">${talk('naty', '이 친구는 이미 있어서 간식 꾸러미로 바뀌었어! (+100 XP)')}<p>${esc(r.snackXpTo?.nickname ?? '')} Lv.${r.snackXpTo?.level}</p><button class="btn" data-act="close">좋아요</button></div>`
        onAct(m, { close: () => { closeModal(); go('room') } })
      }
      void refreshMe()
    } catch (er) { clearInterval(anim); closeModal(); showError(er) }
  }

  onAct(body, {
    sel: (el) => { sel = el.dataset.sp!; draw() },
    filter: (el) => { filter = el.dataset.k as typeof filter; draw() },
    equip: async (el) => { const p = pets.find((x) => x.id === Number(el.dataset.id))!; await api.setPartner(p.id); await refreshMe(); toast(`⚔ ${p.nickname}을(를) 파트너로 장착했어요!`); go('room') },
    feed: async (el) => {
      const r = await api.feed(Number(el.dataset.id))
      toast(`🍖 냠냠! 오늘 XP +10% · ${r.usedFood ? '가방의 펫 먹이를 썼어요' : `남은 하트 ❤ ${r.hearts}`}`)
      await refreshMe(); go('room')
    },
    hatch: (el) => hatch(eggs.find((e) => e.id === Number(el.dataset.id))!),
    toNest: async (el) => { await api.moveEggToNest(Number(el.dataset.id)); go('room') },
  })
  draw()
}
