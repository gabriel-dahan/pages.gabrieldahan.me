import Database from 'better-sqlite3'
import fs from 'fs'
import path from 'path'
import { randomBytes, scryptSync, timingSafeEqual } from 'crypto'

export type ProjectRow = {
  id: number
  title: string
  banner: string
  description: string
  themes: string
  link: string
  github_link: string | null
  category: 'personal' | 'academic'
  sort_order: number
  featured: number
  hackathon: number
}

export type Project = {
  id: number
  title: string
  banner: string
  description: string
  themes: string[]
  link: string
  githubLink: string | null
  category: 'personal' | 'academic'
  sortOrder: number
  featured: boolean
  hackathon: boolean
}

export type PrivateFileRow = {
  id: number
  storage_path: string
  owner: string
  virtual_path: string
  name: string
  size: number
  alias: string | null
  description: string | null
  updated_at: string
}

export type CommentRow = {
  id: number
  author: string
  message: string
  created_at: string
  approved: number
  approved_at: string | null
  approved_by: string | null
}

export type UserRow = {
  id: number
  username: string
  password_hash: string
  created_at: string
}

export type PhotographyCategoryRow = {
  id: number
  name: string
  slug: string
  sort_order: number
  created_at: string
}

export type PhotographyImageRow = {
  id: number
  category_id: number
  name: string
  filename: string
  size: number
  camera: string | null
  iso: number | null
  obturation: string | null
  captured_at: string | null
  sort_order: number
  created_at: string
}

export type PhotographyImage = {
  id: number
  categoryId: number
  categoryName: string
  categorySlug: string
  name: string
  size: number
  path: string
  camera: string | null
  iso: number | null
  obturation: string | null
  timestamp: string | null
  sortOrder: number
  createdAt: string
}

export type PhotographyCategory = {
  id: number
  name: string
  slug: string
  sortOrder: number
  createdAt: string
  imageCount: number
}

function hashPassword(password: string): string {
  const salt = randomBytes(16)
  const hash = scryptSync(password, salt, 64)
  return `${salt.toString('hex')}:${hash.toString('hex')}`
}

function verifyPassword(password: string, stored: string): boolean {
  const [saltHex, hashHex] = stored.split(':')
  if (!saltHex || !hashHex) return false
  try {
    const hash = scryptSync(password, Buffer.from(saltHex, 'hex'), 64)
    const expected = Buffer.from(hashHex, 'hex')
    if (hash.length !== expected.length) return false
    return timingSafeEqual(hash, expected)
  } catch {
    return false
  }
}

