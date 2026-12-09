<script setup lang="ts">
import { useRoute } from "resuxjs"

const route = useRoute()
const cities = ["Cairo", "Giza", "Alexandria", "New Cairo", "Sheikh Zayed", "Mansoura", "Port Said", "Luxor", "Aswan"]
const query = route.query || {}
const value = (key: string) => (typeof query[key] === "string" ? query[key] : "")
const submitted = Object.keys(query).length > 0
const errors: string[] = []
if (submitted) {
  if (value("name").trim().length < 2) errors.push("Add the name the courier should ask for.")
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value("email"))) errors.push("That email address looks incomplete.")
  if (value("phone").replace(/[^0-9]/g, "").length < 10) errors.push("A phone number the courier can reach.")
  if (!value("city")) errors.push("Choose the city for delivery.")
}
const done = submitted && errors.length === 0

useSeoMeta({ title: "Lab: checkout plain — NŪN", robots: "noindex, nofollow" })

useHead({ link: [{ rel: "stylesheet", href: "/assets/css/lab.css" }] })
</script>

<template>
  <div class="wrap section">
    <p class="eyebrow">Lab</p>
    <h1 class="h1">Checkout, plain build</h1>
    <p class="muted">The same flow with no island and no client JavaScript of its own: a native form, a GET, and the page validating on the server.</p>

    <div v-if="done" class="notice">
      <h2 class="h3">Delivery quoted</h2>
      <p>The studio has your details for {{ value("city") }}. This page shipped as HTML with no island.</p>
    </div>

    <form v-else class="plain-form" method="get" action="/lab/checkout-plain">
      <div v-if="errors.length" class="notice notice--error">
        <p><strong>Before we send it</strong></p>
        <ul>
          <li v-for="message in errors" :key="message">{{ message }}</li>
        </ul>
      </div>
      <label for="plain-name">Name</label>
      <input id="plain-name" name="name" type="text" autocomplete="name" :value="value('name')" />
      <label for="plain-email">Email</label>
      <input id="plain-email" name="email" type="email" autocomplete="email" :value="value('email')" />
      <label for="plain-phone">Phone</label>
      <input id="plain-phone" name="phone" type="tel" autocomplete="tel" :value="value('phone')" />
      <label for="plain-city">City</label>
      <select id="plain-city" name="city">
        <option value="">Choose a city</option>
        <option v-for="city in cities" :key="city" :value="city" :selected="value('city') === city">{{ city }}</option>
      </select>
      <label for="plain-notes">Notes for the studio</label>
      <textarea id="plain-notes" name="notes" rows="3">{{ value("notes") }}</textarea>
      <button class="btn btn--ink" type="submit">Continue to payment</button>
    </form>
  </div>
</template>

<style scoped>
.plain-form { display: grid; gap: 8px; max-width: 620px; }
.plain-form label { font-size: 0.82rem; letter-spacing: 0.08em; text-transform: uppercase; color: #6b6459; margin-top: 10px; }
.plain-form input, .plain-form select, .plain-form textarea { padding: 12px 14px; border: 1px solid #ddd6c9; background: #fff; font: inherit; }
.notice { border: 1px solid #ddd6c9; background: #fff; padding: 16px 18px; margin-bottom: 16px; }
.notice--error { border-color: #b4543f; }
.notice ul { margin: 6px 0 0; padding-left: 18px; }
</style>
