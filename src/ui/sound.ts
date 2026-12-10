/** Chiptune sound effects and battle music, all made with WebAudio (no audio files).
 *  One switch for everything: off by default (classroom), remembered in localStorage.
 *  Music starts only after a click (browsers require it) and dips under jingles.
 *  Sound designs: see the "사운드 초안" draft page. */
let ctx: AudioContext | null = null
let master: GainNode | null = null
let music: GainNode | null = null
let noiseBuf: AudioBuffer | null = null
let on = (() => { try { return localStorage.getItem('ct-sound') === '1' } catch { return false } })()

const MUSIC_VOL = 0.5
const PACE = 1.1   // keep in step with PACE in battleFx.ts

function ac(): AudioContext | null {
  if (!on) return null
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain(); master.gain.value = 0.7; master.connect(ctx.destination)
    music = ctx.createGain(); music.gain.value = MUSIC_VOL; music.connect(master)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** one note. `to` slides the pitch; `out` = which bus (effects by default) */
function tone(freq: number, dur = 0.1, type: OscillatorType = 'square', at = 0, vol = 0.05, to?: number, out?: GainNode): void {
  const c = ac(); if (!c || !master) return
  const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain()
  o.type = type; o.frequency.setValueAtTime(freq, t)
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(out ?? master); o.start(t); o.stop(t + dur + 0.02)
}
/** a burst of filtered noise (whooshes, hits, drums) */
function noise(dur = 0.1, at = 0, vol = 0.06, type: BiquadFilterType = 'bandpass', freq = 1500, to?: number, q = 1, out?: GainNode): void {
  const c = ac(); if (!c || !master) return
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate)
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
  s.buffer = noiseBuf; f.type = type; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur); f.Q.value = q
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  s.connect(f).connect(g).connect(out ?? master); s.start(t); s.stop(t + dur + 0.02)
}
/** note name → Hz ('A4' = 440, 'C#6', 'Bb1') */
function hz(n: string): number {
  const m = n.match(/^([A-G])(#|b)?(\d)$/)!
  const k = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1] as 'C'] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0)
  return 440 * 2 ** ((k + 12 * (Number(m[3]) + 1) - 69) / 12)
}
/** lower the music for a jingle */
function duck(sec: number): void {
  if (!ctx || !music) return
  const t = ctx.currentTime
  music.gain.cancelScheduledValues(t); music.gain.setValueAtTime(music.gain.value, t)
  music.gain.linearRampToValueAtTime(0.12, t + 0.08); music.gain.linearRampToValueAtTime(MUSIC_VOL, t + sec)
}

