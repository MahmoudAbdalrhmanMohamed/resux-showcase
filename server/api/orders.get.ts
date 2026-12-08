import { ordersForEmail } from "../utils/store"

export default defineEventHandler((event) => {
  setHeader(event, "cache-control", "no-store")
  const query = (event.query || {}) as Record<string, string | string[]>
  const email = String(query.email || "").trim().toLowerCase()
  if (!email) {
    return { email: "", orders: [], message: "Enter the email you ordered with." }
  }
  const orders = ordersForEmail(email)
  return {
    email,
    orders,
    message: orders.length === 0 ? "No orders under that email yet." : ""
  }
})
