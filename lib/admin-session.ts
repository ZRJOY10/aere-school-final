import { cookies } from "next/headers"
import { SESSION_COOKIE, verifySessionToken } from "./auth"

export async function isAdmin() {
  const store = await cookies()
  return verifySessionToken(store.get(SESSION_COOKIE)?.value)
}

/** Call at the top of every admin server action and API route. */
export async function requireAdmin() {
  if (!(await isAdmin())) {
    throw new Error("Not signed in. Please log in again.")
  }
}
