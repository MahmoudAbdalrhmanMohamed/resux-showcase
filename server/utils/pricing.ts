import type { CartItemInput, CartPricing, PricedLine, Promo, ShippingOption } from "~/types/store"

import { findProduct } from "./catalog"

export const FREE_SHIPPING_FROM = 2500
export const STANDARD_SHIPPING = 90
export const EXPRESS_SHIPPING = 180

const promos: Record<string, { label: string; kind: "percent" | "flat"; value: number; minimum: number }> = {
  SLOW10: { label: "Slow Morning, 10% off", kind: "percent", value: 10, minimum: 0 },
  STUDIO15: { label: "Studio code, 15% off over 3,000", kind: "percent", value: 15, minimum: 3000 },
  WELCOME150: { label: "150 off your first order", kind: "flat", value: 150, minimum: 1000 }
}

export const cities = [
  "Cairo",
  "Giza",
  "Alexandria",
  "New Cairo",
  "Sheikh Zayed",
  "Mansoura",
  "Port Said",
  "Luxor",
  "Aswan"
]

export function resolvePromo(code: string, subtotal: number): Promo | null {
  const key = String(code || "").trim().toUpperCase()
  const entry = promos[key]
  if (!entry) return null
  if (subtotal < entry.minimum) return null
  const amount =
    entry.kind === "percent"
      ? Math.round((subtotal * entry.value) / 100)
      : Math.min(entry.value, subtotal)
  return { code: key, label: entry.label, amount }
}

export function priceCart(items: CartItemInput[], promoCode?: string): CartPricing {
  const lines: PricedLine[] = []

  for (const item of Array.isArray(items) ? items : []) {
    const product = findProduct(String(item?.slug || ""))
    if (!product) continue
    const qty = Math.max(1, Math.min(20, Math.floor(Number(item.qty) || 1)))
    const finish =
      product.finishes.find((entry) => entry.name === item.finish)?.name ||
      product.finishes[0]?.name ||
      "Natural"
    lines.push({
      slug: product.slug,
      name: product.name,
      image: product.image,
      finish,
      qty,
      unitPrice: product.price,
      lineTotal: product.price * qty
    })
  }

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0)
  const promo = promoCode ? resolvePromo(promoCode, subtotal) : null
  const discount = promo ? promo.amount : 0
  const afterDiscount = Math.max(0, subtotal - discount)
  const shipping =
    lines.length === 0 || afterDiscount >= FREE_SHIPPING_FROM
      ? 0
      : STANDARD_SHIPPING
  const itemCount = lines.reduce((sum, line) => sum + line.qty, 0)

  return {
    currency: "EGP",
    lines,
    subtotal,
    discount,
    promo: promo ? { code: promo.code, label: promo.label } : null,
    shipping,
    total: afterDiscount + shipping,
    freeShippingGap: Math.max(0, FREE_SHIPPING_FROM - afterDiscount),
    shippingRule: { freeFrom: FREE_SHIPPING_FROM, standardFee: STANDARD_SHIPPING, basis: "afterDiscount" as const },
    itemCount
  }
}

export function shippingOptionsFor(city: string, subtotal: number): ShippingOption[] {
  const known = cities.includes(city)
  const remote = known && ["Luxor", "Aswan", "Mansoura", "Port Said"].includes(city)
  const standard = subtotal >= FREE_SHIPPING_FROM ? 0 : STANDARD_SHIPPING

  return [
    {
      id: "standard",
      name: remote ? "Standard courier" : "Standard, Cairo and Giza",
      eta: remote ? "3–5 working days" : "1–2 working days",
      price: standard
    },
    {
      id: "express",
      name: "Express, next working day",
      eta: "Ordered before 14:00, arrives tomorrow",
      price: EXPRESS_SHIPPING
    },
    {
      id: "pickup",
      name: "Collect from the studio",
      eta: "Ready in 24 hours, Fustat",
      price: 0
    }
  ]
}
