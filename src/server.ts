import express, { type NextFunction, type Request, type Response } from 'express'
import nodemailer from 'nodemailer'
import path from 'path'
import fs from 'fs'
import multer from 'multer'
import dotenv from 'dotenv'
import { randomBytes, randomUUID } from 'crypto'
import { fileURLToPath } from 'url'
import * as store from './db.js'
import * as feeds from './server/feeds.js'
import { cleanSite, ContentError } from './server/validate.js'
import { pickLang, renderPage } from './server/page.js'

// src/server.ts ou dist-server/server.js : la racine du projet est un niveau au-dessus
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
dotenv.config({ path: path.join(root, '.env.server') })

const DEBUG = Boolean(Number(process.env.DEBUG))
const PORT = Number(process.env.SERVER_PORT || 3000)
const dataDir = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(root, 'data')
const mediaDir = path.join(dataDir, 'media')
const dist = path.join(root, 'dist')
fs.mkdirSync(mediaDir, { recursive: true })
const db = store.initDb(dataDir)

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '1mb' }))
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'SAMEORIGIN')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  next()
})

/* --- Outils --- */

const cookies = (req: Request): Record<string, string> =>
  Object.fromEntries((req.headers.cookie ?? '').split(';').map((c) => c.trim().split('=')).filter((c) => c.length === 2) as [string, string][])

const visitor = (req: Request): string =>
  String(req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for'] || req.socket.remoteAddress || '')

/** Au plus `max` essais par visiteur sur la fenêtre, et dix fois plus au total. */
function limiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>()
  return (key: string): boolean => {
    const now = Date.now()
    for (const [k, times] of hits) {
      const left = times.filter((t) => now - t < windowMs)
      if (left.length) hits.set(k, left)
      else hits.delete(k)
    }
    const total = [...hits.values()].reduce((n, times) => n + times.length, 0)
    const mine = hits.get(key) ?? []
    if (mine.length >= max || total >= max * 10) return false
    hits.set(key, [...mine, now])
    return true
  }
}

/* --- Contact --- */

const contactAllowed = limiter(5, 60 * 60_000)
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

app.post('/api/contact', async (req, res) => {
  const field = (k: string, max: number) => (typeof req.body?.[k] === 'string' ? (req.body[k] as string).trim().slice(0, max) : '')
  const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ')
  const name = oneLine(field('name', 100))
  const email = field('email', 200)
  const subject = oneLine(field('subject', 160))
  const message = field('message', 6000)
  // Champ invisible : seuls les robots le remplissent
  if (field('website', 200)) return res.json({ success: true })
  if (!name || message.length < 10 || !/^[^@\s<>(),;:"]+@[^@\s<>(),;:"]+\.[^@\s<>(),;:"]+$/.test(email)) return res.status(400).json({ error: 'invalid' })
  if (!process.env.MAIL_USER) return res.status(503).json({ error: 'mail_not_configured' })
  if (!contactAllowed(visitor(req))) return res.status(429).json({ error: 'too_many' })
  try {
    const transport = nodemailer.createTransport({
      host: process.env.MAIL_HOST || 'pro3.mail.ovh.net',
      port: Number(process.env.MAIL_PORT || 587),
      secure: false,
      auth: process.env.MAIL_PASS ? { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS } : undefined,
    })
    await transport.sendMail({
      from: { name, address: process.env.MAIL_USER },
      to: process.env.MAIL_USER,
      replyTo: { name, address: email },
      subject: `[PAGES CONTACT] ${subject || 'Nouveau message'}`,
      text: `${name} <${email}>\n\n${message}`,
      html: `<p><strong>${escapeHtml(name)}</strong> (${escapeHtml(email)})</p><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>`,
    })
    res.json({ success: true })
  } catch (err) {
    console.error('Contact:', err)
    res.status(500).json({ error: 'failed' })
  }
})

/* --- Flux en direct --- */

for (const [name, load] of Object.entries({ weather: feeds.weather, markets: feeds.markets, cat: feeds.cat, joke: feeds.joke })) {
  app.get(`/api/toys/${name}`, async (_req, res) => {
    try {
      res.json(await load())
    } catch (err) {
      console.error(`Flux ${name}:`, err instanceof Error ? err.message : err)
      res.status(502).json({ error: 'unavailable' })
    }
  })
}

/* --- Administration --- */

const SESSION_MS = 24 * 60 * 60_000
const sessions = new Map<string, { username: string; expires: number }>()
const loginAllowed = limiter(8, 15 * 60_000)

function currentUser(req: Request): string | null {
  const id = cookies(req).session
  const session = id ? sessions.get(id) : undefined
  if (!session) return null
  if (session.expires < Date.now()) {
    sessions.delete(id)
    return null
  }
  session.expires = Date.now() + SESSION_MS
  return session.username
}

function setSession(res: Response, value: string, maxAge: number) {
  res.cookie('session', value, { httpOnly: true, sameSite: 'strict', secure: !DEBUG && process.env.INSECURE_COOKIE !== '1', path: '/', maxAge })
}

app.use('/api/admin', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store')
  if (req.path === '/login') return next()
  const user = currentUser(req)
  if (!user) return res.status(401).json({ error: 'Session expirée. Reconnecte-toi.' })
  res.locals.user = user
  next()
})

app.post('/api/admin/login', (req, res) => {
  const { username, password } = (req.body ?? {}) as Record<string, unknown>
  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password || password.length > 500)
    return res.status(400).json({ error: 'Identifiant et mot de passe requis.' })
  if (!loginAllowed(visitor(req))) return res.status(429).json({ error: 'Trop d’essais. Réessaie dans un quart d’heure.' })
  const user = store.authenticate(db, username, password)
  if (!user) return res.status(401).json({ error: 'Identifiant ou mot de passe incorrect.' })
  const id = randomBytes(32).toString('hex')
  sessions.set(id, { username: user, expires: Date.now() + SESSION_MS })
  setSession(res, id, SESSION_MS)
  res.json({ username: user })
})

