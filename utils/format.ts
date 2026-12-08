const formatter = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 })

export function formatPrice(value: number): string {
  return `EGP ${formatter.format(Math.round(Number(value) || 0))}`
}

export function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
}

export function formatShortDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })
}

export function plural(count: number, one: string, many: string): string {
  return count === 1 ? one : many
}
