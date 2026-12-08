import { resolvePromo } from "../utils/pricing"

export default defineEventHandler(async (event) => {
  setHeader(event, "cache-control", "no-store")
  let body: { code?: unknown; subtotal?: unknown } = {}
  try {
    body = await readBody(event)
  } catch {
    body = {}
  }
  const code = typeof body?.code === "string" ? body.code : ""
  const subtotal = Number(body?.subtotal) || 0
  const promo = resolvePromo(code, subtotal)
  if (!promo) {
    return { valid: false, code, discount: 0, message: "That code does not apply to this order." }
  }
  return { valid: true, code: promo.code, label: promo.label, discount: promo.amount, message: promo.label }
})
