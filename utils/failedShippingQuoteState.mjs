/**
 * Apply the fail-closed state for a failed shipping quote.
 * A result from an outdated request must not replace the current city's state.
 * @param {{ options: unknown[], shipping: string, shippingError: string }} state
 * @param {number} requestId
 * @param {number} currentRequestId
 * @param {string} city
 * @param {string} currentCity
 * @returns {boolean}
 */
export function applyFailedShippingQuote(state, requestId, currentRequestId, city, currentCity) {
  if (requestId !== currentRequestId || city !== currentCity) return false
  state.options = []
  state.shipping = ""
  state.shippingError = `Could not get delivery options for ${city}. Retry the quote.`
  return true
}
