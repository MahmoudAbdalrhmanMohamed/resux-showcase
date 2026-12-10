<script setup lang="ts">
// One frame, two crops: 4:5 on a desk and 1:1 on a phone, so the object is not cut by the
// container. Widths stay inside the 1122px source; asking for more produces a URL the
// transform endpoint cannot honour (it answers with the source bytes under a 2x label).
import { images, imageSrc, type ImageKey } from "~/shared/images"

const props = defineProps<{
  image: ImageKey
  alt: string
  priority?: boolean
}>()

const source = imageSrc(props.image)
const desktop = { src: source, media: "(min-width: 900px)", widths: [420, 560, 720, 1122], sizes: "(min-width: 900px) 48vw, 100vw" }
const phone = { src: source, media: "(max-width: 899px)", width: 720, height: 720, fit: "cover", widths: [360, 720], sizes: "100vw" }
const sources = [
  { ...desktop, format: "avif" },
  { ...desktop, format: "webp" },
  { ...phone, format: "avif" },
  { ...phone, format: "webp" }
]
</script>

<template>
  <ResuxPicture
    :src="source"
    :alt="props.alt"
    :width="images[props.image].w"
    :height="images[props.image].h"
    :sources="sources"
    :priority="props.priority"
    :fetchpriority="props.priority ? 'high' : undefined"
    decoding="async"
  />
</template>
