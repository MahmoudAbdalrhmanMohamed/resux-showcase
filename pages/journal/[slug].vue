<script setup lang="ts">

import type { JournalPost } from "~/types/store"

import { formatDate } from "~/utils/format"
import { imageSrc, images } from "~/shared/images"

import { useAeo } from "resuxjs/aeo"

const route = useRoute()
const slug = String(route.params.slug)
const postRes = await useAsyncData(`journal:${slug}`, () => $fetch<JournalPost>(`/api/journal/${slug}`))
const post = computed<JournalPost | null>(() => postRes.data.value ?? null)

if (!post.value) {
  throw createError({ statusCode: 404, message: "No such note" })
}

useSeoMeta({
  title: post.value ? `${post.value.title} — NŪN Journal` : "Journal — NŪN",
  description: post.value ? post.value.dek : ""
})

useAeo({
  article: post.value
    ? { headline: post.value.title, datePublished: post.value.date, description: post.value.dek }
    : undefined,
  breadcrumb: post.value
    ? [
        { name: "Journal", url: "/journal" },
        { name: post.value.title, url: `/journal/${post.value.slug}` }
      ]
    : false
})
</script>

<template>
  <article
    class="wrap"
    v-if="post"
    data-resux-enhancement="reading-progress"
    data-trigger="page-load"
    id="nun-post"
  >
    <div class="reading-progress" aria-hidden="true">
      <span class="reading-progress__fill" data-progress-fill></span>
    </div>
    <nav class="crumbs" aria-label="Breadcrumb">
      <ResuxLink to="/journal">Journal</ResuxLink>
      <span aria-hidden="true">/</span>
      <span>{{ post.title }}</span>
    </nav>

    <header style="max-width: 62ch; padding: 18px 0 28px">
      <p class="eyebrow">{{ formatDate(post.date) }} · {{ post.readTime }}</p>
      <h1 class="display" style="margin-top: 14px; font-size: clamp(2.2rem, 5vw, 3.8rem)">{{ post.title }}</h1>
      <p class="lede" style="margin-top: 16px">{{ post.dek }}</p>
    </header>

    <div class="split__media" :style="{ backgroundColor: images[post.image].tone, aspectRatio: '16 / 9' }">
      <StoreImage :src="imageSrc(post.image)" :alt="post.title" loading="eager" />
    </div>

    <div style="max-width: 62ch; padding: 36px 0 60px" class="stack">
      <p v-for="paragraph in post.body" :key="paragraph" class="lede" style="max-width: 62ch">
        {{ paragraph }}
      </p>
      <ResuxLink to="/shop" class="link-arrow" style="margin-top: 18px">Shop the objects</ResuxLink>
    </div>
  </article>
</template>
