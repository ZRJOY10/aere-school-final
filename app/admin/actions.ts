"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { ZodError } from "zod"
import { authConfigured, checkCredentials, createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/auth"
import { requireAdmin } from "@/lib/admin-session"
import { saveContent } from "@/lib/content/store"
import { isContentKey } from "@/lib/content/schemas"

export type ActionResult = { ok: true } | { ok: false; error: string }

export async function login(_prev: { error?: string } | undefined, formData: FormData) {
  if (!authConfigured()) {
    return { error: "Admin login is not configured. Set ADMIN_USERNAME, ADMIN_PASSWORD and AUTH_SECRET." }
  }

  const username = String(formData.get("username") ?? "")
  const password = String(formData.get("password") ?? "")

  if (!checkCredentials(username, password)) {
    // Slow down password guessing.
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return { error: "Wrong username or password." }
  }

  const store = await cookies()
  store.set(SESSION_COOKIE, await createSessionToken(username), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  })

  const next = String(formData.get("next") ?? "")
  redirect(next.startsWith("/admin") ? next : "/admin")
}

export async function logout() {
  const store = await cookies()
  store.delete(SESSION_COOKIE)
  redirect("/admin/login")
}

export async function saveContentAction(key: string, data: unknown): Promise<ActionResult> {
  try {
    await requireAdmin()
    if (!isContentKey(key)) return { ok: false, error: `Unknown content section: ${key}` }
    await saveContent(key, data)
    return { ok: true }
  } catch (error) {
    if (error instanceof ZodError) {
      const issue = error.issues[0]
      return { ok: false, error: `${issue.path.join(" → ") || "Data"}: ${issue.message}` }
    }
    return { ok: false, error: error instanceof Error ? error.message : "Could not save" }
  }
}
