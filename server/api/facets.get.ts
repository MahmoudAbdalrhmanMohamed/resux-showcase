import { categoryCounts, collections, products } from "../utils/catalog"

export default defineEventHandler((event) => {
  setHeader(event, "cache-control", "no-store")
  const bands = [
    { id: "under-1000", label: "Under 1,000", min: 0, max: 1000 },
    { id: "1000-2000", label: "1,000 – 2,000", min: 1000, max: 2000 },
    { id: "2000-3500", label: "2,000 – 3,500", min: 2000, max: 3500 },
    { id: "over-3500", label: "3,500 and up", min: 3500, max: null }
  ]
  return {
    categories: categoryCounts(),
    priceBands: bands.map((band) => ({
      ...band,
      count: products.filter(
        (product) =>
          product.price >= band.min && (band.max === null || product.price <= band.max)
      ).length
    })),
    collections: collections.map((collection) => ({
      slug: collection.slug,
      title: collection.title,
      count: products.filter((product) => product.collection === collection.slug).length
    })),
    total: products.length,
    maxPrice: Math.max(...products.map((product) => product.price))
  }
})
