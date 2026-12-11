<script setup lang="ts">
const props = defineProps<{ error?: { statusCode?: number, message?: string } }>()

// The framework's own error record first, the props second: a client-side error has no page props,
// and clearError() is what lets the reader leave the error page without a full reload.
const current = useError()
const status = computed(() => current?.value?.statusCode ?? props.error?.statusCode ?? 404)
const message = computed(() => current?.value?.message || props.error?.message || (status.value === 404 ? "We do not have that page." : "Something went wrong in the studio."))

function tryAgain() {
  clearError("/shop")
}
</script>

<template>
  <div class="shell">
    <SiteHeader />
    <main>
      <section class="wrap section">
        <p class="eyebrow">{{ status }}</p>
        <h1 class="display" style="margin: 14px 0 18px">{{ message }}</h1>
        <p class="lede">The objects are still where you left them.</p>
        <div class="hero__actions" style="margin-top: 28px">
          <button class="btn btn--ink" type="button" id="nun-error-again" @click="tryAgain">Try again</button>
          <ResuxLink to="/shop" class="btn btn--line">Shop all objects</ResuxLink>
          <ResuxLink to="/" class="link-arrow">Back to the studio</ResuxLink>
        </div>
      </section>
    </main>
    <SiteFooter />
  </div>
</template>
