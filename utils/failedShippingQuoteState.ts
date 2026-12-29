export type FailedShippingQuoteState = {
  options: unknown[]
  shipping: string
  shippingError: string
}

/**
 * Apply the fail-closed state for a failed shipping quote.
 * A result from an outdated request must not replace the current city's state.
 */
export function applyFailedShippingQuote(
  state: FailedShippingQuoteState,
  requestId: number,
  currentRequestId: number,
  city: string,
  currentCity: string
): boolean {
  if (requestId !== currentRequestId || city !== currentCity) return false
  state.options = []
  state.shipping = ''
  state.shippingError = `Could not get delivery options for ${city}. Retry the quote.`
  return true
}
