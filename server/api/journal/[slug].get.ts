import { journal } from "../../utils/catalog"

export default defineEventHandler((event) => {
  setHeader(event, "cache-control", "no-store")
  const post = journal.find((entry) => entry.slug === String(event.params.slug || ""))
  if (!post) {
    throw createError({ statusCode: 404, message: "No such note" })
  }
  return post
})
