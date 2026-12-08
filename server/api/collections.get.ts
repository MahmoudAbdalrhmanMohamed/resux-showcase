import { collections, products } from "../utils/catalog"

export default defineEventHandler((event) => {
  setHeader(event, "cache-control", "no-store")
  return collections.map((collection) => ({
    ...collection,
    count: products.filter((product) => product.collection === collection.slug).length,
    from: Math.min(
      ...products
        .filter((product) => product.collection === collection.slug)
        .map((product) => product.price)
    )
  }))
})
