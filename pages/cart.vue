<script setup lang="ts">

// The cart lives in this browser, so a hard load has to read it before paint instead of waiting
// for the first interaction. This is the per-page opt-in; every other page keeps the default.
definePageMeta({ resumeAtLoad: true })

import type { CartItem, CartPricing } from "~/types/store"

import { cartPayload, readStoredCart, readStoredPromo, removeItem, setItemQty, writeStoredCart, writeStoredPromo } from "~/composables/useCart"
import { formatPrice, plural } from "~/utils/format"
import { imageSrc, images, type ImageKey } from "~/shared/images"

// A line thumbnail is drawn at most 160px wide; the full 1122px product file is 54 KB and a
// transformed 160x200 cover crop is about 1 KB.
const imageUrl = useResuxImage()
function thumb(key: ImageKey): string {
  return imageUrl(imageSrc(key), { width: 160, height: 200, fit: "cover", format: "webp" })
}

// Read from the plugin that provides it, so the promise is app configuration rather than page copy.
const delivery = (useResuxApp().provides as { delivery?: { promise: string, freeOver: number, courier: string } }).delivery
const items = useGlobalState<CartItem[]>("cart", () => [])
const promo = useGlobalState<string>("cart-promo", () => "")
const payload = computed(() => cartPayload(items.value))
const pricing = ref<CartPricing | null>(null)
const busy = ref(false)
const promoInput = ref(promo.value)
const promoMessage = ref("")
let timer: ReturnType<typeof setTimeout> | null = null

async function price() {
  busy.value = true
  try {
    pricing.value = await $fetch<CartPricing>("/api/cart/price", {
      method: "POST",
      body: { items: payload.value, promo: promo.value }
    })
  } finally {
    busy.value = false
  }
}

const ready = ref(false)

onMounted(async () => {
  // The cart belongs to this browser, so it is read here and not on the server.
  items.value = readStoredCart()
  promo.value = readStoredPromo()
  promoInput.value = promo.value
  ready.value = true
  await price()
})

watch(items, (next) => {
  if (ready.value) writeStoredCart(next)
})

watch(promo, (next) => {
  if (ready.value) writeStoredPromo(next)
})

function schedule() {
  if (timer) clearTimeout(timer)
  timer = setTimeout(price, 180)
}

function qtyOf(slug: string, finish: string): number {
  for (const item of items.value) if (item.slug === slug && item.finish === finish) return item.qty
  return 0
}

// The line quantity and the money the user just changed come from local state with
// the unit price the server sent, so one click shows one result. Promo and delivery
// stay the server's numbers: only it can price those rules, and it recomputes the
// order at checkout.
const localLines = computed(() => {
  const out: CartPricing["lines"] = []
  for (const line of pricing.value?.lines || []) {
    const qty = qtyOf(line.slug, line.finish)
    if (qty > 0) out.push({ ...line, qty, lineTotal: line.unitPrice * qty })
  }
  return out
})
const localCount = computed(() => localLines.value.reduce((n, line) => n + line.qty, 0))
const localSubtotal = computed(() => localLines.value.reduce((n, line) => n + line.lineTotal, 0))
const localDiscount = computed(() => pricing.value?.discount || 0)
const localAfterDiscount = computed(() => Math.max(0, localSubtotal.value - localDiscount.value))
// Delivery comes from the rule the server states in its own response, applied to the
// local subtotal, so the threshold case is right before the next round trip.
const localDelivery = computed(() => {
  const rule = pricing.value?.shippingRule
  if (!rule) return pricing.value?.shipping || 0
  // An empty cart has no delivery line at all; the server still reports the
  // full threshold as a gap, and that difference is display-only, not a bug.
  if (localLines.value.length === 0) return 0
  const basis = rule.basis === "subtotal" ? localSubtotal.value : localAfterDiscount.value
  return basis >= rule.freeFrom ? 0 : rule.standardFee
})
const localGap = computed(() => {
  const rule = pricing.value?.shippingRule
  // Empty cart: the line is hidden, so the client's 0 against the server's full
  // threshold is display behaviour, kept on purpose.
  if (!rule || localLines.value.length === 0) return 0
  const basis = rule.basis === "subtotal" ? localSubtotal.value : localAfterDiscount.value
  return Math.max(0, rule.freeFrom - basis)
})
const localTotal = computed(() => localAfterDiscount.value + localDelivery.value)

function changeQty(slug: string, finish: string, qty: number) {
  items.value = setItemQty(items.value, slug, finish, qty)
  schedule()
}

function drop(slug: string, finish: string) {
  items.value = removeItem(items.value, slug, finish)
  schedule()
}

