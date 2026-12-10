import { sessionEmailFrom } from "../utils/session"

export default defineEventHandler((event) => {
  setHeader(event, "cache-control", "no-store")
  const email = sessionEmailFrom(event)
  return { email, signedIn: Boolean(email) }
})
