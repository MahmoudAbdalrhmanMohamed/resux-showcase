<script setup lang="ts">
useSeoMeta({ title: 'Lab — island props', description: 'A Vue island taking props from the server-rendered page around it.' })
// An island is a leaf: it does not emit to the page around it, and the compiler rejects a listener on
// <VueIsland>. This page keeps the prop half of the boundary (props in) and leaves the emit case to the
// compiler test; the count stays inside the island.
</script>

<template>
  <div class="wrap">
    <p class="eyebrow">Lab</p>
    <h1 class="h1">Island props</h1>
    <p class="lede">The count lives in the island. An island is a leaf: it takes props and does not emit back, and the compiler now rejects a listener on it.</p>
    <p id="parent-count">The page around the island never hears from it.</p>
    <div class="section--tight">
      <VueIsland name="BumpCounter" :props="{ label: 'Island' }" />
    </div>
  </div>
</template>
