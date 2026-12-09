<script setup lang="ts">
import { useAsyncData, useRoute } from "resuxjs"

import type { Order } from "~/types/store"

const route = useRoute()
const res = await useAsyncData("lab-confirm-plain", () => $fetch<{ orders: Order[] }>("/api/orders?email=demo@nun.studio"))
const order = res.data.value?.orders?.[0] || null
</script>

<template>
  <LabShell title="Order confirmation, plain build">
    <LabFlow variant="confirm" action="/lab/confirm-plain" :order="order" :query="route.query" />
  </LabShell>
</template>
