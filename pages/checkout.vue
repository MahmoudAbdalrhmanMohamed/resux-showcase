<script setup lang="ts">

// The order is priced from the cart this browser holds, so a hard load has to read it before
// paint instead of waiting for the first interaction. Per-page opt-in; other pages keep the default.
definePageMeta({ resumeAtLoad: true })

import type { CartItem, CartPricing, ShippingOption } from "~/types/store"

import { cartPayload, readStoredCart, readStoredPromo, writeStoredCart, writeStoredPromo } from "~/composables/useCart"
import { formatPrice } from "~/utils/format"
import { applyFailedShippingQuote } from "~/utils/failedShippingQuoteState.mjs"

const router = useRouter()
const items = useGlobalState<CartItem[]>("cart", () => [])
const promo = useGlobalState<string>("cart-promo", () => "")
const payload = computed(() => cartPayload(items.value))

function clear() {
  items.value = []
  promo.value = ""
  writeStoredCart([])
  writeStoredPromo("")
}

const pricing = ref<CartPricing | null>(null)
const options = ref<ShippingOption[]>([])
const shipping = ref("")
const pricingLoading = ref(false)
const pricingError = ref("")
const shippingLoading = ref(false)
const shippingError = ref("")
const submitting = ref(false)
const errors = ref<Record<string, string>>({})
const formError = ref("")
let shippingRequestId = 0

const form = reactive({
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "Cairo",
  note: ""
})

const cities = ["Cairo", "Giza", "Alexandria", "New Cairo", "Sheikh Zayed", "Mansoura", "Port Said", "Luxor", "Aswan"]

async function loadPricing(): Promise<boolean> {
  if (pricingLoading.value) return false
  pricingLoading.value = true
  pricingError.value = ""
  shippingError.value = ""
  pricing.value = null
  options.value = []
  shipping.value = ""
  try {
    pricing.value = await $fetch<CartPricing>("/api/cart/price", {
      method: "POST",
      body: { items: payload.value, promo: promo.value }
    })
    return true
  } catch {
    pricing.value = null
    options.value = []
    shipping.value = ""
    pricingError.value = "Could not load current prices. Retry before placing your order."
    return false
  } finally {
    pricingLoading.value = false
  }
}

async function loadShipping(): Promise<boolean> {
  if (!pricing.value) return false
  const requestId = ++shippingRequestId
  const city = form.city
  const selectedBeforeRequest = shipping.value
  const subtotal = pricing.value.subtotal - pricing.value.discount
  options.value = []
  shippingError.value = ""
  shippingLoading.value = true
  try {
    const result = await $fetch<{ options: ShippingOption[] }>("/api/shipping/quote", {
      method: "POST",
      body: { city, subtotal }
    })
    if (requestId !== shippingRequestId || form.city !== city) return false
    const nextOptions = result.options ?? []
    if (nextOptions.length === 0) {
      shipping.value = ""
      shippingError.value = `No delivery options are available for ${city}. Retry the quote or choose another city.`
      return false
    }
    options.value = nextOptions
    shipping.value = nextOptions.some((entry) => entry.id === selectedBeforeRequest)
      ? selectedBeforeRequest
      : nextOptions[0].id
    return true
  } catch {
    const failedState = { options: options.value, shipping: shipping.value, shippingError: shippingError.value }
    if (applyFailedShippingQuote(failedState, requestId, shippingRequestId, city, form.city)) {
      options.value = failedState.options as ShippingOption[]
      shipping.value = failedState.shipping
      shippingError.value = failedState.shippingError
    }
    return false
  } finally {
    if (requestId === shippingRequestId) shippingLoading.value = false
  }
}

async function loadCheckout() {
  if (await loadPricing()) await loadShipping()
}

function retryPricing() {
  if (pricingLoading.value || shippingLoading.value) return
  void loadCheckout()
}

function retryShipping() {
  if (shippingLoading.value) return
  void loadShipping()
}

function handleCityChange(event: Event) {
  form.city = (event.target as HTMLSelectElement).value
  void loadShipping()
}

const ready = ref(false)

onMounted(async () => {
  // The cart lives in this browser, so the order is priced from it after mount.
  items.value = readStoredCart()
  promo.value = readStoredPromo()
  ready.value = true
  await loadCheckout()
})

