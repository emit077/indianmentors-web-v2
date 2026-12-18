<!--
  Batch edit form. Field list and formats come from batchEditForm.
  The shell, title, and Cancel / Save buttons come from FormDialog.
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useDisplay } from 'vuetify';
import AmountInput from '@/components/input/AmountInput.vue';
import FormDialog from '@/components/dialog/FormDialog.vue';
import { rulesWithRequired } from '@/constants/validation_rules';
import { schedulingErrorMessage, updateScheduling } from '@/utils/scheduling/api';


const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    title?: string;
    fields: any[];
    record?: Record<string, unknown> | null;
  }>(),
  {
    title: 'Edit batch',
    record: null
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  saved: [];
}>();

const { smAndDown } = useDisplay();
const form = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null);
const draft = ref<Record<string, string>>({});
const saving = ref(false);
const serverError = ref('');

const open = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
});

const batchId = computed(() => (typeof props.record?.id === 'number' ? props.record.id : null));
const density = computed(() => (smAndDown.value ? 'compact' : 'comfortable') as 'compact' | 'comfortable');

function textOf(value: unknown) {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const row = value as Record<string, unknown>;
    const label = row.subject_name ?? row.name ?? row.label;
    if (typeof label === 'string' || typeof label === 'number') return String(label);
  }
  return '';
}

function isAmount(field: any) {
  return field.editFormat === 'number' || field.editFormat === 'currency';
}

function numberRule(label: string) {
  return (value: unknown) => {
    const raw = String(value ?? '').trim();
    if (!raw) return true;
    const number = Number(raw);
    if (!Number.isFinite(number)) return `${label} must be a number`;
    if (number < 0) return `${label} must be 0 or more`;
    return true;
  };
}

function rulesFor(field: { label: string; required?: boolean; editFormat?: string }) {
  const checks = isAmount(field) ? [numberRule(field.label)] : [];
  return rulesWithRequired(field.required, field.label, checks);
}

function fillDraft() {
  const next: Record<string, string> = {};
  for (const field of props.fields) {
    next[field.key] = textOf(props.record?.[field.key]);
  }
  draft.value = next;
  serverError.value = '';
}

// Numbers and currency go out as numbers. An empty amount is cleared.
function payload() {
  const body: Record<string, unknown> = {};
  for (const field of props.fields) {
    const raw = String(draft.value[field.key] ?? '').trim();
    if (isAmount(field)) body[field.key] = raw === '' ? null : Number(raw);
    else body[field.key] = raw;
  }
  return body;
}

async function submit() {
  const result = await form.value?.validate();
  if (!result?.valid || batchId.value == null) return;
  saving.value = true;
  serverError.value = '';
  try {
    await updateScheduling('batches', batchId.value, payload());
    open.value = false;
    emit('saved');
  } catch (error) {
    serverError.value = schedulingErrorMessage(error);
  } finally {
    saving.value = false;
  }
}

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) fillDraft();
  }
);
</script>

<template>
  <FormDialog v-model="open" :title="title" :persistent="saving" :saving="saving" :save-disabled="batchId == null"
    @save="submit">
    <template #form_body>
      <v-form ref="form" @submit.prevent="submit">
        <v-alert v-if="serverError" type="error" variant="tonal" class="mb-4" :text="serverError" />
        <v-row class="ma-0 ga-4">
          <v-col v-for="field in fields" :key="field.key" cols="12" :sm="field.cols || 12" class="pa-0 mb-4">
            <AmountInput v-if="field.editFormat === 'currency'" v-model="draft[field.key]" :label="field.label"
              :density="density" :rules="[numberRule(field.label)]" :required="field.required" />
            <v-text-field v-else-if="field.editFormat === 'number'" v-model="draft[field.key]" :label="field.label"
              :class="{ 'field-required': field.required }" :rules="rulesFor(field)" type="number" inputmode="decimal"
              min="0" step="any" variant="outlined" :required="field.required" :density="density" />
            <v-text-field v-else v-model="draft[field.key]" :label="field.label" variant="outlined" :density="density"
              :class="{ 'field-required': field.required }" :rules="rulesFor(field)" :required="field.required" />
          </v-col>
        </v-row>
      </v-form>
    </template>
  </FormDialog>
</template>
