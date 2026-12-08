import { shippingOptionsFor } from "../../utils/pricing"

export default defineEventHandler(async (event) => {
  setHeader(event, "cache-control", "no-store")
  let body: { city?: unknown; subtotal?: unknown } = {}
  try {
    body = await readBody(event)
  } catch {
    body = {}
  }
  const city = typeof body?.city === "string" ? body.city : "Cairo"
  const subtotal = Number(body?.subtotal) || 0
  return { city, options: shippingOptionsFor(city, subtotal) }
})