const chosen = computed(() => options.value.find((option) => option.id === shipping.value) || null)
const canPlaceOrder = computed(
  () => Boolean(pricing.value && chosen.value && !pricingLoading.value && !shippingLoading.value)
)
const total = computed<number | null>(() => {
  if (!pricing.value || !chosen.value) return null
  return pricing.value.subtotal - pricing.value.discount + chosen.value.price
})

function pickShipping(id: string) {
  if (options.value.some((option) => option.id === id)) shipping.value = id
}

async function placeOrder() {
  if (submitting.value) return
  if (!canPlaceOrder.value || total.value === null) {
    formError.value = "Current prices and delivery options must load before placing the order."
    return
  }
  submitting.value = true
  errors.value = {}
  formError.value = ""
  try {
    const result = await $fetch<{ ok: boolean, order: { id: string } }>("/api/checkout", {
      method: "POST",
      body: {
        customer: { ...form },
        items: payload.value,
        promo: promo.value,
        shipping: shipping.value
      }
    })
    clear()
    await router.push(`/order/${result.order.id}?placed=1`)
  } catch (error) {
    const data = (error as { data?: { errors?: Record<string, string> } }).data
    if (data?.errors) {
      errors.value = data.errors
      formError.value = "Check the highlighted fields."
    } else {
      formError.value = "The order did not go through. Nothing was charged. Try again."
    }
  } finally {
    submitting.value = false
  }
}

useSeoMeta({ title: "Checkout — NŪN", description: "Two steps and the studio takes it from there." })
</script>

