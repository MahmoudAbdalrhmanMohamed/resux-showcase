<script setup lang="ts">

import type { Order } from "~/types/store"

import { formatDate, formatPrice } from "~/utils/format"
import { imageSrc, images, type ImageKey } from "~/shared/images"

const imageUrl = useResuxImage()
function thumb(key: ImageKey): string {
  return imageUrl(imageSrc(key), { width: 160, height: 200, fit: "cover", format: "webp" })
}

const route = useRoute()
const id = String(route.params.id)
const placed = String(route.query.placed || "") === "1"

const orderRes = await useAsyncData(`order:${id}`, () => $fetch<Order>(`/api/orders/${id}`))
const order = computed<Order | null>(() => orderRes.data.value ?? null)

if (!order.value) {
  throw createError({ statusCode: 404, message: "We cannot find that order" })
}

const steps = ["placed", "in-studio", "shipped", "delivered"]
const labels: Record<string, string> = {
  placed: "Order placed",
  "in-studio": "Packed in the studio",
  shipped: "With the courier",
  delivered: "Delivered"
}

function done(step: string): boolean {
  if (!order.value) return false
  return steps.indexOf(order.value.status) >= steps.indexOf(step)
}

useSeoMeta({ title: `Order ${id} — NŪN`, description: "Your order at the studio." })
</script>

<template>
  <div class="wrap" v-if="order">
    <div class="order-head">
      <p class="eyebrow">{{ placed ? "Thank you" : "Order" }}</p>
      <h1 class="h1">{{ placed ? "It is with the studio" : "Order " + order.id }}</h1>
      <p class="lede" v-if="placed">
        A receipt is on its way to {{ order.email }}. We pack on Sunday, Tuesday and Thursday, and
        you get a message when the courier has it.
        <template v-if="order.deliveryDate">You asked for {{ formatDate(order.deliveryDate) }}.</template>
      </p>
      <p class="lede" v-else>
        Placed {{ formatDate(order.createdAt) }} · {{ order.shippingOption }} · {{ order.eta }}<template v-if="order.deliveryDate"> · You asked for {{ formatDate(order.deliveryDate) }}</template>
      </p>
    </div>

    <div class="cart">
      <div>
        <div class="track">
          <div class="track__step" :class="{ 'is-done': done('placed') }">
            <span class="track__dot"></span>
            <span>{{ labels.placed }}</span>
            <span class="small">{{ formatDate(order.createdAt) }}</span>
          </div>
          <div class="track__step" :class="{ 'is-done': done('in-studio') }">
            <span class="track__dot"></span>
            <span>{{ labels['in-studio'] }}</span>
            <span class="small">{{ done('in-studio') ? "Done" : "Next" }}</span>
          </div>
          <div class="track__step" :class="{ 'is-done': done('shipped') }">
            <span class="track__dot"></span>
            <span>{{ labels.shipped }}</span>
            <span class="small">{{ done('shipped') ? order.eta : "Waiting" }}</span>
          </div>
          <div class="track__step" :class="{ 'is-done': done('delivered') }">
            <span class="track__dot"></span>
            <span>{{ labels.delivered }}</span>
            <span class="small">{{ done('delivered') ? "Signed for" : "—" }}</span>
          </div>
        </div>

        <div style="margin-top: 28px">
          <article class="line" v-for="line in order.items" :key="line.slug + line.finish">
            <div class="line__img" :style="{ backgroundColor: images[line.image].tone }">
              <ResuxLink :to="'/shop/' + line.slug">
                <img :key="line.slug + line.finish" :src="thumb(line.image)" :alt="line.name" width="160" height="200" loading="lazy" decoding="async" />
              </ResuxLink>
            </div>
            <div class="line__body">
              <div class="line__top">
                <ResuxLink class="line__name" :to="'/shop/' + line.slug">{{ line.name }}</ResuxLink>
                <span class="line__price">{{ formatPrice(line.lineTotal) }}</span>
              </div>
              <span class="small muted">{{ line.finish }} · quantity {{ line.qty }}</span>
            </div>
          </article>
        </div>
      </div>

      <aside class="summary">
        <h2 class="h3">Summary</h2>
        <div class="summary__row">
          <span>Subtotal</span>
          <span>{{ formatPrice(order.subtotal) }}</span>
        </div>
        <div class="summary__row" v-if="order.discount > 0">
          <span>Discount {{ order.promo ? "(" + order.promo + ")" : "" }}</span>
          <span>− {{ formatPrice(order.discount) }}</span>
        </div>
        <div class="summary__row">
          <span>Delivery</span>
          <span>{{ order.shipping === 0 ? "Free" : formatPrice(order.shipping) }}</span>
        </div>
        <div class="summary__row summary__row--total">
          <span>Total</span>
          <strong>{{ formatPrice(order.total) }}</strong>
        </div>
        <div style="border-top: 1px solid var(--line); padding-top: 14px" class="stack">
          <p class="eyebrow">Delivering to</p>
          <p class="small">{{ order.name }}<br />{{ order.address }}<br />{{ order.city }}<br />{{ order.phone }}</p>
          <p class="small muted" v-if="order.note">“{{ order.note }}”</p>
        </div>
        <ResuxLink to="/account" class="link-quiet small">All orders</ResuxLink>
      </aside>
    </div>
  </div>
</template>