/* ---------- battle music: a small 16th-note step sequencer, 4 bars looping ---------- */
type Song = { bpm: number; chords: string[][]; lead: [number, string, number][][]; bass: number[]; kick: number[]; snare: number[]; hat: number; bassType: OscillatorType }
const SONGS: Record<'normal' | 'boss', Song> = {
  normal: { bpm: 132, chords: [['A2', 'A3', 'C4', 'E4'], ['F2', 'F3', 'A3', 'C4'], ['C3', 'C4', 'E4', 'G4'], ['G2', 'G3', 'B3', 'D4']],
    lead: [[[0, 'E5', 2], [2, 'A5', 2], [4, 'C6', 3], [8, 'B5', 2], [10, 'A5', 2], [12, 'E5', 4]], [[0, 'F5', 2], [2, 'A5', 2], [4, 'C6', 3], [8, 'A5', 2], [10, 'G5', 2], [12, 'F5', 4]],
      [[0, 'E5', 2], [2, 'G5', 2], [4, 'C6', 2], [6, 'D6', 2], [8, 'E6', 3], [12, 'D6', 2], [14, 'C6', 2]], [[0, 'B5', 3], [4, 'G5', 2], [6, 'A5', 2], [8, 'B5', 4], [12, 'D6', 2], [14, 'B5', 2]]],
    bass: [0, 4, 8, 10, 12], kick: [0, 8], snare: [4, 12], hat: 2, bassType: 'triangle' },
  boss: { bpm: 150, chords: [['D2', 'D4', 'F4', 'A4'], ['Bb1', 'Bb3', 'D4', 'F4'], ['C2', 'C4', 'E4', 'G4'], ['A1', 'A3', 'C#4', 'E4']],
    lead: [[[0, 'D5', 1], [2, 'D5', 1], [3, 'F5', 1], [4, 'A5', 2], [6, 'G5', 1], [7, 'F5', 1], [8, 'E5', 2], [10, 'F5', 2], [12, 'D5', 4]],
      [[0, 'D5', 1], [2, 'D5', 1], [3, 'F5', 1], [4, 'Bb5', 2], [6, 'A5', 1], [7, 'G5', 1], [8, 'F5', 2], [10, 'G5', 2], [12, 'A5', 4]],
      [[0, 'E5', 1], [2, 'E5', 1], [3, 'G5', 1], [4, 'C6', 2], [6, 'Bb5', 1], [7, 'A5', 1], [8, 'G5', 2], [10, 'A5', 2], [12, 'Bb5', 4]],
      [[0, 'A5', 2], [2, 'C#6', 2], [4, 'E6', 2], [6, 'C#6', 2], [8, 'A5', 2], [10, 'G5', 2], [12, 'E5', 2], [14, 'C#5', 2]]],
    bass: [0, 2, 4, 6, 8, 10, 12, 14], kick: [0, 4, 8, 12], snare: [4, 12], hat: 1, bassType: 'sawtooth' },
}
let wanted: 'normal' | 'boss' | null = null   // the track the current screen asked for
let playing: 'normal' | 'boss' | null = null
let step = 0, nextT = 0, seq: ReturnType<typeof setInterval> | null = null
function playStep(s: number, t: number): void {
  const S = SONGS[playing!], bar = Math.floor(s / 16) % 4, st = s % 16, sl = 60 / S.bpm / 4, ch = S.chords[bar], at = t - ctx!.currentTime
  if (S.bass.includes(st)) tone(hz(ch[0]) * (st % 8 === 4 && playing === 'normal' ? 1.5 : 1), sl * (playing === 'boss' ? 1.6 : 3), S.bassType, at, playing === 'boss' ? 0.05 : 0.09, undefined, music!)
  tone(hz(ch[1 + (st % 3)]) * 2, sl * 0.9, 'square', at, 0.012, undefined, music!)
  for (const [p, n, l] of S.lead[bar]) if (p === st) tone(hz(n), sl * l * 0.92, 'square', at, 0.03, undefined, music!)
  if (S.kick.includes(st)) tone(150, 0.12, 'sine', at, 0.18, 40, music!)
  if (S.snare.includes(st)) noise(0.12, at, 0.07, 'bandpass', 1800, undefined, 0.8, music!)
  if (st % S.hat === 0) noise(0.03, at, 0.025, 'highpass', 7000, undefined, 1, music!)
}
function startMusic(): void {
  stopMusic()
  const c = ac(); if (!c || !wanted) return
  playing = wanted; step = 0; nextT = c.currentTime + 0.1
  seq = setInterval(() => {
    if (!ctx || !playing) return
    while (nextT < ctx.currentTime + 0.12) { playStep(step, nextT); nextT += 60 / SONGS[playing].bpm / 4; step = (step + 1) % 64 }
  }, 25)
}
function stopMusic(): void { if (seq) clearInterval(seq); seq = null; playing = null }

