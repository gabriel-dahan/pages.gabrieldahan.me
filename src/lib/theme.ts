import { luminance } from '../shared/content'

export const calm = matchMedia('(prefers-reduced-motion: reduce)')

/** Toute la page prend cette couleur. La transition vit dans style.css, sur --c et --i. */
export function paint(color: string, ink: string) {
  const root = document.documentElement
  if (root.style.getPropertyValue('--c') === color && root.style.getPropertyValue('--i') === ink) return
  root.style.setProperty('--c', color)
  root.style.setProperty('--i', ink)
  root.style.colorScheme = luminance(color) > 0.3 ? 'light' : 'dark'
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', color)
}
