<script setup lang="ts">
// One shell for the five /lab routes: the eyebrow, the heading, the lab stylesheet and
// the noindex tag. The pages used to repeat all four, which is what the duplication
// gate was counting.
const props = defineProps<{ title: string }>()

useSeoMeta({ title: `${props.title} — NŪN`, robots: "noindex, nofollow" })
useHead({ link: [{ rel: "stylesheet", href: "/assets/css/lab.css" }] })
</script>

<template>
  <div class="wrap section">
    <p class="eyebrow">Lab</p>
    <h1 class="h1">{{ props.title }}</h1>
    <slot />
  </div>
</template>