// Single source of truth for the projects table: synced (by title) at every start.
const PROJECTS: Omit<ProjectRow, 'id'>[] = [
  {
    title: "Lumy",
    banner: '',
    description: "AI agent any school can install, bringing all its services into one conversation: tool-calling sub-agents, answers with cited sources (RAG), and user confirmation before every action. Built in a team of five, 2nd place at Night Shift (ENSAI × EjC). Being considered for adoption by ENSAI.",
    themes: JSON.stringify(['Python', 'FastAPI', 'VueJS', 'Go', 'Docker', 'LLMs']),
    link: "https://lumy.help/",
    github_link: null,
    category: 'personal',
    sort_order: 1,
    featured: 1,
    hackathon: 1,
  },
  {
    title: "Studasso",
    banner: '',
    description: "Multi-tenant white-label SaaS for student-association governance: configurable roles, event approvals, budgets and forms.",
    themes: JSON.stringify(['VueJS', 'TypeScript', 'Remult', 'Express', 'PostgreSQL']),
    link: "https://studasso.fr/home",
    github_link: null,
    category: 'personal',
    sort_order: 2,
    featured: 1,
    hackathon: 0,
  },
  {
    title: "COMX",
    banner: '',
    description: "Full-stack platform to publish and read digital comics (manga, webtoons, BD...), with an immersive reader and a creator studio.",
    themes: JSON.stringify(['VueJS', 'TypeScript', 'Express', 'PostgreSQL']),
    link: "https://comx.click/",
    github_link: null,
    category: 'personal',
    sort_order: 3,
    featured: 1,
    hackathon: 0,
  },
  {
    title: "VaderMap",
    banner: '',
    description: "An open-source mapping system featuring Invader's artworks.",
    themes: JSON.stringify(['Python', 'Flask']),
    link: "https://vadermap.gabrieldahan.me",
    github_link: "https://github.com/gabriel-dahan/vadermap.git",
    category: 'personal',
    sort_order: 4,
    featured: 1,
    hackathon: 0,
  },
  {
    title: "BloomScape",
    banner: '',
    description: "[UNDER DEV] BloomScape is a web-based, persistent multiplayer game. It features a complex closed economy where players trade flowers and use sap as a virtual currency.",
    themes: JSON.stringify(['VueJS', 'TypeScript', 'three.js']),
    link: "",
    github_link: "https://github.com/gabriel-dahan/bloomscape",
    category: 'personal',
    sort_order: 5,
    featured: 1,
    hackathon: 0,
  },
  {
    title: "Contextify",
    banner: '',
    description: "A way to easily share your project tree and content with LLMs using a single Markdown file !",
    themes: JSON.stringify(['Python', 'LLMs']),
    link: "",
    github_link: "https://github.com/gabriel-dahan/prompt-contextify",
    category: 'personal',
    sort_order: 6,
    featured: 1,
    hackathon: 0,
  },
  {
    title: "FreeSnore",
    banner: '',
    description: "Privacy-first sleep and snore tracker that runs entirely on your own hardware (e.g. a Raspberry Pi): it records only above a volume threshold and serves a local dashboard. No cloud, no account.",
    themes: JSON.stringify(['Python', 'NumPy', 'Flask', 'SQLite']),
    link: "",
    github_link: null,
    category: 'personal',
    sort_order: 7,
    featured: 0,
    hackathon: 0,
  },
  {
    title: "Pages",
    banner: '',
    description: "My personal website, portfolio and blog.",
    themes: JSON.stringify(['VueJS', 'TypeScript']),
    link: "https://gabrieldahan.me/",
    github_link: "https://github.com/gabriel-dahan/pages.gabrieldahan.me.git",
    category: 'personal',
    sort_order: 8,
    featured: 0,
    hackathon: 0,
  },
  {
    title: "European AI Championship",
    banner: '',
    description: "Trustworthy ML in a team, at the Paris stage of the Meta × CISPA hackathon. Best public scores: 0.787 mIoU on image watermark localization, 0.85 on LLM equality testing, 0.470 on machine unlearning (ViT).",
    themes: JSON.stringify(['Python', 'PyTorch', 'Computer Vision', 'LLMs']),
    link: "",
    github_link: null,
    category: 'personal',
    sort_order: 9,
    featured: 0,
    hackathon: 1,
  },
  {
    title: "Jefe",
    banner: '',
    description: "Gamified cooking app: take on a cooking challenge, snap your dish, earn XP and keep your streak alive with friends. Started at Build Challenge 2 (Apple × MWM × Unaite × Cmd+F).",
    themes: JSON.stringify(['Swift', 'SwiftUI', 'Supabase']),
    link: "https://jefe.casa",
    github_link: null,
    category: 'personal',
    sort_order: 10,
    featured: 0,
    hackathon: 1,
  },
  {
    title: "Degree Days (DJU)",
    banner: '',
    description: "Heating and cooling degree days anywhere in France, from Météo-France station records: a data pipeline into PostgreSQL and a REST API to query a GPS point, a department, a region or a custom zone. Second-year team project at ENSAI.",
    themes: JSON.stringify(['Python', 'FastAPI', 'PostgreSQL', 'Open Data']),
    link: "",
    github_link: "https://github.com/gabriel-dahan/ensai-it-project-2a-team12",
    category: 'academic',
    sort_order: 1,
    featured: 0,
    hackathon: 0,
  },
  {
    title: 'SPORTIX',
    banner: '',
    description: 'Data Processing/Analysis app for sports - academic project at ENSAI (report in french).',
    themes: JSON.stringify(['Python', 'OOP', 'Quarto', 'Pandas', 'ORM']),
    link: '/files/academic_projects/data_processing_project.pdf',
    github_link: 'https://github.com/gabriel-dahan/sportix-project',
    category: 'academic',
    sort_order: 2,
    featured: 0,
    hackathon: 0,
  },
  {
    title: 'Economics Project at ENSAI',
    banner: '',
    description: 'First-year economics project at ENSAI (in french). Theme: "Skills Obsolescence and Employment"',
    themes: JSON.stringify(['Economics', 'LaTeX', 'Quarto']),
    link: '/files/academic_projects/economics_project.pdf',
    github_link: 'https://github.com/gabriel-dahan/projet-economie-1A-ENSAI',
    category: 'academic',
    sort_order: 3,
    featured: 0,
    hackathon: 0,
  },
  {
    title: 'Statistics Project at ENSAI',
    banner: '',
    description: 'First-year statistics project at ENSAI (in french). Theme: "Technologies and educational performance"',
    themes: JSON.stringify(['R', 'Quarto', 'LaTeX', 'Stats', 'Data Science']),
    link: '/files/academic_projects/stats_project_first_year.pdf',
    github_link: 'https://github.com/gabriel-dahan/projet-statistique-1A-ENSAI',
    category: 'academic',
    sort_order: 4,
    featured: 0,
    hackathon: 0,
  },
  {
    title: 'TIPE',
    banner: '',
    description: 'In french prepa, "TIPE" is a Two-Year research project on a specific theme (here "Transition, transformation, conversion"). My project was about [Terrain generation using Heightmaps] and various algorithms to generate heightmaps. If interested, click on the GitHub icon and/or the link to access the presentation (french).',
    themes: JSON.stringify(['Python', 'OCaml', 'Heightmaps', 'Perlin']),
    link: '/files/academic_projects/tipe_presentation.pdf',
    github_link: 'https://github.com/gabriel-dahan/heightmapper',
    category: 'academic',
    sort_order: 5,
    featured: 0,
    hackathon: 0,
  },
]

