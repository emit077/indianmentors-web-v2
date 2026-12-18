<!--
  Date range field backed by the Vuetify date picker.

  The field shows a short range (07 Dec 2026 – 21 Dec 2026).
  `from` and `to` stay ISO dates (YYYY-MM-DD), which is what the API stores.
  The picker always keeps the earlier day as `from`.
-->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { mdiCalendar } from '@mdi/js';
import { rulesWithRequired } from '@/constants/validation_rules';
import $format from '@/utils/format';

const props = withDefaults(
  defineProps<{
    from?: string | null;
    to?: string | null;
    label?: string;
    placeholder?: string;
    disabled?: boolean;
    readonly?: boolean;
    clearable?: boolean;
    density?: 'default' | 'comfortable' | 'compact';
    hideDetails?: boolean | 'auto';
    rules?: ((value: unknown) => boolean | string)[];
    required?: boolean;
    variant?: 'outlined' | 'underlined' | 'filled' | 'plain' | 'solo';
  }>(),
  {
    from: '',
    to: '',
    label: 'Date range',
    placeholder: '',
    disabled: false,
    readonly: false,
    clearable: true,
    density: 'comfortable',
    hideDetails: true,
    rules: () => [],
    required: false,
    variant: 'outlined'
  }
);

const emit = defineEmits<{
  'update:from': [value: string];
  'update:to': [value: string];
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
  return prefix ? prefix[1] : '';
}

function toDate(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function formatDay(iso: string) {
  const date = toDate(iso);
  if (!date) return '';
  return $format.date(date, '');
}

const start = computed(() => isoFrom(props.from));
const end = computed(() => isoFrom(props.to));

const displayValue = computed(() => {
  const fromLabel = formatDay(start.value);
  const toLabel = formatDay(end.value);
  if (fromLabel && toLabel) return `${fromLabel} – ${toLabel}`;
  return fromLabel || toLabel;
});

/** Every day in the range, so the picker highlights the whole span. */
const pickerValue = computed(() => {
  const from = toDate(start.value);
  const to = toDate(end.value);
  if (!from) return to ? [to] : [];
  if (!to || to < from) return [from];
  const dates: Date[] = [];
  const cursor = new Date(from);
  while (cursor.getTime() <= to.getTime()) {
    dates.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
});

function onPick(value: unknown) {
  const dates = (Array.isArray(value) ? value : [])
    .map((item) => isoFrom(item))
    .filter(Boolean)
    .sort();
  emit('update:from', dates[0] ?? '');
  emit('update:to', dates.length > 1 ? dates[dates.length - 1] : '');
  if (dates.length > 1) open.value = false;
}

function onClear() {
  emit('update:from', '');
  emit('update:to', '');
}
</script>

<template>
  <v-menu v-model="open" :close-on-content-click="false" :disabled="locked" location="bottom start">
    <template #activator="{ props: menuProps }">
      <v-text-field v-bind="locked ? {} : menuProps" :class="{ 'field-required': required }" :model-value="displayValue"
        :label="label" :placeholder="placeholder" :rules="rulesWithRequired(required, label, rules)" :required="required"
        :variant="variant" :density="density" :hide-details="hideDetails" :disabled="disabled" :readonly="readonly || !locked"
        :clearable="clearable && !locked" @click:clear="onClear">
        <template #append-inner>
          <v-icon :icon="mdiCalendar" />
        </template>
      </v-text-field>
    </template>
    <v-date-picker v-if="open" :model-value="pickerValue" multiple="range" color="primary" hide-header
      show-adjacent-months class="date-range-picker" @update:model-value="onPick" />
  </v-menu>
</template>

<style scoped>
.date-range-picker {
  width: min(328px, calc(100vw - 48px));
}
</style>
