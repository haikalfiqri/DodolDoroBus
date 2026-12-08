import { tr, lang } from '../i18n'
import { api } from '../api'
import type { Pet } from '../types'
import { $, esc, onAct, splash, talk } from '../ui/dom'
import { eggSprite, MOOD_COL, MOOD_KO, petImg } from '../ui/sprites'
import { getMe, go } from '../main'
import dialogue from '../../content/dialogue/ch1.json'

const EN: Record<string, { text: string; button?: string }> = {
  letter: { text: 'To new recruit {player}.\nAnomalies are appearing all over DOROLAND.\nNaty is waiting for you in the plaza. Try to pass my trial.\n— Codex', button: 'Accept invitation' },
  egg: { text: "Hi, I'm Naty! Codex left this egg for you. Tap it three times!" },
  egg_tap: { text: 'Just a bit more! ({taps} / 3)' },
  hatched: { text: "Wow, it hatched! From today it's your partner." },
  name: { text: 'Will you give it a name? (up to 8 characters)', button: 'Use this name' },
  mood: { text: '{pet}\'s collar color shows its mood! Green means "Curious".\nFeeding turns it sky blue, and going hungry for long turns it purple. It never gets sick or loses levels, though.\nNow let\'s go calm the anomalies Codex sent!', button: 'Open Chapter 1 map' },
}
const line = (step: string) => {
  const l = dialogue.onboarding.find((l) => l.step === step)!
  return lang === 'en' ? { ...l, ...EN[step] } : l
}

/** Codex's letter -> Naty's starter egg (tap 3x) -> hatch -> name -> mood colours -> map */
export async function onboardingScreen(body: HTMLElement): Promise<void> {
  const me = getMe()!
  let step = 0, taps = 0
  let pet: Pet | null = null
  const fill = (t: string) => t.replaceAll('{player}', me.nickname).replaceAll('{pet}', pet?.nickname ?? '').replaceAll('{taps}', String(taps))

  const draw = () => {
    let h = ''
    if (step === 0) {
      h = `<div class="letter"><div class="seal">${tr('DOROLAND · 입단 초대장', 'DOROLAND · Invitation')}</div><h2>${tr(`신입 대원 ${esc(me.nickname)}에게`, `To new recruit ${esc(me.nickname)}`)}</h2>
        <p>${esc(fill(line('letter').text))}</p><button class="btn big" style="width:100%" data-act="next">${line('letter').button} ▶</button></div>`
    } else if (step === 1) {
      h = `<p class="small">${tr('1 / 3 · 광장의 스타터 알', '1 / 3 · The starter egg in the plaza')}</p>
        <button class="egg-tap" id="egg" data-act="tap" aria-label="${tr('알 두드리기', 'Tap the egg')}">${eggSprite('common')}</button>
        ${talk('naty', taps === 0 ? line('egg').text : fill(line('egg_tap').text))}`
    } else if (step === 2 && pet) {
      h = `<p class="small">${tr('2 / 3 · 이름 짓기', '2 / 3 · Name your pet')}</p><div class="hatch-pet">${petImg(pet.speciesId, 'baby')}</div>
        ${talk('naty', line('hatched').text + '\n' + line('name').text)}
        <form class="row" id="nf" style="width:100%;justify-content:center"><input class="inp" id="nm" maxlength="8" value="${esc(pet.nickname)}" style="max-width:220px">
        <button class="btn">${line('name').button} ▶</button></form>`
    } else if (step === 3 && pet) {
      h = `<p class="small">${tr('3 / 3 · 네이티의 안내', '3 / 3 · Naty\'s guide')}</p><div class="hatch-pet" style="width:150px;height:150px">${petImg(pet.speciesId, 'baby')}</div>
        ${talk('naty', fill(line('mood').text))}
        <div class="moods">${Object.keys(MOOD_COL).map((m) => `<span class="mood"><i style="background:${MOOD_COL[m]}"></i>${MOOD_KO[m]}</span>`).join('')}</div>
        <button class="btn big gold" data-act="done">${line('mood').button} ▶</button>`
    }
    body.innerHTML = `<div class="ob"><div class="ob-inner">${h}</div></div>`
    const f = body.querySelector<HTMLFormElement>('#nf')
    if (f) f.onsubmit = async (e) => {
      e.preventDefault()
      const n = $<HTMLInputElement>('#nm', body).value.trim()
      if (n && pet && n !== pet.nickname) pet = await api.renamePet(pet.id, n)
      step = 3; draw()
    }
  }
  onAct(body, {
    next: () => { step = 1; draw() },
    tap: async () => {
      if (taps >= 3) return
      taps++
      if (taps < 3) { draw(); $('#egg', body).classList.add('shake'); return }
      const res = await api.onboarding('')   // server picks dog / cat / rabbit and saves the pet
      pet = res.pet
      await splash(body.firstElementChild as HTMLElement, tr('짠!', 'Ta-da!'), tr(`${pet.nickname}이(가) 태어났어요`, `${pet.nickname} has hatched!`), 1300)
      step = 2; draw()
    },
    done: () => go('map'),
  })
  draw()
}
