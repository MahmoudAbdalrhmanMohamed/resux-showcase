<script setup lang="ts">
import { useRoute } from "resuxjs"

const route = useRoute()
const bag = route.query as Record<string, unknown>
const str = (name: string, fallback = "") => (bag?.[name] == null ? fallback : String(bag[name]))
const category = str("category", "all")
const collection = str("collection", "all")
const max = str("max", "")
const sort = str("sort", "curated")

const params = new URLSearchParams()
params.set("category", category)
params.set("collection", collection)
params.set("sort", sort)
params.set("pageSize", "24")
if (max) params.set("max", max)
const res = await useAsyncData(`lab-filters:${params.toString()}`, () => $fetch(`/api/products?${params.toString()}`))
const items = res.data.value?.items || []
const total = res.data.value?.total || 0

const facetRes = await useAsyncData("lab-filters:facets", () => $fetch("/api/facets"))
const categories = facetRes.data.value?.categories || []
const priceBands = facetRes.data.value?.priceBands || []

function link(name: string, value: string): string {
  const next = new URLSearchParams()
  for (const [key, val] of Object.entries(bag)) {
    if (key === name) continue
    if (val != null) next.set(key, String(val))
  }
  if (value && value !== "all") next.set(name, value)
  const qs = next.toString()
  return `/lab/filters-plain${qs ? "?" + qs : ""}`
}



useSeoMeta({ title: "Lab: filter panel plain — NŪN", robots: "noindex, nofollow" })

useHead({ link: [{ rel: "stylesheet", href: "/assets/css/lab.css" }] })
</script>

<template>
  <div class="wrap section">
    <p class="eyebrow">Lab</p>
    <h1 class="h1">Filter panel, plain build</h1>
    <p class="small muted">Every control is a link or a native form. Nothing here runs JavaScript.</p>
    <div class="filter-layout">
      <aside class="filter-panel">
        <details open>
          <summary>Category</summary>
          <ul>
            <li><a :href="link('category', 'all')" :class="{ 'is-on': category === 'all' }">Everything</a></li>
            <li v-for="c in categories" :key="c.slug"><a :href="link('category', c.slug)" :class="{ 'is-on': c.slug === category }">{{ c.label }} ({{ c.count }})</a></li>
          </ul>
        </details>
        <details open>
          <summary>Price</summary>
          <ul>
            <li><a :href="link('max', '')" :class="{ 'is-on': !max }">Any price</a></li>
            <li v-for="band in priceBands" :key="band.id"><a :href="link('max', String(band.max))" :class="{ 'is-on': max === String(band.max) }">{{ band.label }} ({{ band.count }})</a></li>
          </ul>
        </details>
        <details>
          <summary>Price ceiling</summary>
          <form method="get" action="/lab/filters-plain" class="filter-range">
            <input type="hidden" name="category" :value="category" />
            <input type="hidden" name="collection" :value="collection" />
            <input type="hidden" name="sort" :value="sort" />
            <label for="max">Up to</label>
            <input id="max" name="max" type="range" min="300" max="4000" step="100" :value="max || 4000" />
            <button class="btn btn--ink" type="submit">Apply</button>
          </form>
        </details>
        <p class="small"><a :href="'/lab/filters-plain'">Clear all filters</a></p>
      </aside>
      <section>
        <p class="small muted">{{ total }} pieces</p>
        <ul class="filter-results">
          <li v-for="item in items" :key="item.slug">
            <a :href="`/shop/${item.slug}`">{{ item.name }}</a>
            <span>EGP {{ item.price.toLocaleString("en-EG") }}</span>
          </li>
        </ul>
        <p v-if="!items.length" class="notice notice--error">Nothing matches those filters. Clear one and try again.</p>
      </section>
    </div>
  </div>
</template>
