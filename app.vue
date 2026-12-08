<script setup lang="ts">
// Route payloads for the header links are fetched at click time unless the pointer
// rested on the link first, which is where the nav felt slow: measured 128-185 ms to
// paint a cold /shop click on desktop and 229-262 ms on a throttled phone, against
// 4-17 ms when the payload was already cached. The framework supports the browser's
// Speculation Rules API for this, so the rules below preload the header routes
// instead of a hand-rolled prefetcher.
useHead({
  script: [
    {
      type: "speculationrules",
      innerHTML: JSON.stringify({
        prerender: [
          {
            where: {
              or: [
                { href_matches: "/shop" },
                { href_matches: "/collections" },
                { href_matches: "/journal" },
                { href_matches: "/studio" },
                { href_matches: "/cart" }
              ]
            },
            eagerness: "moderate"
          }
        ]
      })
    }
  ]
})
</script>

<template>
  <ResuxLayout>
    <ResuxPage />
  </ResuxLayout>
</template>
