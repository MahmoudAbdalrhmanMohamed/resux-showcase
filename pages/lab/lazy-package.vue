<script setup lang="ts">
useSeoMeta({ title: 'Lab — lazy package', description: 'A package loaded on demand, with usePackageReady around it.' })

const status = ref("idle")
const ready = ref(usePackageReady("qrcode"))
const image = ref("")

const clientStatus = ref("idle")
async function shareClientOnly() {
  clientStatus.value = "loading"
  try {
    const qr = await useClientPackage<{ toDataURL: (text: string) => Promise<string> }>("qrcode")
    clientStatus.value = `client-only ok: ${typeof qr.toDataURL === "function"}`
  } catch (error) {
    clientStatus.value = `error: ${(error as Error).message.slice(0, 140)}`
  }
}

async function share() {
  status.value = "loading"
  try {
    // The documented loader form (defineLazyPackage, then call it in a handler) fails the compiler:
    // a handler may not capture the loader. Calling the composable inside the handler is the form that
    // compiles, so that is what this flow measures.
    const qr = await useLazyPackage<{ toDataURL: (text: string) => Promise<string> }>("qrcode")
    image.value = await qr.toDataURL("https://nun.studio/shop/giza-vase")
    ready.value = usePackageReady("qrcode")
    status.value = "loaded"
  } catch (error) {
    status.value = `error: ${(error as Error).message.slice(0, 120)}`
  }
}
</script>

<template>
  <div class="wrap">
    <p class="eyebrow">Lab</p>
    <h1 class="h1">Lazy package</h1>
    <p id="lazy-status">status: {{ status }}</p>
    <p id="lazy-ready">ready: {{ ready }}</p>
    <button id="lazy-share" class="btn btn--ink" type="button" @click="share">Share this object</button>
    <p id="lazy-client">client-only: {{ clientStatus }}</p>
    <button id="lazy-client-share" class="btn btn--line" type="button" @click="shareClientOnly">Load client-only</button>
    <img v-if="image" id="lazy-qr" :src="image" alt="QR code" style="margin-top: 24px; width: 220px; height: 220px" />
  </div>
</template>
