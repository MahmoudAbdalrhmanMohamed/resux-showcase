import { defineEventHandler, sendRedirect } from "h3"

/**
 * Old links still point at /products/<slug>: the shape the shop had before the redesign, and what
 * the studio's earlier posts carry. This is a server middleware rather than a route middleware
 * because a route middleware is only consulted for a path that matches a page, and /products/<slug>
 * matches nothing, so it would 404 before any redirect could run.
 */
export default defineEventHandler((event) => {
  const url = String(event.node.req.url || "/")
  const path = url.split("?")[0]
  const legacyProduct = /^\/products\/([^/]+)\/?$/.exec(path)
  if (!legacyProduct) return
  return sendRedirect(event, `/shop/${legacyProduct[1]}`, 301)
})
