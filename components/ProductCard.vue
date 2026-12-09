<script setup lang="ts">

import type { CartItem, Product } from "~/types/store"

import { addItem, readStoredCart, writeStoredCart } from "~/composables/useCart"
import { formatPrice } from "~/utils/format"
import { imageSrc, images } from "~/shared/images"

const props = defineProps<{ product: Product, priority?: boolean }>()
const emit = defineEmits(["add"])
const items = useGlobalState<CartItem[]>("cart", () => [])
const added = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

function quickAdd() {
  const base = items.value.length > 0 ? items.value : readStoredCart()
  items.value = addItem(base, props.product.slug, props.product.finishes[0]?.name || "Natural", 1)
  writeStoredCart(items.value)
  emit("add")
  added.value = true
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    added.value = false
  }, 1600)
}
</script>

<template>
  <article class="card">
    <div class="card__media" :style="{ backgroundColor: images[props.product.image].tone }">
      <ResuxLink :to="'/shop/' + props.product.slug" :aria-label="props.product.name">
        <StoreImage
          :src="imageSrc(props.product.image)"
          :width="images[props.product.image].w"
          :height="images[props.product.image].h"
          :alt="props.product.name"
          :loading="props.priority ? 'eager' : 'lazy'"
          :priority="props.priority"
          decoding="async"
        />
      </ResuxLink>
      <span class="card__flag" v-if="props.product.badge">{{ props.product.badge }}</span>
      <button
        class="card__add"
        :class="{ 'is-added': added }"
        type="button"
        @click="quickAdd"
        :aria-label="'Add ' + props.product.name + ' to cart'"
      >
        {{ added ? "Added" : "Add" }}
      </button>
    </div>

    <div class="card__meta">
      <span class="card__cat">{{ props.product.categoryLabel }}</span>
      <div class="card__row">
        <ResuxLink class="card__name" :to="'/shop/' + props.product.slug">{{ props.product.name }}</ResuxLink>
        <span class="card__price">{{ formatPrice(props.product.price) }}</span>
      </div>
    </div>
  </article>
</template>
