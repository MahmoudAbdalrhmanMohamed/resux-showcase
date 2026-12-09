<script setup lang="ts">
import { useRoute } from "resuxjs"

const route = useRoute()
const cities = ["Cairo", "Giza", "Alexandria", "New Cairo", "Sheikh Zayed", "Mansoura", "Port Said", "Luxor", "Aswan"]
</script>

<template>
  <LabShell title="Checkout, plain build">
    <LabFlow variant="checkout" action="/lab/checkout-plain" :query="route.query" :cities="cities" />
  </LabShell>
</template>
