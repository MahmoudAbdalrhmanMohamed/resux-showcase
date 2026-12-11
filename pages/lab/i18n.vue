<script setup lang="ts">
useSeoMeta({ title: 'Lab — localization', description: 'One page in two locales.' })

const { locale, dir, locales, t, switchLocalePath, setLocale } = useI18n()
</script>

<template>
  <div class="wrap">
    <p class="eyebrow">Lab</p>
    <h1 id="i18n-title" class="h1">{{ t("title") }}</h1>
    <p id="i18n-intro" class="lede">{{ t("intro") }}</p>
    <p id="i18n-greeting">{{ t("greeting", { name: "Mahmoud" }) }}</p>
    <p id="i18n-state">locale: {{ locale }} · dir: {{ dir }}</p>
    <div class="section--tight">
      <ResuxLink v-for="entry in locales" :key="entry.code" :id="`i18n-switch-${entry.code}`" :to="switchLocalePath(entry.code)" class="btn btn--line">
        {{ entry.name }}
      </ResuxLink>
    </div>
  </div>
</template>
