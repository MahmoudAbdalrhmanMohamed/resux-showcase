/**
 * Whether the studio door is open right now, in Cairo time. Both the studio page and the footer
 * read it, and `useState` gives them one value per request instead of two clocks that can disagree
 * across a minute boundary during a single render.
 */
import { useState } from "resuxjs"

export interface StudioStatus {
  open: boolean
  label: string
}

const OPENING: Record<number, [number, number] | null> = {
  0: [10, 18], // Sunday
  1: [10, 18],
  2: [10, 18],
  3: [10, 18],
  4: [10, 18],
  5: null, // Friday, closed
  6: [11, 16] // Saturday
}

export function studioStatus(now = new Date()): StudioStatus {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).formatToParts(now)
  const get = (type: string) => parts.find((part) => part.type === type)?.value || ""
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const dayIndex = days.indexOf(get("weekday"))
  const hour = Number(get("hour"))
  const minute = Number(get("minute"))
  const window = OPENING[dayIndex]
  if (!window) return { open: false, label: "Closed today" }
  const [from, to] = window
  const open = hour >= from && hour < to
  const clock = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
  return open
    ? { open: true, label: `Open now, until ${String(to).padStart(2, "0")}:00` }
    : { open: false, label: `Closed at ${clock}, opens ${String(from).padStart(2, "0")}:00` }
}

export function useStudioOpen() {
  return useState<StudioStatus>("studio-open", () => studioStatus())
}
