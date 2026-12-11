import type { CartItemInput, Order, OrderItem } from "~/types/store"

import { findProduct } from "./catalog"

/**
 * Orders live in memory for this demo build. A real store would write them to a
 * database; the shape here is what that record would hold, so swapping the
 * backing store is a change in this file only.
 */
const orders = new Map<string, Order>()

const ALPHABET = "ACDEFGHJKLMNPQRSTUVWXYZ23456789"

function newOrderId(): string {
  let id = ""
  for (let i = 0; i < 5; i += 1) {
    id += ALPHABET[Math.floor(Math.random() * ALPHABET.length)]
  }
  return `NUN-${id}`
}

function itemLines(items: CartItemInput[]): OrderItem[] {
  const lines: OrderItem[] = []
  for (const item of Array.isArray(items) ? items : []) {
    const product = findProduct(String(item?.slug || ""))
    if (!product) continue
    const qty = Math.max(1, Math.min(20, Math.floor(Number(item.qty) || 1)))
    lines.push({
      slug: product.slug,
      name: product.name,
      image: product.image,
      finish:
        product.finishes.find((entry) => entry.name === item.finish)?.name ||
        product.finishes[0]?.name ||
        "Natural",
      qty,
      unitPrice: product.price,
      lineTotal: product.price * qty
    })
  }
  return lines
}

export function createOrder(input: {
  email: string
  name: string
  phone: string
  address: string
  city: string
  note?: string
  items: CartItemInput[]
  subtotal: number
  discount: number
  shipping: number
  total: number
  shippingOption: string
  eta: string
  promo: string | null
  deliveryDate?: string | null
}): Order {
  const order: Order = {
    id: newOrderId(),
    createdAt: new Date().toISOString(),
    status: "placed",
    email: input.email.trim().toLowerCase(),
    name: input.name.trim(),
    phone: input.phone.trim(),
    address: input.address.trim(),
    city: input.city.trim(),
    note: (input.note || "").trim(),
    items: itemLines(input.items),
    subtotal: input.subtotal,
    discount: input.discount,
    shipping: input.shipping,
    total: input.total,
    shippingOption: input.shippingOption,
    eta: input.eta,
    promo: input.promo,
    deliveryDate: input.deliveryDate ?? null
  }
  orders.set(order.id, order)
  return order
}

export function findOrder(id: string): Order | undefined {
  return orders.get(String(id || "").toUpperCase())
}

export function ordersForEmail(email: string): Order[] {
  const target = String(email || "").trim().toLowerCase()
  return [...orders.values()]
    .filter((order) => order.email === target)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Two studio orders so the account page has something to look at before you place one. */
function seed(): void {
  const demo = "demo@nun.studio"
  const first: Order = {
    id: "NUN-4K7QP",
    createdAt: "2026-11-26T10:24:00.000Z",
    status: "delivered",
    email: demo,
    name: "Demo Customer",
    phone: "+20 100 000 0000",
    address: "14 Sharia Brazil, Zamalek",
    city: "Cairo",
    note: "",
    items: itemLines([
      { slug: "qasr-side-plates", qty: 1, finish: "Oatmeal" },
      { slug: "aswan-candle-holder", qty: 2, finish: "Pale limestone" }
    ]),
    subtotal: 3450,
    discount: 0,
    shipping: 0,
    total: 3450,
    shippingOption: "Standard, Cairo and Giza",
    eta: "Delivered 28 November",
    promo: null,
    deliveryDate: null
  }
  const second: Order = {
    id: "NUN-9B2RM",
    createdAt: "2026-12-02T16:41:00.000Z",
    status: "shipped",
    email: demo,
    name: "Demo Customer",
    phone: "+20 100 000 0000",
    address: "14 Sharia Brazil, Zamalek",
    city: "Cairo",
    note: "Leave with the doorman if nobody answers.",
    items: itemLines([
      { slug: "giza-vase", qty: 1, finish: "Ochre" },
      { slug: "nile-cushion", qty: 2, finish: "Cream / indigo" }
    ]),
    subtotal: 3410,
    discount: 341,
    shipping: 0,
    total: 3069,
    shippingOption: "Express, next working day",
    eta: "Arrives 10 December",
    promo: "SLOW10",
    deliveryDate: null
  }
  orders.set(first.id, first)
  orders.set(second.id, second)
}

seed()
