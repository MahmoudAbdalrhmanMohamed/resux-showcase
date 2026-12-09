<script setup lang="ts">
import { useAsyncData } from "resuxjs"

import type { Facets } from "~/types/store"

const { data } = await useAsyncData("lab-checkout", () => $fetch<Facets>("/api/facets"))
const cities = ["Cairo", "Giza", "Alexandria", "New Cairo", "Sheikh Zayed", "Mansoura", "Port Said", "Luxor", "Aswan"]

const props = {
  cities,
  items: [{ name: "Giza Vase", qty: 1, total: 1850 }],
  subtotal: 1850,
  delivery: 90,
  freeFrom: 2500
}


</script>

<template>
  <LabShell title="Checkout, island build">
    <p class="muted">The same flow the shop will use once it passes here: resuxjs/ui components inside a Vue island, validating and quoting against the real shipping API.</p>
    <VueIsland name="CheckoutForm" :props="props" />
    <p class="small muted">Categories loaded for the record: {{ (data && data.categories && data.categories.length) || 0 }}</p>
  </LabShell>
</template>
