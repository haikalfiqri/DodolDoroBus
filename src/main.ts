import './styles.css'
import './theme.css'
import { api, ApiError, writes } from './api'
import type { Me } from './types'
import { esc, onAct, showError, toast } from './ui/dom'
import { MOOD_COL, petImg } from './ui/sprites'
import { sfx } from './ui/sound'
import { tr, langLabel, toggleLang } from './i18n'
import { loginScreen } from './screens/login'
import { onboardingScreen } from './screens/onboarding'
import { hubScreen } from './screens/hub'
import { mapScreen } from './screens/map'
import { battleScreen } from './screens/battle'
import { roomScreen } from './screens/room'
import { bagScreen } from './screens/bag'
import { farmScreen } from './screens/farm'
import { mailScreen, shopScreen, reportScreen } from './screens/economy'
import { adminScreen } from './screens/admin'
import { battleRoomScreen } from './screens/battleroom'
import { gameTabs, lockReason, questPopup, type Tab } from './ui/gamePanels'

/** A screen draws into `body` (the area under the top bar). */
export type Screen = (body: HTMLElement, params: Record<string, string>) => Promise<void> | void
/** fixed: the page fills the window under the top bar and never scrolls (long content uses tabs inside it). */
const SCREENS: Record<string, { fn: Screen; bar: boolean; flush?: boolean; fixed?: boolean }> = {
  login: { fn: loginScreen, bar: false, flush: true },
  onboarding: { fn: onboardingScreen, bar: false, flush: true },
  hub: { fn: hubScreen, bar: true, flush: true },
  map: { fn: mapScreen, bar: true, flush: true, fixed: true },
  battle: { fn: battleScreen, bar: false, flush: true },
  room: { fn: roomScreen, bar: true },
  bag: { fn: bagScreen, bar: true },
  farm: { fn: farmScreen, bar: true, flush: true, fixed: true },
  mail: { fn: mailScreen, bar: true },
  shop: { fn: shopScreen, bar: true },
  report: { fn: reportScreen, bar: true },
  admin: { fn: adminScreen, bar: true, fixed: true },
  battleroom: { fn: battleRoomScreen, bar: true },
}

/** Title band shown above a page (prototype layout). Screens without one draw their own top. */
const BAND: Record<string, [string, string]> = {
  mail: [tr('우편함', 'Mailbox'), tr('코덱스의 시험 보상은 모두 우편함으로 와요. 받기를 누르면 셀이 들어와요.', 'All Codex\'s Trial rewards arrive in your mailbox. Press Claim to get your cells.')],
  report: [tr('보이드 리포트', 'Void\'s Report'), tr('이번 주 DIMC 분야별 정답률을 지난주와 비교해요.', 'Compare this week\'s DIMC accuracy by category with last week.')],
  battleroom: [tr('배틀룸', 'Battle Room'), tr('주간 시험과 친구 기록 도전. 같은 시간에 접속하지 않아도 돼요.', 'Weekly Trial and friends\' records. No need to be online at the same time.')],
}
/** Screens that show the game tab bar under the DOROBUS header. */
const GAME_TABS: Record<string, Tab> = { map: 'map', farm: 'farm', room: 'room', bag: 'bag', shop: 'shop', report: 'report', battleroom: 'battleroom', mail: 'mail' }
let chapterProgress = tr('1장 · 0 / 7', 'Ch.1 · 0 / 7')
/** hub/map call this so the tab bar can show "2장 · x / 7" */
export function setChapterProgress(n: number, ch = 1, total = 7): void {
  chapterProgress = tr(`${ch}장 · ${n} / ${total}`, `Ch.${ch} · ${n} / ${total}`)
  const t = document.querySelector('.pv-ttl small'); if (t) t.textContent = chapterProgress
}

let me: Me | null = null
export const getMe = () => me
/** writes.n when the cached profile was fetched; if nothing was changed since, the cache is still right */
let meAt = -1
let meTime = 0   // when it was fetched (ms)
export async function refreshMe(): Promise<Me> { const w = writes.n; me = await api.me(); meAt = w; meTime = Date.now(); drawBar(); return me }

const app = document.getElementById('app')!
app.innerHTML = '<div class="frame"><div id="bar"></div><div id="band"></div><div class="body" id="body"></div></div>'
const frame = app.firstElementChild as HTMLElement
const bar = document.getElementById('bar')!
const band = document.getElementById('band')!
const body = document.getElementById('body')!
let current = ''

