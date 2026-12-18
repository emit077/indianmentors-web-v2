<!--
  Date field backed by the Vuetify date picker.

  The field shows a short date (07 Dec 2026). v-model stays an ISO date
  (YYYY-MM-DD), which is what the API stores.
-->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { mdiCalendar } from '@mdi/js';
import { rulesWithRequired } from '@/constants/validation_rules';
import $format from '@/utils/format';

const props = withDefaults(
  defineProps<{
    modelValue?: string | null;
    label?: string;
    placeholder?: string;
    disabled?: boolean;
    readonly?: boolean;
    clearable?: boolean;
    density?: 'default' | 'comfortable' | 'compact';
    hideDetails?: boolean | 'auto';
    errorMessages?: string | string[];
    rules?: ((value: unknown) => boolean | string)[];
    required?: boolean;
    variant?: 'outlined' | 'underlined' | 'filled' | 'plain' | 'solo';
    min?: string | Date;
    max?: string | Date;
  }>(),
  {
    modelValue: '',
    label: 'Date',
    placeholder: '',
    disabled: false,
    readonly: false,
    clearable: true,
    density: 'comfortable',
    hideDetails: true,
    errorMessages: () => [],
    rules: () => [],
    required: false,
    variant: 'outlined',
    min: undefined,
    max: undefined
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const open = ref(false);
const locked = computed(() => props.disabled || props.readonly);

function isoFrom(value: unknown) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return '';
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${value.getFullYear()}-${month}-${day}`;
  }
  const raw = String(value ?? '').trim();
  const prefix = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  if (prefix) return prefix[1];
  const date = new Date(raw);
  if (!raw || Number.isNaN(date.getTime())) return '';
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function toDate(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

const pickerValue = computed(() => toDate(isoFrom(props.modelValue)));
const displayValue = computed(() => {
  const date = pickerValue.value;
  if (!date) return '';
  return $format.date(date, '');
});
const fieldRules = computed(() => rulesWithRequired(props.required, props.label, props.rules));
const minIso = computed(() => isoFrom(props.min) || undefined);
const maxIso = computed(() => isoFrom(props.max) || undefined);

function onPick(value: unknown) {
  emit('update:modelValue', isoFrom(value));
  open.value = false;
}

function onClear() {
  emit('update:modelValue', '');
}
</script>

<template>
  <v-menu v-model="open" :close-on-content-click="false" :disabled="locked" location="bottom start">
    <template #activator="{ props: menuProps }">
      <v-text-field v-bind="locked ? {} : menuProps" :class="{ 'field-required': required }" :model-value="displayValue"
        :label="label" :placeholder="placeholder" :rules="fieldRules" :required="required" :error-messages="errorMessages"
        :variant="variant" :density="density" :hide-details="hideDetails" :disabled="disabled" :readonly="readonly || !locked"
        :clearable="clearable && !locked" @click:clear="onClear">
        <template #append-inner>
          <v-icon :icon="mdiCalendar" />
        </template>
      </v-text-field>
    </template>
    <v-date-picker :model-value="pickerValue" color="primary" show-adjacent-months :min="minIso" :max="maxIso"
      class="date-input-picker" @update:model-value="onPick" />
  </v-menu>
</template>

<style scoped>
.date-input-picker {
  width: min(328px, calc(100vw - 48px));
}
</style>
