<script setup lang="ts">

import type { Order } from "~/types/store"
const res = await useAsyncData("lab-order", () => $fetch<{ orders: Order[] }>("/api/orders?email=demo@nun.studio"))
const order = res.data.value?.orders?.[0] || {
  id: "NUN-9B2RM",
  city: "Cairo",
  eta: "Arrives 10 December",
  items: [{ name: "Giza Vase", qty: 1, lineTotal: 1850 }],
  total: 3069
}
const props = {
  orderId: String(order.id),
  city: String(order.city),
  eta: String(order.eta),
  items: order.items || [],
  total: Number(order.total)
}


</script>

<template>
  <LabShell title="Order sheet, island build">
    <p class="small muted">Dialog, dropdown, popover, tabs, avatar, icon and keyboard notation, all of which need client state.</p>
    <VueIsland name="OrderSheet" :props="props" />
  </LabShell>
</template>
