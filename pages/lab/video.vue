<script setup lang="ts">
// The store's first page with a video on it, so ResuxVideo is exercised in a real flow rather than only in the
// framework's own fixtures: a product story with a poster, native controls and the rounded/shadow shell.
const clip = "/media/lab-video.mp4"
const poster = "/images/carafe.webp"
</script>

<template>
  <LabShell title="Product video">
    <p class="lede">
      A product story rendered the way the store would use it: a poster that paints before the file loads, native
      controls, and a shell that carries the rounded and shadow options.
    </p>
    <section class="lab-video" aria-label="Product video">
      <ResuxVideo
        id="lab-video"
        :src="clip"
        :poster="poster"
        controls
        rounded
        shadow
        preload="metadata"
      />
    </section>
    <p class="lab-video__note">
      <ResuxLink to="/lab/order">Continue to the order flow</ResuxLink>
    </p>
  </LabShell>
</template>

<style scoped>
.lab-video {
  margin: 1.5rem 0;
  max-width: 42rem;
}
.lab-video__note {
  margin-top: 1rem;
}
</style>
