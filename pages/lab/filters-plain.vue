<script setup lang="ts">
import { useAsyncData, useRoute } from "resuxjs"

import type { Facets, ProductListResult } from "~/types/store"

const route = useRoute()
const bag = route.query as Record<string, unknown>
const str = (name: string, fallback = "") => (bag?.[name] == null ? fallback : String(bag[name]))

const params = new URLSearchParams()
params.set("category", str("category", "all"))
params.set("collection", str("collection", "all"))
params.set("sort", str("sort", "curated"))
params.set("pageSize", "24")
if (str("max")) params.set("max", str("max"))

const res = await useAsyncData(`lab-filters:${params.toString()}`, () => $fetch<ProductListResult>(`/api/products?${params.toString()}`))
const facetRes = await useAsyncData("lab-filters:facets", () => $fetch<Facets>("/api/facets"))
const items = res.data.value?.items || []
const total = res.data.value?.total || 0
const facets = facetRes.data.value || {}
</script>

<template>
  <LabShell title="Filter panel, plain build">
    <LabFlow variant="filters" action="/lab/filters-plain" :query="route.query" :facets="facets" :items="items" :total="total" />
    <p class="lab-video-link"><ResuxLink to="/lab/video">Product video</ResuxLink></p>
  </LabShell>
</template>
