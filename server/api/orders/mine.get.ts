import { ordersForEmail } from "../../utils/store"
import { sessionEmailFrom } from "../../utils/session"

export default defineEventHandler((event) => {
  setHeader(event, "cache-control", "no-store")
  const email = sessionEmailFrom(event)
  if (!email) {
    return { email: "", signedIn: false, orders: [], message: "Not signed in." }
  }
  const orders = ordersForEmail(email)
  return { email, signedIn: true, orders, message: "" }
})
