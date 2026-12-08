<script setup lang="ts">
// Repro: a handler that awaits a fetch, assigns the result to a ref, and the
// list is rendered from that ref with a component inside v-for.
const filter = ref("all")
const items = ref<string[]>([])
const count = ref(0)

const initial = await useAsyncData("items", () => $fetch<{ items: string[] }>("/api/items?f=all"))
items.value = initial.data.value?.items ?? []

async function pick(next: string) {
  filter.value = next
  const result = await $fetch<{ items: string[] }>(`/api/items?f=${next}`)
  items.value = result.items
}

// Same shape without a fetch: a plain ref that drives a v-for of components.
function bump() {
  count.value = count.value + 1
}
</script>

<template>
  <main>
    <h1 id="title">patch repro</h1>

    <p>filter: <span id="filter">{{ filter }}</span></p>
    <button id="pick-bowl" @click="pick('bowl')">pick bowl</button>
    <button id="pick-all" @click="pick('all')">pick all</button>
    <p>cards: <span id="count">{{ items.length }}</span></p>
    <ul id="list">
      <ItemCard v-for="item in items" :key="item" :label="item" />
    </ul>

    <p>counter: <span id="counter">{{ count }}</span></p>
    <button id="bump" @click="bump">bump</button>
    <ResuxLink to="/other">go to other page</ResuxLink>
  </main>
</template>
