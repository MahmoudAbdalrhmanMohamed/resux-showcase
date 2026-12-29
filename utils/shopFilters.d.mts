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

export function buildShopHref(filters: ShopFilterState, patch?: ShopFilterPatch): string
