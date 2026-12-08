<script setup lang="ts">
const props = defineProps<{ qty: number, label?: string }>()
const emit = defineEmits(["change"])

function step(delta: number) {
  const next = Math.max(1, Math.min(20, props.qty + delta))
  if (next !== props.qty) emit("change", next)
}
</script>

<template>
  <div class="qty" role="group" :aria-label="props.label || 'Quantity'">
    <button type="button" @click="step(-1)" aria-label="Decrease quantity">−</button>
    <span aria-live="polite">{{ props.qty }}</span>
    <button type="button" @click="step(1)" aria-label="Increase quantity">+</button>
  </div>
</template>
