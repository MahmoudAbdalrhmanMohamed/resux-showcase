<script setup lang="ts">
const res = await useAsyncData("lab-order", () => $fetch("/api/orders?email=demo@nun.studio"))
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

useSeoMeta({ title: "Lab: order sheet island — NŪN", robots: "noindex, nofollow" })

useHead({ link: [{ rel: "stylesheet", href: "/assets/css/lab.css" }] })
</script>

<template>
  <div class="wrap section">
    <p class="eyebrow">Lab</p>
    <h1 class="h1">Order sheet, island build</h1>
    <p class="small muted">Dialog, dropdown, popover, tabs, avatar, icon and keyboard notation, all of which need client state.</p>
    <VueIsland name="OrderSheet" :props="props" />
  </div>
</template>
