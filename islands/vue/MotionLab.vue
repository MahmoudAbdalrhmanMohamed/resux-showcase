<script setup lang="ts">
import { ref } from 'vue'
import { RxAutoAnimate, RxMotion } from 'resuxjs/ui'

// Two motion surfaces that the other pages do not reach: RxMotion runs once on mount, and
// RxAutoAnimate animates the list when its children change, which needs a mutation to see.
const items = ref(['Giza Vase', 'Nile Cushion'])
let next = 2

function add() {
  next += 1
  items.value = [...items.value, `Object ${next}`]
}

function remove() {
  items.value = items.value.slice(0, -1)
}
</script>

<template>
  <div>
    <RxMotion preset="fade-up" :duration="380">
      <p id="motion-line">This line animates once, when it mounts.</p>
    </RxMotion>
    <RxAutoAnimate :duration="260">
      <ul id="motion-list" style="margin: 12px 0; padding-left: 18px">
        <li v-for="item in items" :key="item">{{ item }}</li>
      </ul>
    </RxAutoAnimate>
    <p class="row" style="gap: 10px">
      <button class="btn btn--ink" type="button" id="motion-add" @click="add">Add a line</button>
      <button class="btn btn--line" type="button" id="motion-remove" @click="remove">Remove a line</button>
    </p>
  </div>
</template>
