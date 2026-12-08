export default defineEventHandler((event) => {
  const query = (event.query || {}) as Record<string, string>
  const all = ["Bowl", "Lamp", "Tray", "Vase", "Cup", "Plate"]
  const filter = String(query.f || "all")
  const items = filter === "all" ? all : all.filter((item) => item.toLowerCase().includes(filter))
  return { items, filter }
})
