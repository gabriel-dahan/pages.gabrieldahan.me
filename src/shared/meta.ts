import type { Lang, Site } from './content.js'

/** Couleurs des pages qui n'appartiennent pas à un projet : [fond, encre] */
export const PAGE_COLORS = {
  intro: ['#9be553', '#10290d'],
  table: ['#fff0c2', '#2b1a0a'],
  journey: ['#bfe0ff', '#0b2136'],
  contact: ['#c8f0dc', '#0c2a1e'],
  hiring: ['#ffffff', '#11151f'],
  live: ['#a98bff', '#170b38'],
  shop: ['#0b5b49', '#ffffff'],
  lost: ['#ff8fb8', '#2b0a1a'],
} as const

type Page = { fr: [string, string]; en: [string, string]; colors?: readonly [string, string] }
const PAGES: Record<string, Page> = {
  '/': {
    fr: ['Gabriel Dahan : sites, apps et outils de données', "Élève ingénieur en statistique à l'ENSAI et développeur web freelance, à Rennes. Ses projets, son parcours, son contact."],
    en: ['Gabriel Dahan: websites, apps and data tools', 'Statistics engineering student at ENSAI and freelance web developer in Rennes, France. Projects, background and contact.'],
    colors: PAGE_COLORS.intro,
  },
  '/projects': { fr: ['Projets de Gabriel Dahan', "Produits, hackathons et projets d'école construits par Gabriel Dahan."], en: ['Projects by Gabriel Dahan', 'Products, hackathons and school projects built by Gabriel Dahan.'] },
  '/experience': { fr: ['Parcours de Gabriel Dahan', 'Formation, stage, hackathons et compétences.'], en: ["Gabriel Dahan's background", 'Education, internship, hackathons and skills.'], colors: PAGE_COLORS.journey },
  '/resume': { fr: ['CV de Gabriel Dahan', 'Le CV de Gabriel Dahan, en français et en anglais.'], en: ["Gabriel Dahan's resume", "Gabriel Dahan's resume, in French and English."], colors: PAGE_COLORS.journey },
  '/contact': { fr: ['Contacter Gabriel Dahan', 'Un formulaire, une adresse e-mail et des liens pour écrire à Gabriel Dahan.'], en: ['Contact Gabriel Dahan', 'A form, an email address and links to reach Gabriel Dahan.'], colors: PAGE_COLORS.contact },
  '/freelance': { fr: ['GDSolutions : des sites pour petits commerces', 'Un menu clair, des commandes rangées, des rendez-vous simples. Par Gabriel, développeur web freelance.'], en: ['GDSolutions: websites for small shops', 'A clear menu, tidy orders, easy bookings. By Gabriel, freelance web developer.'], colors: PAGE_COLORS.shop },
  '/admin': { fr: ['Administration du site', ''], en: ['Administration du site', ''], colors: PAGE_COLORS.hiring },
}

export interface Meta { title: string; description: string; image: string; found: boolean; colors: readonly [string, string] }

/** Titre, description et couleur de départ d'une page. Utilisé par le serveur et par le navigateur. */
export function pageMeta(path: string, lang: Lang, site: Site): Meta {
  const first = site.projects.find((p) => p.featured && p.visible)
  const base: readonly [string, string] = first ? [first.color, first.ink] : PAGE_COLORS.hiring
  const slug = /^\/projects\/([^/]+)$/.exec(path)?.[1]
  const project = slug ? site.projects.find((p) => p.id === slug && p.visible) : undefined
  if (project) {
    return { title: `${project.name[lang]} : ${project.tagline[lang]}`.replace(' : ', lang === 'fr' ? ' : ' : ': '), description: project.summary[lang],
      image: project.desktop || '/preview.jpg', found: true, colors: [project.color, project.ink] }
  }
  const page = PAGES[path]
  if (page) return { title: page[lang][0], description: page[lang][1], image: '/preview.jpg', found: true, colors: page.colors ?? base }
  return { title: lang === 'fr' ? 'Page introuvable' : 'Page not found', description: '', image: '/preview.jpg', found: false, colors: PAGE_COLORS.lost }
}
