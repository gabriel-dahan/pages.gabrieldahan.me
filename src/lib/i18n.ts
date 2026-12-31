import { ref } from 'vue'
import type { Lang, Text } from '../shared/content'

function initial(): Lang {
  const saved = /(?:^|; )lang=(fr|en)/.exec(document.cookie)?.[1]
  if (saved) return saved as Lang
  return navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en'
}

export const lang = ref<Lang>(initial())
document.documentElement.lang = lang.value

export function toggleLang() {
  lang.value = lang.value === 'fr' ? 'en' : 'fr'
  document.documentElement.lang = lang.value
  document.cookie = `lang=${lang.value}; path=/; max-age=31536000; SameSite=Lax`
}

/** Espaces insécables avant la ponctuation double, à la française. */
const typo = (s: string) => s.replace(/ ([?!:;»€%])/g, '\u00a0$1').replace(/« /g, '«\u00a0')

/** Texte écrit dans le code : L('français', 'anglais') */
export const L = (fr: string, en: string) => (lang.value === 'fr' ? typo(fr) : en)
/** Texte venu du contenu modifiable */
export const tx = (t: Text) => L(t.fr, t.en)

export const number = (v: number, digits = 0) =>
  v.toLocaleString(lang.value === 'fr' ? 'fr-FR' : 'en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits })
export const euros = (v: number) => (lang.value === 'fr' ? `${number(v)}\u00a0€` : `€${number(v)}`)
/** « mai à août 2026 », « septembre 2023 à juin 2025 », ou un seul mois */
export function period(start: string, end: string): string {
  if (!end) return month(start)
  const from = start.slice(0, 4) === end.slice(0, 4) ? month(start).replace(/ \d{4}$/, '') : month(start)
  return `${from} ${L('à', 'to')} ${month(end)}`
}
export function month(ym: string): string {
  const [y, m] = ym.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString(lang.value === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long', year: 'numeric' })
}