<template>
  <div class="wrap">
    <div class="shop-head">
      <p class="eyebrow">Checkout</p>
      <h1 class="h1">Almost in the studio</h1>
      <p class="lede">Cash on delivery or card at the door. We email a receipt the moment the order lands.</p>
    </div>

    <!-- The order lives in this browser, so the server cannot know it. Until the browser has
         read it the page shows a neutral pending line rather than nothing: a hard refresh used
         to leave the heading and the copy, then empty space where the form should be. The empty
         state appears only once the cart has been read and is genuinely empty. -->
    <div class="cart-pending" v-if="!ready">
      <!-- Same rule as /cart: with scripts off, the live line would claim a read that cannot
           happen, so the noscript style hides it and the explanation below stays. -->
      <noscript>
        <style>.cart-pending__live { display: none; }</style>
      </noscript>
      <p class="muted cart-pending__live">Your order is kept in this browser, and this browser is reading it now.</p>
      <noscript>
        <p class="muted">
          Your order is kept in this browser, and this browser is not running scripts, so it
          cannot be shown here. Write to the studio at
          <a class="link-quiet" href="mailto:studio@nun.studio">studio@nun.studio</a> and we
          will take the order by email.
        </p>
      </noscript>
    </div>

    <div class="empty" v-else-if="items.length === 0">
      <h2 class="h2">The cart is empty</h2>
      <p class="muted">There is nothing to check out yet.</p>
      <ResuxLink to="/shop" class="btn btn--ink">Shop all objects</ResuxLink>
    </div>

    <div class="checkout" v-else>
      <form @submit.prevent="placeOrder">
        <p class="small muted" role="status" v-if="pricingLoading">Checking current prices...</p>
        <div class="banner banner--error" role="alert" v-if="pricingError">
          <span>{{ pricingError }}</span>
          <button class="btn btn--line" type="button" @click="retryPricing" :disabled="pricingLoading || shippingLoading">Retry pricing</button>
        </div>
        <section class="step" style="border-top: 0">
          <div class="step__head">
            <span class="step__num">01</span>
            <h2 class="h3">Who is it for</h2>
          </div>
          <div class="form-grid">
            <div class="field">
              <label for="name">Full name</label>
              <input class="input" id="name" v-model="form.name" autocomplete="name" placeholder="Nour Abdelrahman" />
              <span class="field__error" v-if="errors.name">{{ errors.name }}</span>
            </div>
            <div class="field">
              <label for="email">Email</label>
              <input class="input" id="email" type="email" v-model="form.email" autocomplete="email" placeholder="you@example.com" />
              <span class="field__error" v-if="errors.email">{{ errors.email }}</span>
            </div>
            <div class="field">
              <label for="phone">Mobile</label>
              <input class="input" id="phone" v-model="form.phone" autocomplete="tel" placeholder="+20 100 000 0000" />
              <span class="field__error" v-if="errors.phone">{{ errors.phone }}</span>
            </div>
            <div class="field">
              <label for="city">City</label>
              <select class="input" id="city" v-model="form.city" @change="handleCityChange" :disabled="!pricing || pricingLoading">
                <option v-for="city in cities" :key="city" :value="city">{{ city }}</option>
              </select>
              <span class="field__error" v-if="errors.city">{{ errors.city }}</span>
            </div>
            <div class="field field--wide">
              <label for="address">Street, building, apartment</label>
              <input class="input" id="address" v-model="form.address" autocomplete="street-address" placeholder="14 Sharia Brazil, Zamalek, floor 3" />
              <span class="field__error" v-if="errors.address">{{ errors.address }}</span>
            </div>
            <div class="field field--wide">
              <label for="note">Note for the courier (optional)</label>
              <input class="input" id="note" v-model="form.note" placeholder="Leave with the doorman" />
            </div>
          </div>
        </section>

        <section class="step">
          <div class="step__head">
            <span class="step__num">02</span>
            <h2 class="h3">How it gets to you</h2>
          </div>
          <div class="stack" style="--stack: 10px">
            <label
              v-for="option in options"
              :key="option.id"
              class="option"
              :class="{ 'is-active': shipping === option.id }"
            >
              <span class="option__label">
                <span class="dot"></span>
                <span>
                  <strong class="small">{{ option.name }}</strong>
                  <span class="small muted" style="display: block">{{ option.eta }}</span>
                </span>
              </span>
              <span class="option__price">{{ option.price === 0 ? "Free" : formatPrice(option.price) }}</span>
              <input
                type="radio"
                name="shipping"
                class="sr-only"
                :value="option.id"
                :checked="shipping === option.id"
                @change="pickShipping(option.id)"
              />
            </label>
          </div>
          <p class="small muted" role="status" v-if="shippingLoading">Checking delivery options for {{ form.city }}...</p>
          <div class="banner banner--error" role="alert" v-if="shippingError">
            <span>{{ shippingError }}</span>
            <button class="btn btn--line" type="button" @click="retryShipping" :disabled="shippingLoading">Retry quote</button>
          </div>
          <p class="form-note">Payment is collected on delivery. No card is stored anywhere.</p>
        </section>

        <div class="banner banner--error" v-if="formError">{{ formError }}</div>

        <button class="btn btn--ink btn--block" type="submit" :disabled="submitting || !canPlaceOrder" style="margin-top: 22px">
          {{ submitting ? "Placing the order..." : total === null ? "Checking price and delivery..." : "Place order · " + formatPrice(total) }}
        </button>
        <p class="form-note" style="margin-top: 12px">
          By placing the order you agree to the fourteen-day return window on stock pieces.
        </p>
      </form>

      <aside class="summary">
        <h2 class="h3">In this order</h2>
        <div class="stack" style="--stack: 12px" v-if="pricing">
          <div class="spread" v-for="line in pricing.lines" :key="line.slug + line.finish">
            <span class="small">{{ line.name }} <span class="muted">× {{ line.qty }}</span></span>
            <span class="small tabular">{{ formatPrice(line.lineTotal) }}</span>
          </div>
        </div>
        <p class="small muted" v-else>Order lines appear after current prices load.</p>
        <div class="summary__row" style="border-top: 1px solid var(--line); padding-top: 12px" v-if="pricing">
          <span>Subtotal</span>
          <span>{{ formatPrice(pricing.subtotal) }}</span>
        </div>
        <div class="summary__row" v-if="pricing && pricing.discount > 0">
          <span>{{ pricing.promo?.label }}</span>
          <span>− {{ formatPrice(pricing.discount) }}</span>
        </div>
        <div class="summary__row">
          <span>Delivery</span>
          <span>{{ chosen ? (chosen.price === 0 ? "Free" : formatPrice(chosen.price)) : shippingLoading ? "Checking..." : "Unavailable" }}</span>
        </div>
        <div class="summary__row summary__row--total">
          <span>Total</span>
          <strong>{{ total === null ? "—" : formatPrice(total) }}</strong>
        </div>
        <ResuxLink to="/cart" class="link-quiet small">Edit the cart</ResuxLink>
      </aside>
    </div>
  </div>
</template>
