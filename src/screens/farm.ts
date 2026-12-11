import { tr } from '../i18n'
import '../proto.css'
import '../farm.css'
import { api } from '../api'
import type { FarmPlot, FarmState, Pet } from '../types'
import { esc, modal, closeModal, onAct, toast, showError } from '../ui/dom'
import { CAT_KO, petImg } from '../ui/sprites'
import { getMe, refreshMe } from '../main'

/**
 * 🌱 펫 농장 (server/farm.ts). One fixed screen:
 *   top    – 목장 card (clover basket, today's field), 음식 바구니 card, 텃밭 card (water all, 단비, shop)
 *   left   – the pasture: resting pets on the grass, empty spots, one locked spot to buy
 *   right  – the garden: plots that show seed → sprout → growing → ready
 */
const ART = '/art/farm/'
const STAGE_IMG = (p: FarmPlot) => (p.ready ? `crop_${p.crop}` : p.daysGrown === 0 ? 'crop_seed' : p.daysGrown / p.days < 0.5 ? 'crop_sprout' : 'crop_grow')
const img = (name: string, cls = '', alt = '') => `<img class="fm-px ${cls}" src="${ART}${name}.svg" alt="${esc(alt)}">`
const clover = (cls = '') => img('clover', `fm-cl ${cls}`)
const FOOD_ORDER = ['carrot', 'beet', 'berry', 'corn', 'pumpkin']

