<script setup lang="ts">
useSeoMeta({ title: "Compare", description: "A priority image next to lazy images.", ogType: "website" })
const items = [{"id": 1, "title": "Lazy 1"}, {"id": 2, "title": "Lazy 2"}, {"id": 3, "title": "Lazy 3"}, {"id": 4, "title": "Lazy 4"}]
</script>

<template>
  <main>
    <h1>Compare</h1>
    <p>The first image is <code>priority</code>: it still goes through the runtime, so this page loads the runtime script. The rest are plain lazy images and are handled by the browser.</p>
    <div class="card">
      <ResuxImg src="/img/hero.png" alt="Priority" width="1200" height="800" style="max-width:480px;height:auto" widths="480,800,1200" sizes="(min-width: 768px) 40vw, 90vw" format="webp" quality="80" priority />
      <p>Priority image (runtime)</p>
    </div>
    <div class="card" v-for="g in items" :key="g.id">
      <ResuxImg src="/img/hero.png" alt="Lazy" width="1200" height="800" style="max-width:360px;height:auto" widths="480,800,1200" sizes="(min-width: 768px) 30vw, 90vw" format="webp" quality="80" loading="lazy" />
      <p>{{ g.title }}</p>
    </div>
  </main>
</template>
