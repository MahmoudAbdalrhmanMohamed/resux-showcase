<script setup lang="ts">

import type { Facets, Product, ProductListResult } from "~/types/store"

import { watch } from "vue"
import { plural } from "~/utils/format"
import { applyShopRefreshFailure } from "~/utils/shopRefreshFailure.mjs"

const route = useRoute()

type ShopFilters = { category: string, collection: string, sort: string, max: number, search: string }

function queryValue(name: string, fallback = ""): string {
  const bag = route.query as Record<string, unknown>
  const raw = bag?.[name]
  if (raw === undefined || raw === null) return fallback
  return String(raw)
}

function filtersFromRoute(): ShopFilters {
  return {
    category: queryValue("category", "all") || "all",
    collection: queryValue("collection", "all") || "all",
    sort: queryValue("sort", "curated") || "curated",
    max: Number(queryValue("max", "0")) || 0,
    search: queryValue("q", "")
  }
}

const initialFilters = filtersFromRoute()
const category = ref(initialFilters.category)
const collection = ref(initialFilters.collection)
const sort = ref(initialFilters.sort)
const max = ref(initialFilters.max)
const search = ref(initialFilters.search)
const loading = ref(false)

function listUrl(filters: ShopFilters): string {
  const params = new URLSearchParams()
  params.set("category", filters.category)
  params.set("collection", filters.collection)
  params.set("sort", filters.sort)
  params.set("pageSize", "24")
  if (filters.max > 0) params.set("max", String(filters.max))
  if (filters.search.trim()) params.set("q", filters.search.trim())
  return `/api/products?${params.toString()}`
}

const initial = await useAsyncData("shop:list", () => $fetch<ProductListResult>(listUrl(initialFilters)))
const facetRes = await useAsyncData("shop:facets", () => $fetch<Facets>("/api/facets"))

const items = ref<Product[]>(initial.data.value?.items ?? [])
const total = ref(initial.data.value?.total ?? 0)
const facets = computed<Facets | null>(() => facetRes.data.value ?? null)
const refreshError = ref(initial.error.value ? "Could not load products. Try again." : "")
const stale = ref(Boolean(initial.error.value))
let pendingFilters = ref<ShopFilters | null>(initial.error.value ? initialFilters : null)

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
  const current = pendingFilters.value ?? {
    category: category.value,
    collection: collection.value,
    sort: sort.value,
    max: max.value,
    search: search.value
  }
  const nextCategory = patch.category ?? current.category
  const nextCollection = patch.collection ?? current.collection
  const nextSort = patch.sort ?? current.sort
  const nextMax = patch.max ?? current.max
  const nextQuery = patch.q ?? current.search.trim()
  const params = new URLSearchParams()
  if (nextCategory && nextCategory !== "all") params.set("category", nextCategory)
  if (nextCollection && nextCollection !== "all") params.set("collection", nextCollection)
  if (nextSort && nextSort !== "curated") params.set("sort", nextSort)
  if (nextMax > 0) params.set("max", String(nextMax))
  if (nextQuery) params.set("q", nextQuery)
  const query = params.toString()
  return query ? `/shop?${query}` : "/shop"
}

let requestId = 0

async function refresh(filters: ShopFilters = filtersFromRoute()) {
  // Two quick filter clicks can land out of order; only the newest answer may win.
  const id = ++requestId
  pendingFilters.value = filters
  stale.value = true
  loading.value = true
  refreshError.value = ""
  try {
    const result = await $fetch<ProductListResult>(listUrl(filters))
    if (id !== requestId) return
    category.value = filters.category
    collection.value = filters.collection
    sort.value = filters.sort
    max.value = filters.max
    search.value = filters.search
    items.value = result.items
    total.value = result.total
    pendingFilters.value = null
    stale.value = false
  } catch {
    const failedState = { items: items.value, error: refreshError.value }
    if (applyShopRefreshFailure(failedState, id, requestId)) refreshError.value = failedState.error
  } finally {
    if (id === requestId) loading.value = false
  }
}

function retryRefresh() {
  if (loading.value) return
  void refresh(pendingFilters.value || filtersFromRoute())
}

// A link click can also be handled in place; when the URL changes, follow it.
// Keep the last successful controls and heading paired with the visible list while the new
// request is pending. Commit both together only after the matching result arrives.
watch(
  () => JSON.stringify({ path: route.path, query: route.query }),
  () => { void refresh(filtersFromRoute()) }
)

const hasFilters = computed(
  () => category.value !== "all" || collection.value !== "all" || max.value > 0 || search.value.trim() !== ""
)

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
        <ResuxLink class="chip" v-if="hasFilters" to="/shop">Clear filters</ResuxLink>
      </div>
      <p class="small muted" role="status" v-if="loading">Updating the product list...</p>
      <div class="banner banner--error" role="alert" v-if="refreshError">
        <span>{{ refreshError }}</span>
        <button class="btn btn--line" type="button" @click="retryRefresh" :disabled="loading">Retry refresh</button>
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

      <div class="grid" :class="{ 'is-loading': loading, 'is-stale': stale }" :aria-busy="loading">
        <ProductCard v-for="(product, index) in items" :key="product.slug" :product="product" :priority="index === 0" />
      </div>

      <div class="empty" v-if="!loading && !refreshError && items.length === 0">
        <h2 class="h2">Nothing here yet</h2>
        <p class="muted">No objects match that combination. The studio is small; try a wider filter.</p>
        <ResuxLink class="btn btn--line" to="/shop">Clear filters</ResuxLink>
      </div>

      <div class="section--tight"></div>
    </div>
  </div>
</template>
