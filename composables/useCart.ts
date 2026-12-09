
import type { CartItemInput } from "~/types/store"

export type CartItem = { slug: string; qty: number; finish: string }

/** A minimal ref shape, so these helpers work on a useGlobalState ref without importing it. */
type CartRef = { value: CartItem[] }

export function countItems(items: CartItem[]): number {
  let total = 0
  for (const item of items) total += item.qty
  return total
}

export function addItem(items: CartItem[], slug: string, finish: string, qty = 1): CartItem[] {
  const next = items.map((item) => ({ ...item }))
  let found = false
  for (const item of next) {
    if (item.slug === slug && item.finish === finish) {
      item.qty = Math.min(20, item.qty + qty)
      found = true
    }
  }
  if (!found) next.push({ slug, qty, finish })
  return next
}

export function setItemQty(items: CartItem[], slug: string, finish: string, qty: number): CartItem[] {
  const next: CartItem[] = []
  for (const item of items) {
    if (item.slug === slug && item.finish === finish) {
      const clamped = Math.max(0, Math.min(20, qty))
      if (clamped > 0) next.push({ ...item, qty: clamped })
    } else {
      next.push({ ...item })
    }
  }
  return next
}

export function removeItem(items: CartItem[], slug: string, finish: string): CartItem[] {
  const next: CartItem[] = []
  for (const item of items) {
    if (!(item.slug === slug && item.finish === finish)) next.push({ ...item })
  }
  return next
}

export function cartPayload(items: CartItem[]): CartItemInput[] {
  const payload: CartItemInput[] = []
  for (const item of items) payload.push({ slug: item.slug, qty: item.qty, finish: item.finish })
  return payload
}

const STORAGE_KEY = "nun-cart-v1"
const COUNT_KEY = "nun-cart-count-v1"
const PROMO_KEY = "nun-promo-v1"

export function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    const items: CartItem[] = []
    for (const entry of Array.isArray(parsed) ? parsed : []) {
      if (!entry || typeof entry.slug !== "string") continue
      const qty = Math.max(1, Math.min(20, Math.floor(Number(entry.qty) || 1)))
      items.push({ slug: entry.slug, qty, finish: String(entry.finish || "") })
    }
    return items
  } catch {
    return []
  }
}

/**
 * The badge number, persisted next to the items and derived by countItems(), the one place that
 * computes it. The snapshot program reads this scalar before first paint, so it has to be a stored
 * value: a page cannot compute it without the runtime.
 */
export function writeStoredCount(items: CartItem[]): void {
  try {
    window.localStorage.setItem(COUNT_KEY, JSON.stringify({ count: countItems(items) }))
  } catch {
    /* storage full or blocked: the badge falls back to the server's value */
  }
}

export function writeStoredCart(items: CartItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    writeStoredCount(items)
  } catch {
    /* storage full or blocked: the cart still works for this document */
  }
}

export function readStoredPromo(): string {
  try {
    return window.localStorage.getItem(PROMO_KEY) || ""
  } catch {
    return ""
  }
}

export function writeStoredPromo(code: string): void {
  try {
    if (code) window.localStorage.setItem(PROMO_KEY, code)
    else window.localStorage.removeItem(PROMO_KEY)
  } catch {
    /* ignore */
  }
}
