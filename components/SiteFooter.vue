<script setup lang="ts">
// The same per-request value the studio page shows, so the two never disagree inside one render.
const studio = useStudioOpen()
const studioLabel = computed(() => studio.value.label)

const email = ref("")
const message = ref("")
const busy = ref(false)

async function subscribe() {
  if (busy.value) return
  busy.value = true
  message.value = ""
  try {
    const result = await $fetch<{ ok: boolean, message: string }>("/api/newsletter", {
      method: "POST",
      body: { email: email.value }
    })
    message.value = result.message
    if (result.ok) email.value = ""
  } catch {
    message.value = "That did not go through. Try again in a moment."
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <footer class="footer">
    <div class="wrap">
      <div class="footer__cols">
        <div class="footer__col">
          <p class="eyebrow">NŪN</p>
          <p style="max-width: 28ch; margin-top: 10px">
            A small studio in Fustat, Cairo. Stoneware, linen and brass, made in batches and
            shipped worldwide.
          </p>
          <p class="small muted" id="nun-footer-status" style="margin-top: 10px">{{ studioLabel }}</p>
        </div>

        <div class="footer__col">
          <h4>Shop</h4>
          <ResuxLink to="/shop">All objects</ResuxLink>
          <ResuxLink to="/shop?category=ceramics">Ceramics</ResuxLink>
          <ResuxLink to="/shop?category=lighting">Lighting</ResuxLink>
          <ResuxLink to="/shop?category=textiles">Textiles</ResuxLink>
        </div>

        <div class="footer__col">
          <h4>Studio</h4>
          <ResuxLink to="/studio">About the studio</ResuxLink>
          <ResuxLink to="/journal">Journal</ResuxLink>
          <ResuxLink to="/account">Orders</ResuxLink>
          <a href="mailto:studio@nun.studio">studio@nun.studio</a>
        </div>

        <div class="footer__col">
          <h4>The monthly letter</h4>
          <p style="margin-bottom: 4px">One letter a month: what came out of the kiln.</p>
          <form class="newsletter" @submit.prevent="subscribe">
            <input
              class="input"
              type="email"
              name="email"
              v-model="email"
              placeholder="you@example.com"
              aria-label="Email address"
              required
            />
            <button class="btn btn--ink" type="submit" :disabled="busy">
              {{ busy ? "..." : "Join" }}
            </button>
          </form>
          <p class="small muted" style="margin-top: 8px" v-if="message">{{ message }}</p>
        </div>
      </div>

      <div class="footer__wordmark" aria-hidden="true">NŪN</div>

      <div class="footer__base">
        <span>© 2026 NŪN Studio, Cairo</span>
        <span>Prices include VAT · Delivery across Egypt</span>
        <span>Built with Resux</span>
      </div>
    </div>
  </footer>
</template>
