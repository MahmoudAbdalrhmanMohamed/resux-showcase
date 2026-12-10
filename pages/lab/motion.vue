<script setup lang="ts">
useSeoMeta({ title: 'Lab — motion', description: 'RxMotion and RxAutoAnimate in a real interaction.' })
</script>

<template>
  <div class="wrap">
    <p class="eyebrow">Lab</p>
    <h1 class="h1">RxMotion and RxAutoAnimate</h1>
    <p class="lede">A line that animates on mount, and a list that animates when it changes.</p>
    <div class="section--tight">
      <VueIsland name="MotionLab" />
    </div>
  </div>
</template>
