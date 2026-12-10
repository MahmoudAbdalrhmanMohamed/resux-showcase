<script setup lang="ts">
import { imageSrc, images } from "~/shared/images"
import { useAeo } from "resuxjs/aeo"

const studio = useStudioOpen()

// `studio.value.label`, not `studio.label`: a useState ref returned from a composable is not the
// ref the template unwraps, so reading a property off it renders an empty element in the served HTML
// and in the resumed page on resuxjs 1.10.1. A useState called inline in setup renders fine, which is
// what makes this one silent. Flip this to `studio.label` and delete this comment once a release
// renders the composable form.

const config = useRuntimeConfig()
const contact = (config.public as { contact: { email: string, phone: string, phoneHref: string } }).contact
// The link label follows the device the page is being rendered for: a phone gets "Tap to call".
const device = useDevice()

const facts = [
  { label: "Founded", value: "2019, in a garage in Maadi" },
  { label: "People", value: "Four, plus one apprentice" },
  { label: "Firing", value: "Twice a week, 1,260°C" },
  { label: "Waste", value: "Second-quality pieces sold at cost, once a season" }
]

const hours = [
  { day: "Sunday to Thursday", time: "10:00 – 18:00" },
  { day: "Saturday", time: "11:00 – 16:00" },
  { day: "Friday", time: "Closed" }
]

// Canonical for this page, plus a breadcrumb derived from the path.
useAeo()

useSeoMeta({
  title: "Studio — NŪN",
  description: "A small ceramics and textiles studio in Fustat, Cairo: four people, three kilns, one floor loom."
})
</script>

<template>
  <div>
    <div class="wrap">
      <div class="shop-head">
        <p class="eyebrow">Studio</p>
        <h1 class="display" style="font-size: clamp(2.4rem, 5.6vw, 4.4rem)">
          A street off Salah Salem, three kilns, <em>four people</em>.
        </h1>
      </div>
    </div>

    <div class="wrap">
      <div class="split__media" :style="{ backgroundColor: images['editorial-a'].tone, aspectRatio: '16 / 9' }">
        <StoreImage :src="imageSrc('editorial-a')" alt="Hands shaping clay on the wheel in the studio" loading="eager" />
      </div>
    </div>

    <section class="section">
      <div class="wrap">
        <div class="split">
          <div class="split__body">
            <p class="eyebrow">How we work</p>
            <h2 class="h2">We make fewer things, and we keep them simple.</h2>
            <p class="lede">
              Every object starts as a drawing on the wall and stays there for a month before
              anyone touches clay. If we cannot explain why it exists in one sentence, it does not
              get made.
            </p>
            <p class="lede">
              We fire twice a week. Whatever comes out of the kiln with a crack is sold at cost as
              a second, and we tell you which shelf it is on. Nothing is thrown away to protect a
              brand.
            </p>
          </div>
          <div class="split__media" :style="{ backgroundColor: images['editorial-b'].tone }">
            <StoreImage :src="imageSrc('editorial-b')" alt="A corner of the studio with a lamp, a throw and a vase" loading="lazy" />
          </div>
        </div>
      </div>
    </section>

    <section class="section section--sand">
      <div class="wrap">
        <div class="split">
          <div class="split__body">
            <p class="eyebrow">Visit</p>
            <h2 class="h2">The studio door is open on weekdays.</h2>
            <p class="small" id="nun-studio-status">{{ studio.value.label }}</p>
            <p class="lede">
              14 Sharia El Masry, Fustat, Cairo. Ring the bell twice; the second one is louder.
              Coffee is on the wheel bench and it is usually cold.
            </p>
            <p class="lede">
              <a class="link-quiet" :href="'mailto:' + contact.email">{{ contact.email }}</a> ·
              <a class="link-quiet" :href="contact.phoneHref" id="nun-call-link">
                {{ device.isMobile ? 'Tap to call' : 'Call the studio' }} {{ contact.phone }}
              </a>
            </p>
          </div>
          <div>
            <div class="stack" style="--stack: 0">
              <div class="summary__row" v-for="row in hours" :key="row.day" style="padding: 12px 0; border-bottom: 1px solid var(--line)">
                <span>{{ row.day }}</span>
                <span>{{ row.time }}</span>
              </div>
            </div>
            <div class="stack" style="--stack: 12px; margin-top: 26px">
              <div v-for="fact in facts" :key="fact.label" class="spread" style="align-items: start">
                <span class="eyebrow" style="min-width: 96px">{{ fact.label }}</span>
                <span class="small" style="text-align: right">{{ fact.value }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="wrap">
        <div class="section-head">
          <div>
            <p class="eyebrow">Start here</p>
            <h2 class="h2" style="margin-top: 8px">What people buy first</h2>
          </div>
          <ResuxLink to="/shop" class="link-arrow">All objects</ResuxLink>
        </div>
        <div class="hero__actions">
          <ResuxLink to="/shop?category=ceramics" class="btn btn--ink">Ceramics</ResuxLink>
          <ResuxLink to="/shop?collection=slow-morning" class="btn btn--line">Slow Morning</ResuxLink>
          <ResuxLink to="/journal" class="link-arrow">Read the journal</ResuxLink>
        </div>
      </div>
    </section>
  </div>
</template>
