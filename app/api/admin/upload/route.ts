import fs from "fs/promises"
import path from "path"
import { NextResponse } from "next/server"
import { put } from "@vercel/blob"
import { requireAdmin } from "@/lib/admin-session"
import { blobToken } from "@/lib/env"

// Images are resized in the browser before upload, so they stay well under Vercel's 4.5 MB request limit.
const MAX_BYTES = 4 * 1024 * 1024
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"])
const FOLDERS = new Set(["notices", "events", "gallery", "videos", "teachers", "hero", "site", "results"])

function safeName(name: string) {
  const ext = path.extname(name).toLowerCase() || ".jpg"
  const base = path.basename(name, path.extname(name)).replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || "image"
  return `${Date.now()}-${base.slice(0, 40)}${ext}`
}

export async function POST(request: Request) {
  try {
    await requireAdmin()
  } catch {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 })
  }

  const form = await request.formData()
  const file = form.get("file")
  const folder = String(form.get("folder") ?? "")

  if (!(file instanceof File)) return NextResponse.json({ error: "No file received" }, { status: 400 })
  if (!FOLDERS.has(folder)) return NextResponse.json({ error: "Invalid folder" }, { status: 400 })
  if (!ALLOWED_TYPES.has(file.type)) return NextResponse.json({ error: "Only image files can be uploaded" }, { status: 400 })
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Image is larger than 4 MB" }, { status: 400 })

  const name = safeName(file.name)

  if (blobToken) {
    const pathname = `uploads/${folder}/${name}`
    try {
      const blob = await put(pathname, file, { access: "public", contentType: file.type, token: blobToken })
      return NextResponse.json({ url: blob.url })
    } catch (publicError) {
      // Private Blob stores reject public uploads. Store it privately and serve it through /media instead.
      try {
        await put(pathname, file, { access: "private", contentType: file.type, token: blobToken })
        return NextResponse.json({ url: `/media/${pathname}` })
      } catch {
        const message = publicError instanceof Error ? publicError.message : "Upload to Vercel Blob failed"
        return NextResponse.json({ error: message }, { status: 500 })
      }
    }
  }

  if (process.env.VERCEL) {
    return NextResponse.json(
      { error: "Image storage is not set up. Connect a Vercel Blob store to this project." },
      { status: 500 },
    )
  }

  // Local development: save into public/uploads so the file is served immediately.
  const dir = path.join(process.cwd(), "public", "uploads", folder)
  await fs.mkdir(dir, { recursive: true })
  await fs.writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()))
  return NextResponse.json({ url: `/uploads/${folder}/${name}` })
}
