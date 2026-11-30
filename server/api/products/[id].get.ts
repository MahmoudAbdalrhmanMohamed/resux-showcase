export default defineEventHandler((event) => {
  const id = Number(event.params.id)
  const product = catalog.find((entry) => entry.id === id)
  if (!product) {
    throw createError({ statusCode: 404, statusMessage: "Product not found" })
  }
  return product
})
