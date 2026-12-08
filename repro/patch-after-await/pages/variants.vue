<script setup lang="ts">
const initial = await useAsyncData("v-items", () => $fetch<{ items: string[] }>("/api/items?f=all"))

const a = ref<string[]>(initial.data.value?.items ?? [])
const b = ref<string[]>(initial.data.value?.items ?? [])
const c = ref<string[]>(initial.data.value?.items ?? [])

async function load(f: string) {
  const r = await $fetch<{ items: string[] }>(`/api/items?f=${f}`)
  return r.items
}

async function pickA() {
  const items = await load("bowl")
  a.value = items
}

async function pickB() {
  const items = await load("bowl")
  b.value = items
}

const d = ref<string[]>(initial.data.value?.items ?? [])
const e = ref<string[]>(initial.data.value?.items ?? [])

async function pickD(next: string) {
  const items = await load(next)
  d.value = items
}

async function pickE(next: string) {
  const items = await load(next)
  e.value = items
}

const f = ref<string[]>(initial.data.value?.items ?? [])
const g = ref<string[]>(initial.data.value?.items ?? [])

async function pickF(next: string) {
  const items = await load(next)
  queueMicrotask(() => { f.value = items })
}

async function pickG(next: string) {
  const items = await load(next)
  setTimeout(() => { g.value = items }, 0)
}

const h = ref<string[]>(initial.data.value?.items ?? [])
const i = ref<string[]>(initial.data.value?.items ?? [])

async function pickH(e: Event) {
  const next = String((e.currentTarget as HTMLElement).dataset.f)
  const items = await load(next)
  h.value = items
}

async function pickI(next: string) {
  const items = await load(next)
  i.value = items
}

async function pickC() {
  const items = await load("bowl")
  queueMicrotask(() => { c.value = items })
}
</script>

<template>
  <main>
    <h1>variants</h1>
    <button id="pa" @click="pickA">A plain text</button>
    <button id="pb" @click="pickB">B components</button>
    <button id="pc" @click="pickC">C components microtask</button>
    <p>a: <span id="c-a">{{ a.length }}</span></p>
    <ul id="list-a"><li v-for="item in a" :key="item">{{ item }}</li></ul>
    <p>b: <span id="c-b">{{ b.length }}</span></p>
    <ul id="list-b"><ItemCard v-for="item in b" :key="item" :label="item" /></ul>
    <p>c: <span id="c-c">{{ c.length }}</span></p>
    <button id="pd" @click="pickD('bowl')">D param text</button>
    <button id="pe" @click="pickE('bowl')">E param components</button>
    <p>d: <span id="c-d">{{ d.length }}</span></p>
    <ul id="list-d"><li v-for="item in d" :key="item">{{ item }}</li></ul>
    <p>e: <span id="c-e">{{ e.length }}</span></p>
    <ul id="list-e"><ItemCard v-for="item in e" :key="item" :label="item" /></ul>
    <button id="pf" @click="pickF('bowl')">F param microtask</button>
    <button id="pg" @click="pickG('bowl')">G param setTimeout</button>
    <p>f: <span id="c-f">{{ f.length }}</span></p>
    <ul id="list-f"><ItemCard v-for="item in f" :key="item" :label="item" /></ul>
    <p>g: <span id="c-g">{{ g.length }}</span></p>
    <ul id="list-g"><ItemCard v-for="item in g" :key="item" :label="item" /></ul>
    <button id="ph" :data-f="'bowl'" @click="pickH">H bare ref + data attr</button>
    <button id="pi" @click="() => pickI('bowl')">I arrow wrapper</button>
    <p>h: <span id="c-h">{{ h.length }}</span></p>
    <ul id="list-h"><ItemCard v-for="item in h" :key="item" :label="item" /></ul>
    <p>i: <span id="c-i">{{ i.length }}</span></p>
    <ul id="list-i"><ItemCard v-for="item in i" :key="item" :label="item" /></ul>
    <ul id="list-c"><ItemCard v-for="item in c" :key="item" :label="item" /></ul>
  </main>
</template>
