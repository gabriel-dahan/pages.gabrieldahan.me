import type { Block, Entry, EntryKind, LanguageSkill, Project, ProjectKind, Settings, Shot, Site, SkillGroup, Text } from '../shared/content.js'

type Raw = Record<string, unknown>
export class ContentError extends Error {}
/** Ce qu'il reste à remplir avant de pouvoir publier. Remis à zéro à chaque appel de cleanSite. */
let missing: string[] = []

const obj = (v: unknown): Raw => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : {})
const list = (v: unknown, max: number): unknown[] => (Array.isArray(v) ? v.slice(0, max) : [])
const str = (v: unknown, max: number): string => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const text = (v: unknown, max = 200): Text => ({ fr: str(obj(v).fr, max), en: str(obj(v).en, max) })
const need = (v: Text, what: string): Text => {
  if (!v.fr || !v.en) missing.push(`${what} : il manque ${v.fr ? "l'anglais" : v.en ? 'le français' : 'le texte'}.`)
  return v
}
const oneOf = <T extends string>(v: unknown, all: readonly T[]): T => (all.includes(v as T) ? (v as T) : all[0])

function link(v: unknown, what: string): string {
  const s = str(v, 500)
  if (!s || (/^\/(?!\/)/.test(s) && !s.includes('\\'))) return s
  try {
    if (['https:', 'http:'].includes(new URL(s).protocol)) return s
  } catch { /* adresse illisible, refusée ci-dessous */ }
  throw new ContentError(`${what} : l'adresse doit commencer par https://`)
}
const image = (v: unknown, what: string): string => {
  const s = link(v, what)
  if (s && !s.startsWith('/')) throw new ContentError(`${what} : l'image doit être importée sur le site.`)
  return s
}
function color(v: unknown, what: string): string {
  const s = str(v, 7).toLowerCase()
  if (!/^#[0-9a-f]{6}$/.test(s)) throw new ContentError(`${what} : couleur invalide.`)
  return s
}
function month(v: unknown, what: string, optional = false): string {
  const s = str(v, 7)
  if (optional && !s) return ''
  if (!/^(19|20)\d\d-(0[1-9]|1[0-2])$/.test(s)) throw new ContentError(`${what} : date invalide.`)
  return s
}
function slug(v: unknown, what: string): string {
  const s = str(v, 60)
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)) throw new ContentError(`${what} : l'adresse ne peut contenir que des minuscules, des chiffres et des tirets.`)
  return s
}
function unique<T extends { id: string }>(items: T[], what: string): T[] {
  const seen = new Set<string>()
  for (const { id } of items) {
    if (seen.has(id)) throw new ContentError(`${what} : « ${id} » est utilisé deux fois.`)
    seen.add(id)
  }
  return items
}

function project(v: unknown): Project {
  const p = obj(v)
  const name = need(text(p.name, 80), 'Nom du projet')
  const what = name.fr || 'Projet sans nom'
  const featured = p.featured === true
  const out: Project = {
    id: slug(p.id, what), name,
    kind: oneOf<ProjectKind>(p.kind, ['personal', 'hackathon', 'school']),
    featured, visible: p.visible !== false,
    color: color(p.color, what), ink: color(p.ink, what),
    tagline: need(text(p.tagline, 120), `${what}, accroche`),
    summary: need(text(p.summary, 600), `${what}, résumé`),
    period: str(p.period, 40), role: text(p.role, 200),
    tech: list(p.tech, 20).map((x) => str(x, 40)).filter(Boolean),
    url: link(p.url, what), code: link(p.code, what),
    desktop: image(p.desktop, what), mobile: image(p.mobile, what),
    gallery: list(p.gallery, 12).map((g): Shot => ({ src: image(obj(g).src, what), alt: text(obj(g).alt, 240) })).filter((g) => g.src),
    blocks: list(p.blocks, 12).map((b): Block => ({ title: text(obj(b).title, 80), text: text(obj(b).text, 2000) })).filter((b) => b.text.fr || b.text.en),
  }
  if (featured && !out.desktop) missing.push(`${what} : un projet en vedette a besoin d'une capture d'ordinateur.`)
  return out
}

function entry(v: unknown): Entry {
  const e = obj(v)
  const title = need(text(e.title, 120), 'Titre du parcours')
  const start = month(e.start, title.fr)
  const end = month(e.end, title.fr, true)
  if (end && end < start) throw new ContentError(`${title.fr} : la fin est avant le début.`)
  return {
    id: slug(e.id, title.fr), kind: oneOf<EntryKind>(e.kind, ['work', 'education', 'hackathon']),
    visible: e.visible !== false, title, place: text(e.place, 120), start, end,
    detail: text(e.detail, 600), award: text(e.award, 60),
  }
}

/**
 * Ne garde que les champs connus, dans leur forme attendue.
 * Lève ContentError si une valeur est invalide ; liste dans `missing` ce qui empêche seulement de publier.
 */
export function cleanSite(input: unknown): { site: Site; missing: string[] } {
  missing = []
  const s = obj(input)
  const settings = obj(s.settings)
  const price = Number(settings.priceFrom)
  const site: Site = {
    projects: unique(list(s.projects, 100).map(project), 'Projets'),
    journey: unique(list(s.journey, 100).map(entry), 'Parcours'),
    skills: unique(list(s.skills, 12).map((g): SkillGroup => ({
      id: slug(obj(g).id, 'Compétences'), name: need(text(obj(g).name, 60), 'Compétences'),
      items: list(obj(g).items, 60).map((x) => str(x, 40)).filter(Boolean),
    })), 'Compétences'),
    languages: unique(list(s.languages, 12).map((g): LanguageSkill => ({
      id: slug(obj(g).id, 'Langues'), name: need(text(obj(g).name, 40), 'Langues'), level: need(text(obj(g).level, 40), 'Langues'),
    })), 'Langues'),
    settings: {
      bookingUrl: link(settings.bookingUrl, 'Rendez-vous'),
      priceFrom: Number.isInteger(price) && price >= 0 && price < 100000 ? price : 0,
      seeking: text(settings.seeking, 200),
    } satisfies Settings,
  }
  if (!site.projects.some((p) => p.featured && p.visible)) missing.push("L'accueil a besoin d'au moins un projet en vedette et visible.")
  return { site, missing }
}
