<!--
  Amount field with the selected country's currency symbol appended.

  Uses the app country store (`selected_country_id`) unless a countryId is
  passed. Spinners are hidden for a cleaner money input.
-->
<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { rulesWithRequired } from '@/constants/validation_rules';
import { currencySymbolFor, useCountryStore } from '@/stores/country';

const props = withDefaults(
  defineProps<{
    modelValue?: string | number | null;
    label?: string;
    placeholder?: string;
    disabled?: boolean;
    clearable?: boolean;
    density?: 'default' | 'comfortable' | 'compact';
    hideDetails?: boolean | 'auto';
    errorMessages?: string | string[];
    rules?: Array<(value: unknown) => boolean | string>;
    required?: boolean;
    min?: number | string;
    max?: number | string;
    step?: number | string;
    /** Override the app-selected country when needed. */
    countryId?: number | null;
  }>(),
  {
    modelValue: '',
    label: 'Amount',
    placeholder: '0',
    disabled: false,
    clearable: false,
    density: 'comfortable',
    hideDetails: true,
    errorMessages: () => [],
    rules: () => [],
    required: false,
    min: 0,
    max: undefined,
    step: 'any',
    countryId: null
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const countryStore = useCountryStore();

const currencySymbol = computed(() => {
  if (props.countryId != null) {
    const country = countryStore.countries.find((item) => item.id === props.countryId);
    return currencySymbolFor(country?.currency_type || countryStore.currencyType);
  }
  return countryStore.currencySymbol;
});

const currencyLabel = computed(() => {
  if (props.countryId != null) {
    const country = countryStore.countries.find((item) => item.id === props.countryId);
    return country?.currency_type || countryStore.currencyType;
  }
  return countryStore.currencyType;
});

const fieldRules = computed(() => rulesWithRequired(props.required, props.label, props.rules));

const fieldValue = computed(() => {
  if (props.modelValue === null || props.modelValue === undefined) return '';
  return String(props.modelValue);
});

function onInput(value: unknown) {
  emit('update:modelValue', String(value ?? ''));
}

onMounted(() => {
  void countryStore.load();
});
</script>

<template>
  <v-text-field class="amount-input" :class="{ 'field-required': required }" :model-value="fieldValue" :label="label"
    :placeholder="placeholder" :disabled="disabled" :clearable="clearable" :density="density" :hide-details="hideDetails"
    :error-messages="errorMessages" :rules="fieldRules" :required="required" :min="min" :max="max" :step="step"
    type="number" inputmode="decimal" variant="outlined" autocomplete="off" @update:model-value="onInput">
    <template #append-inner>
      <span class="amount-currency text-body-2 font-weight-medium text-medium-emphasis" :title="currencyLabel">
        {{ currencySymbol }}
      </span>
    </template>
  </v-text-field>
</template>

<style scoped>
.amount-input :deep(input[type='number']) {
  appearance: textfield;
  -moz-appearance: textfield;
}

.amount-input :deep(input[type='number']::-webkit-outer-spin-button),
.amount-input :deep(input[type='number']::-webkit-inner-spin-button) {
  appearance: none;
  margin: 0;
}

.amount-currency {
  min-width: 1.25rem;
  text-align: end;
  line-height: 1;
}
</style>
