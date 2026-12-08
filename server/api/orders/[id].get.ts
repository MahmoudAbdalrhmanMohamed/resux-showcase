import { findOrder } from "../../utils/store"

export default defineEventHandler((event) => {
  setHeader(event, "cache-control", "no-store")
  const order = findOrder(String(event.params.id || ""))
  if (!order) {
    throw createError({ statusCode: 404, message: "We cannot find that order" })
  }
  return order
})
