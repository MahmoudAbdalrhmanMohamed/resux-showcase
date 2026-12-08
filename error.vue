<script setup lang="ts">
const props = defineProps<{ error?: { statusCode?: number, message?: string } }>()
const status = computed(() => props.error?.statusCode ?? 404)
const message = computed(() => props.error?.message || (status.value === 404 ? "We do not have that page." : "Something went wrong in the studio."))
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
          <ResuxLink to="/shop" class="btn btn--ink">Shop all objects</ResuxLink>
          <ResuxLink to="/" class="link-arrow">Back to the studio</ResuxLink>
        </div>
      </section>
    </main>
    <SiteFooter />
  </div>
</template>