export const sfx = {
  get on() { return on },
  toggle() {
    on = !on
    try { localStorage.setItem('ct-sound', on ? '1' : '0') } catch { /* ignore */ }
    if (on) { tone(523, 0.06, 'square', 0, 0.04); tone(1047, 0.1, 'square', 0.06, 0.04); if (wanted) startMusic() }
    else stopMusic()
  },
  /** battle music: 'normal', 'boss', or null to stop (leaving the battle) */
  music(track: 'normal' | 'boss' | null) { wanted = track; if (!track) stopMusic(); else if (on && playing !== track) startMusic() },

  /* battle moments (called from battleFx.ts at the matching animation beat) */
  charge: () => { tone(220, 0.38 * PACE, 'square', 0, 0.035, 660); tone(110, 0.38 * PACE, 'triangle', 0, 0.05, 220) },
  throw: () => { noise(0.22, 0, 0.09, 'bandpass', 600, 3200, 1.4); tone(520, 0.12, 'square', 0.02, 0.03, 1040) },
  hit: () => { tone(160, 0.16, 'square', 0, 0.07, 55); noise(0.14, 0, 0.14, 'lowpass', 2400, 300); tone(120, 0.14, 'triangle', 0, 0.12) },
  miss: () => { noise(0.45, 0, 0.05, 'highpass', 3000, 600); tone(420, 0.4, 'square', 0, 0.03, 140) },
  happy: () => { tone(784, 0.07, 'square', 0, 0.03); tone(1175, 0.1, 'square', 0.08, 0.03) },
  dodge: () => { noise(0.26, 0, 0.08, 'bandpass', 2600, 500, 1.2); tone(660, 0.06, 'square', 0.05, 0.03); tone(990, 0.08, 'square', 0.12, 0.03) },
  land: () => { tone(180, 0.09, 'triangle', 0, 0.09, 80); noise(0.05, 0, 0.05, 'lowpass', 900) },
  hurt: () => { tone(330, 0.22, 'sawtooth', 0, 0.05, 110); noise(0.12, 0, 0.08, 'bandpass', 900, 400); tone(247, 0.1, 'square', 0.2, 0.025) },
  shake: () => { [0, 0.07, 0.14].forEach((d, i) => tone(300 + i * 40, 0.05, 'triangle', d, 0.04)) },
  ko: () => { [1047, 1319, 1568, 2093, 2637].forEach((f, i) => tone(f, 0.09, 'square', i * 0.06, 0.035)); tone(1200, 0.5, 'triangle', 0.32, 0.03, 300) },

  /* battle flow */
  round: () => { noise(0.08, 0, 0.08, 'bandpass', 1800); tone(523, 0.1, 'square', 0, 0.05); tone(784, 0.22, 'square', 0.11, 0.05); tone(262, 0.3, 'triangle', 0.11, 0.07) },
  lastRound: () => { duck(0.9); tone(1319, 0.12, 'square', 0, 0.05); tone(1047, 0.12, 'square', 0.14, 0.05); tone(784, 0.3, 'square', 0.28, 0.05); tone(196, 0.4, 'triangle', 0.28, 0.08) },
  /** the timer's last 5 seconds: n = seconds left (5…1), rising pitch */
  count: (n: number) => { tone(880 + (5 - n) * 110, 0.06, 'square', 0, 0.045); noise(0.03, 0, 0.03, 'highpass', 6000) },
  timeUp: () => tone(1760, 0.25, 'square', 0, 0.05),
  warn: () => { for (let i = 0; i < 3; i++) { tone(988, 0.09, 'square', i * 0.2, 0.04); tone(740, 0.09, 'square', i * 0.2 + 0.1, 0.04) } },
  good: () => { tone(784, 0.07, 'square', 0, 0.05); tone(1047, 0.07, 'square', 0.07, 0.05); tone(1568, 0.16, 'square', 0.14, 0.05) },
  bad: () => { tone(311, 0.12, 'square', 0, 0.045); tone(233, 0.22, 'square', 0.12, 0.045, 200) },
  hint: () => { [1568, 1319, 1047].forEach((f, i) => tone(f, 0.06, 'triangle', i * 0.05, 0.05)); noise(0.15, 0.12, 0.04, 'highpass', 5000) },
  go: () => { tone(523, 0.08); tone(784, 0.1, 'square', 0.08) },
  tick: () => tone(880, 0.04),

  /* result screen */
  win: () => {
    duck(1.6)
    ;([['C5', 0, 0.12], ['E5', 0.12, 0.12], ['G5', 0.24, 0.12], ['C6', 0.36, 0.3], ['G5', 0.72, 0.12], ['C6', 0.84, 0.5]] as [string, number, number][]).forEach(([n, t, d]) => tone(hz(n), d, 'square', t, 0.05))
    ;([['C3', 0], ['G3', 0.36], ['C3', 0.72]] as [string, number][]).forEach(([n, t]) => tone(hz(n), 0.3, 'triangle', t, 0.08))
    ;[0, 0.36, 0.72].forEach((t) => noise(0.06, t, 0.05, 'bandpass', 1800))
  },
  /** sad fall, a pause, then a hopeful lift (timed with "다시 해 보자!") */
  lose: () => {
    duck(3.4)
    ;([['E4', 0], ['D4', 0.32], ['C4', 0.64]] as [string, number][]).forEach(([n, t]) => tone(hz(n), 0.38, 'triangle', t, 0.08))
    tone(hz('C3'), 0.9, 'triangle', 0.64, 0.06)
    ;([['C5', 2.4], ['E5', 2.55], ['G5', 2.7]] as [string, number][]).forEach(([n, t]) => tone(hz(n), 0.14, 'square', t, 0.04))
    tone(hz('C6'), 0.35, 'square', 2.85, 0.045)
  },

  /* rewards */
  egg: () => {
    duck(2.3)
    ;[0, 0.55, 1.0].forEach((t, i) => { noise(0.05, t, 0.12, 'highpass', 2500 + i * 800); tone(1400 + i * 300, 0.03, 'square', t, 0.03) })
    noise(0.18, 1.45, 0.12, 'lowpass', 3000, 400); tone(523, 0.08, 'square', 1.5, 0.05)
    ;[659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.12, 'square', 1.6 + i * 0.08, 0.045)); tone(hz('C3'), 0.5, 'triangle', 1.6, 0.07)
  },
  level: () => {
    duck(1.1)
    ;['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'].forEach((n, i) => tone(hz(n), 0.06, 'square', i * 0.045, 0.04))
    ;['C5', 'E5', 'G5', 'C6'].forEach((n) => tone(hz(n), 0.45, 'square', 0.4, 0.025)); tone(hz('C3'), 0.45, 'triangle', 0.4, 0.07)
  },
  coin: () => { tone(988, 0.07, 'square', 0, 0.05); tone(1319, 0.3, 'square', 0.07, 0.05) },
  buy: () => { noise(0.06, 0, 0.08, 'highpass', 4000); tone(1319, 0.08, 'square', 0.04, 0.045); tone(1760, 0.25, 'square', 0.12, 0.045); noise(0.2, 0.12, 0.03, 'highpass', 7000) },

  /* buttons */
  click: () => tone(1200, 0.025, 'square', 0, 0.03),
  tab: () => { tone(660, 0.03, 'square', 0, 0.03); tone(880, 0.04, 'square', 0.03, 0.03) },
  locked: () => { tone(196, 0.08, 'square', 0, 0.045); tone(185, 0.14, 'square', 0.09, 0.045) },
}