app.post('/api/admin/logout', (req, res) => {
  sessions.delete(cookies(req).session)
  setSession(res, '', 0)
  res.json({ success: true })
})

const state = () => ({ ...store.getDraft(db), missing: cleanSite(store.getDraft(db).site).missing, dirty: store.isDirty(db), versions: store.listVersions(db) })

app.get('/api/admin/state', (_req, res) => { res.json({ ...state(), username: res.locals.user }) })

app.put('/api/admin/draft', (req, res) => {
  const { site, missing } = cleanSite(req.body?.site)
  const saved = store.saveDraft(db, site, Number(req.body?.rev))
  if (!saved) return res.status(409).json({ error: 'Le brouillon a changé dans un autre onglet. Recharge la page.' })
  res.json({ rev: saved.rev, updatedAt: saved.updatedAt, dirty: store.isDirty(db), missing })
})

app.post('/api/admin/publish', (req, res) => {
  const draft = store.getDraft(db)
  if (Number(req.body?.rev) !== draft.rev) return res.status(409).json({ error: 'Le brouillon a changé dans un autre onglet. Recharge la page.' })
  const { missing } = cleanSite(draft.site)
  if (missing.length) return res.status(422).json({ error: missing[0] })
  if (store.isDirty(db)) store.publish(db, res.locals.user as string)
  res.json(state())
})

app.post('/api/admin/versions/:id/restore', (req, res) => {
  if (!store.restoreVersion(db, Number(req.params.id))) return res.status(404).json({ error: 'Version introuvable.' })
  res.json(state())
})

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024, files: 1 } })

/** Le type vient du contenu du fichier, jamais de son nom. */
function imageType(b: Buffer): string | null {
  if (b.length < 12) return null
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg'
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'webp'
  return null
}

app.post('/api/admin/images', upload.single('image'), async (req, res) => {
  const type = req.file && imageType(req.file.buffer)
  if (!req.file || !type) return res.status(400).json({ error: 'Choisis une image JPG, PNG ou WebP.' })
  const name = `${randomUUID()}.${type}`
  await fs.promises.writeFile(path.join(mediaDir, name), req.file.buffer)
  res.json({ src: `/media/${name}` })
})

app.use('/media', express.static(mediaDir, { immutable: true, maxAge: '365d', index: false }))
app.get('/api/site', (_req, res) => {
  const site = store.getPublished(db)
  res.json({ site: { ...site, projects: site.projects.filter((p) => p.visible), journey: site.journey.filter((e) => e.visible) }, preview: false })
})
app.use('/api', (_req, res) => { res.status(404).json({ error: 'not_found' }) })

/* --- Pages --- */

app.get(['/private', '/private/*rest'], (_req, res) => { res.redirect(301, '/admin') })
app.get('/photography', (_req, res) => { res.redirect(301, '/') })

if (!DEBUG) {
  app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '365d', index: false }))
  app.use('/fonts', express.static(path.join(dist, 'fonts'), { maxAge: '30d', index: false }))
  app.use(express.static(dist, { maxAge: '1h', index: false }))
  app.get(/.*/, (req, res) => {
    // Un fichier absent reste un 404, il ne devient pas une page
    if (/\.[a-z0-9]{2,5}$/i.test(req.path)) return res.status(404).type('text').send('Not found')
    // Relu à chaque fois : un nouveau build change le nom des fichiers sans redémarrer le serveur
    const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
    const preview = 'preview' in req.query && currentUser(req) !== null
    const site = preview ? store.getDraft(db).site : store.getPublished(db)
    const { html, status } = renderPage(template, req.path, pickLang(cookies(req).lang, req.headers['accept-language']), site, preview)
    res.status(status).set({ 'Cache-Control': 'private, no-cache', Vary: 'Accept-Language, Cookie' }).type('html').send(html)
  })
}

app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) return next(err)
  if (err instanceof ContentError) return res.status(422).json({ error: err.message })
  if (err instanceof multer.MulterError) return res.status(400).json({ error: 'Image trop lourde : 10 Mo au maximum.' })
  const status = (err as { status?: number })?.status
  if (status && status < 500) return res.status(status).json({ error: 'Requête invalide.' })
  console.error(err)
  res.status(500).json({ error: 'Erreur du serveur.' })
})

app.listen(PORT, () => console.log(`Pages : http://localhost:${PORT} (${DEBUG ? 'développement' : 'production'})`))
