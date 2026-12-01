import '../proto.css'
import { api } from '../api'
import { esc, onAct, toast } from '../ui/dom'
import { anomalySprite, petImg, MOOD_COL } from '../ui/sprites'
import { getMe, go, setChapterProgress } from '../main'
import { stageBg } from '../ui/stageBg'

/**
 * Home = DOROBUS's 미니게임 tab, with 코덱스의 시험 as the featured card (prototype screen 1).
 * The other cards stand for games DOROBUS already has.
 */
export async function hubScreen(body: HTMLElement): Promise<void> {
  const me = getMe()!
  const chapters = await api.chapters()
  // the chapter the student is on: the first open one that is not finished (or the last open one)
  const ch1 = chapters.find((c) => !c.locked && c.cleared < c.total) ?? [...chapters].reverse().find((c) => !c.locked) ?? chapters[0]
  const stages = await api.stages(ch1.id)
  const p = me.partner!
  setChapterProgress(ch1.cleared, ch1.id, ch1.total)
  const next = stages.find((s) => !s.locked && !s.firstCleared) ?? null
  const shown = next ?? stages[stages.length - 1]
  let filter = 'all'

  const draw = () => {
    const show = (k: string) => filter === 'all' || filter === k
    body.innerHTML = `<div class="pv mg">
    <div class="band"><div class="wrap"><h1>미니게임</h1><p>짧고 재미있는 게임으로 실력을 키워보세요.</p></div></div>
    <div class="wrap mg-page">
      <div class="mg-tools"><div class="pv-chips">${[['all', '전체'], ['story', '스토리'], ['typing', '타자']].map(([k, ko]) => `<button class="${filter === k ? 'on' : ''}" data-act="filter" data-k="${k}">${ko}</button>`).join('')}</div>
        <label class="mg-search"><input placeholder="게임 검색" aria-label="게임 검색"><span>🔍</span></label></div>
      <div class="mg-grid">
      ${show('story') ? `<article class="mg-card feat">
        <div class="mg-thumb" id="heroBg"><span class="mg-new">NEW</span>
          <div class="mg-pet pv-halo" style="--mc:${MOOD_COL[p.mood] ?? '#86EFAC'}">${petImg(p.speciesId, p.form)}</div>
          <div class="mg-vs">VS</div><div class="mg-an ${shown.isBoss ? 'boss' : ''}">${anomalySprite(shown.id, shown.isBoss)}</div></div>
        <div class="mg-meta"><b>스토리 배틀</b> | ${ch1.id}장 ${esc(ch1.nameKo)} | 약 3분</div>
        <h3>코덱스의 시험</h3>
        <p>도로랜드 신입사원이 되어, 나의 펫과 함께 코덱스의 시험을 풀어나가요. 알을 모아 펫을 키워요!</p>
        <div class="mg-foot"><span>${ch1.id}장 ${ch1.cleared} / ${ch1.total} · ${esc(p.nickname)} Lv.${p.level}</span>${me.today.firstClearBonusAvailable ? '<span class="pv-bonus">🎁 오늘 첫 클리어 +5셀</span>' : '<span class="pv-bonus off">오늘 보너스 받음</span>'}</div>
        <button class="pv-btn w" data-act="play">${ch1.cleared ? '이어하기' : '시작하기'}${next ? ` · ${esc(next.nameKo)}` : ''}</button></article>` : ''}
      ${show('typing') ? `<article class="mg-card">
        <div class="mg-thumb ph"><span class="mg-ev">🏆 이벤트</span>[ DOROBUS 썸네일 ]</div>
        <div class="mg-meta"><b>타자</b> | 쉬움 | 60초</div><h3>리코의 타자 연습</h3>
        <div class="mg-event"><b>🏆 도로버스 타자왕 대회</b><div class="pv-kv"><span>산성비 보통 · 한글</span><span>종료까지 <b>11시간</b></span></div><div class="pv-kv"><span>내 순위</span><b>기록 없음</b></div></div>
        <button class="pv-btn w" data-act="other">플레이하기</button></article>` : ''}
      </div>
      <p class="pv-mute mg-note">코덱스의 시험은 DOROBUS 미니게임 탭에 들어가는 새 게임이에요. 다른 카드는 DOROBUS에 이미 있는 게임 자리예요.</p>
    </div></div>`
    void stageBg(shown.id).then((u) => { const el = body.querySelector<HTMLElement>('#heroBg'); if (u && el) { el.style.backgroundImage = `url("${u}")`; el.classList.add('img') } })
  }
  draw()
  onAct(body, {
    play: () => (next ? go('map', { stage: next.id }) : go('map')),
    other: () => toast('DOROBUS에 이미 있는 게임이에요 (이 프로젝트에서는 생략)'),
    filter: (el) => { filter = el.dataset.k!; draw() },
  })
}
