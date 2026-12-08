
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