const LOGO = '<svg viewBox="0 0 30 20" aria-hidden="true"><path d="M0 0h11v4.5H4.5v3.3H11v4.4H4.5v3.3H11V20H0z" fill="#3b82f6"/><path d="M13.5 0h6.5c5.6 0 9 4.4 9 10s-3.4 10-9 10h-6.5z" fill="#2563eb"/><path d="M18 4.5v11h2c2.7 0 4.5-2.2 4.5-5.5S22.7 4.5 20 4.5z" fill="#fff"/></svg>'
const NAV = [tr('대시보드', 'Dashboard'), tr('내 수업', 'My Classes'), tr('도로톡', 'DoroTalk'), tr('공작소', 'Workshop'), tr('미니게임', 'Mini Games'), tr('공지', 'Notices')]

function drawBar(): void {
  const s = SCREENS[current]
  if (!s?.bar || !me) { bar.innerHTML = ''; band.innerHTML = ''; return }
  const p = me.partner
  const student = me.role === 'STUDENT'
  const face = p ? petImg(p.speciesId, p.form) : '<span>👤</span>'
  const badge = (n: number) => (n ? `<u>${n}</u>` : '')
  const tab = GAME_TABS[current]
  bar.innerHTML = `<header class="site"><div class="wrap"><div class="site-row">
    <button class="logo" data-act="home">${LOGO}DOROBUS${student ? '' : `<span class="adm">${tr('관리자', 'Admin')}</span>`}</button>
    <div class="site-right">
    ${student ? `<span class="cellchip" title="${tr('셀: 우편 보상으로 받고 상점에서 써요', 'Cells: earned from mail rewards, spent in the shop')}"><i></i><b>${me.cells}</b></span>
    <span class="heartchip" title="${tr('하트: 문제를 맞히면 받고, 펫 먹이를 줄 때 써요', 'Hearts: earned by answering correctly, used to feed pets')}">❤<b>${me.hearts}</b></span>
    <button class="tb-icon" data-act="mail" aria-label="${tr('우편함', 'Mailbox')}">✉${badge(me.unclaimedMail)}</button>` : ''}
    <div class="profile">
      <button class="avatar" data-act="profile" aria-label="${tr('프로필 메뉴', 'Profile menu')}" aria-haspopup="menu"><span class="face">${face}</span><span class="nick">${esc(me.nickname)}</span> ⌄</button>
      <div class="pmenu" role="menu" hidden>
        <div class="pm-head"><div class="face big">${face}</div><div><b>${esc(me.nickname)}</b>
          ${p ? `<div class="small"><i class="mood-dot" style="background:${MOOD_COL[p.mood]}"></i>${esc(p.nickname)} · Lv.${p.level}</div>` : ''}</div></div>
        ${student ? `<button role="menuitem" data-act="map">🗺 ${tr('코덱스의 시험', 'Codex\'s Trial')}</button>
        <button role="menuitem" data-act="room" ${me.unlocked.myRoom ? '' : 'disabled'}>📖 ${tr('도감', 'Collection')}</button>
        <button role="menuitem" data-act="bag">🎒 ${tr('가방', 'Bag')}</button>
        <button role="menuitem" data-act="mail">✉ ${tr('우편함', 'Mailbox')} ${me.unclaimedMail ? `<span class="pm-badge">${me.unclaimedMail}</span>` : ''}</button>
        <button role="menuitem" data-act="shop" ${me.unlocked.shop ? '' : 'disabled'}>🛍 ${tr('상점', 'Shop')}</button>
        <button role="menuitem" data-act="report">📊 ${tr('리포트', 'Report')}</button>` : `<button role="menuitem" data-act="home">🛠 ${tr('관리자 페이지', 'Admin page')}</button>`}
        <button role="menuitem" data-act="sound">${sfx.on ? tr('🔊 소리 끄기', '🔊 Sound off') : tr('🔇 소리 켜기', '🔇 Sound on')}</button>
        <button role="menuitem" data-act="lang">${langLabel}</button>
        <hr><button role="menuitem" class="danger" data-act="logout">${tr('로그아웃', 'Log out')}</button>
      </div>
    </div></div></div>
    ${student && !tab ? `<nav class="site-nav">${NAV.map((n) => `<a class="${n === NAV[4] ? 'on' : ''}" data-act="${n === NAV[4] ? 'home' : 'dorobus'}">${n}</a>`).join('')}</nav>` : ''}</div></header>
    ${student && tab ? gameTabs(me, tab, chapterProgress) : ''}`
  const b = BAND[current]
  band.innerHTML = b ? `<div class="band"><div class="wrap"><h1>${b[0]}</h1><p>${b[1]}</p></div></div>` : ''
}
function closeMenu(): void {
  bar.querySelector('.pmenu')?.setAttribute('hidden', '')
  bar.querySelector('.avatar')?.setAttribute('aria-expanded', 'false')
}
onAct(bar, {
  home: () => go(me?.role === 'ADMIN' ? 'admin' : 'hub'),
  dorobus: () => toast(tr('DOROBUS의 다른 메뉴예요 (이 프로젝트에서는 미니게임만 만들어요)', 'This is another DOROBUS menu (this project only builds the mini game)')),
  map: () => go('map'),
  tab: async (el) => {
    if (el.dataset.why) { toast(el.dataset.why); return }
    const to = el.dataset.to as Tab
    if (to === 'quests') { questPopup(await api.quests(), () => go(current)); return }
    go(to)
  },
  mail: () => go('mail'),
  room: () => go('room'),
  bag: () => go('bag'),
  farm: () => go('farm'),
  shop: () => go('shop'),
  report: () => go('report'),
  sound: () => { sfx.toggle(); drawBar() },
  lang: () => toggleLang(),
  profile: (el) => {
    const open = bar.querySelector('.pmenu')?.toggleAttribute('hidden') === false
    el.setAttribute('aria-expanded', String(open))
  },
  logout: async () => { await api.logout(); me = null; go('login') },
})
// close the profile menu on any click outside it, or Esc
document.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('.profile')) closeMenu() })
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu() })

