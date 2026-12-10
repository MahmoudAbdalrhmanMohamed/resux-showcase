<script setup lang="ts">

import type { Facets, Product, ProductListResult } from "~/types/store"

import { watch } from "vue"
import { plural } from "~/utils/format"
import { useAeo } from "resuxjs/aeo"

const route = useRoute()
const router = useRouter()
const viewTransition = useViewTransition()

function queryValue(name: string, fallback = ""): string {
  const bag = route.query as Record<string, unknown>
  const raw = bag?.[name]
  if (raw === undefined || raw === null) return fallback
  return String(raw)
}

const category = ref(queryValue("category", "all") || "all")
const collection = ref(queryValue("collection", "all") || "all")
const sort = ref(queryValue("sort", "curated") || "curated")
const max = ref(Number(queryValue("max", "0")) || 0)
const search = ref(queryValue("q", ""))
const loading = ref(false)

function listUrl(): string {
  const params = new URLSearchParams()
  params.set("category", category.value)
  params.set("collection", collection.value)
  params.set("sort", sort.value)
  params.set("pageSize", "24")
  if (max.value > 0) params.set("max", String(max.value))
  if (search.value.trim()) params.set("q", search.value.trim())
  return `/api/products?${params.toString()}`
}

const initial = await useAsyncData("shop:list", () => $fetch<ProductListResult>(listUrl()))
const facetRes = await useAsyncData("shop:facets", () => $fetch<Facets>("/api/facets"))

const items = ref<Product[]>(initial.data.value?.items ?? [])
const total = ref(initial.data.value?.total ?? 0)
const facets = computed<Facets | null>(() => facetRes.data.value ?? null)

const sorts = [
  { id: "curated", label: "Curated" },
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price, low to high" },
  { id: "price-desc", label: "Price, high to low" },
  { id: "rating", label: "Best rated" }
]

const heading = computed(() => {
  if (collection.value !== "all") {
    const found = facets.value?.collections.find((entry) => entry.slug === collection.value)
    if (found) return found.title
  }
  if (category.value !== "all") {
    const found = facets.value?.categories.find((entry) => entry.slug === category.value)
    if (found) return found.label
  }
  return "All objects"
})

const sortLabel = computed(() => {
  const found = sorts.find((entry) => entry.id === sort.value)
  return found ? found.label : "Curated"
})

// Every control on this page is a real link to the state it selects, so the grid
// is correct for the URL whether the click is handled in place or by navigation.
function shopHref(patch: { category?: string; collection?: string; sort?: string; max?: number; q?: string }): string {
  const nextCategory = patch.category ?? category.value
  const nextCollection = patch.collection ?? collection.value
  const nextSort = patch.sort ?? sort.value
  const nextMax = patch.max ?? max.value
  const nextQuery = patch.q ?? search.value.trim()
  const params = new URLSearchParams()
  if (nextCategory && nextCategory !== "all") params.set("category", nextCategory)
  if (nextCollection && nextCollection !== "all") params.set("collection", nextCollection)
  if (nextSort && nextSort !== "curated") params.set("sort", nextSort)
  if (nextMax > 0) params.set("max", String(nextMax))
  if (nextQuery) params.set("q", nextQuery)
  const query = params.toString()
  return query ? `/shop?${query}` : "/shop"
}

// The grid swaps in place, so a cleared filter set is a real navigation. Wrapping it in the
// View Transitions API gives the browser the old and new grid at once instead of a flash.
async function clearFilters() {
  await viewTransition.start(() => router.push("/shop"))
}

let requestId = 0

async function refresh() {
  // Two quick filter clicks can land out of order; only the newest answer may win.
  const id = ++requestId
  loading.value = true
  try {
    const result = await $fetch<ProductListResult>(listUrl())
    if (id !== requestId) return
    items.value = result.items
    total.value = result.total
  } finally {
    if (id === requestId) loading.value = false
  }
}

// A link click can also be handled in place; when the URL changes, follow it.
// Resux route context has path, params and query, not Vue Router fullPath: watching it never fired, so the filters
// kept the previous page state after a link navigation. Watch the parts that exist.
watch(
  () => JSON.stringify({ path: route.path, query: route.query }),
  () => {
    category.value = queryValue("category", "all") || "all"
    collection.value = queryValue("collection", "all") || "all"
    sort.value = queryValue("sort", "curated") || "curated"
    max.value = Number(queryValue("max", "0")) || 0
    search.value = queryValue("q", "")
    refresh()
  }
)

const hasFilters = computed(
  () => category.value !== "all" || collection.value !== "all" || max.value > 0 || search.value.trim() !== ""
)

// Canonical for this page, plus a breadcrumb derived from the path.
useAeo()

useSeoMeta({
  title: "Shop — NŪN",
  description: "Every object in the studio: stoneware, lighting, linen, brass and glass, made in Cairo."
})
</script>

<template>
  <div>
    <div class="wrap">
      <div class="shop-head">
        <p class="eyebrow">Shop</p>
        <h1 class="h1">{{ heading }}</h1>
        <p class="lede" v-if="collection !== 'all'">
          {{ facets?.collections.find((entry) => entry.slug === collection)?.title }} — a set we put together for a room, not for a shelf.
        </p>
        <p class="lede" v-else>
          {{ total }} objects in the studio right now. Everything is made here; nothing is
          drop-shipped.
        </p>
      </div>
    </div>

    <div class="toolbar">
      <div class="wrap toolbar__inner">
        <div class="chips" role="group" aria-label="Filter by category">
          <ResuxLink class="chip" :class="{ 'is-active': category === 'all' }" :to="shopHref({ category: 'all' })">
            All
          </ResuxLink>
          <ResuxLink
            v-for="entry in facets?.categories || []"
            :key="entry.slug"
            class="chip"
            :class="{ 'is-active': category === entry.slug }"
            :to="shopHref({ category: entry.slug })"
          >
            {{ entry.label }} ({{ entry.count }})
          </ResuxLink>
        </div>

        <details class="sortmenu">
          <summary class="select">
            <span class="eyebrow">Sort</span>
            <span>{{ sortLabel }}</span>
          </summary>
          <ul>
            <li v-for="option in sorts" :key="option.id">
              <ResuxLink :to="shopHref({ sort: option.id })" :class="{ 'is-active': sort === option.id }">
                {{ option.label }}
              </ResuxLink>
            </li>
          </ul>
        </details>
      </div>
    </div>

    <div class="wrap">
      <div class="result-line">
        <span class="small muted">{{ total }} {{ plural(total, "object", "objects") }}</span>
        <button class="chip" type="button" v-if="hasFilters" @click="clearFilters">Clear filters</button>
      </div>

      <div class="chips" style="margin-bottom: 26px" role="group" aria-label="Filter by price">
        <ResuxLink
          v-for="band in facets?.priceBands || []"
          :key="band.id"
          class="chip"
          :class="{ 'is-active': band.max !== null && max === band.max }"
          :to="shopHref({ max: band.max === null ? 0 : band.max })"
        >
          {{ band.label }} ({{ band.count }})
        </ResuxLink>
      </div>

      <div class="grid" :class="{ 'is-loading': loading }">
        <ProductCard v-for="(product, index) in items" :key="product.slug" :product="product" :priority="index === 0" />
      </div>

      <div class="empty" v-if="!loading && items.length === 0">
        <h2 class="h2">Nothing here yet</h2>
        <p class="muted">No objects match that combination. The studio is small; try a wider filter.</p>
        <ResuxLink class="btn btn--line" to="/shop">Clear filters</ResuxLink>
      </div>

      <div class="section--tight"></div>
    </div>
  </div>
</template>
