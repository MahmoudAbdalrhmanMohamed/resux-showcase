import { products } from "../utils/catalog"

type Sort = "curated" | "newest" | "price-asc" | "price-desc" | "rating"

const sorters: Record<Sort, (a: (typeof products)[number], b: (typeof products)[number]) => number> = {
  curated: () => 0,
  newest: (a, b) => Number(Boolean(b.badge === "New")) - Number(Boolean(a.badge === "New")),
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount
}

export default defineEventHandler((event) => {
  setHeader(event, "cache-control", "no-store")
  const query = (event.query || {}) as Record<string, string | string[]>
  const category = String(query.category || "all")
  const collection = String(query.collection || "all")
  const q = String(query.q || "").trim().toLowerCase()
  const max = Number(query.max || 0)
  const sort = (String(query.sort || "curated") as Sort) in sorters ? (String(query.sort) as Sort) : "curated"
  const page = Math.max(1, Math.floor(Number(query.page || 1)))
  const pageSize = Math.min(24, Math.max(1, Math.floor(Number(query.pageSize || 12))))

  let items = products.filter((product) => {
    if (category !== "all" && product.category !== category) return false
    if (collection !== "all" && product.collection !== collection) return false
    if (max > 0 && product.price > max) return false
    if (q) {
      const haystack = `${product.name} ${product.categoryLabel} ${product.blurb} ${product.description.join(" ")}`.toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  })

  items = [...items].sort(sorters[sort])
  const total = items.length
  const start = (page - 1) * pageSize

  return {
    items: items.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    sort
  }
})
