<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  RxAlert,
  RxBadge,
  RxButton,
  RxCard,
  RxDivider,
  RxInput,
  RxSelect,
  RxSkeleton,
  RxSwitch,
  RxTextarea,
  RxTooltip
} from 'resuxjs/ui'

const props = defineProps<{
  cities: string[]
  items: { name: string; qty: number; total: number }[]
  subtotal: number
  delivery: number
  freeFrom: number
}>()

const name = ref('')
const email = ref('')
const phone = ref('')
const city = ref('')
const notes = ref('')
const gift = ref(false)
const submitting = ref(false)
const sent = ref(false)
const errors = ref<string[]>([])

const total = computed(() => props.subtotal + (props.subtotal >= props.freeFrom ? 0 : props.delivery))
const giftFee = computed(() => (gift.value ? 60 : 0))

function validate(): string[] {
  const found: string[] = []
  if (name.value.trim().length < 2) found.push('Add the name the courier should ask for.')
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) found.push('That email address looks incomplete.')
  if (phone.value.replace(/[^0-9]/g, '').length < 10) found.push('A phone number the courier can reach.')
  if (!city.value) found.push('Choose the city for delivery.')
  return found
}

async function submit() {
  errors.value = validate()
  if (errors.value.length) return
  submitting.value = true
  try {
    const res = await fetch('/api/shipping/quote', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ city: city.value, subtotal: props.subtotal })
    })
    const data = await res.json()
    if (!data || !data.options) errors.value = ['The studio could not quote delivery just now.']
    else sent.value = true
  } catch {
    errors.value = ['The studio could not quote delivery just now.']
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="checkout-island">
    <RxCard>
      <div class="island-head">
        <h2 class="h3">Where it goes</h2>
        <RxBadge tone="success">In stock</RxBadge>
      </div>
      <RxDivider label="Delivery details" />
      <div class="island-field">
        <label for="island-name">Name</label>
        <RxInput id="island-name" v-model="name" placeholder="Who receives it" autocomplete="name" />
      </div>
      <div class="island-field">
        <label for="island-email">Email</label>
        <RxInput id="island-email" v-model="email" type="email" placeholder="you@example.com" autocomplete="email" />
      </div>
      <div class="island-field">
        <label for="island-phone">Phone</label>
        <RxInput id="island-phone" v-model="phone" type="tel" placeholder="+20 100 000 0000" autocomplete="tel" />
      </div>
      <div class="island-field">
        <label for="island-city">City</label>
        <RxSelect id="island-city" v-model="city" :options="props.cities" placeholder="Choose a city" />
      </div>
      <div class="island-field">
        <label for="island-notes">Notes for the studio</label>
        <RxTextarea id="island-notes" v-model="notes" :rows="3" placeholder="Anything the courier should know" />
      </div>
      <div class="island-field island-field--row">
        <span>Gift wrap, linen and paper, EGP 60</span>
        <RxSwitch v-model="gift" />
      </div>

      <RxAlert v-if="errors.length" tone="error" title="Before we send it">
        <ul class="island-errors">
          <li v-for="message in errors" :key="message">{{ message }}</li>
        </ul>
      </RxAlert>
      <RxAlert v-else-if="sent" tone="success" title="Delivery quoted">
        The studio has your details for {{ city }}.
      </RxAlert>

      <RxDivider />
      <dl class="island-summary">
        <div v-for="item in props.items" :key="item.name">
          <dt>{{ item.name }} × {{ item.qty }}</dt>
          <dd>{{ item.total.toLocaleString("en-EG") }}</dd>
        </div>
        <div v-if="giftFee">
          <dt>Gift wrap</dt>
          <dd>{{ giftFee.toLocaleString("en-EG") }}</dd>
        </div>
        <div class="island-summary__total">
          <dt>Total</dt>
          <dd>EGP {{ (total + giftFee).toLocaleString("en-EG") }}</dd>
        </div>
      </dl>

      <RxSkeleton v-if="submitting" :rows="1" />
      <RxButton v-else variant="solid" :disabled="submitting" @click="submit">
        {{ sent ? "Send again" : "Continue to payment" }}
      </RxButton>
      <RxTooltip text="You can change this until the courier leaves the studio.">
        <span class="island-hint">Delivery can change until dispatch.</span>
      </RxTooltip>
    </RxCard>
  </div>
</template>

<style scoped>
.checkout-island { max-width: 620px; }
.island-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.island-field { display: grid; gap: 6px; margin: 14px 0; }
.island-field label { font-size: 0.82rem; letter-spacing: 0.08em; text-transform: uppercase; color: #6b6459; }
.island-field--row { grid-template-columns: 1fr auto; align-items: center; }
.island-errors { margin: 6px 0 0; padding-left: 18px; }
.island-summary { display: grid; gap: 8px; margin: 12px 0 18px; }
.island-summary div { display: flex; justify-content: space-between; gap: 12px; }
.island-summary__total { border-top: 1px solid #ddd6c9; padding-top: 8px; font-weight: 600; }
.island-hint { display: inline-block; margin-top: 10px; font-size: 0.82rem; color: #6b6459; }
</style>
