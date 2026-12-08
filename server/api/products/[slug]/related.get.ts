import { relatedTo } from "../../../utils/catalog"

export default defineEventHandler((event) => {
  setHeader(event, "cache-control", "no-store")
  return relatedTo(String(event.params.slug || ""), 3)
})
