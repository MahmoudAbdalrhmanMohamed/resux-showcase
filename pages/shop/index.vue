<script setup lang="ts">

import { plural } from "~/utils/format"

const route = useRoute()

const category = ref(String(route.query.category || "all"))
const collection = ref(String(route.query.collection || "all"))
const sort = ref("curated")
const max = ref(0)
const search = ref("")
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

function pickCategory(slug: string) {
  if (category.value === slug) return
  category.value = slug
  refresh()
}

function pickSort(value: string) {
  if (sort.value === value) return
  sort.value = value
  refresh()
}

function pickBand(min: number, top: number | null) {
  const next = top === null ? 0 : top
  max.value = max.value === next ? 0 : next
  refresh()
}

function clearFilters() {
  category.value = "all"
  collection.value = "all"
  max.value = 0
  search.value = ""
  refresh()
}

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
          <button
            class="chip"
            :class="{ 'is-active': category === 'all' }"
            type="button"
            @click="pickCategory('all')"
          >
            All
          </button>
          <button
            v-for="entry in facets?.categories || []"
            :key="entry.slug"
            class="chip"
            :class="{ 'is-active': category === entry.slug }"
            type="button"
            @click="pickCategory(entry.slug)"
          >
            {{ entry.label }} ({{ entry.count }})
          </button>
        </div>

        <label class="row" style="gap: 8px">
          <span class="eyebrow" style="white-space: nowrap">Sort</span>
          <select class="select" :value="sort" @change="pickSort(($event.target as HTMLSelectElement).value)">
            <option v-for="option in sorts" :key="option.id" :value="option.id">{{ option.label }}</option>
          </select>
        </label>
      </div>
    </div>

    <div class="wrap">
      <div class="result-line">
        <span class="small muted">{{ total }} {{ plural(total, "object", "objects") }}</span>
        <button class="chip" type="button" v-if="hasFilters" @click="clearFilters">Clear filters</button>
      </div>

      <div class="chips" style="margin-bottom: 26px" role="group" aria-label="Filter by price">
        <button
          v-for="band in facets?.priceBands || []"
          :key="band.id"
          class="chip"
          :class="{ 'is-active': band.max !== null && max === band.max }"
          type="button"
          @click="pickBand(band.min, band.max)"
        >
          {{ band.label }} ({{ band.count }})
        </button>
      </div>

      <div class="grid" :class="{ 'is-loading': loading }">
        <ProductCard v-for="product in items" :key="product.slug" :product="product" />
      </div>

      <div class="empty" v-if="!loading && items.length === 0">
        <h2 class="h2">Nothing here yet</h2>
        <p class="muted">No objects match that combination. The studio is small; try a wider filter.</p>
        <button class="btn btn--line" type="button" @click="clearFilters">Clear filters</button>
      </div>

      <div class="section--tight"></div>
    </div>
  </div>
</template>
