<script setup lang="ts">
import { ref } from "vue"
import { RxDatePicker } from "resuxjs/ui"

// A delivery-date step in the checkout form. The island owns the picker; the value it produces goes into
// the hidden input the server-rendered form already submits, because an island is a leaf and cannot call
// back into the page that contains it.
const props = defineProps<{ inputId: string, min: string, max: string, label: string }>()

const date = ref("")

function commit(value: string) {
  date.value = value
  const field = document.getElementById(props.inputId) as HTMLInputElement | null
  if (field) field.value = value
}
</script>

<template>
  <div class="delivery-date">
    <!-- The page's step heading already names the field, so the label here is programmatic only. -->
    <RxDatePicker
      :id="`${props.inputId}-picker`"
      :aria-label="props.label"
      :model-value="date"
      :min="props.min"
      :max="props.max"
      unstyled
      class="field__input"
      @update:model-value="commit"
    />
    <p class="form-note" style="margin-top: 6px">
      {{ date ? `We will aim for ${date}.` : "Leave it empty and the studio picks the first free day." }}
    </p>
  </div>
</template>
