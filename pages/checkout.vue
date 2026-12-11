<script setup lang="ts">

// The order is priced from the cart this browser holds, so a hard load has to read it before
// paint instead of waiting for the first interaction. Per-page opt-in; other pages keep the default.
definePageMeta({ resumeAtLoad: true })

import type { CartItem, CartPricing, ShippingOption } from "~/types/store"

import { cartPayload, readStoredCart, readStoredPromo, writeStoredCart, writeStoredPromo } from "~/composables/useCart"
import { formatPrice } from "~/utils/format"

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
// The window the studio can actually deliver in: tomorrow at the earliest, sixty days out at most.
const deliveryDateProps = computed(() => ({
  inputId: "delivery-date",
  min: deliveryWindow.min,
  max: deliveryWindow.max,
  label: "A day you would like it delivered",
}))

const deliveryWindow = (() => {
  const iso = (date: Date) => date.toISOString().slice(0, 10)
  const min = new Date()
  min.setUTCDate(min.getUTCDate() + 1)
  const max = new Date()
  max.setUTCDate(max.getUTCDate() + 60)
  return { min: iso(min), max: iso(max) }
})()

const shipping = ref("standard")
const submitting = ref(false)
const errors = ref<Record<string, string>>({})
const formError = ref("")

const form = reactive({
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "Cairo",
  note: ""
})

const cities = ["Cairo", "Giza", "Alexandria", "New Cairo", "Sheikh Zayed", "Mansoura", "Port Said", "Luxor", "Aswan"]

async function loadPricing() {
  pricing.value = await $fetch<CartPricing>("/api/cart/price", {
    method: "POST",
    body: { items: payload.value, promo: promo.value }
  })
}

async function loadShipping() {
  const result = await $fetch<{ options: ShippingOption[] }>("/api/shipping/quote", {
    method: "POST",
    body: { city: form.city, subtotal: (pricing.value?.subtotal || 0) - (pricing.value?.discount || 0) }
  })
  options.value = result.options
  let found = false
  for (const entry of options.value) {
    if (entry.id === shipping.value) found = true
  }
  if (!found) {
    shipping.value = options.value.length > 0 ? options.value[0].id : "standard"
  }
}

const ready = ref(false)

onMounted(async () => {
  // The cart lives in this browser, so the order is priced from it after mount.
  items.value = readStoredCart()
  promo.value = readStoredPromo()
  ready.value = true
  await loadPricing()
  await loadShipping()
})

const chosen = computed(() => options.value.find((option) => option.id === shipping.value) || null)
const total = computed(
  () => (pricing.value?.subtotal || 0) - (pricing.value?.discount || 0) + (chosen.value?.price || 0)
)

function pickShipping(id: string) {
  shipping.value = id
}

// The delivery date lives in a hidden field the island writes to, so the submitted form is where the
// handler reads it. The handler stays free of DOM constructors, which resumability does not allow.
function readDeliveryDate(submitter: unknown): string {
  const form = (submitter as { target?: { elements?: Record<string, { value?: string }> } } | null)?.target
  return String(form?.elements?.deliveryDate?.value || "")
}

async function placeOrder(event?: unknown) {
  if (submitting.value) return
  const deliveryDate = readDeliveryDate(event)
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
        shipping: shipping.value,
        ...(deliveryDate ? { deliveryDate } : {})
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
    <!-- The date field is server-rendered on purpose: a Vue island only mounts inside markup the server
         rendered, and everything below this point waits for the browser to read the cart. The hidden input
         belongs to the form further down through the form attribute, so the value still submits with it. -->
    <section class="step" style="padding-bottom: 0; border-bottom: 1px solid var(--line)">
      <div class="step__head">
        <span class="step__num">01</span>
        <h2 class="h3">A day you would like it delivered</h2>
      </div>
      <input type="hidden" name="deliveryDate" id="delivery-date" form="checkout-form" value="" />
      <VueIsland name="DeliveryDate" :props="deliveryDateProps" />
    </section>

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
      <form id="checkout-form" @submit.prevent="placeOrder">
        <section class="step" style="border-top: 0">
          <div class="step__head">
            <span class="step__num">02</span>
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
              <select class="input" id="city" v-model="form.city" @change="loadShipping">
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
            <span class="step__num">03</span>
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
          <p class="form-note">Payment is collected on delivery. No card is stored anywhere.</p>
        </section>

        <div class="banner banner--error" v-if="formError">{{ formError }}</div>

        <button class="btn btn--ink btn--block" type="submit" :disabled="submitting" style="margin-top: 22px">
          {{ submitting ? "Placing the order..." : "Place order · " + formatPrice(total) }}
        </button>
        <p class="form-note" style="margin-top: 12px">
          By placing the order you agree to the fourteen-day return window on stock pieces.
        </p>
      </form>

      <aside class="summary">
        <h2 class="h3">In this order</h2>
        <div class="stack" style="--stack: 12px">
          <div class="spread" v-for="line in pricing?.lines || []" :key="line.slug + line.finish">
            <span class="small">{{ line.name }} <span class="muted">× {{ line.qty }}</span></span>
            <span class="small tabular">{{ formatPrice(line.lineTotal) }}</span>
          </div>
        </div>
        <div class="summary__row" style="border-top: 1px solid var(--line); padding-top: 12px">
          <span>Subtotal</span>
          <span>{{ formatPrice(pricing?.subtotal || 0) }}</span>
        </div>
        <div class="summary__row" v-if="pricing && pricing.discount > 0">
          <span>{{ pricing.promo?.label }}</span>
          <span>− {{ formatPrice(pricing.discount) }}</span>
        </div>
        <div class="summary__row">
          <span>Delivery</span>
          <span>{{ (chosen?.price || 0) === 0 ? "Free" : formatPrice(chosen?.price || 0) }}</span>
        </div>
        <div class="summary__row summary__row--total">
          <span>Total</span>
          <strong>{{ formatPrice(total) }}</strong>
        </div>
        <ResuxLink to="/cart" class="link-quiet small">Edit the cart</ResuxLink>
      </aside>
    </div>
  </div>
</template>

<style scoped>
/* The delivery step sits above the checkout grid so its island can mount, so the grid's own top padding
   would leave a gap between them that the later steps do not have. */
.checkout {
  padding-top: 0;
}
</style>
