<script setup lang="ts">
import { ref } from "vue";

// An island that talks back: the count lives in Vue, and every click is also emitted so the
// server-rendered page around it can react. The docs list "emitted events" as something to test
// across the island boundary, so this flow measures whether a Resux page can receive one.
const props = defineProps<{ label: string }>();
const emit = defineEmits<{ bump: [number] }>();
const count = ref(0);

function bump() {
  count.value += 1;
  emit("bump", count.value);
}
</script>

<template>
  <div class="vue-island">
    <span>{{ props.label }}</span>
    <button type="button" id="island-bump" @click="bump">Vue count: {{ count }}</button>
  </div>
</template>
