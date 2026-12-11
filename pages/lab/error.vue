<script setup lang="ts">
useSeoMeta({ title: 'Lab — showError', description: 'showError from a client interaction.' })

// A page that breaks itself on demand. showError is documented for a client-side error record; this flow
// measures whether the reader actually lands on the error page without a reload.
function fail() {
  showError({ statusCode: 500, message: 'The kiln stopped mid-fire.' })
}
</script>

<template>
  <div class="wrap">
    <p class="eyebrow">Lab</p>
    <h1 class="h1">showError</h1>
    <p class="lede">A page that breaks itself, to see what the reader gets.</p>
    <button id="trigger-error" class="btn btn--ink" type="button" @click="fail">Break this page</button>
  </div>
</template>
