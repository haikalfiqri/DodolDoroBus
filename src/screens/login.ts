import { api } from '../api'
import { $, onAct, showError } from '../ui/dom'
import { start } from '../main'
import { tr, langLabel, toggleLang } from '../i18n'

export async function loginScreen(body: HTMLElement): Promise<void> {
  let mode: 'login' | 'register' = 'login'
  const draw = () => {
    body.innerHTML = `<div class="title-screen">
      <div class="left"><div>
        <div class="logo-big">${tr('코덱스의 시험', 'Codex\'s Trial')}<small>CODEX'S TRIAL · DOROLAND</small></div>
        <div class="title-pets">
          <div><img class="pet" src="/art/svg/pet_cat_baby.svg" alt=""></div>
          <div><img class="pet" src="/art/svg/pet_dog_baby.svg" alt=""></div>
          <div><img class="pet" src="/art/svg/pet_rabbit_baby.svg" alt=""></div>
        </div>
      </div></div>
      <div class="right"><form class="box login" id="f">
        <h3>${mode === 'login' ? tr('🔑 로그인', '🔑 Log in') : tr('✨ 새 대원 등록', '✨ New recruit sign-up')}</h3>
        <label class="lb" for="u">${tr('아이디', 'Username')}</label><input class="inp" id="u" autocomplete="username" required>
        ${mode === 'register' ? `<label class="lb" for="n">${tr('닉네임', 'Nickname')}</label><input class="inp" id="n" maxlength="12" required>` : ''}
        <label class="lb" for="p">${tr('비밀번호', 'Password')}</label><input class="inp" id="p" type="password" autocomplete="current-password" required>
        <p class="err" id="err"></p>
        <button class="btn big" style="width:100%">${mode === 'login' ? tr('입장하기 ▶', 'Enter ▶') : tr('등록하고 시작 ▶', 'Sign up and start ▶')}</button>
        <p class="center small" style="margin:10px 0 0"><a href="#" data-act="swap">${mode === 'login' ? tr('처음이에요 → 새 대원 등록', 'I\'m new → Sign up') : tr('← 로그인으로', '← Back to log in')}</a></p>
        ${mode === 'login' ? `<div class="demo-acc"><span class="small mute">${tr('데모 계정 (눌러서 바로 입장)', 'Demo accounts (tap to enter)')}</span>
          <button type="button" class="btn out sm" data-act="demo" data-u="student1" data-p="doro1234">🧒 ${tr('학생', 'Student')} student1 / doro1234</button>
          <button type="button" class="btn out sm" data-act="demo" data-u="student2" data-p="doro1234">🧒 ${tr('학생', 'Student')} student2 / doro1234</button>
          <button type="button" class="btn out sm" data-act="demo" data-u="admin" data-p="admin1234">🛠 ${tr('관리자', 'Admin')} admin / admin1234</button></div>` : ''}
      <p class="center small"><button type="button" class="btn out sm" data-act="lang">${langLabel}</button></p>
      </form></div></div>`
    $<HTMLFormElement>('#f', body).onsubmit = async (e) => {
      e.preventDefault()
      const u = $<HTMLInputElement>('#u', body).value, p = $<HTMLInputElement>('#p', body).value
      try {
        if (mode === 'login') await api.login(u, p)
        else await api.register(u, p, $<HTMLInputElement>('#n', body).value)
        await start(true)
      } catch (err) { $('#err', body).textContent = (err as Error).message }
    }
  }
  onAct(body, {
    lang: () => toggleLang(),
    swap: (_el, ev) => { ev.preventDefault(); mode = mode === 'login' ? 'register' : 'login'; draw() },
    demo: async (el) => { try { await api.login(el.dataset.u!, el.dataset.p!); await start(true) } catch (e) { showError(e) } },
  })
  draw()
}
