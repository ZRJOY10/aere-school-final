import { get } from "@vercel/blob"
import { blobToken } from "@/lib/env"

// Serves images uploaded to a private Vercel Blob store. Upload names include a timestamp,
// so a given URL never changes content and can be cached for a long time.
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  const pathname = path.map(decodeURIComponent).join("/")

  if (!pathname.startsWith("uploads/") || pathname.includes("..")) {
    return new Response("Not found", { status: 404 })
  }

  const result = await get(pathname, { access: "private", token: blobToken }).catch(() => null)
  if (!result) return new Response("Not found", { status: 404 })

  return new Response(result.stream, {
    headers: {
      "Content-Type": result.blob.contentType ?? "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  })
}
