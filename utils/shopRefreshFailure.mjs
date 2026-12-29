/**
 * Record a failed shop refresh without replacing the last successful list or filters.
 * @param {{ items: unknown[], error: string }} state
 * @param {number} requestId
 * @param {number} currentRequestId
 * @returns {boolean}
 */
export function applyShopRefreshFailure(state, requestId, currentRequestId) {
  if (requestId !== currentRequestId) return false
  state.error = state.items.length > 0
    ? "Could not refresh products. Showing the previous results."
    : "Could not load products. Try again."
  return true
}
