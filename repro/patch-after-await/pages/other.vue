<script setup lang="ts">
const n = ref(0)
function inc() { n.value = n.value + 1 }
</script>

<template>
  <main>
    <h1>other page</h1>
    <p id="n">{{ n }}</p>
    <button id="inc" @click="inc">inc</button>
    <ResuxLink to="/">back</ResuxLink>
  </main>
</template>
