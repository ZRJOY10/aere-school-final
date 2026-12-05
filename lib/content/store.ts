import fs from "fs/promises"
import path from "path"
import { neon } from "@neondatabase/serverless"
import { unstable_cache, revalidatePath, revalidateTag } from "next/cache"
import { contentSchemas, type Content, type ContentKey } from "./schemas"
import { databaseUrl } from "@/lib/env"

// Content lives in Postgres when a database URL is set (see lib/env.ts; production on Vercel).
// Without it, the JSON files in data/ are read and written directly (local development).
// The JSON files also act as the starting content: a key with no database row yet falls back to its file.

const files: Record<ContentKey, string> = {
  notices: "notices.json",
  events: "event.json",
  gallery: "gallery.json",
  videos: "videos.json",
  teachers: "teachers.json",
  hero: "hero.json",
  site: "site.json",
  results: "results.json",
}

const CACHE_TAG = "content"

export const usingDatabase = Boolean(databaseUrl)

function sql() {
  return neon(databaseUrl!)
}

let tableReady: Promise<unknown> | null = null
function ensureTable() {
  tableReady ??= sql()`
    CREATE TABLE IF NOT EXISTS site_content (
      key TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`
  return tableReady
}

async function readFile(key: ContentKey): Promise<unknown> {
  const raw = await fs.readFile(path.join(process.cwd(), "data", files[key]), "utf8")
  return JSON.parse(raw)
}

async function readRaw(key: ContentKey): Promise<unknown> {
  if (usingDatabase) {
    await ensureTable()
    const rows = await sql()`SELECT data FROM site_content WHERE key = ${key}`
    if (rows.length > 0) return rows[0].data
  }
  return readFile(key)
}

async function load<K extends ContentKey>(key: K): Promise<Content<K>> {
  return contentSchemas[key].parse(await readRaw(key)) as Content<K>
}

/** Cached read for public pages. Invalidated by saveContent. */
export function getContent<K extends ContentKey>(key: K): Promise<Content<K>> {
  return unstable_cache(() => load(key), ["content", key], { tags: [CACHE_TAG] })()
}

/** Uncached read for the admin panel, so it always shows the latest saved data. */
export function getContentFresh<K extends ContentKey>(key: K): Promise<Content<K>> {
  return load(key)
}

export async function saveContent<K extends ContentKey>(key: K, data: unknown): Promise<Content<K>> {
  const parsed = contentSchemas[key].parse(data) as Content<K>

  if (usingDatabase) {
    await ensureTable()
    await sql()`
      INSERT INTO site_content (key, data, updated_at)
      VALUES (${key}, ${JSON.stringify(parsed)}::jsonb, now())
      ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`
  } else {
    if (process.env.VERCEL) {
      throw new Error("No database is configured (DATABASE_URL or AERE_DATABASE_URL). Connect the Neon database to this Vercel project to save changes.")
    }
    await fs.writeFile(path.join(process.cwd(), "data", files[key]), JSON.stringify(parsed, null, 2) + "\n")
  }

  revalidateTag(CACHE_TAG)
  revalidatePath("/", "layout")
  return parsed
}

/** Drops hidden items from a list before it is shown on the public site. */
export function visible<T extends { hidden?: boolean }>(items: T[]): T[] {
  return items.filter((item) => !item.hidden)
}
