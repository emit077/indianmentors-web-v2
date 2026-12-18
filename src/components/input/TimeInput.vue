<!--
  Time field backed by the Vuetify time picker.

  The field shows a clock time (9:30 AM). v-model stays HH:mm, which is
  what scheduling stores. Profile saves add the seconds back.
-->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { VTimePicker } from 'vuetify/labs/VTimePicker';
import { mdiClockOutline } from '@mdi/js';
import { rulesWithRequired } from '@/constants/validation_rules';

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
    min?: string;
    max?: string;
    format?: 'ampm' | '24hr';
  }>(),
  {
    modelValue: '',
    label: 'Time',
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
    max: undefined,
    format: 'ampm'
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const open = ref(false);
const locked = computed(() => props.disabled || props.readonly);

function clockFrom(value: unknown) {
  const raw = String(value ?? '').trim();
  const match = raw.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]m)?$/i);
  if (!match) return '';
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3]?.toLowerCase();
  if (period === 'pm' && hour < 12) hour += 12;
  if (period === 'am' && hour === 12) hour = 0;
  if (hour > 23 || minute > 59) return '';
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

const clock = computed(() => clockFrom(props.modelValue));
const pickerValue = computed(() => clock.value || null);
const minClock = computed(() => clockFrom(props.min) || undefined);
const maxClock = computed(() => clockFrom(props.max) || undefined);

const displayValue = computed(() => {
  if (!clock.value) return '';
  const [hourText, minute] = clock.value.split(':');
  const hour = Number(hourText);
  if (props.format === '24hr') return `${hourText}:${minute}`;
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minute} ${period}`;
});

const fieldRules = computed(() =>
  rulesWithRequired(props.required, props.label, props.rules).map((rule) => () => rule(clock.value))
);

function onPick(value: unknown) {
  const next = clockFrom(value);
  if (!next) return;
  emit('update:modelValue', next);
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
          <v-icon :icon="mdiClockOutline" />
        </template>
      </v-text-field>
    </template>
    <VTimePicker :model-value="pickerValue" color="primary" :format="format" :ampm-in-title="format === 'ampm'"
      :min="minClock" :max="maxClock" :disabled="disabled" class="time-input-picker" @update:model-value="onPick" />
  </v-menu>
</template>

<style scoped>
.time-input-picker.v-time-picker.v-picker {
  width: min(328px, calc(100vw - 32px));
}

@media (max-width: 400px) {
  .time-input-picker.v-time-picker.v-picker {
    padding: 12px 8px;
  }

  .time-input-picker :deep(.v-time-picker-controls) {
    margin-bottom: 16px;
  }

  .time-input-picker :deep(.v-time-picker-controls__time__btn.v-btn.v-btn--density-default) {
    width: 72px;
    height: 64px;
    font-size: 40px;
  }

  .time-input-picker :deep(.v-time-picker-controls__time__separator) {
    width: 16px;
    height: 64px;
    font-size: 40px;
  }

  .time-input-picker :deep(.v-time-picker-controls__ampm) {
    margin-left: 8px;
  }

  .time-input-picker :deep(.v-time-picker-controls__ampm__btn.v-btn.v-btn--density-default) {
    min-width: 44px;
    height: 32px;
    padding: 0 6px;
  }

  .time-input-picker :deep(.v-time-picker-clock) {
    width: 220px;
    height: 220px;
  }
}
</style>
