<script setup lang="ts">

import type { CartItem } from "~/types/store"

import { Icon } from "resuxjs/icons"

import { countItems, readStoredCart } from "~/composables/useCart"
const items = useGlobalState<CartItem[]>("cart", () => readStoredCart())

// The cart lives in this browser, and the global-state factory never runs on the client, so the
// store starts empty on a hard load. Read the stored cart during setup, before this component's
// first render, so that render already shows the real count instead of the server's empty one.
// Pages that seed the cart themselves (/cart, /checkout) have already set it by now.
if (typeof window !== "undefined" && items.value.length === 0) {
  const stored = readStoredCart()
  if (stored.length > 0) items.value = stored
}
const count = computed(() => countItems(items.value))
const open = ref(false)


function toggle() {
  open.value = !open.value
}

function close() {
  open.value = false
}
</script>

<template>
  <header class="header">
    <div class="header__bar">
      <ResuxLink to="/" class="wordmark" aria-label="NŪN, home">NŪN</ResuxLink>

      <nav class="nav" aria-label="Primary">
        <ResuxLink to="/shop">Shop</ResuxLink>
        <ResuxLink to="/collections">Collections</ResuxLink>
        <ResuxLink to="/journal">Journal</ResuxLink>
        <ResuxLink to="/studio">Studio</ResuxLink>
      </nav>

      <div class="header__tools">
        <ResuxLink to="/account" class="cart-link">Account</ResuxLink>
        <ResuxLink to="/cart" class="cart-link">
          <Icon name="ph:shopping-bag" size="1.05rem" class="cart-link__icon" aria-hidden="true" />
          Cart <span class="cart-link__count" id="nun-cart-count">{{ count }}</span>
        </ResuxLink>
        <button
          class="menu-btn"
          type="button"
          :aria-expanded="open ? 'true' : 'false'"
          aria-label="Menu"
          @click="toggle"
        >
          <span></span>
          <span></span>
        </button>
      </div>
    </div>

    <!-- A full-screen overlay has no business inside the header's own stacking and overflow
         context, so it is teleported to the #teleports container the framework puts at the end
         of body. The menu button's click is what opens it. -->
    <Teleport to="#teleports">
    <Transition name="nav">
    <div class="mobile-nav" v-if="open">
      <p class="eyebrow">Browse</p>
      <ResuxLink to="/shop" @click="close">Shop all</ResuxLink>
      <ResuxLink to="/collections" @click="close">Collections</ResuxLink>
      <ResuxLink to="/journal" @click="close">Journal</ResuxLink>
      <ResuxLink to="/studio" @click="close">Studio</ResuxLink>
      <ResuxLink to="/account" @click="close">Account and orders</ResuxLink>
    </div>
    </Transition>
    </Teleport>
  </header>
</template>
