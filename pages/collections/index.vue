<script setup lang="ts">

import type { Collection, Product, ProductListResult } from "~/types/store"

import { formatPrice } from "~/utils/format"
import { imageSrc, images } from "~/shared/images"
import { useAeo } from "resuxjs/aeo"

const [collectionRes, productRes] = await Promise.all([
  useAsyncData("collections:list", () => $fetch<Array<Collection & { count: number, from: number }>>("/api/collections")),
  useAsyncData("collections:products", () => $fetch<ProductListResult>("/api/products?pageSize=24"))
])

const collections = computed(() => collectionRes.data.value ?? [])
const all = computed(() => productRes.data.value?.items ?? [])

function picks(slug: string): Product[] {
  return all.value.filter((product) => product.collection === slug).slice(0, 3)
}

// Canonical for this page, plus a breadcrumb derived from the path.
useAeo()

useSeoMeta({
  title: "Collections — NŪN",
  description: "Three sets put together by the studio: Slow Morning, Desert Light and Table Notes."
})
</script>

<template>
  <div class="wrap">
    <div class="shop-head">
      <p class="eyebrow">Collections</p>
      <h1 class="h1">Three rooms, three sets</h1>
      <p class="lede">
        We do not sell sets as bundles. These are the groupings we actually use when we style a
        table or a corner for a photograph.
      </p>
    </div>

    <section class="section--tight" v-for="collection in collections" :key="collection.slug">
      <div class="split" :class="{ 'split--flip': collections.indexOf(collection) % 2 === 1 }">
        <ResuxLink :to="'/shop?collection=' + collection.slug" class="split__media" :style="{ backgroundColor: images[collection.image].tone }">
          <StoreImage :key="collection.slug" :src="imageSrc(collection.image)" :alt="collection.title" loading="lazy" decoding="async" />
        </ResuxLink>
        <div class="split__body">
          <p class="eyebrow">{{ collection.count }} objects · from {{ formatPrice(collection.from) }}</p>
          <h2 class="h2">{{ collection.title }}</h2>
          <p class="lede">{{ collection.dek }}</p>
          <div class="row" style="gap: 10px; flex-wrap: wrap">
            <ResuxLink
              v-for="item in picks(collection.slug)"
              :key="item.slug"
              :to="'/shop/' + item.slug"
              class="chip"
            >
              {{ item.name }}
            </ResuxLink>
          </div>
          <ResuxLink :to="'/shop?collection=' + collection.slug" class="link-arrow">Shop {{ collection.title }}</ResuxLink>
        </div>
      </div>
    </section>
  </div>
</template>
