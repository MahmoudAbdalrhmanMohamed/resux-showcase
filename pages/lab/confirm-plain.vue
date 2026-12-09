<script setup lang="ts">
import { useAsyncData, useRoute } from "resuxjs"

const route = useRoute()
const res = await useAsyncData("lab-confirm-plain", () => $fetch("/api/orders?email=demo@nun.studio"))
const orders = res.data.value?.orders || []
const order = orders[0] || null

const entered = String(route.query.code || "").trim().toUpperCase()
const expected = order ? String(order.id).replace("NUN-", "") : ""
const state = !entered ? "idle" : entered === expected ? "ok" : "wrong"
const date = order ? new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : ""

useSeoMeta({ title: "Lab: order confirmation plain — NŪN", robots: "noindex, nofollow" })

useHead({ link: [{ rel: "stylesheet", href: "/assets/css/lab.css" }] })
</script>

<template>
  <div class="wrap section">
    <p class="eyebrow">Lab</p>
    <h1 class="h1">Order confirmation, plain build</h1>
    <div v-if="!order"><p>No orders found for that address.</p></div>
    <div v-else class="plain-confirm">
      <p class="eyebrow">Order {{ order.id }}</p>
      <h2 class="h3">It is in the kiln queue</h2>
      <p class="small muted">Placed {{ date }} · shipping to {{ order.city }} · {{ order.eta }}</p>

      <table class="plain-table">
        <tbody>
          <tr v-for="item in order.items" :key="item.slug">
            <td>{{ item.name }} × {{ item.qty }}</td>
            <td>EGP {{ item.lineTotal.toLocaleString("en-EG") }}</td>
          </tr>
          <tr v-if="order.discount"><td>Discount ({{ order.promo }})</td><td>− EGP {{ order.discount.toLocaleString("en-EG") }}</td></tr>
          <tr><td>Shipping</td><td>{{ order.shipping ? "EGP " + order.shipping : "Free" }}</td></tr>
          <tr class="plain-total"><td>Total paid</td><td>EGP {{ order.total.toLocaleString("en-EG") }}</td></tr>
        </tbody>
      </table>

      <h3 class="h3">Delivery code for the courier</h3>
      <p class="small muted">Give this code to the courier when the box arrives. The studio checks it against the order.</p>
      <form method="get" action="/lab/confirm-plain" class="plain-form">
        <label for="code">Code</label>
        <input id="code" name="code" inputmode="text" autocomplete="off" :value="entered" />
        <button class="btn btn--ink" type="submit">Check the code</button>
      </form>
      <p v-if="state === 'ok'" class="plain-ok" role="status">Code accepted. The order is on the studio board for dispatch.</p>
      <p v-else-if="state === 'wrong'" class="plain-bad" role="alert">That code did not match. The code is the five characters after NUN- in the order number.</p>
    </div>
  </div>
</template>
