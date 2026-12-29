export type ShopRefreshFailureState = {
  items: unknown[]
  error: string
}

export function applyShopRefreshFailure(
  state: ShopRefreshFailureState,
  requestId: number,
  currentRequestId: number
): boolean
