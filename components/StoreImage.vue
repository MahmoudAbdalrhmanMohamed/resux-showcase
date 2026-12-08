<script setup lang="ts">
import { computed, useRoute } from "resuxjs"

const props = defineProps<{
  src: string
  alt?: string
  width?: number | string
  height?: number | string
  loading?: "lazy" | "eager"
  priority?: boolean
  fetchpriority?: "high" | "low" | "auto"
  decoding?: "async" | "sync" | "auto"
}>()

const route = useRoute()
// Measurement harness only: ?img=static renders the same source through a plain
// <img> so both image paths can be timed on one build.
const plain = computed(() => String((route.query as Record<string, unknown>).img || "") === "static")
const mode = computed(() => (props.priority ? "eager" : props.loading || "lazy"))
</script>

<template>
  <img
    v-if="plain"
    :src="props.src"
    :alt="props.alt || ''"
    :width="props.width"
    :height="props.height"
    :loading="mode"
    :fetchpriority="props.fetchpriority || (props.priority ? 'high' : undefined)"
    :decoding="props.decoding || 'async'"
  />
  <ResuxImg
    v-else
    :src="props.src"
    :alt="props.alt || ''"
    :width="props.width"
    :height="props.height"
    :loading="mode"
    :priority="props.priority"
    :fetchpriority="props.fetchpriority"
    :decoding="props.decoding || 'async'"
  />
</template>
