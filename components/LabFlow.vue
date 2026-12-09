<script setup lang="ts">
// One component for the three server-rendered lab flows. They exist as control
// baselines for the coverage table, so the shapes are deliberately the same; keeping
// them in three near-identical page files was duplication without a reason.
// Each route stays its own URL and passes what it fetched.
const props = defineProps<{
  variant: "checkout" | "confirm" | "filters"
  query?: Record<string, unknown>
  cities?: string[]
  order?: Record<string, any> | null
  facets?: { categories?: any[]; priceBands?: any[] }
  items?: any[]
  total?: number
  action: string
}>()

const value = (key: string) => {
  const raw = props.query?.[key]
  return typeof raw === "string" ? raw : ""
}

// Deliberately not a regex: a backtracking pattern over user input is the kind of
// thing Sonar rates as a reliability risk, and three indexOf checks say the same.
function looksLikeEmail(candidate: string): boolean {
  const at = candidate.indexOf("@")
  const dot = candidate.lastIndexOf(".")
  return at > 0 && dot > at + 1 && dot < candidate.length - 1 && !/\s/.test(candidate)
}

// checkout variant: validation runs on the server from the query string
const submitted = Object.keys(props.query || {}).length > 0
const errors: string[] = []
if (props.variant === "checkout" && submitted) {
  if (value("name").trim().length < 2) errors.push("Add the name the courier should ask for.")
  if (!looksLikeEmail(value("email"))) errors.push("That email address looks incomplete.")
  if (value("phone").replace(/\D/g, "").length < 10) errors.push("A phone number the courier can reach.")
  if (!value("city")) errors.push("Choose the city for delivery.")
}
const done = props.variant === "checkout" && submitted && errors.length === 0

