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
  let f: FarmState = await api.farm.get()
  let pets: Pet[] = await api.pets()
  const cropOf = (id: string) => f.crops.find((c) => c.id === id)!

  const act = async (fn: () => Promise<FarmState>, msg?: string | ((n: FarmState) => string)) => {
    try { f = await fn(); if (msg) toast(typeof msg === 'string' ? msg : msg(f)); draw() } catch (e) { showError(e) }
  }

  function draw(): void {
    const thirsty = f.plots.filter((p) => p && !p.ready && !p.wateredToday).length
    const pct = Math.round((f.basket / f.basketCap) * 100)
    const rainBtn = f.rain.usedToday ? '<button class="fm-btn sm" disabled>오늘 받았어요</button>'
      : f.rain.wonToday ? '<button class="fm-btn sm" data-act="rain">단비 받기</button>'
      : '<button class="fm-btn sm ghost" data-act="rainWhy">배틀 1승 필요</button>'

    // pasture: resting pets, then empty spots, then one spot you can buy (if the pasture can still grow)
    const spots: string[] = f.pets.map((p) => `<button class="fm-pet" data-act="petMenu" data-id="${p.petId}" aria-label="${esc(p.nickname)}: 목장에서 쉬는 중">
        <span class="fm-rate">+${p.rate}/시간${p.fieldBonus ? ' ×1.5' : ''}</span>
        <span class="fm-petimg">${petImg(p.speciesId, p.form)}</span>
        <span class="fm-tag">${esc(p.nickname)} <small>Lv.${p.level} · ${CAT_KO[p.type]}</small></span></button>`)
    for (let i = f.pets.length; i < f.pastureSlots; i++) spots.push('<button class="fm-spot" data-act="addPet">+ 펫 데려오기</button>')
    const up = f.upgrades.find((u) => u.id === 'pasture')!
    if (up.available) spots.push(`<button class="fm-spot lock" data-act="shop" aria-label="목장 자리 늘리기, 클로버 ${up.price}">🔒<span>자리 늘리기</span><span>${clover()} ${up.price}</span></button>`)

    const plots = f.plots.map((p, i) => {
      if (!p) return `<button class="fm-plot empty" data-act="plant" data-i="${i}" aria-label="빈 밭: 씨앗 심기"><span class="fm-plus">+</span><span class="fm-tag">빈 밭</span><span class="fm-chip go">씨앗 심기</span></button>`
      const c = cropOf(p.crop), dry = !p.ready && !p.wateredToday
      const state = p.ready ? '수확해요!' : dry ? `물 주기 · ${p.daysGrown}/${p.days}일` : `오늘 물 줌 ✓ · ${p.daysGrown}/${p.days}일`
      return `<button class="fm-plot ${p.ready ? 'ready' : dry ? 'dry' : 'wet'}" data-act="plot" data-i="${i}" aria-label="${esc(c.nameKo)}: ${state}">
        ${p.ready ? img('spark', 'fm-badge') : dry ? img('drop', 'fm-badge') : ''}
        ${img(STAGE_IMG(p), 'fm-crop')}<span class="fm-tag">${esc(c.nameKo)}</span><span class="fm-chip ${p.ready ? 'ready' : dry ? 'dry' : ''}">${state}</span></button>`
    }).join('')

    const foods = FOOD_ORDER.map((k) => `<div class="fm-food ${f.food[k] ? '' : 'none'}" title="${esc(cropOf(k).nameKo)}">${img(`crop_${k}`, '', cropOf(k).nameKo)}<b>×${f.food[k] ?? 0}</b></div>`).join('')

    body.innerHTML = `<div class="pv fm">
      <div class="fm-top">
        <section class="fm-card" aria-label="목장">
          <div class="fm-h"><h2>목장</h2><span>쉬는 펫 ${f.pets.length} / ${f.pastureSlots} · 시간당 ${clover('sm')} ${f.ratePerHour}</span><b class="fm-wallet" aria-label="가진 클로버">${clover()} ${f.clover}</b></div>
          <div class="fm-basket">${clover('lg')}<div class="fm-grow"><div class="fm-row"><span>클로버 바구니</span><b>${f.basket} / ${f.basketCap}</b></div><div class="fm-bar"><i style="width:${pct}%"></i></div></div>
            <button class="fm-btn" data-act="collect" ${f.basket < 1 ? 'disabled' : ''}>모으기</button></div>
          <div class="fm-note" title="바구니는 ${f.basketCap === 48 ? 8 : 12}시간이면 가득 차요. 가득 차면 더 쌓이지 않아요.">☀ 오늘의 들판: <b>${CAT_KO[f.fieldType]}</b> 타입 클로버 ×1.5 · ${f.basketCap === 48 ? 8 : 12}시간이면 바구니 가득</div>
        </section>
        <section class="fm-card" aria-label="음식 바구니">
          <div class="fm-h"><h2>음식 바구니</h2><span>텃밭에서 거둔 먹이</span></div>
          <div class="fm-foods">${foods}</div>
          <button class="fm-btn wide" data-act="feed">펫에게 먹이 주기</button>
        </section>
        <section class="fm-card" aria-label="텃밭">
          <div class="fm-h"><h2>텃밭</h2><span>${f.plots.length}칸 · 물이 필요한 밭 ${thirsty}개</span></div>
          <div class="fm-row2"><button class="fm-btn blue" data-act="waterAll" ${thirsty ? '' : 'disabled'}>${img('drop', 'fm-ic')} 모두 물 주기</button><button class="fm-btn ghost" data-act="shop">🏠 창고 · 씨앗 가게</button></div>
          <div class="fm-note rain"><span>🌧 <b>단비</b> · 오늘 배틀을 1번 이기면 비가 와서 모든 밭에 물을 주고 하루 더 자라요 (하루 1번)</span>${rainBtn}</div>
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
    const m = modal(`<div class="pv-modal fm-modal"><h3>누가 목장에서 쉴까요?</h3>
      <p class="pv-mute">쉬는 펫은 클로버를 모아 오고, 시무룩해지지 않아요. 언제든 데려올 수 있어요. 파트너는 배틀에 나가야 해서 쉴 수 없어요.</p>
      ${can.length ? `<div class="fm-pick">${can.map((p) => `<button data-act="pick" data-id="${p.id}">${petImg(p.speciesId, p.form)}<b>${esc(p.nickname)}</b><small>Lv.${p.level} · ${CAT_KO[p.type]}${p.type === f.fieldType ? ' · 오늘의 들판 ×1.5' : ''}</small></button>`).join('')}</div>`
        : '<p class="fm-empty">쉬러 갈 수 있는 펫이 없어요. 알을 부화시키면 펫이 늘어나요!</p>'}
      <div class="pv-act"><button class="pv-btn out" data-act="close">닫기</button></div></div>`)
    onAct(m, {
      close: closeModal,
      pick: async (el) => { closeModal(); await act(() => api.farm.graze(Number(el.dataset.id)), '🌱 목장에서 쉬기 시작했어요'); pets = await api.pets() },
    })
  }

  function petMenu(petId: number): void {
    const p = f.pets.find((x) => x.petId === petId)!
    const m = modal(`<div class="pv-modal fm-modal small"><div class="fm-one">${petImg(p.speciesId, p.form)}<div><h3>${esc(p.nickname)}</h3>
      <p class="pv-mute">목장에서 쉬는 중 · 시간당 클로버 ${p.rate}${p.fieldBonus ? ' (오늘의 들판 ×1.5)' : ''}</p></div></div>
      <p class="pv-mute">데려와도 지금까지 모은 클로버는 바구니에 남아요.</p>
      <div class="pv-act"><button class="pv-btn out" data-act="close">더 쉬게 두기</button><button class="pv-btn" data-act="recall">데려오기</button></div></div>`)
    onAct(m, { close: closeModal, recall: async () => { closeModal(); await act(() => api.farm.recall(petId), `${p.nickname}이(가) 돌아왔어요`); pets = await api.pets() } })
  }

  function plantPopup(idx: number): void {
    const m = modal(`<div class="pv-modal fm-modal"><h3>어떤 씨앗을 심을까요?</h3>
      <p class="pv-mute">하루에 한 번 물을 주면 하루씩 자라요. 물을 못 준 날은 자라지 않을 뿐, 시들지 않아요. 가진 클로버 ${f.clover}</p>
      <div class="fm-seeds">${f.crops.map((c) => `<button data-act="seed" data-c="${c.id}" ${f.clover < c.price ? 'disabled' : ''}>${img(`crop_${c.id}`)}
        <span class="fm-grow"><b>${esc(c.nameKo)}</b><small>${c.days}일 · 경험치 +${c.xp}${c.yield > 1 ? ` · 한 번에 ${c.yield}개` : ''} · ${c.loves ? `${CAT_KO[c.loves]} 타입이 좋아해요 (×2)` : '누구나 잘 먹어요'}</small></span>
        <span class="fm-price">${clover()} ${c.price}</span></button>`).join('')}</div>
      <div class="pv-act"><button class="pv-btn out" data-act="close">닫기</button></div></div>`, true)
    onAct(m, { close: closeModal, seed: async (el) => { closeModal(); const c = cropOf(el.dataset.c!); await act(() => api.farm.plant(idx, c.id), `🌱 ${c.nameKo}을(를) 심었어요. 오늘 물도 줘요!`) } })
  }

  function shopPopup(): void {
    const m = modal(`<div class="pv-modal fm-modal"><h3>🏠 창고 · 농장 넓히기</h3>
      <p class="pv-mute">클로버는 농장에서만 써요. 셀이나 알과는 바꿀 수 없어요. 가진 클로버 <b>${f.clover}</b></p>
      <div class="fm-seeds">${f.upgrades.map((u) => `<button data-act="buy" data-u="${u.id}" ${!u.available || f.clover < u.price ? 'disabled' : ''}>
        <span class="fm-grow"><b>${esc(u.nameKo)}</b><small>${!u.available ? '이미 가장 커요' : u.id === 'pasture' ? `지금 ${f.pastureSlots}자리 (최대 ${f.maxPasture})` : u.id === 'plots' ? `지금 ${f.plots.length}칸 (최대 ${f.maxPlots})` : `지금 ${f.basketCap}개까지 담겨요`}</small></span>
        <span class="fm-price">${clover()} ${u.price}</span></button>`).join('')}</div>
      <p class="pv-mute" style="margin-top:10px">씨앗은 텃밭의 빈 밭을 누르면 심을 수 있어요.</p>
      <div class="pv-act"><button class="pv-btn out" data-act="close">닫기</button></div></div>`)
    onAct(m, { close: closeModal, buy: async (el) => { closeModal(); await act(() => api.farm.upgrade(el.dataset.u as 'pasture'), '🏠 농장이 넓어졌어요!') } })
  }

  function feedPopup(): void {
    const have = FOOD_ORDER.filter((k) => f.food[k])
    const m = modal(`<div class="pv-modal fm-modal"><h3>누구에게 줄까요?</h3>
      <p class="pv-mute">펫마다 하루 1번 먹어요 (하트로 주는 먹이와 같은 칸). 좋아하는 음식은 경험치 2배!</p>
      ${have.length ? `<div class="fm-feed">${pets.map((p) => `<div class="fm-fpet ${p.fedToday ? 'done' : ''}">${petImg(p.speciesId, p.form)}<b>${esc(p.nickname)}</b>
          <small>${p.fedToday ? '오늘 먹었어요' : `Lv.${p.level} · ${CAT_KO[p.type]}`}</small>
          <div class="fm-fbtns">${have.map((k) => { const c = cropOf(k), love = c.loves === p.type
            return `<button data-act="give" data-p="${p.id}" data-c="${k}" ${p.fedToday ? 'disabled' : ''} title="${esc(c.nameKo)} · 경험치 +${c.xp * (love ? 2 : 1)}" aria-label="${esc(p.nickname)}에게 ${esc(c.nameKo)} 주기">${img(`crop_${k}`)}${love ? '<i>♥</i>' : ''}</button>` }).join('')}</div></div>`).join('')}</div>`
        : '<p class="fm-empty">음식이 없어요. 텃밭에 씨앗을 심고 물을 주면 먹이가 자라요!</p>'}
      <div class="pv-act"><button class="pv-btn out" data-act="close">닫기</button></div></div>`, true)
    onAct(m, {
      close: closeModal,
      give: async (el) => {
        try {
          const r = await api.farm.feed(Number(el.dataset.p), el.dataset.c!)
          f = r.farm; pets = await api.pets(); closeModal(); draw()
          toast(`${r.loved ? '💖 좋아하는 음식이에요! ' : '😋 냠냠! '}경험치 +${r.xp}${r.levelUp ? ` · 레벨 ${r.levelUp.to}!` : ''}`)
          if (getMe()) await refreshMe()
        } catch (e) { showError(e) }
      },
    })
  }

  onAct(body, {
    collect: () => act(() => api.farm.collect(), (n) => `🍀 클로버를 모았어요! 지금 ${n.clover}개`),
    waterAll: () => act(() => api.farm.water('all'), '💧 모든 밭에 물을 줬어요'),
    rain: () => act(() => api.farm.rain(), '🌧 단비가 내려서 모든 밭이 하루 더 자랐어요!'),
    rainWhy: () => toast('오늘 스테이지 배틀을 한 번 이기면 단비를 받을 수 있어요'),
    shop: shopPopup,
    feed: feedPopup,
    addPet: addPetPopup,
    petMenu: (el) => petMenu(Number(el.dataset.id)),
    plant: (el) => plantPopup(Number(el.dataset.i)),
    plot: (el) => {
      const i = Number(el.dataset.i), p = f.plots[i]!
      if (p.ready) return act(() => api.farm.harvest(i), `🧺 ${cropOf(p.crop).nameKo}을(를) 거뒀어요!`)
      if (!p.wateredToday) return act(() => api.farm.water(i), '💧 물을 줬어요. 내일 또 와요!')
      toast('오늘은 물을 줬어요. 내일 또 물을 주면 자라요')
    },
  })
  draw()
}
