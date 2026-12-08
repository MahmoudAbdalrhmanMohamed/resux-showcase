<script setup lang="ts">
const route = useRoute()
const q = String((route.query as Record<string, unknown>).c || "none")
const cookieRes = await useFetch<{ cart: string }>("/api/cart")
const fromCookie = cookieRes.data.value?.cart || "none"
</script>

<template>
  <main>
    <p>route query c: <span id="q">{{ q }}</span></p>
    <p>cookie via useFetch: <span id="k">{{ fromCookie }}</span></p>
  </main>
</template>
