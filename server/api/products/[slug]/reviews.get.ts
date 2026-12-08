import { reviewsFor } from "../../../utils/catalog"

export default defineEventHandler((event) => {
  setHeader(event, "cache-control", "no-store")
  const slug = String(event.params.slug || "")
  const list = reviewsFor(slug)
  const average = list.length
    ? Math.round((list.reduce((sum, review) => sum + review.rating, 0) / list.length) * 10) / 10
    : 0
  const counts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: list.filter((review) => review.rating === star).length
  }))
  return { reviews: list, average, total: list.length, counts }
})
