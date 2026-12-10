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
    promo: priced.promo ? priced.promo.code : null
  })

  // Placing an order signs the visitor in: the account page can then render their orders on the
  // server instead of asking for the email again.
  event.node.res.setHeader("set-cookie", sessionCookie(email))

  return { ok: true, order }
})