function mapProject(row: ProjectRow): Project {
  let themes: string[] = []
  try {
    themes = JSON.parse(row.themes)
  } catch {
    themes = []
  }
  return {
    id: row.id,
    title: row.title,
    banner: row.banner,
    description: row.description,
    themes,
    link: row.link,
    githubLink: row.github_link,
    category: row.category,
    sortOrder: row.sort_order,
    featured: Boolean(row.featured),
    hackathon: Boolean(row.hackathon),
  }
}

function ensureProjectsHackathonColumn(db: Database.Database) {
  const cols = db.prepare(`PRAGMA table_info(projects)`).all() as { name: string }[]
  if (!cols.some((c) => c.name === 'hackathon')) {
    db.exec(`ALTER TABLE projects ADD COLUMN hackathon INTEGER NOT NULL DEFAULT 0`)
  }
}

function syncProjects(db: Database.Database) {
  const find = db.prepare(`SELECT id FROM projects WHERE title = ? COLLATE NOCASE`)
  const update = db.prepare(`
    UPDATE projects SET
      banner = @banner,
      description = @description,
      themes = @themes,
      link = @link,
      github_link = @github_link,
      category = @category,
      sort_order = @sort_order,
      featured = @featured,
      hackathon = @hackathon
    WHERE id = @id
  `)
  const insert = db.prepare(`
    INSERT INTO projects (title, banner, description, themes, link, github_link, category, sort_order, featured, hackathon)
    VALUES (@title, @banner, @description, @themes, @link, @github_link, @category, @sort_order, @featured, @hackathon)
  `)

  db.transaction(() => {
    for (const project of PROJECTS) {
      const existing = find.get(project.title) as { id: number } | undefined
      if (existing) {
        const { title: _title, ...fields } = project
        update.run({ ...fields, id: existing.id })
      } else {
        insert.run(project)
      }
    }
  })()
}

