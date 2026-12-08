import { priceCart } from "../../utils/pricing"

export default defineEventHandler(async (event) => {
  setHeader(event, "cache-control", "no-store")
  if (event.method !== "POST") {
    return new Response("Method not allowed", { status: 405 })
  }
  let body: { items?: unknown; promo?: unknown } = {}
  try {
    body = await readBody(event)
  } catch {
    body = {}
  }
  const items = Array.isArray(body?.items) ? body.items : []
  const promo = typeof body?.promo === "string" ? body.promo : ""
  return priceCart(items as never, promo)
})
