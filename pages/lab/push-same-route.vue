<script setup lang="ts">
// Same-route, query-only push. The heading comes from the query the page was rendered with, so if
// the push renders a new page the heading changes and if it does not the old heading stays.
const route = useRoute()
const router = useRouter()
const viewTransition = useViewTransition()
const category = String((route.query as Record<string, unknown>).category || "all")

async function clear() {
  await router.push("/lab/push-same-route")
}

async function clearWrapped() {
  await viewTransition.start(() => router.push("/lab/push-same-route"))
}
</script>

<template>
  <div class="wrap">
    <p class="eyebrow">Lab</p>
    <h1 class="h1" id="same-route-heading">{{ category === "all" ? "All objects" : "Ceramics" }}</h1>
    <p class="lede">Query-only push on the route the page is already on.</p>
    <p class="row" style="gap: 10px; margin-top: 18px">
      <ResuxLink class="btn btn--line" id="same-link" to="/lab/push-same-route">Clear (link click)</ResuxLink>
      <ResuxLink class="btn btn--line" id="cross-link" to="/shop?category=ceramics">Cross-route link</ResuxLink>
      <button class="btn btn--ink" type="button" id="same-plain" @click="clear">Clear (plain push)</button>
      <button class="btn btn--line" type="button" id="same-wrapped" @click="clearWrapped">Clear (push in a transition)</button>
    </p>
  </div>
</template>
