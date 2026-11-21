// Shrinks large photos in the browser before upload. Phone photos are often 5-10 MB;
// Vercel rejects request bodies over 4.5 MB, and smaller images also load faster on the site.

const MAX_DIMENSION = 2000
const SKIP_BELOW_BYTES = 1024 * 1024

export async function resizeImage(file: File): Promise<File> {
  if (file.type === "image/gif" || file.size < SKIP_BELOW_BYTES) return file

  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  // PNGs may have transparency (logos), so keep it with WebP; everything else becomes JPEG.
  const type = file.type === "image/png" ? "image/webp" : "image/jpeg"
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85))
  if (!blob || blob.size >= file.size) return file

  const ext = type === "image/webp" ? ".webp" : ".jpg"
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ext, { type })
}

export async function uploadImage(file: File, folder: string): Promise<string> {
  const body = new FormData()
  body.append("file", await resizeImage(file))
  body.append("folder", folder)

  const response = await fetch("/api/admin/upload", { method: "POST", body })
  const result = await response.json().catch(() => ({ error: `Upload failed (${response.status})` }))
  if (!response.ok) throw new Error(result.error ?? "Upload failed")
  return result.url as string
}
