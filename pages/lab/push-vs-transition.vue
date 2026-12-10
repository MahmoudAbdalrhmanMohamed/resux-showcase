<script setup lang="ts">
// A repro page for one question: does a plain router.push land the new page, and does wrapping the
// same push in useViewTransition().start() leave the old page on screen? Both buttons navigate to
// the same target from the same starting page, so the only difference is the wrapper.
const router = useRouter()
const viewTransition = useViewTransition()

async function plainPush() {
  await router.push("/shop?category=ceramics")
}

async function wrappedPush() {
  // B: the callback returns the router's promise.
  await viewTransition.start(() => router.push("/shop?category=ceramics"))
}

async function wrappedPushVoid() {
  // C: the callback returns nothing, the push runs on its own.
  await viewTransition.start(() => {
    void router.push("/shop?category=ceramics")
  })
}
</script>

<template>
  <div class="wrap">
    <p class="eyebrow">Lab</p>
    <h1 class="h1">push, with and without a view transition</h1>
    <p class="lede">Both buttons go to the same filtered shop page. Watch the heading and the grid.</p>
    <p class="row" style="gap: 10px; margin-top: 18px">
      <button class="btn btn--ink" type="button" id="plain-push" @click="plainPush">Plain push</button>
      <button class="btn btn--line" type="button" id="wrapped-push" @click="wrappedPush">B: push inside a transition, callback returns the promise</button>
      <button class="btn btn--line" type="button" id="wrapped-push-void" @click="wrappedPushVoid">C: push inside a transition, callback returns nothing</button>
    </p>
  </div>
</template>
