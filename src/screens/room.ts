import { tr, aAn } from '../i18n'
import '../proto.css'
import { api } from '../api'
import { sfx } from '../ui/sound'
import type { Egg, Rarity } from '../types'
import { $, esc, modal, closeModal, onAct, sleep, toast, talk, showError } from '../ui/dom'
import { CAT_KO, eggSprite, FORM_KO, MOOD_COL, MOOD_KO, petImg, RARITY_COL, RARITY_KO } from '../ui/sprites'
import { getMe, go, refreshMe } from '../main'
import { names } from '../names'
import petsJson from '../../content/pets.json'

/**
 * 도감 (index, like a Pokédex): every pet in the game. Pets you own are shown in colour and can be equipped
 * as your partner; pets you have not met yet are dark shadows. The nest (eggs + hatching) lives here too.
 * Replaces the old My Room screen (route name 'room' kept so links still work).
 */
const ORDER = (sp: string) => petsJson.pets.findIndex((x) => x.id === sp)
const RARITIES: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'mythic']
const HOW: Record<Rarity, string> = {
  common: tr('새싹알에서 태어나요 · 1장 1·3스테이지 첫 클리어, 다시 깨기 드롭', 'Hatches from a Sprout Egg · first clear of Ch.1 stages 1 and 3, replay drops'),
  uncommon: tr('물방울알에서 태어나요 · 1장 6스테이지 첫 클리어, 주간 스탬프 알', 'Hatches from a Droplet Egg · first clear of Ch.1 stage 6, weekly stamp egg'),
  rare: tr('회로알에서 태어나요 · 1장 보스 첫 클리어, 업적 보상', 'Hatches from a Circuit Egg · first clear of the Ch.1 boss, achievement reward'),
  epic: tr('황금갈기알에서 태어나요 · 업적 보상, 보스 다시 깨기 드롭', 'Hatches from a Golden Mane Egg · achievement reward, boss replay drop'),
  mythic: tr('코덱스의 알에서 태어나요 · 보스 다시 깨기 드롭(드물게), 코덱스의 호의 50', 'Hatches from Codex\'s Egg · boss replay drop (rare), Codex\'s favor 50'),
}
let filter: 'all' | 'own' | 'none' = 'all'
let sel: string | null = null

