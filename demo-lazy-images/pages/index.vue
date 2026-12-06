<script setup lang="ts">
useSeoMeta({ title: "Resux lazy images demo", description: "What #330 changed for loading=lazy images.", ogType: "website" })
</script>

<template>
  <main>
    <h1>Resux lazy images</h1>
    <p>Built from resux main at commit 083f9d8 (PR #330), not from npm 1.4.12.</p>
    <ul>
      <li><a href="/lazy">/lazy</a>: six lazy images, no runtime script on the page.</li>
      <li><a href="/compare">/compare</a>: one priority image that still needs the runtime, next to lazy ones that do not.</li>
    </ul>
  </main>
</template>
