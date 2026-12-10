<script setup lang="ts">

import type { JournalPost } from "~/types/store"

import { formatDate } from "~/utils/format"
import { imageSrc, images } from "~/shared/images"
import { useAeo } from "resuxjs/aeo"

// The documented data path: useFetch takes the URL as its key, so this page exercises it in a real
// server-rendered flow rather than only $fetch inside useAsyncData.
const postsRes = await useFetch<JournalPost[]>("/api/journal")
const posts = computed(() => postsRes.data.value ?? [])
const lead = computed(() => posts.value[0] ?? null)
const rest = computed(() => posts.value.slice(1))

// Canonical for this page, plus a breadcrumb derived from the path.
useAeo()

useSeoMeta({ title: "Journal — NŪN", description: "Notes from the wheel: how the objects are made and how we use them." })
</script>

<template>
  <div class="wrap">
    <div class="shop-head">
      <p class="eyebrow">Journal</p>
      <h1 class="h1">Notes from the wheel</h1>
      <p class="lede">Firing days, glaze tests, and the small decisions behind an object that lasts.</p>
    </div>

    <ResuxLink v-if="lead" :to="'/journal/' + lead.slug" class="split" style="margin-bottom: 40px">
      <div class="split__media" :style="{ backgroundColor: images[lead.image].tone }">
        <StoreImage :src="imageSrc(lead.image)" :alt="lead.title" loading="eager" />
      </div>
      <div class="split__body">
        <p class="eyebrow">{{ formatDate(lead.date) }} · {{ lead.readTime }}</p>
        <h2 class="h2">{{ lead.title }}</h2>
        <p class="lede">{{ lead.dek }}</p>
        <span class="link-arrow">Read the note</span>
      </div>
    </ResuxLink>

    <div class="journal-list">
      <ResuxLink v-for="post in rest" :key="post.slug" :to="'/journal/' + post.slug" class="journal-row">
        <div class="journal-row__top">
          <span class="eyebrow">{{ formatDate(post.date) }}</span>
          <span class="journal-row__title">{{ post.title }}</span>
          <span class="small muted">{{ post.readTime }}</span>
        </div>
        <span class="journal-row__dek small muted">{{ post.dek }}</span>
      </ResuxLink>
    </div>
  </div>
</template>
