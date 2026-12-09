<script setup lang="ts">
import { ref } from 'vue'
import { RxAccordion, RxAlert, RxAvatar, RxBadge, RxButton, RxDivider, RxDropdown, RxIcon, RxKbd, RxModal, RxPopover, RxTabs, RxVerificationCode } from 'resuxjs/ui'

const props = defineProps<{
  orderId: string
  city: string
  eta: string
  items: { name: string; qty: number; lineTotal: number }[]
  total: number
}>()

const tab = ref('items')
const tabs = [
  { label: 'Items', key: 'items' },
  { label: 'Delivery', key: 'delivery' },
  { label: 'Returns', key: 'returns' }
]
const menuOpen = ref(false)
const menu = [
  { label: 'Track the parcel', action: () => (note.value = 'Tracking opened in the studio board.') },
  { label: 'Email the studio', action: () => (note.value = 'A draft to the studio is open.') }
]
const note = ref('')
const helpOpen = ref(false)
const code = ref('')
const status = ref<'idle' | 'verifying' | 'success' | 'error'>('idle')

async function verify() {
  if (code.value.length < 6) return
  status.value = 'verifying'
  try {
    const res = await fetch(`/api/orders?email=demo@nun.studio`)
    const data = await res.json()
    status.value = (data.orders || []).some((o: { id: string }) => o.id === props.orderId) ? 'success' : 'error'
  } catch {
    status.value = 'error'
  }
}
</script>

<template>
  <div class="sheet">
    <div class="sheet-head">
      <RxAvatar unstyled class="sheet-avatar" alt="NŪN studio" size="md" />
      <div>
        <p class="eyebrow">Order {{ props.orderId }}</p>
        <h2 class="h3">In the kiln queue</h2>
        <p class="small muted">Shipping to {{ props.city }} · {{ props.eta }}</p>
      </div>
      <RxBadge unstyled class="island-badge">Confirmed</RxBadge>
    </div>

    <RxDivider unstyled class="island-rule" />

    <RxTabs unstyled class="sheet-tabs" :items="tabs" v-model="tab" />

    <div v-if="tab === 'items'">
      <ul class="confirm-items">
        <li v-for="item in props.items" :key="item.name">
          <span>{{ item.name }} × {{ item.qty }}</span>
          <span>EGP {{ item.lineTotal.toLocaleString("en-EG") }}</span>
        </li>
        <li class="confirm-total"><span>Total paid</span><span>EGP {{ props.total.toLocaleString("en-EG") }}</span></li>
      </ul>
    </div>

    <div v-else-if="tab === 'delivery'">
      <RxAccordion unstyled class="confirm-acc" title="Delivery code for the courier" :open="true">
        <p class="small muted">Give this code to the courier when the box arrives.</p>
        <RxVerificationCode unstyled class="confirm-code" v-model="code" :length="6" :status="status" ariaLabel="Delivery code" />
        <RxButton unstyled class="btn btn--ink" :disabled="code.length < 6 || status === 'verifying'" @click="verify">
          {{ status === 'verifying' ? 'Checking' : 'Check the code' }}
        </RxButton>
        <RxAlert v-if="status === 'success'" unstyled class="island-alert island-alert--ok" variant="success" title="Code accepted">
          The order is on the studio board for dispatch.
        </RxAlert>
        <RxAlert v-else-if="status === 'error'" unstyled class="island-alert island-alert--error" variant="danger" title="That code did not match">
          Check the six digits in your confirmation email.
        </RxAlert>
      </RxAccordion>
      <p class="small muted">Express, next working day. <RxKbd unstyled class="sheet-kbd">NUN-{{ props.orderId.slice(-5) }}</RxKbd></p>
    </div>

    <div v-else>
      <p class="small muted">Fourteen days from delivery, unglazed faults only.</p>
    </div>

    <div class="sheet-actions">
      <RxDropdown unstyled class="sheet-menu" :items="menu" :open="menuOpen">
        <template #trigger>
          <RxButton unstyled class="btn" @click="menuOpen = !menuOpen">More <RxIcon unstyled name="chevron-down" size="14px" /></RxButton>
        </template>
      </RxDropdown>
      <RxPopover unstyled class="sheet-pop" :open="helpOpen">
        <template #trigger>
          <RxButton unstyled class="btn" @click="helpOpen = !helpOpen">How codes work</RxButton>
        </template>
        <p>The studio gives the courier a matching code. No code, no box.</p>
      </RxPopover>
      <RxButton unstyled class="btn" @click="helpOpen = true">Open the dialog</RxButton>
    </div>
    <p v-if="note" class="small" role="status">{{ note }}</p>

    <RxModal unstyled class="confirm-modal" :open="helpOpen" title="How the delivery code works">
      <p>The studio gives the courier a matching code. If they do not have it, do not hand over the box.</p>
      <RxButton unstyled class="btn btn--ink" @click="helpOpen = false">Close</RxButton>
    </RxModal>
  </div>
</template>
