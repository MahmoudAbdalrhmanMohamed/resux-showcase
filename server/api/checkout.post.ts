import { priceCart, shippingOptionsFor, cities } from "../utils/pricing"
import { createOrder } from "../utils/store"
import { sessionCookie } from "../utils/session"

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default defineEventHandler(async (event) => {
  setHeader(event, "cache-control", "no-store")
  if (event.method !== "POST") {
    return new Response("Method not allowed", { status: 405 })
  }

  let body: Record<string, unknown> = {}
  try {
    body = await readBody(event)
  } catch {
    body = {}
  }

  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "")
  const customer = (body.customer || {}) as Record<string, unknown>
  const name = text(customer.name)
  const email = text(customer.email)
  const phone = text(customer.phone)
  const address = text(customer.address)
  const city = text(customer.city)
  const note = text(customer.note)
  const items = Array.isArray(body.items) ? body.items : []
  const promoCode = text(body.promo)
  const shippingId = text(body.shipping) || "standard"
  const requestedDelivery = text(body.deliveryDate)

  const errors: Record<string, string> = {}
  if (name.length < 2) errors.name = "Tell us who to address the parcel to."
  if (!emailPattern.test(email)) errors.email = "We need a working email for the receipt."
  if (phone.replace(/[^0-9]/g, "").length < 8) errors.phone = "A phone number the courier can call."
  if (address.length < 8) errors.address = "Street, building and apartment, please."
  if (!cities.includes(city)) errors.city = "Choose the city we are delivering to."
  if (items.length === 0) errors.items = "Your cart is empty."

  if (Object.keys(errors).length > 0) {
    return new Response(JSON.stringify({ ok: false, errors }), {
      status: 400,
      headers: { "content-type": "application/json" }
    })
  }

  const priced = priceCart(items as never, promoCode)
  if (priced.lines.length === 0) {
    return new Response(JSON.stringify({ ok: false, errors: { items: "Those objects are no longer in the catalogue." } }), {
      status: 400,
      headers: { "content-type": "application/json" }
    })
  }

  // A delivery date is a request the studio honours if it can, so it has to be a real date in a window the
  // studio can actually make: not in the past, not further out than the schedule reaches.
  let deliveryDate: string | null = null
  if (requestedDelivery) {
    const parsed = new Date(`${requestedDelivery}T00:00:00Z`)
    const today = new Date()
    today.setUTCHours(0, 0, 0, 0)
    const horizon = new Date(today)
    horizon.setUTCDate(horizon.getUTCDate() + 60)
    const invalid = !/^\d{4}-\d{2}-\d{2}$/.test(requestedDelivery) || Number.isNaN(parsed.getTime())
    const outOfWindow = !invalid && (parsed < today || parsed > horizon)
    if (invalid || outOfWindow) {
      return new Response(JSON.stringify({
        ok: false,
        errors: { deliveryDate: invalid ? "Pick a date as YYYY-MM-DD." : "Choose a date in the next sixty days." }
      }), {
        status: 400,
        headers: { "content-type": "application/json" }
      })
    }
    deliveryDate = requestedDelivery
  }

  const options = shippingOptionsFor(city, priced.subtotal - priced.discount)
  const option = options.find((entry) => entry.id === shippingId) || options[0]

  const order = createOrder({
    email,
    name,
    phone,
    address,
    city,
    note,
    items: priced.lines.map((line) => ({ slug: line.slug, qty: line.qty, finish: line.finish })),
    subtotal: priced.subtotal,
    discount: priced.discount,
    shipping: option.price,
    total: priced.subtotal - priced.discount + option.price,
    shippingOption: option.name,
    eta: option.eta,
    promo: priced.promo ? priced.promo.code : null,
    deliveryDate
  })

  // Placing an order signs the visitor in: the account page can then render their orders on the
  // server instead of asking for the email again.
  event.node.res.setHeader("set-cookie", sessionCookie(email))

  return { ok: true, order }
})