export async function roomScreen(body: HTMLElement): Promise<void> {
  const me = getMe()!
  const [pets, eggs, dex, nm] = await Promise.all([api.pets(), api.eggs(), api.dex(), names()])
  const mine = (sp: string) => pets.find((p) => p.speciesId === sp)
  const spName = (sp: string) => nm.species[sp] ?? sp
  const ownedN = dex.filter((d) => d.owned).length
  if (!sel || !dex.some((d) => d.speciesId === sel)) sel = me.partner?.speciesId ?? dex[0]?.speciesId ?? null

  const cell = (sp: string, r: Rarity) => {
    const p = mine(sp)
    return `<button class="ix-cell ${p ? 'own' : 'no'} ${sel === sp ? 'on' : ''}" style="--rc:${RARITY_COL[r]}" data-act="sel" data-sp="${sp}" aria-label="${p ? esc(spName(sp)) : tr('아직 못 만난 펫', 'Pet not met yet')}">
      ${p?.isPartner ? `<span class="ix-star" title="${tr('파트너', 'Partner')}">★</span>` : ''}
      <span class="ix-no">No.${String(ORDER(sp) + 1).padStart(2, '0')}</span>
      <span class="ix-im">${petImg(sp, p ? p.form : 'baby')}</span>
      <b>${p ? esc(spName(sp)) : '???'}</b><small>${p ? `Lv.${p.level} · ${FORM_KO[p.form]}` : RARITY_KO[r]}</small></button>`
  }
  const grid = () => RARITIES.map((r) => {
    const list = dex.filter((d) => d.rarity === r && (filter === 'all' || (filter === 'own') === d.owned)).sort((a, b) => ORDER(a.speciesId) - ORDER(b.speciesId))
    if (!list.length) return ''
    return `<div class="ix-row"><div class="ix-rl" style="color:${RARITY_COL[r]}"><i style="background:${RARITY_COL[r]}"></i>${RARITY_KO[r]} <small>${dex.filter((d) => d.rarity === r && d.owned).length} / ${dex.filter((d) => d.rarity === r).length}</small></div>
      <div class="ix-grid">${list.map((d) => cell(d.speciesId, d.rarity)).join('')}</div></div>`
  }).join('') || `<div class="empty">${tr('여기에 보여줄 펫이 없어요.', 'No pets to show here.')}</div>`

  const detail = () => {
    if (!sel) return ''
    const d = dex.find((x) => x.speciesId === sel)!, p = mine(sel)
    if (!p) return `<div class="pv-pnl ix-detail"><div class="ix-pic no" style="--rc:${RARITY_COL[d.rarity]}">${petImg(sel, 'baby')}</div>
      <h3>??? <span class="pv-tag rt" style="background:${RARITY_COL[d.rarity]}">${RARITY_KO[d.rarity]}</span></h3>
      <p class="pv-mute">${tr('아직 만나지 못한 펫이에요.', 'You haven\'t met this pet yet.')}</p>
      <div class="ix-how"><i class="pv-eggic">${eggSprite(d.rarity)}</i><span>${HOW[d.rarity]}</span></div></div>`
    const pct = p.xpToNext ? Math.round((p.xp / p.xpToNext) * 100) : 100
    return `<div class="pv-pnl ix-detail"><div class="ix-pic" style="--rc:${RARITY_COL[p.rarity]};--mc:${MOOD_COL[p.mood]}">${petImg(p.speciesId, p.form)}</div>
      <h3>${esc(p.nickname)} ${p.isPartner ? `<span class="pv-tag" style="background:#fde047;color:#14213d">${tr('★ 파트너', '★ Partner')}</span>` : ''}</h3>
      <div class="pv-tags"><span class="pv-tag rt" style="background:${RARITY_COL[p.rarity]}">${RARITY_KO[p.rarity]}</span><span class="pv-tag cat-${p.type}">${tr(`${CAT_KO[p.type]} 타입`, `${CAT_KO[p.type]} type`)}</span><span class="pv-tag">${esc(spName(sel))}</span><span class="pv-tag">Lv.${p.level} ${FORM_KO[p.form]}</span></div>
      <div class="pv-bar"><i style="width:${pct}%"></i></div><small class="pv-mute">${p.xpToNext ? `${p.xp} / ${p.xpToNext} XP` : tr('최고 레벨!', 'Max level!')} · <span class="pv-mood"><i style="background:${MOOD_COL[p.mood]}"></i>${MOOD_KO[p.mood]}</span></small>
      <div class="ix-sk">${p.skills.map((k) => `<div class="pv-kv"><span>${esc(k.nameKo)} ${k.signature ? '⭐' : ''}</span><span><span class="pv-tag cat-${k.category}">${CAT_KO[k.category]}</span>${tr(' 위력 ', ' Power ')}<b>${k.power}</b></span></div>`).join('')}</div>
      ${p.passiveKo ? `<p class="ix-pass">✨ ${esc(p.passiveKo)}</p>` : ''}
      <form class="ix-rn" id="rn"><input id="rnv" maxlength="8" value="${esc(p.nickname)}" aria-label="${tr('펫 이름', 'Pet name')}"><button class="pv-btn sm out">${tr('이름 바꾸기', 'Rename')}</button></form>
      <div class="ix-act">${p.isPartner ? `<button class="pv-btn big w" disabled>${tr('★ 장착 중', '★ Equipped')}</button>` : `<button class="pv-btn big w" data-act="equip" data-id="${p.id}">${tr('⚔ 파트너로 장착', '⚔ Make partner')}</button>`}
        <button class="pv-btn out w" data-act="feed" data-id="${p.id}" ${p.fedToday ? 'disabled' : ''}>${p.fedToday ? tr('🍖 오늘 먹이 줬어요', '🍖 Fed today') : tr('🍖 먹이 주기 (❤ 3)', '🍖 Feed (❤ 3)')}</button></div></div>`
  }

  const nestPanel = () => {
    const nest = eggs.filter((e) => e.nestSlot !== null), box = eggs.filter((e) => e.nestSlot === null)
    const row = (e: Egg) => `<div class="pv-egg"><i class="pv-eggic ${e.ready ? 'wob' : ''}">${eggSprite(e.rarity)}</i><div class="pv-grow"><b>${tr(`${RARITY_KO[e.rarity]} 알`, `${RARITY_KO[e.rarity]} egg`)}</b>
      <div class="pv-bar"><i style="width:${Math.min(100, (e.warmth / e.warmthNeeded) * 100)}%;background:${RARITY_COL[e.rarity]}"></i></div><small class="pv-mute">${e.ready ? tr('깨어날 준비 완료!', 'Ready to hatch!') : `${tr(`따뜻함 ${e.warmth} / ${e.warmthNeeded}`, `Warmth ${e.warmth} / ${e.warmthNeeded}`)}`}</small></div>
      ${e.ready ? `<button class="pv-btn sm grn" data-act="hatch" data-id="${e.id}">${tr('🐣 부화', '🐣 Hatch')}</button>` : e.nestSlot === null ? `<button class="pv-btn sm out" data-act="toNest" data-id="${e.id}">${tr('둥지로', 'To nest')}</button>` : e.ready ? `<button class="pv-btn sm grn" data-act="hatch" data-id="${e.id}">${tr('🐣 부화', '🐣 Hatch')}</button>` : ''}</div>`
    return `<div class="pv-pnl"><h4>${tr('🪺 둥지', '🪺 Nest')} <small>${nest.length} / ${me.nestSlots} ${tr('· 정답 1개 = 따뜻함 +1', '· 1 correct answer = warmth +1')}</small></h4>
      ${me.unlocked.nest ? (nest.map(row).join('') || `<p class="pv-mute" style="margin:0;font-size:12px">${tr('둥지가 비어 있어요. 🥚 알 스테이지를 깨 봐요!', 'The nest is empty. Clear a 🥚 egg stage!')}</p>`) : `<p class="pv-mute" style="margin:0;font-size:12px">${tr('3스테이지 「로봇 키트」를 깨면 열려요.', 'Clear Stage 3 "Robot Kit" to unlock.')}</p>`}
      ${box.length ? `<h4 style="margin-top:10px">${tr('📦 알 상자', '📦 Egg box')} <small>${box.length}</small></h4>${box.map(row).join('')}` : ''}</div>`
  }

  const draw = () => {
    body.innerHTML = `<div class="pv ix"><div class="pv-two"><div>
        <div class="ix-head"><div><b class="ix-count">${ownedN} / ${dex.length}</b> <span class="pv-mute">${tr('수집', 'collected')}</span><div class="pv-bar" style="width:220px"><i style="width:${(ownedN / dex.length) * 100}%"></i></div></div>
          <div class="pv-chips">${[['all', tr('전체', 'All')], ['own', tr('보유', 'Owned')], ['none', tr('미발견', 'Not found')]].map(([k, ko]) => `<button class="${filter === k ? 'on' : ''}" data-act="filter" data-k="${k}">${ko}</button>`).join('')}</div></div>
        ${grid()}</div>
      <aside class="pv-side">${detail()}${nestPanel()}</aside></div></div>`
    const rn = body.querySelector<HTMLFormElement>('#rn')
    if (rn) rn.onsubmit = async (e) => { e.preventDefault(); try { await api.renamePet(mine(sel!)!.id, $<HTMLInputElement>('#rnv', body).value); toast(tr('이름을 바꿨어요!', 'Renamed!')); go('room') } catch (er) { showError(er) } }
  }

  async function hatch(e: Egg): Promise<void> {
    const m = modal(`<div class="center"><h2>${tr('알이 흔들려요…', 'The egg is shaking…')}</h2><div style="width:160px;height:180px;margin:20px auto" class="egg-tap shake" id="he">${eggSprite(e.rarity)}</div></div>`)
    const el = $('#he', m)
    const anim = setInterval(() => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake') }, 400)
    try {
      sfx.egg()   // three cracks while the egg shakes, then the pop when it opens
      const [r] = await Promise.all([api.hatch(e.id), sleep(1600)])
      clearInterval(anim)
      if (r.result === 'PET' && r.pet) {
        sel = r.pet.speciesId
        m.innerHTML = `<div class="center"><h2 style="color:${RARITY_COL[e.rarity]}">${tr(`✨ ${RARITY_KO[e.rarity]} 펫 탄생! ✨`, `✨ ${aAn(RARITY_KO[e.rarity]) === 'an' ? 'An' : 'A'} ${RARITY_KO[e.rarity]} pet is born! ✨`)}</h2><div class="hatch-pet" style="margin:10px auto">${petImg(r.pet.speciesId, 'baby')}</div>
          <p><b>${esc(spName(r.pet.speciesId))}</b> · ${tr(`${CAT_KO[r.pet.type]} 타입`, `${CAT_KO[r.pet.type]} type`)} · ${tr('도감에 등록됐어요!', 'Added to your collection!')}${r.pet.passiveKo ? `<br><span class="small">✨ ${esc(r.pet.passiveKo)}</span>` : ''}</p>
          <form class="row" id="nf" style="justify-content:center"><input class="inp" id="nv" maxlength="8" value="${esc(r.pet.nickname)}" style="max-width:180px"><button class="btn">${tr('이름 짓기', 'Name it')}</button></form>
          <div class="row" style="justify-content:center;margin-top:10px"><button class="btn sm out" data-act="close">${tr('나중에', 'Later')}</button><button class="btn sm gold" data-act="partner">${tr('⚔ 파트너로 장착!', '⚔ Make partner!')}</button></div></div>`
        $<HTMLFormElement>('#nf', m).onsubmit = async (ev) => { ev.preventDefault(); await api.renamePet(r.pet!.id, $<HTMLInputElement>('#nv', m).value); toast(tr('이름을 지었어요!', 'Named!')); closeModal(); go('room') }
        onAct(m, { close: () => { closeModal(); go('room') }, partner: async () => { await api.setPartner(r.pet!.id); await refreshMe(); closeModal(); go('room') } })
      } else {
        m.innerHTML = `<div class="center">${talk('naty', tr('이 친구는 이미 있어서 간식 꾸러미로 바뀌었어! (+100 XP)', 'You already have this one, so it turned into a snack pack! (+100 XP)'))}<p>${esc(r.snackXpTo?.nickname ?? '')} Lv.${r.snackXpTo?.level}</p><button class="btn" data-act="close">${tr('좋아요', 'OK')}</button></div>`
        onAct(m, { close: () => { closeModal(); go('room') } })
      }
      void refreshMe()
    } catch (er) { clearInterval(anim); closeModal(); showError(er) }
  }

  onAct(body, {
    sel: (el) => { sel = el.dataset.sp!; draw() },
    filter: (el) => { filter = el.dataset.k as typeof filter; draw() },
    equip: async (el) => { const p = pets.find((x) => x.id === Number(el.dataset.id))!; await api.setPartner(p.id); await refreshMe(); toast(`${tr(`⚔ ${p.nickname}을(를) ${tr('파트너', 'Partner')}로 장착했어요!`, `⚔ ${p.nickname} is now your partner!`)}`); go('room') },
    feed: async (el) => {
      const r = await api.feed(Number(el.dataset.id))
      toast(`${tr('🍖 냠냠! 오늘 XP +10% · ', '🍖 Yum! XP +10% today · ')}${r.usedFood ? tr('가방의 펫 먹이를 썼어요', 'used pet food from your bag') : `${tr('남은 하트 ❤ ', 'Hearts left ❤ ')}${r.hearts}`}`)
      await refreshMe(); go('room')
    },
    hatch: (el) => hatch(eggs.find((e) => e.id === Number(el.dataset.id))!),
    toNest: async (el) => { await api.moveEggToNest(Number(el.dataset.id)); go('room') },
  })
  draw()
}
