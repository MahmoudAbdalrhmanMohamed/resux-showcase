<script setup lang="ts">
import { RxReveal, vAnime } from 'resuxjs/ui'

// The post's own words, server-rendered like any other text. Only the entrance is client work:
// v-anime on the dateline (viewport-triggered directive) and RxReveal around the title block
// (runs on mount, skipped when the reader asked for reduced motion).
defineProps<{ eyebrow: string, title: string, dek: string }>()
</script>

<template>
  <header class="post-intro" style="max-width: 62ch; padding: 18px 0 28px">
    <p class="eyebrow" v-anime="{ type: 'fade-up', duration: 320 }">{{ eyebrow }}</p>
    <RxReveal preset="fade-up" :duration="420">
      <h1 class="display" style="margin-top: 14px; font-size: clamp(2.2rem, 5vw, 3.8rem)">{{ title }}</h1>
      <p class="lede" style="margin-top: 16px">{{ dek }}</p>
    </RxReveal>
  </header>
</template>