// confirm variant: the delivery code is checked against the order
const entered = value("code").trim().toUpperCase()
const expected = props.order ? String(props.order.id).replace("NUN-", "") : ""
let codeState = "idle"
if (entered) codeState = entered === expected ? "ok" : "wrong"
const placed = props.order ? new Date(props.order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : ""

// filters variant: every control is a link or a form, so the URLs are built here
const bag = props.query || {}
const str = (name: string, fallback = "") => (bag[name] == null ? fallback : String(bag[name]))
const category = str("category", "all")
const max = str("max", "")
function link(name: string, next: string): string {
  const params = new URLSearchParams()
  for (const [key, val] of Object.entries(bag)) {
    if (key === name || typeof val !== "string") continue
    params.set(key, val)
  }
  if (next && next !== "all") params.set(name, next)
  const qs = params.toString()
  return `${props.action}${qs ? "?" + qs : ""}`
}
</script>

<template>
  <!-- checkout: a native GET form, validated and answered by the server -->
  <div v-if="props.variant === 'checkout'">
    <p class="muted">The same flow with no island and no client JavaScript of its own: a native form, a GET, and the page validating on the server.</p>
    <div v-if="done" class="notice">
      <h2 class="h3">Delivery quoted</h2>
      <p>The studio has your details for {{ value("city") }}. This page shipped as HTML with no island.</p>
    </div>
    <form v-else class="plain-form" method="get" :action="props.action">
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
        <option v-for="city in props.cities" :key="city" :value="city" :selected="value('city') === city">{{ city }}</option>
      </select>
      <label for="plain-notes">Notes for the studio</label>
      <!-- Known framework gap (#441): a textarea's interpolated value submits the
           renderer's markup instead of the typed text, so this field's value shows up
           in the confirmation URL as <span data-rx-text="...">. Not patched here. -->
      <textarea id="plain-notes" name="notes" rows="3">{{ value("notes") }}</textarea>
      <button class="btn btn--ink" type="submit">Continue to payment</button>
    </form>
  </div>

  <!-- confirm: the order rendered from the API, the code checked server-side -->
  <div v-else-if="props.variant === 'confirm'">
    <div v-if="!props.order"><p>No orders found for that address.</p></div>
    <div v-else class="plain-confirm">
      <p class="eyebrow">Order {{ props.order.id }}</p>
      <h2 class="h3">It is in the kiln queue</h2>
      <p class="small muted">Placed {{ placed }} · shipping to {{ props.order.city }} · {{ props.order.eta }}</p>

      <table class="plain-table">
        <caption class="small muted">What the order contains</caption>
        <thead>
          <tr><th scope="col">Object</th><th scope="col">Amount</th></tr>
        </thead>
        <tbody>
          <tr v-for="item in props.order.items" :key="item.slug">
            <td>{{ item.name }} × {{ item.qty }}</td>
            <td>EGP {{ item.lineTotal.toLocaleString("en-EG") }}</td>
          </tr>
          <tr v-if="props.order.discount"><td>Discount ({{ props.order.promo }})</td><td>− EGP {{ props.order.discount.toLocaleString("en-EG") }}</td></tr>
          <tr><td>Shipping</td><td>{{ props.order.shipping ? "EGP " + props.order.shipping : "Free" }}</td></tr>
          <tr class="plain-total"><td>Total paid</td><td>EGP {{ props.order.total.toLocaleString("en-EG") }}</td></tr>
        </tbody>
      </table>

      <h3 class="h3">Delivery code for the courier</h3>
      <p class="small muted">Give this code to the courier when the box arrives. The studio checks it against the order.</p>
      <form method="get" :action="props.action" class="plain-form">
        <label for="code">Code</label>
        <input id="code" name="code" inputmode="text" autocomplete="off" :value="entered" />
        <button class="btn btn--ink" type="submit">Check the code</button>
      </form>
      <output v-if="codeState === 'ok'" class="plain-ok" role="status">Code accepted. The order is on the studio board for dispatch.</output>
      <p v-else-if="codeState === 'wrong'" class="plain-bad" role="alert">That code did not match. The code is the five characters after NUN- in the order number.</p>
    </div>
  </div>

  <!-- filters: disclosures, query-param links and a native range form -->
  <div v-else>
    <p class="small muted">Every control is a link or a native form. Nothing here runs JavaScript.</p>
    <div class="filter-layout">
      <aside class="filter-panel">
        <details open>
          <summary>Category</summary>
          <ul>
            <li><a :href="link('category', 'all')" :class="{ 'is-on': category === 'all' }">Everything</a></li>
            <li v-for="c in props.facets?.categories || []" :key="c.slug"><a :href="link('category', c.slug)" :class="{ 'is-on': c.slug === category }">{{ c.label }} ({{ c.count }})</a></li>
          </ul>
        </details>
        <details open>
          <summary>Price</summary>
          <ul>
            <li><a :href="link('max', '')" :class="{ 'is-on': !max }">Any price</a></li>
            <li v-for="band in props.facets?.priceBands || []" :key="band.id"><a :href="link('max', String(band.max))" :class="{ 'is-on': max === String(band.max) }">{{ band.label }} ({{ band.count }})</a></li>
          </ul>
        </details>
        <details>
          <summary>Price ceiling</summary>
          <form method="get" :action="props.action" class="filter-range">
            <input type="hidden" name="category" :value="category" />
            <input type="hidden" name="sort" :value="str('sort', 'curated')" />
            <label for="max">Up to</label>
            <input id="max" name="max" type="range" min="300" max="4000" step="100" :value="max || 4000" />
            <button class="btn btn--ink" type="submit">Apply</button>
          </form>
        </details>
        <p class="small"><a :href="props.action">Clear all filters</a></p>
      </aside>
      <section>
        <p class="small muted">{{ props.total || 0 }} pieces</p>
        <ul class="filter-results">
          <li v-for="item in props.items || []" :key="item.slug">
            <a :href="`/shop/${item.slug}`">{{ item.name }}</a>
            <span>EGP {{ item.price.toLocaleString("en-EG") }}</span>
          </li>
        </ul>
        <p v-if="!(props.items || []).length" class="notice notice--error">Nothing matches those filters. Clear one and try again.</p>
      </section>
    </div>
  </div>
</template>
