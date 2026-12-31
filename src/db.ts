import Database from 'better-sqlite3'
import fs from 'fs'
import path from 'path'
import { randomBytes, scryptSync, timingSafeEqual } from 'crypto'
import type { Site } from './shared/content.js'
import { SEED } from './shared/seed.js'

export type Db = Database.Database
export interface Draft { site: Site; rev: number; updatedAt: string }
export interface Version { id: number; publishedAt: string; publishedBy: string }

function hashPassword(password: string): string {
  const salt = randomBytes(16)
  return `${salt.toString('hex')}:${scryptSync(password, salt, 64).toString('hex')}`
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false
  const expected = Buffer.from(hash, 'hex')
  const actual = scryptSync(password, Buffer.from(salt, 'hex'), 64)
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

/**
 * Les anciennes tables (projects, comments, photography_*, private_files) ne sont plus lues,
 * mais elles restent telles quelles dans la base : rien n'est supprimé.
 */
export function initDb(dataDir: string): Db {
  fs.mkdirSync(dataDir, { recursive: true })
  const db = new Database(path.join(dataDir, 'pages.sqlite'))
  db.pragma('journal_mode = WAL')
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS site_draft (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      content TEXT NOT NULL,
      rev INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS site_versions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      published_at TEXT NOT NULL,
      published_by TEXT NOT NULL
    );
  `)

  if (!db.prepare('SELECT 1 FROM site_versions LIMIT 1').get()) {
    const json = JSON.stringify(SEED)
    const now = new Date().toISOString()
    db.transaction(() => {
      db.prepare('INSERT INTO site_versions (content, published_at, published_by) VALUES (?, ?, ?)').run(json, now, 'site')
      db.prepare('INSERT OR REPLACE INTO site_draft (id, content, rev, updated_at) VALUES (1, ?, 1, ?)').run(json, now)
    })()
  }

  // Compte d'administration : créé seulement s'il n'existe pas, mot de passe pris dans l'environnement.
  const seed = process.env.SEED_ADMIN_PASSWORD
  if (seed && !db.prepare('SELECT 1 FROM users WHERE username = ?').get('gab')) {
    db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)').run('gab', hashPassword(seed))
  }
  return db
}

export function authenticate(db: Db, username: string, password: string): string | null {
  const user = db.prepare('SELECT username, password_hash FROM users WHERE username = ?').get(username.trim()) as
    { username: string; password_hash: string } | undefined
  return user && verifyPassword(password, user.password_hash) ? user.username : null
}

export function getPublished(db: Db): Site {
  const row = db.prepare('SELECT content FROM site_versions ORDER BY id DESC LIMIT 1').get() as { content: string }
  return JSON.parse(row.content) as Site
}

export function getDraft(db: Db): Draft {
  const row = db.prepare('SELECT content, rev, updated_at FROM site_draft WHERE id = 1').get() as
    { content: string; rev: number; updated_at: string }
  return { site: JSON.parse(row.content) as Site, rev: row.rev, updatedAt: row.updated_at }
}

/** Enregistre le brouillon si personne ne l'a modifié depuis `rev`. Renvoie null en cas de conflit. */
export function saveDraft(db: Db, site: Site, rev: number): Draft | null {
  const now = new Date().toISOString()
  const done = db.prepare('UPDATE site_draft SET content = ?, rev = rev + 1, updated_at = ? WHERE id = 1 AND rev = ?')
    .run(JSON.stringify(site), now, rev)
  return done.changes ? { site, rev: rev + 1, updatedAt: now } : null
}

export function isDirty(db: Db): boolean {
  const row = db.prepare(`SELECT (SELECT content FROM site_draft WHERE id = 1) <>
    (SELECT content FROM site_versions ORDER BY id DESC LIMIT 1) AS dirty`).get() as { dirty: number }
  return Boolean(row.dirty)
}

export function publish(db: Db, by: string): void {
  db.prepare(`INSERT INTO site_versions (content, published_at, published_by)
    SELECT content, ?, ? FROM site_draft WHERE id = 1`).run(new Date().toISOString(), by)
}

export function listVersions(db: Db): Version[] {
  return db.prepare(`SELECT id, published_at AS publishedAt, published_by AS publishedBy
    FROM site_versions ORDER BY id DESC LIMIT 50`).all() as Version[]
}

/** Recopie une ancienne version dans le brouillon. Rien n'est publié tant qu'on ne le demande pas. */
export function restoreVersion(db: Db, id: number): Draft | null {
  const row = db.prepare('SELECT content FROM site_versions WHERE id = ?').get(id) as { content: string } | undefined
  if (!row) return null
  db.prepare('UPDATE site_draft SET content = ?, rev = rev + 1, updated_at = ? WHERE id = 1').run(row.content, new Date().toISOString())
  return getDraft(db)
}
