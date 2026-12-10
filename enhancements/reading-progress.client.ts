import { defineClientEnhancement } from "resuxjs"

/**
 * A reading-progress bar for a journal post: the page renders the bar and its track as plain
 * markup, and this fills it from the reader's scroll position. The server sends the bar at zero
 * width, so nothing about the first paint depends on this file.
 */
export const readingProgress = defineClientEnhancement("reading-progress", (target) => {
  const bar = target.querySelector<HTMLElement>("[data-progress-fill]")
  if (!bar) return () => {}

  let frame = 0

  const measure = () => {
    frame = 0
    const rect = target.getBoundingClientRect()
    const scrollable = Math.max(1, rect.height - window.innerHeight)
    const read = Math.min(1, Math.max(0, -rect.top / scrollable))
    bar.style.transform = `scaleX(${read.toFixed(4)})`
    target.setAttribute("data-progress-read", read.toFixed(3))
  }

  const onScroll = () => {
    if (frame) return
    frame = window.requestAnimationFrame(measure)
  }

  measure()
  window.addEventListener("scroll", onScroll, { passive: true })
  window.addEventListener("resize", onScroll)

  return () => {
    if (frame) window.cancelAnimationFrame(frame)
    window.removeEventListener("scroll", onScroll)
    window.removeEventListener("resize", onScroll)
  }
})
