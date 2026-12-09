<script setup lang="ts">
import { useAsyncData } from "resuxjs"

const { data } = await useAsyncData("lab-checkout", () => $fetch("/api/facets"))
const cities = ["Cairo", "Giza", "Alexandria", "New Cairo", "Sheikh Zayed", "Mansoura", "Port Said", "Luxor", "Aswan"]

const props = {
  cities,
  items: [{ name: "Giza Vase", qty: 1, total: 1850 }],
  subtotal: 1850,
  delivery: 90,
  freeFrom: 2500
}

useSeoMeta({ title: "Lab: checkout island — NŪN", robots: "noindex, nofollow" })

useHead({ link: [{ rel: "stylesheet", href: "/assets/css/lab.css" }] })
</script>

<template>
  <div class="wrap section">
    <p class="eyebrow">Lab</p>
    <h1 class="h1">Checkout, island build</h1>
    <p class="muted">The same flow the shop will use once it passes here: resuxjs/ui components inside a Vue island, validating and quoting against the real shipping API.</p>
    <VueIsland name="CheckoutForm" :props="props" />
    <p class="small muted">Categories loaded for the record: {{ (data && data.categories && data.categories.length) || 0 }}</p>
  </div>
</template>