export function initDb(projectRoot: string): Database.Database {
  const dataDir = path.join(projectRoot, 'data')
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
  }

  const dbPath = path.join(dataDir, 'pages.sqlite')
  const db = new Database(dbPath)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')

  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      banner TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL,
      themes TEXT NOT NULL DEFAULT '[]',
      link TEXT NOT NULL DEFAULT '',
      github_link TEXT,
      category TEXT NOT NULL CHECK(category IN ('personal', 'academic')),
      sort_order INTEGER NOT NULL DEFAULT 0,
      featured INTEGER NOT NULL DEFAULT 0,
      hackathon INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS private_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      storage_path TEXT NOT NULL UNIQUE,
      owner TEXT NOT NULL,
      virtual_path TEXT NOT NULL,
      name TEXT NOT NULL,
      size INTEGER NOT NULL DEFAULT 0,
      alias TEXT,
      description TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      approved INTEGER NOT NULL DEFAULT 0,
      approved_at TEXT,
      approved_by TEXT
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS photography_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE COLLATE NOCASE,
      slug TEXT NOT NULL UNIQUE COLLATE NOCASE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS photography_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      filename TEXT NOT NULL UNIQUE,
      size INTEGER NOT NULL DEFAULT 0,
      camera TEXT,
      iso INTEGER,
      obturation TEXT,
      captured_at TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES photography_categories(id) ON DELETE CASCADE
    );
  `)

  ensureProjectsHackathonColumn(db)

  syncProjects(db)

  const existingGab = db.prepare('SELECT id FROM users WHERE username = ? COLLATE NOCASE').get('gab')
  if (!existingGab) {
    // Bootstrap only when missing; password comes from env so it is never committed in source.
    const seedPassword = process.env.SEED_ADMIN_PASSWORD
    if (seedPassword) {
      db.prepare(
        `INSERT INTO users (username, password_hash) VALUES (?, ?)`,
      ).run('gab', hashPassword(seedPassword))
    }
  }

  return db
}

export function authenticateUser(
  db: Database.Database,
  username: string,
  password: string,
): UserRow | null {
  const user = db.prepare(
    `SELECT * FROM users WHERE username = ? COLLATE NOCASE`,
  ).get(username.trim()) as UserRow | undefined
  if (!user) return null
  if (!verifyPassword(password, user.password_hash)) return null
  return user
}

export function listProjects(db: Database.Database, featuredOnly = false): Project[] {
  const sql = featuredOnly
    ? `SELECT * FROM projects WHERE featured = 1
       ORDER BY sort_order ASC, id ASC`
    : `SELECT * FROM projects
       ORDER BY CASE WHEN hackathon = 1 THEN 1 WHEN category = 'personal' THEN 0 ELSE 2 END,
                sort_order ASC, id ASC`
  const rows = db.prepare(sql).all() as ProjectRow[]
  return rows.map(mapProject)
}

export function listApprovedComments(db: Database.Database): CommentRow[] {
  return db.prepare(
    `SELECT * FROM comments WHERE approved = 1 ORDER BY created_at DESC, id DESC`,
  ).all() as CommentRow[]
}

export function listPendingComments(db: Database.Database): CommentRow[] {
  return db.prepare(
    `SELECT * FROM comments WHERE approved = 0 ORDER BY created_at ASC, id ASC`,
  ).all() as CommentRow[]
}

export function createComment(
  db: Database.Database,
  author: string,
  message: string,
): CommentRow {
  const result = db.prepare(
    `INSERT INTO comments (author, message) VALUES (?, ?)`,
  ).run(author, message)
  return db.prepare('SELECT * FROM comments WHERE id = ?').get(result.lastInsertRowid) as CommentRow
}

export function approveComment(
  db: Database.Database,
  id: number,
  approvedBy: string,
): CommentRow | null {
  const existing = db.prepare('SELECT * FROM comments WHERE id = ?').get(id) as CommentRow | undefined
  if (!existing) return null
  db.prepare(
    `UPDATE comments SET approved = 1, approved_at = datetime('now'), approved_by = ? WHERE id = ?`,
  ).run(approvedBy, id)
  return db.prepare('SELECT * FROM comments WHERE id = ?').get(id) as CommentRow
}

export function rejectComment(db: Database.Database, id: number): boolean {
  const result = db.prepare('DELETE FROM comments WHERE id = ?').run(id)
  return result.changes > 0
}

export function updatePrivateFileMeta(
  db: Database.Database,
  storagePath: string,
  alias: string | null,
  description: string | null,
): PrivateFileRow | null {
  const existing = db.prepare('SELECT * FROM private_files WHERE storage_path = ?').get(storagePath) as PrivateFileRow | undefined
  if (!existing) return null
  db.prepare(
    `UPDATE private_files SET alias = ?, description = ?, updated_at = datetime('now') WHERE storage_path = ?`,
  ).run(alias, description, storagePath)
  return db.prepare('SELECT * FROM private_files WHERE storage_path = ?').get(storagePath) as PrivateFileRow
}

export function listPrivateFilesForUser(db: Database.Database, username: string): PrivateFileRow[] {
  return db.prepare(
    `SELECT * FROM private_files WHERE owner = 'global' OR owner = ? ORDER BY storage_path ASC`,
  ).all(username) as PrivateFileRow[]
}

type DiskFile = {
  storagePath: string
  owner: string
  virtualPath: string
  name: string
  size: number
  sidecarAlias?: string
  sidecarDescription?: string
}

function readSidecar(dir: string, filename: string): { alias?: string; description?: string } | undefined {
  const metaPath = path.join(dir, `_${filename}.json`)
  if (!fs.existsSync(metaPath)) return undefined
  try {
    return JSON.parse(fs.readFileSync(metaPath, 'utf8'))
  } catch (e) {
    console.error(`Failed to parse metadata for ${filename}`, e)
    return undefined
  }
}

function walkPrivateDir(
  dir: string,
  owner: string,
  storagePrefix: string,
  virtualPrefix: string,
  out: DiskFile[],
) {
  if (!fs.existsSync(dir)) return
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const entry of entries) {
    if (entry.isDirectory()) {
      const nextStorage = storagePrefix ? `${storagePrefix}/${entry.name}` : entry.name
      const nextVirtual = virtualPrefix ? `${virtualPrefix}/${entry.name}` : entry.name
      walkPrivateDir(path.join(dir, entry.name), owner, nextStorage, nextVirtual, out)
    } else if (entry.isFile()) {
      if (entry.name.startsWith('_') && entry.name.endsWith('.json')) continue
      const storagePath = storagePrefix ? `${storagePrefix}/${entry.name}` : entry.name
      const virtualPath = virtualPrefix ? `${virtualPrefix}/${entry.name}` : entry.name
      const size = fs.statSync(path.join(dir, entry.name)).size
      const sidecar = readSidecar(dir, entry.name)
      out.push({
        storagePath,
        owner,
        virtualPath,
        name: entry.name,
        size,
        sidecarAlias: sidecar?.alias,
        sidecarDescription: sidecar?.description,
      })
    }
  }
}

/** Sync disk files into private_files; preserve existing DB alias/description. */
export function syncPrivateFiles(db: Database.Database, projectRoot: string) {
  const baseDir = path.join(projectRoot, 'private_files')
  const found: DiskFile[] = []

  const globalDir = path.join(baseDir, 'global')
  walkPrivateDir(globalDir, 'global', 'global', '', found)

  if (fs.existsSync(baseDir)) {
    for (const entry of fs.readdirSync(baseDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name === 'global') continue
      walkPrivateDir(
        path.join(baseDir, entry.name),
        entry.name,
        entry.name,
        '',
        found,
      )
    }
  }

  const upsert = db.prepare(`
    INSERT INTO private_files (storage_path, owner, virtual_path, name, size, alias, description, updated_at)
    VALUES (@storage_path, @owner, @virtual_path, @name, @size, @alias, @description, datetime('now'))
    ON CONFLICT(storage_path) DO UPDATE SET
      owner = excluded.owner,
      virtual_path = excluded.virtual_path,
      name = excluded.name,
      size = excluded.size,
      alias = CASE
        WHEN private_files.alias IS NOT NULL AND private_files.alias != '' THEN private_files.alias
        ELSE COALESCE(excluded.alias, private_files.alias)
      END,
      description = CASE
        WHEN private_files.description IS NOT NULL AND private_files.description != '' THEN private_files.description
        ELSE COALESCE(excluded.description, private_files.description)
      END,
      updated_at = datetime('now')
  `)

  const run = db.transaction((files: DiskFile[]) => {
    const seen = new Set<string>()
    for (const f of files) {
      seen.add(f.storagePath)
      upsert.run({
        storage_path: f.storagePath,
        owner: f.owner,
        virtual_path: f.virtualPath,
        name: f.name,
        size: f.size,
        alias: f.sidecarAlias ?? null,
        description: f.sidecarDescription ?? null,
      })
    }

    const existing = db.prepare('SELECT storage_path FROM private_files').all() as { storage_path: string }[]
    const del = db.prepare('DELETE FROM private_files WHERE storage_path = ?')
    for (const row of existing) {
      if (!seen.has(row.storage_path)) del.run(row.storage_path)
    }
  })

  run(found)
}

function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'category'
}

function mapPhotographyCategory(
  row: PhotographyCategoryRow,
  imageCount = 0,
): PhotographyCategory {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    imageCount,
  }
}

function mapPhotographyImage(
  row: PhotographyImageRow & {
    category_name?: string
    category_slug?: string
  },
): PhotographyImage {
  return {
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.category_name || '',
    categorySlug: row.category_slug || '',
    name: row.name,
    size: row.size,
    path: `/api/photography/images/${row.id}/file`,
    camera: row.camera,
    iso: row.iso,
    obturation: row.obturation,
    timestamp: row.captured_at,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
  }
}

export function listPhotographyCategories(db: Database.Database): PhotographyCategory[] {
  const rows = db.prepare(`
    SELECT c.*,
      (SELECT COUNT(*) FROM photography_images i WHERE i.category_id = c.id) AS image_count
    FROM photography_categories c
    ORDER BY c.sort_order ASC, c.name COLLATE NOCASE ASC, c.id ASC
  `).all() as (PhotographyCategoryRow & { image_count: number })[]

  return rows.map((row) => mapPhotographyCategory(row, row.image_count))
}

export function getPhotographyCategoryById(
  db: Database.Database,
  id: number,
): PhotographyCategoryRow | null {
  return (db.prepare('SELECT * FROM photography_categories WHERE id = ?').get(id) as PhotographyCategoryRow | undefined) ?? null
}

export function getPhotographyCategoryBySlug(
  db: Database.Database,
  slug: string,
): PhotographyCategoryRow | null {
  return (db.prepare('SELECT * FROM photography_categories WHERE slug = ? COLLATE NOCASE').get(slug) as PhotographyCategoryRow | undefined) ?? null
}

export function createPhotographyCategory(
  db: Database.Database,
  name: string,
  slug?: string,
): PhotographyCategory {
  const trimmed = name.trim()
  let baseSlug = slugify(slug?.trim() || trimmed)
  let candidate = baseSlug
  let n = 2
  while (getPhotographyCategoryBySlug(db, candidate)) {
    candidate = `${baseSlug}-${n}`
    n += 1
  }

  const maxSort = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM photography_categories').get() as { m: number }
  const result = db.prepare(
    `INSERT INTO photography_categories (name, slug, sort_order) VALUES (?, ?, ?)`,
  ).run(trimmed, candidate, maxSort.m + 1)

  const row = db.prepare('SELECT * FROM photography_categories WHERE id = ?').get(result.lastInsertRowid) as PhotographyCategoryRow
  return mapPhotographyCategory(row, 0)
}

export function deletePhotographyCategory(db: Database.Database, id: number): boolean {
  const result = db.prepare('DELETE FROM photography_categories WHERE id = ?').run(id)
  return result.changes > 0
}

export function listPhotographyImages(
  db: Database.Database,
  categorySlug?: string | null,
): PhotographyImage[] {
  const sql = categorySlug
    ? `SELECT i.*, c.name AS category_name, c.slug AS category_slug
       FROM photography_images i
       JOIN photography_categories c ON c.id = i.category_id
       WHERE c.slug = ? COLLATE NOCASE
       ORDER BY i.sort_order ASC, i.created_at DESC, i.id DESC`
    : `SELECT i.*, c.name AS category_name, c.slug AS category_slug
       FROM photography_images i
       JOIN photography_categories c ON c.id = i.category_id
       ORDER BY i.sort_order ASC, i.created_at DESC, i.id DESC`

  const rows = (categorySlug
    ? db.prepare(sql).all(categorySlug)
    : db.prepare(sql).all()) as (PhotographyImageRow & {
    category_name: string
    category_slug: string
  })[]

  return rows.map(mapPhotographyImage)
}

export function getPhotographyImageById(
  db: Database.Database,
  id: number,
): (PhotographyImageRow & { category_name: string; category_slug: string }) | null {
  return (db.prepare(`
    SELECT i.*, c.name AS category_name, c.slug AS category_slug
    FROM photography_images i
    JOIN photography_categories c ON c.id = i.category_id
    WHERE i.id = ?
  `).get(id) as (PhotographyImageRow & { category_name: string; category_slug: string }) | undefined) ?? null
}

export function createPhotographyImage(
  db: Database.Database,
  input: {
    categoryId: number
    name: string
    filename: string
    size: number
    camera?: string | null
    iso?: number | null
    obturation?: string | null
    capturedAt?: string | null
  },
): PhotographyImage {
  const maxSort = db.prepare(
    'SELECT COALESCE(MAX(sort_order), 0) AS m FROM photography_images WHERE category_id = ?',
  ).get(input.categoryId) as { m: number }

  const result = db.prepare(`
    INSERT INTO photography_images
      (category_id, name, filename, size, camera, iso, obturation, captured_at, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    input.categoryId,
    input.name.trim(),
    input.filename,
    input.size,
    input.camera?.trim() || null,
    input.iso ?? null,
    input.obturation?.trim() || null,
    input.capturedAt?.trim() || null,
    maxSort.m + 1,
  )

  const row = getPhotographyImageById(db, Number(result.lastInsertRowid))
  if (!row) throw new Error('Failed to load created photography image')
  return mapPhotographyImage(row)
}

