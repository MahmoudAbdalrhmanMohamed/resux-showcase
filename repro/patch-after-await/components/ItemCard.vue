<script setup lang="ts">
const props = defineProps<{ label: string }>()
</script>

<template>
  <li class="card" data-card>{{ props.label }}</li>
</template>