async function applyPromo() {
  const code = promoInput.value.trim()
  if (!code) return
  const result = await $fetch<{ valid: boolean, message: string }>("/api/promo", {
    method: "POST",
    body: { code, subtotal: pricing.value?.subtotal ?? 0 }
  })
  promoMessage.value = result.message
  if (result.valid) {
    promo.value = code.toUpperCase()
    await price()
  } else {
    promo.value = ""
    await price()
  }
}

function dropPromo() {
  promo.value = ""
  promoInput.value = ""
  promoMessage.value = ""
  price()
}

useSeoMeta({ title: "Cart — NŪN", description: "The objects you have chosen." })
</script>

<template>
  <div class="wrap">
    <div class="shop-head">
      <p class="eyebrow">Cart</p>
      <h1 class="h1">Your objects</h1>
        <p class="small muted" id="nun-delivery-promise">{{ delivery ? delivery.promise : "" }}</p>
    </div>

    <!-- The cart lives in this browser, so the server cannot know it. Until the browser has
         read it the page shows a neutral pending line: the empty state would tell a customer
         with a full cart that it is empty, and rendering nothing left a blank band between
         the header and the footer with no explanation. The empty state appears only once the
         cart has been read and is genuinely empty. -->
    <div class="cart-pending" v-if="!ready">
      <!-- With scripts off the live line is a lie: it says the browser is reading the cart when
           nothing will read it. The noscript style is the only way to know, at paint time, that
           scripts are off, so it hides that line and leaves the explanation below it. -->
      <noscript>
        <style>.cart-pending__live { display: none; }</style>
      </noscript>
      <p class="muted cart-pending__live">Your cart is kept in this browser, and this browser is reading it now.</p>
      <noscript>
        <p class="muted">
          Your cart is kept in this browser, and this browser is not running scripts, so it
          cannot be shown here. Write to the studio at
          <a class="link-quiet" href="mailto:studio@nun.studio">studio@nun.studio</a> and we
          will take the order by email.
        </p>
      </noscript>
    </div>

    <div class="empty" v-else-if="items.length === 0">
      <h2 class="h2">Nothing in the cart yet</h2>
      <p class="muted">Start with a bowl, or with whatever you came for.</p>
      <ResuxLink to="/shop" class="btn btn--ink">Shop all objects</ResuxLink>
    </div>

    <div class="cart" v-else>
      <div :class="{ 'is-loading': busy }">
        <article class="line" v-for="line in localLines" :key="line.slug + line.finish">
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
            <span class="small muted">{{ line.finish }} · {{ formatPrice(line.unitPrice) }} each</span>
            <div class="line__controls">
              <QtyStepper
                :key="line.slug + line.finish"
                :qty="qtyOf(line.slug, line.finish)"
                :label="'Quantity of ' + line.name"
                @change="changeQty(line.slug, line.finish, $event)"
              />
              <button class="line__remove" type="button" @click="drop(line.slug, line.finish)">Remove</button>
            </div>
          </div>
        </article>

        <p class="small muted" style="margin-top: 18px">
          Prices include VAT. Delivery is calculated from the studio, not from a warehouse.
        </p>
      </div>

      <aside class="summary">
        <h2 class="h3">Summary</h2>

        <div class="summary__row">
          <span>Subtotal ({{ localCount }} {{ plural(localCount, "object", "objects") }})</span>
          <span>{{ formatPrice(localSubtotal) }}</span>
        </div>

        <div class="summary__row" v-if="pricing && pricing.discount > 0">
          <span>{{ pricing.promo?.label }}</span>
          <span>− {{ formatPrice(pricing.discount) }}</span>
        </div>

        <div class="summary__row">
          <span>Delivery</span>
          <span>{{ localDelivery === 0 ? "Free" : formatPrice(localDelivery) }}</span>
        </div>

        <div class="summary__row" v-if="localGap > 0">
          <span class="small muted">Add {{ formatPrice(localGap) }} for free delivery</span>
        </div>

        <div class="summary__row summary__row--total">
          <span>Total</span>
          <strong>{{ formatPrice(localTotal) }}</strong>
        </div>

        <form class="promo-row" @submit.prevent="applyPromo" v-if="!pricing?.promo">
          <input
            class="input input--mono"
            type="text"
            v-model="promoInput"
            placeholder="Promo code"
            aria-label="Promo code"
          />
          <button class="btn btn--line" type="submit">Apply</button>
        </form>
        <button class="line__remove" type="button" v-else @click="dropPromo">Remove code</button>
        <p class="small muted" v-if="promoMessage">{{ promoMessage }}</p>

        <ResuxLink to="/checkout" class="btn btn--ink btn--block">Checkout</ResuxLink>
        <ResuxLink to="/shop" class="link-quiet small" style="justify-self: center">Keep looking</ResuxLink>
      </aside>
    </div>
  </div>
</template>
