import { journal } from "../utils/catalog"

export default defineEventHandler((event) => {
  setHeader(event, "cache-control", "no-store")
  return journal
})
