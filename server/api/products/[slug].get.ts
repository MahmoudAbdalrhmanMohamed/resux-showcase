import { findProduct } from "../../utils/catalog"

export default defineEventHandler((event) => {
  setHeader(event, "cache-control", "no-store")
  const product = findProduct(String(event.params.slug || ""))
  if (!product) {
    throw createError({ statusCode: 404, message: "We do not have that object" })
  }
  return product
})