/** button sounds for the whole app: locked → "locked", tab bars → "tab", any other button → a tiny click.
    The sound toggle and the battle panel (answers have their own sounds) are skipped here. */
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('button, .mp-node, .pv-gtab')
  if (!b || b.matches('[data-act="sound"]') || b.closest('.bottom')) return
  if (b.matches('.lock, [data-why], :disabled') || b.closest('.lock')) sfx.locked()
  else if (b.matches('.pv-gtab, .mp-chtab, [role="tab"]')) sfx.tab()
  else sfx.click()
}, true)

export async function go(name: string, params: Record<string, string> = {}): Promise<void> {
  const s = SCREENS[name] ?? SCREENS.hub
  current = name
  if (name !== 'battle') sfx.music(null)
  location.hash = name === 'login' ? '' : name
  body.className = 'body' + (s.flush ? ' flush' : '') + (BAND[name] ? ' banded' : '')
  frame.classList.toggle('full', !s.bar)   // battle, login, onboarding keep the full-window game look
  frame.classList.toggle('fixed', !!s.fixed)
  body.innerHTML = `<div class="empty">${tr('불러오는 중…', 'Loading…')}</div>`
  body.onclick = null
  document.getElementById('modal')?.remove()
  try {
    // the profile is only re-loaded before the screen when something changed (a battle, a purchase, …).
    // Otherwise the screen starts at once and the header catches up in the background.
    if (name === 'login') drawBar()
    else if (!me || meAt !== writes.n) await refreshMe()
    else { drawBar(); if (Date.now() - meTime > 3000) void refreshMe().catch(() => undefined) }
    body.innerHTML = ''
    // a locked area opened from the address bar or a saved link: explain how to open it instead of showing an error
    const why = me?.role === 'STUDENT' ? lockReason(me, name) : null
    if (why) { lockedScreen(why); return }
    await s.fn(body, params)
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) { me = null; current = 'login'; drawBar(); body.className = 'body flush'; body.innerHTML = ''; await loginScreen(body); return }
    showError(e)
    body.innerHTML = `<div class="empty"><p>${esc((e as Error).message)}</p><button class="btn" onclick="location.reload()">${tr('다시 시도', 'Try again')}</button></div>`
  }
}

function lockedScreen(why: string): void {
  body.innerHTML = `<div class="empty locked-area"><div class="lock-ic">🔒</div><p><b>${tr('아직 열리지 않았어요', 'Not unlocked yet')}</b></p>
    <p>${esc(why)}</p><button class="btn" data-act="toMap">🗺 ${tr('지도로 가기', 'Go to the map')}</button></div>`
  body.onclick = (e) => { if ((e.target as HTMLElement).closest('[data-act="toMap"]')) go('map') }
}

/** Decide the first screen: login, onboarding, admin or hub. */
export async function start(justLoggedIn = false): Promise<void> {
  try {
    // ask first, so a signed-out visitor doesn't get a 401 error in the browser console (not needed right after logging in)
    if (!justLoggedIn && !(await api.session()).loggedIn) return go('login')
    const w = writes.n
    me = await api.me()
    meAt = w; meTime = Date.now()
  } catch {
    return go('login')
  }
  if (me.role === 'ADMIN') return go('admin')
  if (!me.onboarded) return go('onboarding')
  const h = location.hash.slice(1)
  return go(h && SCREENS[h] && !['login', 'onboarding', 'battle'].includes(h) ? h : 'hub')
}
// browser back/forward and typed #hash links
window.addEventListener('hashchange', () => {
  const h = location.hash.slice(1)
  if (me && h && h !== current && SCREENS[h] && !['login', 'onboarding', 'battle'].includes(h)) void go(h)
})
void start()
