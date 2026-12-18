<!--
  Label text with a red star when the field is required.
  Use this for captions that are not a Vuetify floating label.
  Floating labels use the field-required class instead.
-->
<script setup lang="ts">
defineProps<{
  label?: string;
  required?: boolean;
}>();
</script>

<template>
  <span>
    {{ label }}
    <span v-if="required" class="text-error ms-1" aria-hidden="true">*</span>
  </span>
</template>
