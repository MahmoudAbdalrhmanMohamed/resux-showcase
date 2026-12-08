<script setup lang="ts">
const props = defineProps<{ title: string, open?: boolean }>()
const isOpen = ref(Boolean(props.open))

function toggle() {
  isOpen.value = !isOpen.value
}
</script>

<template>
  <div class="acc__item" :class="{ 'is-open': isOpen }">
    <button class="acc__head" type="button" :aria-expanded="isOpen ? 'true' : 'false'" @click="toggle">
      <span>{{ props.title }}</span>
      <span aria-hidden="true">+</span>
    </button>
    <div class="acc__body" v-if="isOpen">
      <slot />
    </div>
  </div>
</template>