export async function farmScreen(body: HTMLElement): Promise<void> {
  let [f, pets]: [FarmState, Pet[]] = await Promise.all([api.farm.get(), api.pets()])
  const cropOf = (id: string) => f.crops.find((c) => c.id === id)!

  const act = async (fn: () => Promise<FarmState>, msg?: string | ((n: FarmState) => string)) => {
    try { f = await fn(); if (msg) toast(typeof msg === 'string' ? msg : msg(f)); draw() } catch (e) { showError(e) }
  }

  function draw(): void {
    const thirsty = f.plots.filter((p) => p && !p.ready && !p.wateredToday).length
    const pct = Math.round((f.basket / f.basketCap) * 100)
    const rainBtn = f.rain.usedToday ? `<button class="fm-btn sm" disabled>${tr('오늘 받았어요', 'Received today')}</button>`
      : f.rain.wonToday ? `<button class="fm-btn sm" data-act="rain">${tr('단비 받기', 'Get rain')}</button>`
      : `<button class="fm-btn sm ghost" data-act="rainWhy">${tr('배틀 1승 필요', 'Need 1 battle win')}</button>`

    // pasture: resting pets, then empty spots, then one spot you can buy (if the pasture can still grow)
    const spots: string[] = f.pets.map((p) => `<button class="fm-pet" data-act="petMenu" data-id="${p.petId}" aria-label="${esc(p.nickname)}${tr(': 목장에서 쉬는 중', ': resting in the pasture')}">
        <span class="fm-rate">${tr(`+${p.rate}/시간`, `+${p.rate}/hr`)}${p.fieldBonus ? ' ×1.5' : ''}</span>
        <span class="fm-petimg">${petImg(p.speciesId, p.form)}</span>
        <span class="fm-tag">${esc(p.nickname)} <small>Lv.${p.level} · ${CAT_KO[p.type]}</small></span></button>`)
    for (let i = f.pets.length; i < f.pastureSlots; i++) spots.push(`<button class="fm-spot" data-act="addPet">${tr('+ 펫 데려오기', '+ Add pet')}</button>`)
    const up = f.upgrades.find((u) => u.id === 'pasture')!
    if (up.available) spots.push(`<button class="fm-spot lock" data-act="shop" aria-label="${tr('목장 자리 늘리기, 클로버 ', 'Expand pasture, clover ')}${up.price}">🔒<span>${tr('자리 늘리기', 'Add slot')}</span><span>${clover()} ${up.price}</span></button>`)

    const plots = f.plots.map((p, i) => {
      if (!p) return `<button class="fm-plot empty" data-act="plant" data-i="${i}" aria-label="${tr('빈 밭: 씨앗 심기', 'Empty plot: plant a seed')}"><span class="fm-plus">+</span><span class="fm-tag">${tr('빈 밭', 'Empty plot')}</span><span class="fm-chip go">${tr('씨앗 심기', 'Plant seed')}</span></button>`
      const c = cropOf(p.crop), dry = !p.ready && !p.wateredToday
      const state = p.ready ? tr('수확해요!', 'Harvest!') : dry ? `${tr(`물 주기 · ${p.daysGrown}/${p.days}일`, `Water · day ${p.daysGrown}/${p.days}`)}` : tr(`오늘 물 줌 ✓ · ${p.daysGrown}/${p.days}일`, `Watered ✓ · day ${p.daysGrown}/${p.days}`)
      return `<button class="fm-plot ${p.ready ? 'ready' : dry ? 'dry' : 'wet'}" data-act="plot" data-i="${i}" aria-label="${esc(c.nameKo)}: ${state}">
        ${p.ready ? img('spark', 'fm-badge') : dry ? img('drop', 'fm-badge') : ''}
        ${img(STAGE_IMG(p), 'fm-crop')}<span class="fm-tag">${esc(c.nameKo)}</span><span class="fm-chip ${p.ready ? 'ready' : dry ? 'dry' : ''}">${state}</span></button>`
    }).join('')

    const foods = FOOD_ORDER.map((k) => `<div class="fm-food ${f.food[k] ? '' : 'none'}" title="${esc(cropOf(k).nameKo)}">${img(`crop_${k}`, '', cropOf(k).nameKo)}<b>×${f.food[k] ?? 0}</b></div>`).join('')

    body.innerHTML = `<div class="pv fm">
      <div class="fm-top">
        <section class="fm-card" aria-label="${tr('목장', 'Pasture')}">
          <div class="fm-h"><h2>${tr('목장', 'Pasture')}</h2><span>${tr(`쉬는 펫 ${f.pets.length} / ${f.pastureSlots} · 시간당`, `Resting pets ${f.pets.length} / ${f.pastureSlots} · per hour`)} ${clover('sm')} ${f.ratePerHour}</span><b class="fm-wallet" aria-label="${tr('가진 클로버', 'My clover')}">${clover()} ${f.clover}</b></div>
          <div class="fm-basket">${clover('lg')}<div class="fm-grow"><div class="fm-row"><span>${tr('클로버 바구니', 'Clover basket')}</span><b>${f.basket} / ${f.basketCap}</b></div><div class="fm-bar"><i style="width:${pct}%"></i></div></div>
            <button class="fm-btn" data-act="collect" ${f.basket < 1 ? 'disabled' : ''}>${tr('모으기', 'Collect')}</button></div>
          <div class="fm-note" title="${tr(`바구니는 ${f.basketCap === 48 ? 8 : 12}시간이면 가득 차요.`, `The basket fills in ${f.basketCap === 48 ? 8 : 12} hours.`)}${tr(' 가득 차면 더 쌓이지 않아요.', ' When full, nothing more piles up.')}">${tr(`☀ 오늘의 들판: <b>${CAT_KO[f.fieldType]}</b> 타입 클로버 ×1.5 · ${f.basketCap === 48 ? 8 : 12}시간이면 바구니 가득`, `☀ Today's field: <b>${CAT_KO[f.fieldType]}</b> type clover ×1.5 · basket full in ${f.basketCap === 48 ? 8 : 12}h`)}</div>
        </section>
        <section class="fm-card" aria-label="${tr('음식 바구니', 'Food basket')}">
          <div class="fm-h"><h2>${tr('음식 바구니', 'Food basket')}</h2><span>${tr('텃밭에서 거둔 먹이', 'Food from the garden')}</span></div>
          <div class="fm-foods">${foods}</div>
          <button class="fm-btn wide" data-act="feed">${tr('펫에게 먹이 주기', 'Feed a pet')}</button>
        </section>
        <section class="fm-card" aria-label="${tr('텃밭', 'Garden')}">
          <div class="fm-h"><h2>${tr('텃밭', 'Garden')}</h2><span>${tr(`${f.plots.length}칸 · 물이 필요한 밭 ${thirsty}개`, `${f.plots.length} plots · ${thirsty} need water`)}</span></div>
          <div class="fm-row2"><button class="fm-btn blue" data-act="waterAll" ${thirsty ? '' : 'disabled'}>${img('drop', 'fm-ic')}${tr(' 모두 물 주기', ' Water all')}</button><button class="fm-btn ghost" data-act="shop">${tr('🏠 창고 · 씨앗 가게', '🏠 Barn · Seed shop')}</button></div>
          <div class="fm-note rain"><span>🌧 <b>${tr('단비', 'Rain')}</b> ${tr('· 오늘 배틀을 1번 이기면 비가 와서 모든 밭에 물을 주고 하루 더 자라요 (하루 1번)', '· Win 1 battle today and rain waters every plot and adds a day of growth (once a day)')}</span>${rainBtn}</div>
        </section>
      </div>
      <div class="fm-field">
        <div class="fm-pasture">${spots.join('')}</div>
        <div class="fm-garden ${f.plots.length > 6 ? 'many' : ''}">${plots}</div>
      </div>
    </div>`
  }

  /* ---------- popups ---------- */
  function addPetPopup(): void {
    const can = pets.filter((p) => !p.isPartner && !p.grazing)
    const m = modal(`<div class="pv-modal fm-modal"><h3>${tr('누가 목장에서 쉴까요?', 'Who will rest in the pasture?')}</h3>
      <p class="pv-mute">${tr('쉬는 펫은 클로버를 모아 오고, 시무룩해지지 않아요. 언제든 데려올 수 있어요. 파트너는 배틀에 나가야 해서 쉴 수 없어요.', 'Resting pets gather clover and don\'t get sad. You can call them back anytime. Your partner can\'t rest because it battles.')}</p>
      ${can.length ? `<div class="fm-pick">${can.map((p) => `<button data-act="pick" data-id="${p.id}">${petImg(p.speciesId, p.form)}<b>${esc(p.nickname)}</b><small>Lv.${p.level} · ${CAT_KO[p.type]}${p.type === f.fieldType ? tr(' · 오늘의 들판 ×1.5', ' · today\'s field ×1.5') : ''}</small></button>`).join('')}</div>`
        : `<p class="fm-empty">${tr('쉬러 갈 수 있는 펫이 없어요. 알을 부화시키면 펫이 늘어나요!', 'No pets can rest right now. Hatch eggs to get more!')}</p>`}
      <div class="pv-act"><button class="pv-btn out" data-act="close">${tr('닫기', 'Close')}</button></div></div>`)
    onAct(m, {
      close: closeModal,
      pick: async (el) => { closeModal(); await act(() => api.farm.graze(Number(el.dataset.id)), tr('🌱 목장에서 쉬기 시작했어요', '🌱 Started resting in the pasture')); pets = await api.pets() },
    })
  }

  function petMenu(petId: number): void {
    const p = f.pets.find((x) => x.petId === petId)!
    const m = modal(`<div class="pv-modal fm-modal small"><div class="fm-one">${petImg(p.speciesId, p.form)}<div><h3>${esc(p.nickname)}</h3>
      <p class="pv-mute">${tr('목장에서 쉬는 중 · 시간당 클로버 ', 'Resting in the pasture · clover per hour ')}${p.rate}${p.fieldBonus ? tr(' (오늘의 들판 ×1.5)', ' (today\'s field ×1.5)') : ''}</p></div></div>
      <p class="pv-mute">${tr('데려와도 지금까지 모은 클로버는 바구니에 남아요.', 'Clover gathered so far stays in the basket.')}</p>
      <div class="pv-act"><button class="pv-btn out" data-act="close">${tr('더 쉬게 두기', 'Let it rest')}</button><button class="pv-btn" data-act="recall">${tr('데려오기', 'Call back')}</button></div></div>`)
    onAct(m, { close: closeModal, recall: async () => { closeModal(); await act(() => api.farm.recall(petId), tr(`${p.nickname}이(가) 돌아왔어요`, `${p.nickname} is back`)); pets = await api.pets() } })
  }

  function plantPopup(idx: number): void {
    const m = modal(`<div class="pv-modal fm-modal"><h3>${tr('어떤 씨앗을 심을까요?', 'Which seed will you plant?')}</h3>
      <p class="pv-mute">${tr('하루에 한 번 물을 주면 하루씩 자라요. 물을 못 준 날은 자라지 않을 뿐, 시들지 않아요. 가진 클로버 ', 'Water once a day to grow one day. Missed days don\'t grow, but nothing withers. My clover: ')}${f.clover}</p>
      <div class="fm-seeds">${f.crops.map((c) => `<button data-act="seed" data-c="${c.id}" ${f.clover < c.price ? 'disabled' : ''}>${img(`crop_${c.id}`)}
        <span class="fm-grow"><b>${esc(c.nameKo)}</b><small>${tr(`${c.days}일 · ${tr('경험치 +', 'XP +')}${c.xp}`, `${c.days} days · XP +${c.xp}`)}${c.yield > 1 ? `${tr(` · 한 번에 ${c.yield}개`, ` · ${c.yield} per harvest`)}` : ''} · ${c.loves ? `${tr(`${CAT_KO[c.loves]} 타입이 좋아해요 (×2)`, `${CAT_KO[c.loves]} types love it (×2)`)}` : tr('누구나 잘 먹어요', 'Everyone likes it')}</small></span>
        <span class="fm-price">${clover()} ${c.price}</span></button>`).join('')}</div>
      <div class="pv-act"><button class="pv-btn out" data-act="close">${tr('닫기', 'Close')}</button></div></div>`, true)
    onAct(m, { close: closeModal, seed: async (el) => { closeModal(); const c = cropOf(el.dataset.c!); await act(() => api.farm.plant(idx, c.id), tr(`🌱 ${c.nameKo}을(를) 심었어요. 오늘 물도 줘요!`, `🌱 Planted ${c.nameKo}. Water it today too!`)) } })
  }

  function shopPopup(): void {
    const m = modal(`<div class="pv-modal fm-modal"><h3>${tr('🏠 창고 · 농장 넓히기', '🏠 Barn · Expand farm')}</h3>
      <p class="pv-mute">${tr('클로버는 농장에서만 써요. 셀이나 알과는 바꿀 수 없어요. 가진 클로버 ', 'Clover is only used on the farm. It can\'t be traded for cells or eggs. My clover: ')}<b>${f.clover}</b></p>
      <div class="fm-seeds">${f.upgrades.map((u) => `<button data-act="buy" data-u="${u.id}" ${!u.available || f.clover < u.price ? 'disabled' : ''}>
        <span class="fm-grow"><b>${esc(u.nameKo)}</b><small>${!u.available ? tr('이미 가장 커요', 'Already max size') : u.id === 'pasture' ? tr(`지금 ${f.pastureSlots}자리 (최대 ${f.maxPasture})`, `Now ${f.pastureSlots} slots (max ${f.maxPasture})`) : u.id === 'plots' ? tr(`지금 ${f.plots.length}칸 (최대 ${f.maxPlots})`, `Now ${f.plots.length} plots (max ${f.maxPlots})`) : tr(`지금 ${f.basketCap}개까지 담겨요`, `Holds up to ${f.basketCap} now`)}</small></span>
        <span class="fm-price">${clover()} ${u.price}</span></button>`).join('')}</div>
      <p class="pv-mute" style="margin-top:10px">${tr('씨앗은 텃밭의 빈 밭을 누르면 심을 수 있어요.', 'Tap an empty plot in the garden to plant seeds.')}</p>
      <div class="pv-act"><button class="pv-btn out" data-act="close">${tr('닫기', 'Close')}</button></div></div>`)
    onAct(m, { close: closeModal, buy: async (el) => { closeModal(); await act(() => api.farm.upgrade(el.dataset.u as 'pasture'), tr('🏠 농장이 넓어졌어요!', '🏠 Your farm got bigger!')) } })
  }

  function feedPopup(): void {
    const have = FOOD_ORDER.filter((k) => f.food[k])
    const m = modal(`<div class="pv-modal fm-modal"><h3>${tr('누구에게 줄까요?', 'Who gets it?')}</h3>
      <p class="pv-mute">${tr('펫마다 하루 1번 먹어요 (하트로 주는 먹이와 같은 칸). 좋아하는 음식은 경험치 2배!', 'Each pet eats once a day (shared with heart feeding). Favorite food gives double XP!')}</p>
      ${have.length ? `<div class="fm-feed">${pets.map((p) => `<div class="fm-fpet ${p.fedToday ? 'done' : ''}">${petImg(p.speciesId, p.form)}<b>${esc(p.nickname)}</b>
          <small>${p.fedToday ? tr('오늘 먹었어요', 'Ate today') : `Lv.${p.level} · ${CAT_KO[p.type]}`}</small>
          <div class="fm-fbtns">${have.map((k) => { const c = cropOf(k), love = c.loves === p.type
            return `<button data-act="give" data-p="${p.id}" data-c="${k}" ${p.fedToday ? 'disabled' : ''} title="${esc(c.nameKo)} · ${tr('경험치 +', 'XP +')}${c.xp * (love ? 2 : 1)}" aria-label="${tr(`${esc(p.nickname)}에게 ${esc(c.nameKo)} 주기`, `Give ${esc(c.nameKo)} to ${esc(p.nickname)}`)}">${img(`crop_${k}`)}${love ? '<i>♥</i>' : ''}</button>` }).join('')}</div></div>`).join('')}</div>`
        : `<p class="fm-empty">${tr('음식이 없어요. 텃밭에 씨앗을 심고 물을 주면 먹이가 자라요!', 'No food. Plant and water seeds in the garden to grow some!')}</p>`}
      <div class="pv-act"><button class="pv-btn out" data-act="close">${tr('닫기', 'Close')}</button></div></div>`, true)
    onAct(m, {
      close: closeModal,
      give: async (el) => {
        try {
          const r = await api.farm.feed(Number(el.dataset.p), el.dataset.c!)
          f = r.farm; pets = await api.pets(); closeModal(); draw()
          toast(`${r.loved ? tr('💖 좋아하는 음식이에요! ', '💖 Its favorite food! ') : tr('😋 냠냠! ', '😋 Yum! ')}${tr('경험치 +', 'XP +')}${r.xp}${r.levelUp ? ` · ${tr('레벨', 'Level')} ${r.levelUp.to}!` : ''}`)
          if (getMe()) await refreshMe()
        } catch (e) { showError(e) }
      },
    })
  }

  onAct(body, {
    collect: () => act(() => api.farm.collect(), (n) => tr(`🍀 클로버를 모았어요! 지금 ${n.clover}개`, `🍀 Clover collected! You have ${n.clover}`)),
    waterAll: () => act(() => api.farm.water('all'), tr('💧 모든 밭에 물을 줬어요', '💧 Watered every plot')),
    rain: () => act(() => api.farm.rain(), tr('🌧 단비가 내려서 모든 밭이 하루 더 자랐어요!', '🌧 It rained and every plot grew one more day!')),
    rainWhy: () => toast(tr('오늘 스테이지 배틀을 한 번 이기면 단비를 받을 수 있어요', 'Win one stage battle today to get rain')),
    shop: shopPopup,
    feed: feedPopup,
    addPet: addPetPopup,
    petMenu: (el) => petMenu(Number(el.dataset.id)),
    plant: (el) => plantPopup(Number(el.dataset.i)),
    plot: (el) => {
      const i = Number(el.dataset.i), p = f.plots[i]!
      if (p.ready) return act(() => api.farm.harvest(i), tr(`🧺 ${cropOf(p.crop).nameKo}을(를) 거뒀어요!`, `🧺 Harvested ${cropOf(p.crop).nameKo}!`))
      if (!p.wateredToday) return act(() => api.farm.water(i), tr('💧 물을 줬어요. 내일 또 와요!', '💧 Watered. Come back tomorrow!'))
      toast(tr('오늘은 물을 줬어요. 내일 또 물을 주면 자라요', 'Already watered today. Water again tomorrow to grow'))
    },
  })
  draw()
}
