/**
 * The visitor's session for this store is the email they ordered with: placing an order signs them
 * in, and the cookie carries that email back. There is no password, which is the same promise the
 * account page makes in copy.
 *
 * Server handlers read it from the raw request headers. A page's server-side data reaches the same
 * cookie through useFetch, because a same-origin /api call made during SSR carries the visitor's
 * cookie (see withVisitorCookie in the runtime).
 */
export const SESSION_COOKIE = "nun-session"

export function readSessionEmail(cookieHeader: string | undefined): string {
  if (!cookieHeader) return ""
  for (const part of cookieHeader.split(";")) {
    const eq = part.indexOf("=")
    if (eq === -1) continue
    if (part.slice(0, eq).trim() !== SESSION_COOKIE) continue
    const value = part.slice(eq + 1).trim()
    try {
      return decodeURIComponent(value).trim().toLowerCase()
    } catch {
      return value.trim().toLowerCase()
    }
  }
  return ""
}

export function sessionEmailFrom(event: { node?: { req?: { headers?: Record<string, unknown> } } }): string {
  const headers = event?.node?.req?.headers || {}
  const cookie = headers.cookie
  return readSessionEmail(typeof cookie === "string" ? cookie : Array.isArray(cookie) ? cookie.join("; ") : undefined)
}

export function sessionCookie(email: string): string {
  const value = encodeURIComponent(email.trim().toLowerCase())
  return `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`
}
