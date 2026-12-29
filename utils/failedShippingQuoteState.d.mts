export type FailedShippingQuoteState = {
  options: unknown[]
  shipping: string
  shippingError: string
}

export function applyFailedShippingQuote(
  state: FailedShippingQuoteState,
  requestId: number,
  currentRequestId: number,
  city: string,
  currentCity: string
): boolean
