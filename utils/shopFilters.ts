export type ShopFilterState = {
  category: string
  collection: string
  sort: string
  max: number
  search: string
}

export type ShopFilterPatch = {
  category?: string
  collection?: string
  sort?: string
  max?: number
  q?: string
}

/**
 * Build the link a shop control points at, from the filters the page is showing
 * plus the one control being changed. The caller passes the pending request's
 * filters when a refresh is in flight, so a second click keeps that selection.
 */
export function buildShopHref(filters: ShopFilterState, patch: ShopFilterPatch = {}): string {
  const nextCategory = patch.category ?? filters.category
  const nextCollection = patch.collection ?? filters.collection
  const nextSort = patch.sort ?? filters.sort
  const nextMax = patch.max ?? filters.max
  const nextQuery = patch.q ?? String(filters.search ?? '').trim()
  const params = new URLSearchParams()
  if (nextCategory && nextCategory !== 'all') params.set('category', nextCategory)
  if (nextCollection && nextCollection !== 'all') params.set('collection', nextCollection)
  if (nextSort && nextSort !== 'curated') params.set('sort', nextSort)
  if (nextMax > 0) params.set('max', String(nextMax))
  if (nextQuery) params.set('q', nextQuery)
  const query = params.toString()
  return query ? `/shop?${query}` : '/shop'
}
