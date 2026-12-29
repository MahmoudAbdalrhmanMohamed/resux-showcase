export type ShopRefreshFailureState = {
  items: unknown[]
  error: string
}

/**
 * Record a failed shop refresh without replacing the last successful list or filters.
 */
export function applyShopRefreshFailure(
  state: ShopRefreshFailureState,
  requestId: number,
  currentRequestId: number
): boolean {
  if (requestId !== currentRequestId) return false
  state.error = state.items.length > 0
    ? 'Could not refresh products. Showing the previous results.'
    : 'Could not load products. Try again.'
  return true
}
