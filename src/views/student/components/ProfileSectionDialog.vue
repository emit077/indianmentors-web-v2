<!--
  Edit dialog for a field section on StudentProfile.

  Section: Basic details, Academic details, Tutoring preferences, or Tutor preferences.
  Each input follows editFormat: choice, chips, boolean, long text, date, phone, email,
  or plain text. Hidden fields and fields whose `when` rule is false stay out.
  `editable: false` also stays out. Disabled and readonly fields still show, locked.

  Use case: the Edit button on a field section. Save sends the draft back to
  StudentProfile, which posts the student profile update.
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { choiceOptions } from '@/utils/choice';
import {
  editFields,
  fieldFormat,
  isEmptyValue,
  isFieldDisabled,
  isFieldReadonly,
  isFieldRequired,
  type ProfileField,
  type ProfileSection
} from '../config/profile_fields';

const props = defineProps<{
  modelValue: boolean;
  section: ProfileSection | null;
  values: Record<string, unknown>;
  saving?: boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  save: [values: Record<string, unknown>];
}>();

const form = ref();
const draft = ref<Record<string, unknown>>({});

const open = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
});

const fields = computed(() => editFields(props.section?.fields || [], draft.value));

const blank = (field: ProfileField, value: unknown) => {
  const format = fieldFormat(field, 'edit');
  if (format === 'boolean') return false;
  if (format === 'chips') return !Array.isArray(value) || value.length === 0;
  return isEmptyValue(value);
};

const rulesFor = (field: ProfileField) => {
  if (!isFieldRequired(field, draft.value) || fieldFormat(field, 'edit') === 'boolean') return [];
  return [(value: unknown) => !blank(field, value) || `${field.label} is required`];
};

const dateInput = (value: unknown) => {
  const raw = String(value || '');
  const prefix = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  if (prefix) return prefix[1];
  const date = new Date(raw);
  if (!raw || Number.isNaN(date.getTime())) return '';
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

const chipItems = (field: ProfileField) => (field.choices ? Object.values(field.choices) : []);

const inputType = (field: ProfileField) => {
  const format = fieldFormat(field, 'edit');
  if (format === 'date') return 'date';
  if (format === 'email') return 'email';
  if (format === 'phone') return 'tel';
  return 'text';
};

watch(
  () => props.modelValue,
  (isOpen) => {
    if (!isOpen || !props.section) return;
    const next: Record<string, unknown> = {};
    for (const field of props.section.fields) {
      const current = props.values[field.key];
      const format = fieldFormat(field, 'edit');
      if (format === 'chips') next[field.key] = Array.isArray(current) ? [...current] : [];
      else if (format === 'boolean') next[field.key] = current === true;
      else if (format === 'date') next[field.key] = dateInput(current);
      else next[field.key] = current ?? '';
    }
    draft.value = next;
  }
);

const submit = async () => {
  const result = await form.value?.validate();
  if (!result?.valid) return;
  emit('save', { ...draft.value });
};
</script>

<template>
  <v-dialog v-model="open" max-width="760" scrollable>
    <v-card v-if="section" rounded="md">
      <v-card-title class="d-flex align-center justify-space-between pa-4">
        <span class="text-h6">Edit {{ section.title }}</span>
        <v-btn icon variant="text" aria-label="Close" :disabled="saving" @click="open = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>
      <v-divider />
      <v-card-text class="pa-4">
        <v-form ref="form" @submit.prevent="submit">
          <v-row>
            <v-col
              v-for="field in fields"
              :key="field.key"
              cols="12"
              :class="field.class"
              :sm="fieldFormat(field, 'edit') === 'longtext' || fieldFormat(field, 'edit') === 'chips' ? 12 : 6"
            >
              <v-switch
                v-if="fieldFormat(field, 'edit') === 'boolean'"
                v-model="draft[field.key]"
                :label="field.label"
                color="primary"
                hide-details
                inset
                :disabled="isFieldDisabled(field, draft) || isFieldReadonly(field, draft)"
              />
              <v-select
                v-else-if="fieldFormat(field, 'edit') === 'choice'"
                v-model="draft[field.key]"
                :items="field.choices ? choiceOptions(field.choices) : []"
                item-title="label"
                item-value="value"
                :label="field.label"
                :rules="rulesFor(field)"
                variant="outlined"
                density="comfortable"
                clearable
                :disabled="isFieldDisabled(field, draft)"
                :readonly="isFieldReadonly(field, draft)"
              />
              <v-combobox
                v-else-if="fieldFormat(field, 'edit') === 'chips'"
                v-model="draft[field.key]"
                :items="chipItems(field)"
                :label="field.label"
                :rules="rulesFor(field)"
                variant="outlined"
                density="comfortable"
                multiple
                chips
                closable-chips
                :disabled="isFieldDisabled(field, draft)"
                :readonly="isFieldReadonly(field, draft)"
              />
              <v-textarea
                v-else-if="fieldFormat(field, 'edit') === 'longtext'"
                v-model="draft[field.key]"
                :label="field.label"
                :rules="rulesFor(field)"
                variant="outlined"
                density="comfortable"
                rows="3"
                auto-grow
                :disabled="isFieldDisabled(field, draft)"
                :readonly="isFieldReadonly(field, draft)"
              />
              <v-text-field
                v-else
                v-model="draft[field.key]"
                :label="field.label"
                :rules="rulesFor(field)"
                :type="inputType(field)"
                variant="outlined"
                density="comfortable"
                :disabled="isFieldDisabled(field, draft)"
                :readonly="isFieldReadonly(field, draft)"
              />
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
      <v-divider />
      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="text" class="text-none" :disabled="saving" @click="open = false">Cancel</v-btn>
        <v-btn color="primary" class="text-none" :loading="saving" @click="submit">Save</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
