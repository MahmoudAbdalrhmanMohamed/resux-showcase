export default defineEventHandler((event) => {
  const node = (event as unknown as { node?: { req?: { headers?: Record<string, string | string[] | undefined> } } }).node
  const rawHeader = node?.req?.headers?.cookie
  const header = String(Array.isArray(rawHeader) ? rawHeader.join("; ") : rawHeader || "")
  let cart = ""
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=")
    if (name === "nun-cart") cart = rest.join("=")
  }
  return { cart, query: (event.query || {}) as Record<string, string>, ok: true }
})
