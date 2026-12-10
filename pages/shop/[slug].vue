<script setup lang="ts">

import type { CartItem, Product, Review } from "~/types/store"

import { addItem, readStoredCart, writeStoredCart } from "~/composables/useCart"
import { formatDate, formatPrice, plural } from "~/utils/format"
import { imageSrc, images } from "~/shared/images"

import { useAeo } from "resuxjs/aeo"

const route = useRoute()
const slug = String(route.params.slug)

const productRes = await useAsyncData(`product:${slug}`, () => $fetch<Product>(`/api/products/${slug}`))
const product = computed<Product | null>(() => productRes.data.value ?? null)

if (!product.value) {
  throw createError({ statusCode: 404, message: "We do not have that object" })
}

const [relatedRes, reviewRes] = await Promise.all([
  useAsyncData(`product:${slug}:related`, () => $fetch<Product[]>(`/api/products/${slug}/related`)),
  useAsyncData(`product:${slug}:reviews`, () =>
    $fetch<{ reviews: Review[], average: number, total: number, counts: { star: number, count: number }[] }>(
      `/api/products/${slug}/reviews`
    )
  )
])

const related = computed(() => relatedRes.data.value ?? [])
const reviewData = computed(() => reviewRes.data.value ?? { reviews: [], average: 0, total: 0, counts: [] })

const items = useGlobalState<CartItem[]>("cart", () => [])
const finish = ref(product.value?.finishes[0]?.name || "Natural")
const qty = ref(1)
const added = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

function chooseFinish(name: string) {
  finish.value = name
}

function addToCart() {
  if (!product.value) return
  const base = items.value.length > 0 ? items.value : readStoredCart()
  items.value = addItem(base, product.value.slug, finish.value, qty.value)
  writeStoredCart(items.value)
  added.value = true
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    added.value = false
  }, 2000)
}

useSeoMeta({
  title: product.value ? `${product.value.name} — NŪN` : "NŪN",
  description: product.value ? product.value.blurb : ""
})

// Canonical plus a breadcrumb trail built from the path: /shop/giza-vase becomes
// NŪN > Shop > Giza Vase.
useAeo({
  breadcrumb: product.value
    ? [
        { name: "Shop", url: "/shop" },
        { name: product.value.name, url: `/shop/${product.value.slug}` }
      ]
    : false
})
</script>

<template>
  <div class="wrap" v-if="product">
    <nav class="crumbs" aria-label="Breadcrumb">
      <ResuxLink to="/shop">Shop</ResuxLink>
      <span aria-hidden="true">/</span>
      <ResuxLink :to="'/shop?category=' + product.category">{{ product.categoryLabel }}</ResuxLink>
      <span aria-hidden="true">/</span>
      <span>{{ product.name }}</span>
    </nav>

    <div class="pdp">
      <div class="pdp__media" :style="{ backgroundColor: images[product.image].tone }">
        <ProductPicture :image="product.image" :alt="product.name" priority />
      </div>

      <div class="pdp__info">
        <div>
          <p class="eyebrow">{{ product.categoryLabel }} · {{ product.availability === "made-to-order" ? "Made to order" : "In stock" }}</p>
          <h1 class="h1" style="margin-top: 10px">{{ product.name }}</h1>
        </div>

        <div class="pdp__price">
          {{ formatPrice(product.price) }}
          <small>incl. VAT</small>
        </div>

        <p class="lede">{{ product.blurb }}</p>

        <div class="stack" style="--stack: 10px">
          <p class="eyebrow eyebrow--ink">Finish</p>
          <div class="swatches">
            <button
              v-for="entry in product.finishes"
              :key="entry.name"
              class="swatch"
              :class="{ 'is-active': finish === entry.name }"
              type="button"
              @click="chooseFinish(entry.name)"
            >
              <span class="swatch__dot" :style="{ backgroundColor: entry.hex }"></span>
              {{ entry.name }}
            </button>
          </div>
        </div>

        <div class="buy-row">
          <QtyStepper :qty="qty" :label="'Quantity of ' + product.name" @change="qty = $event" />
          <button class="btn btn--ink" type="button" @click="addToCart">
            {{ added ? "Added to cart" : "Add to cart" }}
          </button>
        </div>

        <p class="note-line">{{ product.lead }} · Free delivery over EGP 2,500</p>
        <p class="note-line" v-if="reviewData.total > 0">
          {{ reviewData.average }} out of 5 from {{ reviewData.total }} {{ plural(reviewData.total, "review", "reviews") }}
        </p>

        <div class="acc" style="margin-top: 8px">
          <AccordionItem title="Details and dimensions" :default-open="true">
            <dl>
              <template v-for="detail in product.details" :key="detail.label">
                <dt>{{ detail.label }}</dt>
                <dd>{{ detail.value }}</dd>
              </template>
            </dl>
          </AccordionItem>
          <AccordionItem title="About this object">
            <p v-for="paragraph in product.description" :key="paragraph" style="margin-bottom: 10px">
              {{ paragraph }}
            </p>
          </AccordionItem>
          <AccordionItem title="Materials and care">
            <VueIsland
              name="CareReveal"
              :props="{ care: product.care, note: 'Wipe with a damp cloth. No dishwasher, no direct flame.' }"
            />
          </AccordionItem>
          <AccordionItem title="Delivery and returns">
            <p>
              Cairo and Giza: 1–2 working days. Everywhere else in Egypt: 3–5. Free over EGP
              2,500, otherwise EGP 90. Collection from the Fustat studio is free.
            </p>
            <p style="margin-top: 10px">
              Fourteen days to return an unused object in its packaging. Made-to-order pieces are
              cut to your finish, so those are final sale.
            </p>
          </AccordionItem>
        </div>
      </div>
    </div>

    <section class="section--tight" v-if="reviewData.total > 0">
      <div class="section-head">
        <div>
          <p class="eyebrow">Reviews</p>
          <h2 class="h2" style="margin-top: 8px">What people say after a year</h2>
        </div>
        <div class="rating-big">
          <strong>{{ reviewData.average }}</strong>
          <span class="small muted">{{ reviewData.total }} {{ plural(reviewData.total, "review", "reviews") }}</span>
        </div>
      </div>
      <div class="reviews">
        <article class="review" v-for="review in reviewData.reviews" :key="review.author + review.date">
          <div class="review__head">
            <span class="review__stars" aria-hidden="true">★★★★★</span>
            <strong class="small">{{ review.author }}</strong>
            <span class="small muted">{{ review.city }} · {{ formatDate(review.date) }}</span>
          </div>
          <p class="review__body">{{ review.body }}</p>
        </article>
      </div>
    </section>

    <section class="section--tight" v-if="related.length > 0">
      <div class="section-head">
        <div>
          <p class="eyebrow">Goes with</p>
          <h2 class="h2" style="margin-top: 8px">In the same room</h2>
        </div>
        <ResuxLink to="/shop" class="link-arrow">All objects</ResuxLink>
      </div>
      <div class="grid">
        <ProductCard v-for="entry in related" :key="entry.slug" :product="entry" />
      </div>
    </section>

    <div class="buybar">
      <span class="buybar__price">{{ formatPrice(product.price * qty) }}</span>
      <button class="btn btn--ink" type="button" @click="addToCart">
        {{ added ? "Added" : "Add to cart" }}
      </button>
    </div>
  </div>
</template>
