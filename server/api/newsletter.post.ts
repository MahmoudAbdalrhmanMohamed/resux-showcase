const subscribers = new Set<string>()
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default defineEventHandler(async (event) => {
  setHeader(event, "cache-control", "no-store")
  let body: { email?: unknown } = {}
  try {
    body = await readBody(event)
  } catch {
    body = {}
  }
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
  if (!emailPattern.test(email)) {
    return new Response(JSON.stringify({ ok: false, message: "That email does not look right." }), {
      status: 400,
      headers: { "content-type": "application/json" }
    })
  }
  const already = subscribers.has(email)
  subscribers.add(email)
  return {
    ok: true,
    already,
    message: already ? "You are already on the list." : "On the list. One letter a month, no more."
  }
})
