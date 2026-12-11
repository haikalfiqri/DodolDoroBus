import '../proto.css'
import { api } from '../api'
import { esc, onAct, toast } from '../ui/dom'
import { anomalySprite, petImg, MOOD_COL } from '../ui/sprites'
import { getMe, go, setChapterProgress } from '../main'
import { stageBg } from '../ui/stageBg'
import { tr } from '../i18n'

/**
 * Home = DOROBUS's 미니게임 tab, with 코덱스의 시험 as the featured card (prototype screen 1).
 * The other cards stand for games DOROBUS already has.
 */
export async function hubScreen(body: HTMLElement): Promise<void> {
  const me = getMe()!
  // chapters and every chapter's stage list load together (one round trip instead of two in a row)
  const [chapters, ...lists] = await Promise.all([api.chapters(), ...[1, 2, 3, 4, 5].map((n) => api.stages(n).catch(() => null))])
  // the chapter the student is on: the first open one that is not finished (or the last open one)
  const ch1 = chapters.find((c) => !c.locked && c.cleared < c.total) ?? [...chapters].reverse().find((c) => !c.locked) ?? chapters[0]
  const stages = lists[ch1.id - 1] ?? (await api.stages(ch1.id))
  const p = me.partner!
  setChapterProgress(ch1.cleared, ch1.id, ch1.total)
  const next = stages.find((s) => !s.locked && !s.firstCleared) ?? null
  const shown = next ?? stages[stages.length - 1]
  let filter = 'all'

  const draw = () => {
    const show = (k: string) => filter === 'all' || filter === k
    body.innerHTML = `<div class="pv mg">
    <div class="band"><div class="wrap"><h1>${tr('미니게임', 'Mini Games')}</h1><p>${tr('짧고 재미있는 게임으로 실력을 키워보세요.', 'Build your skills with short, fun games.')}</p></div></div>
    <div class="wrap mg-page">
      <div class="mg-tools"><div class="pv-chips">${[['all', tr('전체', 'All')], ['story', tr('스토리', 'Story')], ['typing', tr('타자', 'Typing')]].map(([k, ko]) => `<button class="${filter === k ? 'on' : ''}" data-act="filter" data-k="${k}">${ko}</button>`).join('')}</div>
        <label class="mg-search"><input placeholder="${tr('게임 검색', 'Search games')}" aria-label="${tr('게임 검색', 'Search games')}"><span>🔍</span></label></div>
      <div class="mg-grid">
      ${show('story') ? `<article class="mg-card feat">
        <div class="mg-thumb" id="heroBg"><span class="mg-new">NEW</span>
          <div class="mg-pet pv-halo" style="--mc:${MOOD_COL[p.mood] ?? '#86EFAC'}">${petImg(p.speciesId, p.form)}</div>
          <div class="mg-vs">VS</div><div class="mg-an ${shown.isBoss ? 'boss' : ''}">${anomalySprite(shown.id, shown.isBoss)}</div></div>
        <div class="mg-meta"><b>${tr('스토리 배틀', 'Story Battle')}</b> | ${tr(`${ch1.id}장`, `Ch.${ch1.id}`)} ${esc(ch1.nameKo)} | ${tr('약 3분', 'about 3 min')}</div>
        <h3>${tr('코덱스의 시험', 'Codex\'s Trial')}</h3>
        <p>${tr('도로랜드 신입사원이 되어, 나의 펫과 함께 코덱스의 시험을 풀어나가요. 알을 모아 펫을 키워요!', 'Join DOROLAND as a new recruit and take on Codex\'s trials with your pet. Collect eggs and raise pets!')}</p>
        <div class="mg-foot"><span>${tr(`${ch1.id}장`, `Ch.${ch1.id}`)} ${ch1.cleared} / ${ch1.total} · ${esc(p.nickname)} Lv.${p.level}</span>${me.today.firstClearBonusAvailable ? `<span class="pv-bonus">${tr('🎁 오늘 첫 클리어 +5셀', '🎁 Today\'s first clear +5 cells')}</span>` : `<span class="pv-bonus off">${tr('오늘 보너스 받음', 'Today\'s bonus claimed')}</span>`}</div>
        <button class="pv-btn w" data-act="play">${ch1.cleared ? tr('이어하기', 'Continue') : tr('시작하기', 'Start')}${next ? ` · ${esc(next.nameKo)}` : ''}</button></article>` : ''}
      ${show('typing') ? `<article class="mg-card">
        <div class="mg-thumb ph"><span class="mg-ev">${tr('🏆 이벤트', '🏆 Event')}</span>[ ${tr('DOROBUS 썸네일', 'DOROBUS thumbnail')} ]</div>
        <div class="mg-meta"><b>${tr('타자', 'Typing')}</b> | ${tr('쉬움', 'Easy')} | ${tr('60초', '60 sec')}</div><h3>${tr('리코의 타자 연습', 'Rico\'s Typing Practice')}</h3>
        <div class="mg-event"><b>${tr('🏆 도로버스 타자왕 대회', '🏆 DOROBUS Typing Championship')}</b><div class="pv-kv"><span>${tr('산성비 보통 · 한글', 'Acid Rain Normal · Korean')}</span><span>${tr('종료까지', 'Ends in')} <b>${tr('11시간', '11 hours')}</b></span></div><div class="pv-kv"><span>${tr('내 순위', 'My rank')}</span><b>${tr('기록 없음', 'No record')}</b></div></div>
        <button class="pv-btn w" data-act="other">${tr('플레이하기', 'Play')}</button></article>` : ''}
      </div>
      <p class="pv-mute mg-note">${tr('코덱스의 시험은 DOROBUS 미니게임 탭에 들어가는 새 게임이에요. 다른 카드는 DOROBUS에 이미 있는 게임 자리예요.', 'Codex\'s Trial is a new game for the DOROBUS Mini Games tab. The other cards stand for games DOROBUS already has.')}</p>
    </div></div>`
    void stageBg(shown.id).then((u) => { const el = body.querySelector<HTMLElement>('#heroBg'); if (u && el) { el.style.backgroundImage = `url("${u}")`; el.classList.add('img') } })
  }
  draw()
  onAct(body, {
    play: () => (next ? go('map', { stage: next.id }) : go('map')),
    other: () => toast(tr('DOROBUS에 이미 있는 게임이에요 (이 프로젝트에서는 생략)', 'This game already exists on DOROBUS (not part of this project)')),
    filter: (el) => { filter = el.dataset.k!; draw() },
  })
}
