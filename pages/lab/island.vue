<script setup lang="ts">
useSeoMeta({ title: 'Lab — island events', description: 'A Vue island emitting back to the server-rendered page.' })
const received = ref(0)
function onBump(next: number) {
  received.value = next
}
</script>

<template>
  <div class="wrap">
    <p class="eyebrow">Lab</p>
    <h1 class="h1">Island events</h1>
    <p class="lede">The count lives in the island. Each click is also emitted to the page around it.</p>
    <p id="parent-count">Page received: {{ received }}</p>
    <div class="section--tight">
      <VueIsland name="BumpCounter" :props="{ label: 'Island' }" @bump="onBump" />
    </div>
  </div>
</template>
