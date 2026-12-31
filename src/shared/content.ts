/** Contenu du site : tout ce que l'espace d'administration sait modifier. */
export type Lang = 'fr' | 'en'
export type Text = Record<Lang, string>
export type ProjectKind = 'personal' | 'hackathon' | 'school'
export type EntryKind = 'work' | 'education' | 'hackathon'

export interface Shot { src: string; alt: Text }
export interface Block { title: Text; text: Text }

export interface Project {
  /** Adresse de la page : /projects/<id> */
  id: string
  name: Text
  kind: ProjectKind
  featured: boolean
  visible: boolean
  color: string
  ink: string
  tagline: Text
  summary: Text
  period: string
  role: Text
  tech: string[]
  url: string
  code: string
  desktop: string
  mobile: string
  gallery: Shot[]
  blocks: Block[]
}

export interface Entry {
  id: string
  kind: EntryKind
  visible: boolean
  title: Text
  place: Text
  /** AAAA-MM */
  start: string
  /** AAAA-MM, vide pour un événement ponctuel */
  end: string
  detail: Text
  award: Text
}

export interface SkillGroup { id: string; name: Text; items: string[] }
export interface LanguageSkill { id: string; name: Text; level: Text }

export interface Settings {
  bookingUrl: string
  priceFrom: number
  seeking: Text
}

export interface Site {
  projects: Project[]
  journey: Entry[]
  skills: SkillGroup[]
  languages: LanguageSkill[]
  settings: Settings
}

export const MAIL = 'work@gabrieldahan.me'
export const LINKS = {
  github: 'https://github.com/gabriel-dahan',
  linkedin: 'https://www.linkedin.com/in/gabriel-dahan/',
  instagram: 'https://www.instagram.com/gdsolutions.web/',
} as const

/* --- Contraste, pour choisir un texte lisible sur une couleur --- */
export function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}
