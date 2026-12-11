import type { CartItem } from "~/types/store"
import { readStoredCart } from "~/composables/useCart"

// A reader who reaches /checkout with nothing in the cart is sent back rather than shown an empty
// order form. The message is meant for the reader, so this flow checks whether anyone ever sees it.
export default defineResuxRouteMiddleware((to) => {
  if (to.path !== "/checkout") return
  const stored = readStoredCart()
  if (stored.length === 0) {
    return abortNavigation("Your cart is empty, so there is nothing to check out.")
  }
})
