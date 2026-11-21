import { SignJWT, jwtVerify } from "jose"

// Single-admin login. Credentials come from environment variables:
//   ADMIN_USERNAME, ADMIN_PASSWORD, AUTH_SECRET (a long random string used to sign the session cookie)

export const SESSION_COOKIE = "aere_admin_session"
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7 // 7 days

function secretKey() {
  const secret = process.env.AUTH_SECRET
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set to a random string of at least 32 characters.")
  }
  return new TextEncoder().encode(secret)
}

export function authConfigured() {
  return Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD && (process.env.AUTH_SECRET?.length ?? 0) >= 32)
}

export async function createSessionToken(username: string) {
  return new SignJWT({ sub: username })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secretKey())
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token || !authConfigured()) return false
  try {
    const { payload } = await jwtVerify(token, secretKey())
    return payload.sub === process.env.ADMIN_USERNAME
  } catch {
    return false
  }
}

function timingSafeEqual(a: string, b: string) {
  const left = new TextEncoder().encode(a)
  const right = new TextEncoder().encode(b)
  let diff = left.length ^ right.length
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    diff |= (left[i] ?? 0) ^ (right[i] ?? 0)
  }
  return diff === 0
}

export function checkCredentials(username: string, password: string) {
  if (!authConfigured()) return false
  const userOk = timingSafeEqual(username, process.env.ADMIN_USERNAME!)
  const passOk = timingSafeEqual(password, process.env.ADMIN_PASSWORD!)
  return userOk && passOk
}
