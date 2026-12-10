<script setup lang="ts">
// Minimal reproduction for the ResuxPicture preload: two identical pictures, one with
// `priority` and one without, on different sources so the network log can tell them apart.
const source = "/images/vase.webp"
const other = "/images/bowl.webp"
const sources = (src: string) => [
  { src, media: "(min-width: 900px)", format: "avif", widths: [420, 720] },
  { src, media: "(min-width: 900px)", format: "webp", widths: [420, 720] }
]
</script>

<template>
  <LabShell title="Picture preload">
    <p class="muted">
      Both pictures ask for the same two sources. The first one is <code>priority</code>, the second is not.
      The head gets a preload for the first; the network log shows what each one actually fetches.
    </p>
    <div class="lab-pic" id="with-priority" style="max-width: 420px; margin: 1rem 0">
      <ResuxPicture :src="source" alt="Vase with priority" :width="1122" :height="1402" :sources="sources(source)" priority />
    </div>
    <div class="lab-pic" id="without-priority" style="max-width: 420px; margin: 1rem 0">
      <ResuxPicture :src="other" alt="Bowl without priority" :width="1122" :height="1402" :sources="sources(other)" />
    </div>
  </LabShell>
</template>