export function updatePhotographyImage(
  db: Database.Database,
  id: number,
  input: {
    categoryId?: number
    name?: string
    camera?: string | null
    iso?: number | null
    obturation?: string | null
    capturedAt?: string | null
  },
): PhotographyImage | null {
  const existing = getPhotographyImageById(db, id)
  if (!existing) return null

  db.prepare(`
    UPDATE photography_images SET
      category_id = ?,
      name = ?,
      camera = ?,
      iso = ?,
      obturation = ?,
      captured_at = ?
    WHERE id = ?
  `).run(
    input.categoryId ?? existing.category_id,
    input.name?.trim() ?? existing.name,
    input.camera !== undefined ? (input.camera?.trim() || null) : existing.camera,
    input.iso !== undefined ? input.iso : existing.iso,
    input.obturation !== undefined ? (input.obturation?.trim() || null) : existing.obturation,
    input.capturedAt !== undefined ? (input.capturedAt?.trim() || null) : existing.captured_at,
    id,
  )

  const row = getPhotographyImageById(db, id)
  return row ? mapPhotographyImage(row) : null
}

export function listPhotographyImageFilenamesByCategory(
  db: Database.Database,
  categoryId: number,
): string[] {
  const rows = db.prepare(
    'SELECT filename FROM photography_images WHERE category_id = ?',
  ).all(categoryId) as { filename: string }[]
  return rows.map((r) => r.filename)
}

export function deletePhotographyImage(db: Database.Database, id: number): PhotographyImageRow | null {
  const existing = db.prepare('SELECT * FROM photography_images WHERE id = ?').get(id) as PhotographyImageRow | undefined
  if (!existing) return null
  db.prepare('DELETE FROM photography_images WHERE id = ?').run(id)
  return existing
}
