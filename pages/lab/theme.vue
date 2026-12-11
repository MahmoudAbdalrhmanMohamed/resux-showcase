<script setup lang="ts">
import { useTheme } from "resuxjs/theme"

useSeoMeta({ title: 'Lab — theme', description: 'Dark and light mode from resuxjs/theme, toggled from the page.' })

const label = ref("")
function toggle() {
  const theme = useTheme()
  theme.toggle()
  label.value = theme.resolved
}
</script>

<template>
  <div class="wrap">
    <p class="eyebrow">Lab</p>
    <h1 class="h1">Theme</h1>
    <p class="lede">The theme module's own colours, on a page that is not the shop.</p>
    <button id="theme-toggle" class="btn btn--ink" type="button" @click="toggle">Toggle theme</button>
    <p id="theme-state">resolved: {{ label || "unknown" }}</p>
    <div id="theme-swatch" class="theme-swatch">Themed surface</div>
  </div>
</template>

<style scoped>
.theme-swatch {
  margin-top: 24px;
  padding: 32px;
  border-radius: 8px;
  background: var(--bg, #ccc);
  color: var(--fg, #111);
  border: 1px solid currentColor;
}
</style>
