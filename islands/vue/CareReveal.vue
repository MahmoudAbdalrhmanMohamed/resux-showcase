<script setup lang="ts">
import { vAnime } from 'resuxjs/ui'

// The care copy is the studio's own words, so it renders on the server like any other text and
// only the entrance animation waits for the browser.
defineProps<{ care: string, note: string }>()
</script>

<template>
  <div class="care-reveal">
    <p v-anime="{ type: 'fade-up', duration: 420 }">{{ care }}</p>
    <p class="small muted" v-anime="{ type: 'fade-up', duration: 420, delay: 90 }">{{ note }}</p>
  </div>
</template>
