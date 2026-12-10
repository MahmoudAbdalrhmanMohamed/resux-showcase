<script setup lang="ts">

import type { Order } from "~/types/store"

import { formatDate, formatPrice, plural } from "~/utils/format"

// First paint: the orders belonging to the signed-in visitor, read during SSR. The session is the
// email they ordered with, carried in the nun-session cookie, and a same-origin /api call made
// during SSR carries that cookie, so the server render is the visitor's own account rather than an
// anonymous one. This is the flow that would break silently if the cookie were dropped.
const mine = await useFetch<{ email: string, signedIn: boolean, orders: Order[], message: string }>("/api/orders/mine")
const sessionEmail = computed(() => mine.data.value?.email || "")
const sessionOrders = computed(() => (mine.data.value?.orders || []) as Order[])

const email = ref("")
const orders = ref<Order[]>([])
const message = ref("")
const busy = ref(false)
const searched = ref(false)

async function lookup() {
  if (busy.value) return
  busy.value = true
  message.value = ""
  try {
    const result = await $fetch<{ orders: Order[], message: string }>(
      `/api/orders?email=${globalThis.encodeURIComponent(email.value.trim())}`
    )
    orders.value = result.orders
    message.value = result.message
    searched.value = true
  } catch {
    message.value = "That lookup did not go through. Try again."
  } finally {
    busy.value = false
  }
}

useSeoMeta({ title: "Account — NŪN", description: "Look up your orders with the email you ordered with." })
</script>

<template>
  <div class="wrap">
    <div class="shop-head">
      <p class="eyebrow">Account</p>
      <h1 class="h1">Your orders</h1>
      <p class="lede">
        No password to remember. Enter the email you ordered with and we will find every order
        attached to it.
      </p>
    </div>

    <div class="section--tight" id="nun-session" v-if="sessionEmail">
      <div class="spread" style="margin-bottom: 10px">
        <p class="eyebrow">Signed in as <span id="nun-session-email">{{ sessionEmail }}</span></p>
        <p class="small muted">
          {{ sessionOrders.length }} {{ plural(sessionOrders.length, "order", "orders") }}
        </p>
      </div>
      <ResuxLink
        v-for="order in sessionOrders"
        :key="'mine-' + order.id"
        :to="'/order/' + order.id"
        class="order-card"
      >
        <span>
          <span class="order-card__id">{{ order.id }}</span>
          <span class="small muted" style="display: block; margin-top: 4px">
            {{ formatDate(order.createdAt) }} · {{ order.items.length }}
            {{ plural(order.items.length, "object", "objects") }}
          </span>
        </span>
        <span class="row">
          <span class="badge" :class="{ 'badge--ok': order.status === 'delivered' }">{{ order.status }}</span>
          <span class="tabular">{{ formatPrice(order.total) }}</span>
        </span>
      </ResuxLink>
      <p class="small muted" style="margin-top: 12px">
        Looking for another address? Enter a different email below.
      </p>
    </div>
    <p class="small muted" id="nun-session-out" v-else>
      Not signed in. Place an order and this page will show it on the next visit, or look one up below.
    </p>

    <div style="max-width: 560px">
      <form class="promo-row" @submit.prevent="lookup">
        <input
          class="input"
          type="email"
          v-model="email"
          placeholder="you@example.com"
          aria-label="Email you ordered with"
          required
        />
        <button class="btn btn--ink" type="submit" :disabled="busy">{{ busy ? "..." : "Find orders" }}</button>
      </form>
      <p class="small muted" style="margin-top: 10px">
        Looking at the demo? Try <strong>demo@nun.studio</strong>.
      </p>
    </div>

    <div class="section--tight" v-if="searched">
      <div class="empty" v-if="orders.length === 0">
        <h2 class="h2">No orders under that email</h2>
        <p class="muted">Check the spelling, or place a first order from the shop.</p>
        <ResuxLink to="/shop" class="btn btn--line">Shop all objects</ResuxLink>
      </div>

      <div v-else>
        <div class="spread" style="margin-bottom: 10px">
          <p class="eyebrow">{{ orders.length }} {{ plural(orders.length, "order", "orders") }}</p>
          <p class="small muted">{{ email }}</p>
        </div>
        <ResuxLink
          v-for="order in orders"
          :key="order.id"
          :to="'/order/' + order.id"
          class="order-card"
        >
          <span>
            <span class="order-card__id">{{ order.id }}</span>
            <span class="small muted" style="display: block; margin-top: 4px">
              {{ formatDate(order.createdAt) }} · {{ order.items.length }}
              {{ plural(order.items.length, "object", "objects") }}
            </span>
          </span>
          <span class="row">
            <span class="badge" :class="{ 'badge--ok': order.status === 'delivered' }">{{ order.status }}</span>
            <span class="tabular">{{ formatPrice(order.total) }}</span>
          </span>
        </ResuxLink>
      </div>
    </div>
  </div>
</template>
