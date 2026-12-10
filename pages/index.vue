<script setup lang="ts">

import type { Collection, Facets, JournalPost, ProductListResult } from "~/types/store"

import { formatDate, formatPrice } from "~/utils/format"
import { imageSrc, images } from "~/shared/images"
import { useAeo } from "resuxjs/aeo"

const [featured, collectionData, posts, facets] = await Promise.all([
  useAsyncData("home:featured", () => $fetch<ProductListResult>("/api/products?pageSize=4&sort=newest")),
  useAsyncData("home:collections", () => $fetch<Array<Collection & { count: number, from: number }>>("/api/collections")),
  useAsyncData("home:journal", () => $fetch<JournalPost[]>("/api/journal")),
  useAsyncData("home:facets", () => $fetch<Facets>("/api/facets"))
])

const newThisWeek = computed(() => featured.data.value?.items ?? [])
const collections = computed(() => collectionData.data.value ?? [])
const journal = computed(() => posts.data.value ?? [])
const totalObjects = computed(() => facets.data.value?.total ?? 0)

const band = [
  "Handmade in Cairo",
  "Fired in batches of forty",
  "Free delivery over EGP 2,500",
  "Ships worldwide",
  "Repairs, not replacements"
]

// Canonical for this page, plus a breadcrumb derived from the path.
useAeo()

useSeoMeta({
  title: "NŪN — objects made slowly in Cairo",
  description: "Stoneware, linen and brass from a small studio in Fustat, Cairo. Fired in batches, woven on a floor loom, hammered by hand."
})
</script>

<template>
  <div>
    <section class="hero">
      <div class="hero__text">
        <p class="eyebrow">Fustat, Cairo — since 2019</p>
        <h1 class="display">Objects made <em>slowly</em>, for rooms that get used.</h1>
        <p class="lede">
          Stoneware, linen and brass from a studio with three kilns and a floor loom. Made in
          batches, priced without the middle.
        </p>
        <div class="hero__actions">
          <ResuxLink to="/shop" class="btn btn--ink">Shop all {{ totalObjects }} objects</ResuxLink>
          <ResuxLink to="/journal" class="link-arrow">Read the journal</ResuxLink>
        </div>
      </div>
      <div class="hero__media" :style="{ backgroundColor: images.hero.tone }">
        <StoreImage
          :src="imageSrc('hero')"
          :width="images.hero.w"
          :height="images.hero.h"
          alt="A stoneware vase, a linen table lamp and a celadon bowl on a plaster surface in late afternoon light"
          loading="eager"
          fetchpriority="high"
        />
        <span class="hero__stamp">Photographed in the studio, 4pm</span>
      </div>
    </section>

    <div class="band" aria-hidden="true">
      <div class="band__track">
        <span v-for="item in band" :key="item">{{ item }}</span>
        <span v-for="item in band" :key="'b-' + item">{{ item }}</span>
      </div>
    </div>

    <section class="section">
      <div class="wrap">
        <div class="section-head">
          <div>
            <p class="eyebrow">New this week</p>
            <h2 class="h2" style="margin-top: 8px">Just out of the kiln</h2>
          </div>
          <ResuxLink to="/shop" class="link-arrow">All objects</ResuxLink>
        </div>
        <div class="grid grid--four">
          <ProductCard
            v-for="product in newThisWeek"
            :key="product.slug"
            :product="product"
            :priority="true"
          />
        </div>
      </div>
    </section>

    <section class="section section--sand">
      <div class="wrap">
        <div class="section-head">
          <div>
            <p class="eyebrow">Collections</p>
            <h2 class="h2" style="margin-top: 8px">Three ways to start a room</h2>
          </div>
          <ResuxLink to="/collections" class="link-arrow">See all</ResuxLink>
        </div>
        <div class="collections">
          <ResuxLink
            v-for="collection in collections"
            :key="collection.slug"
            :to="'/shop?collection=' + collection.slug"
            class="collection"
          >
            <div class="collection__media" :style="{ backgroundColor: images[collection.image].tone }">
              <StoreImage
                :key="collection.slug"
                :src="imageSrc(collection.image)"
                :alt="collection.title"
                loading="lazy"
                decoding="async"
              />
              <span class="collection__count">{{ collection.count }} objects</span>
            </div>
            <div class="collection__body">
              <p class="collection__title">{{ collection.title }}</p>
              <p class="collection__dek">{{ collection.dek }}</p>
              <span class="collection__foot">
                <span>From {{ formatPrice(collection.from) }}</span>
                <span class="collection__arrow" aria-hidden="true">→</span>
              </span>
            </div>
          </ResuxLink>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="split">
          <div class="split__media" :style="{ backgroundColor: images['editorial-a'].tone }">
            <StoreImage
              :src="imageSrc('editorial-a')"
              alt="A potter's hands shaping a wet clay vessel on the wheel"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div class="split__body">
            <p class="eyebrow">The studio</p>
            <h2 class="h2">Three kilns, forty plates, one long afternoon.</h2>
            <p class="lede">
              Everything here is made on a street off Salah Salem, by four people and one
              apprentice. We fire twice a week and we do not sell what we would not keep.
            </p>
            <ResuxLink to="/studio" class="link-arrow">Inside the studio</ResuxLink>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="wrap">
        <div class="section-head">
          <div>
            <p class="eyebrow">From the journal</p>
            <h2 class="h2" style="margin-top: 8px">Notes from the wheel</h2>
          </div>
          <ResuxLink to="/journal" class="link-arrow">All notes</ResuxLink>
        </div>
        <div class="journal-list">
          <ResuxLink
            v-for="post in journal"
            :key="post.slug"
            :to="'/journal/' + post.slug"
            class="journal-row"
          >
            <div class="journal-row__top">
              <span class="eyebrow">{{ formatDate(post.date) }}</span>
              <span class="journal-row__title">{{ post.title }}</span>
              <span class="small muted">{{ post.readTime }}</span>
            </div>
            <span class="journal-row__dek small muted">{{ post.dek }}</span>
          </ResuxLink>
        </div>
      </div>
    </section>
  </div>
</template>
