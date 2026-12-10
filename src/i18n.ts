/** Korean / English switch. The choice is saved in the browser. */
export type Lang = 'ko' | 'en'

function saved(): Lang {
  try { return localStorage.getItem('lang') === 'en' ? 'en' : 'ko' } catch { return 'ko' }
}
export const lang: Lang = saved()
document.documentElement.lang = lang
// the server reads this cookie to translate database text
document.cookie = `lang=${lang}; path=/; max-age=31536000; samesite=lax`

/** Pick the text for the current language: tr('로그인', 'Log in') */
export const tr = (ko: string, en: string): string => (lang === 'en' ? en : ko)

/** English article for a word that changes: aAn('Uncommon') = 'an', aAn('Rare') = 'a'. */
export const aAn = (word: string): string => (/^[aeiou]/i.test(word) ? 'an' : 'a')

/** Label of the toggle button: shows the language you switch to. */
/** Date and number format for the current language: toLocaleString(locale) */
export const locale = lang === 'en' ? 'en-US' : 'ko-KR'
export const langLabel = lang === 'en' ? '🌐 한국어' : '🌐 English'

/** Save the other language and reload, so every screen redraws in it. */
export function toggleLang(): void {
  try { localStorage.setItem('lang', lang === 'en' ? 'ko' : 'en') } catch { return }
  location.reload()
}
