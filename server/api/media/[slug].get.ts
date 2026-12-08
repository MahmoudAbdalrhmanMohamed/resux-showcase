type NodeLike = { node?: { req?: { headers?: Record<string, string | string[] | undefined>, socket?: { encrypted?: boolean } } } }

export default defineEventHandler(async (event) => {
  const raw = getRouterParam(event, "slug") || ""
  const slug = raw.replace(/\.webp$/, "")
  if (!/^[a-z0-9-]+$/.test(slug)) throw createError({ statusCode: 404, statusMessage: "No such image" })

  const headers = (event as unknown as NodeLike).node?.req?.headers || {}
  const host = String(headers.host || "")
  const encrypted = Boolean((event as unknown as NodeLike).node?.req?.socket?.encrypted)
  const proto = String(headers["x-forwarded-proto"] || (encrypted ? "https" : "http"))
  if (!host) throw createError({ statusCode: 500, statusMessage: "No host" })

  const upstream = await fetch(`${proto}://${host}/images/${slug}.webp`)
  if (!upstream.ok) throw createError({ statusCode: 404, statusMessage: "No such image" })
  const bytes = new Uint8Array(await upstream.arrayBuffer())

  setHeader(event, "content-type", "image/webp")
  setHeader(event, "cache-control", "public, max-age=31536000, immutable")
  setHeader(event, "x-media-path", "api")
  return bytes
})
