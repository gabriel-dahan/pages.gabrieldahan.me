import { LINKS, type Lang, type Site } from '../shared/content.js'
import { pageMeta } from '../shared/meta.js'

const ORIGIN = 'https://pages.gabrieldahan.me'
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

export function pickLang(cookie: string | undefined, accept: string | undefined): Lang {
  if (cookie === 'fr' || cookie === 'en') return cookie
  const first = (accept ?? '').split(',').map((part) => {
    const [tag, q] = part.trim().split(';q=')
    return { tag: tag.slice(0, 2).toLowerCase(), q: q ? Number(q) : 1 }
  }).filter((x) => x.tag === 'fr' || x.tag === 'en').sort((a, b) => b.q - a.q)[0]
  return first?.tag === 'fr' ? 'fr' : 'en'
}

export function renderPage(template: string, path: string, lang: Lang, site: Site, preview: boolean): { html: string; status: number } {
  const clean = path.replace(/\/+$/, '') || '/'
  const { title, description, image, found, colors } = pageMeta(clean, lang, site)
  const url = ORIGIN + (clean === '/' ? '/' : clean)
  const noindex = preview || !found || clean === '/admin'
  const person = { '@context': 'https://schema.org', '@type': 'Person', name: 'Gabriel Dahan', url: ORIGIN,
    jobTitle: lang === 'fr' ? 'Développeur web, étudiant' : 'Web developer, student', address: { '@type': 'PostalAddress', addressLocality: 'Rennes', addressCountry: 'FR' },
    sameAs: Object.values(LINKS) }
  const head = [
    `<title>${esc(title)}</title>`,
    description && `<meta name="description" content="${esc(description)}">`,
    noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    description && `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:image" content="${esc(ORIGIN + image)}">`, `<meta property="og:url" content="${esc(url)}">`,
    '<meta property="og:type" content="website">', `<meta property="og:locale" content="${lang === 'fr' ? 'fr_FR' : 'en_GB'}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    clean === '/' && `<script type="application/ld+json">${JSON.stringify(person)}</script>`,
  ].filter(Boolean).join('\n    ')
  // Les projets masqués ne quittent pas le serveur
  const publicSite: Site = { ...site, projects: site.projects.filter((p) => p.visible), journey: site.journey.filter((e) => e.visible) }
  const data = JSON.stringify({ site: publicSite, preview }).replace(/</g, '\\u003c')
  const links = publicSite.projects.map((p) => `<p><a href="/projects/${p.id}">${esc(p.name[lang])}</a> ${esc(p.tagline[lang])}</p>`).join('')
  const html = template
    .replace('<html lang="fr">', () => `<html lang="${lang}" style="--c:${colors[0]};--i:${colors[1]}">`)
    .replace('content="#2f6680"', () => `content="${colors[0]}"`)
    .replace(/<!--head-->[\s\S]*?<!--\/head-->/, () => head)
    .replace('<!--data-->', () => `<script id="site-data" type="application/json">${data}</script>\n    <noscript><h1>${esc(title)}</h1><p>${esc(description)}</p>${links}</noscript>`)
  return { html, status: found ? 200 : 404 }
}
