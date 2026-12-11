<script setup lang="ts">
useSeoMeta({ title: 'Lab — enhancement activation', description: 'useClientEnhancement called on demand from a click.' })

// The journal page activates reading-progress through the markup trigger. This flow activates the same
// enhancement by hand, from a click, which is the setup form of the API.
const status = ref("idle")
async function start() {
  const handle = await useClientEnhancement("reading-progress", { target: "#enh-target" })
  await handle.activate()
  status.value = `ready=${handle.ready}`
}
async function stop() {
  const handle = await useClientEnhancement("reading-progress", { target: "#enh-target" })
  await handle.dispose()
  status.value = "disposed"
}
</script>

<template>
  <div class="wrap">
    <p class="eyebrow">Lab</p>
    <h1 class="h1">Enhancement activation</h1>
    <p id="enh-status">status: {{ status }}</p>
    <button id="enh-start" class="btn btn--ink" type="button" @click="start">Activate</button>
    <button id="enh-stop" class="btn btn--line" type="button" @click="stop">Dispose</button>
    <div id="enh-target" style="height: 1600px; position: relative">
      <div data-progress-fill style="position: sticky; top: 0; height: 4px; background: #111; transform: scaleX(0)"></div>
      <p style="margin-top: 40px">A tall block, so the enhancement has something to measure.</p>
    </div>
  </div>
</template>
