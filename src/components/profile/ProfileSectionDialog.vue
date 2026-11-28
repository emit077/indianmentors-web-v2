<!--
  Shared add/edit sheet for profile sections.

  Works for student, mentor, and counsellor. Field config drives the form:
  text, date, time, choice, single chip group, multi chip group, boolean, phone, email, long text, and map location.
  On small screens this is a bottom sheet; on larger screens it is a centered dialog.
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useDisplay } from 'vuetify';
import { VBottomSheet, VDialog } from 'vuetify/components';
import { mdiCalendar, mdiClose } from '@mdi/js';
import { choiceOptions } from '@/utils/choice';
import MapLocationPicker from '@/components/input/MapLocationPicker.vue';
import MobileInputField from '@/components/input/MobileInputField.vue';
import type { MapPlace } from '@/utils/googleMaps';
import {
  editFields,
  fieldFormat,
  isEmptyValue,
  isFieldDisabled,
  isFieldReadonly,
  isFieldRequired,
  valuesFromRecord,
  type ProfileField
} from './profileFields';

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    title?: string;
    fields: ProfileField[];
    values?: Record<string, unknown> | null;
    mode?: 'add' | 'edit';
    saving?: boolean;
  }>(),
  {
    title: '',
    values: null,
    mode: 'edit',
    saving: false
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  save: [values: Record<string, unknown>];
}>();

const { smAndDown } = useDisplay();
const form = ref();
const draft = ref<Record<string, unknown>>({});
const dateMenus = ref<Record<string, boolean>>({});
const phoneCountryIds = ref<Record<string, number | null>>({});
const phoneDialingCodes = ref<Record<string, string>>({});
const today = new Date();

const open = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
});

const heading = computed(() => {
  if (props.title) return props.mode === 'add' ? `Add ${props.title}` : `Edit ${props.title}`;
  return props.mode === 'add' ? 'Add' : 'Edit';
});

const visibleFields = computed(() => editFields(props.fields, draft.value));

const blank = (field: ProfileField, value: unknown) => {
  const format = fieldFormat(field, 'edit');
  if (format === 'boolean' || format === 'location') return false;
  if (format === 'chips' || (format === 'choice' && field.multiple)) return !Array.isArray(value) || value.length === 0;
  return isEmptyValue(value);
};

const rulesFor = (field: ProfileField) => {
  const format = fieldFormat(field, 'edit');
  const rules: Array<(value: unknown) => true | string> = [];
  if (isFieldRequired(field, draft.value) && format !== 'boolean') {
    rules.push((value) => !blank(field, value) || `${field.label} is required`);
  }
  if (field.maxLength && format !== 'chips') {
    rules.push((value) => textOf(value).length <= field.maxLength! || `${field.label} must be ${field.maxLength} characters or fewer`);
  }
  if (field.itemMaxLength) {
    rules.push((value) => {
      const items = Array.isArray(value) ? value : [];
      const tooLong = items.some((item) => textOf(item).trim().length > field.itemMaxLength!);
      return !tooLong || `Each entry must be ${field.itemMaxLength} characters or fewer`;
    });
  }
  if (format === 'number') {
    rules.push((value) => {
      if (value === '' || value == null) return true;
      const number = Number(value);
      if (!Number.isFinite(number)) return `${field.label} must be a number`;
      if (field.min != null && field.max != null && Number.isInteger(field.min) && Number.isInteger(field.max) && !Number.isInteger(number)) {
        return `${field.label} must be a whole number`;
      }
      if (field.min != null && number < field.min) return `${field.label} must be at least ${field.min}`;
      if (field.max != null && number > field.max) return `${field.label} must be at most ${field.max}`;
      return true;
    });
  }
  if (format === 'json') {
    rules.push((value) => {
      const text = textOf(value).trim();
      if (!text) return true;
      try {
        const parsed = JSON.parse(text) as unknown;
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return `${field.label} must be a JSON object`;
        return true;
      } catch {
        return `${field.label} must be valid JSON`;
      }
    });
  }
  return rules;
};

const textOf = (value: unknown) => (value == null ? '' : String(value));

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

const isDateField = (field: ProfileField) => {
  const format = fieldFormat(field, 'edit');
  if (format === 'date') return true;
  return format === 'text' && /date|dob/i.test(field.key);
};

const isPhoneField = (field: ProfileField) => {
  const format = fieldFormat(field, 'edit');
  if (format === 'phone') return true;
  return format === 'text' && /mobile|phone|whatsapp|contact_number|alternate_number/i.test(field.key);
};

const isBirthDate = (field: ProfileField) => /birth|dob/i.test(field.key);

const dateValue = (value: unknown) => {
  const iso = dateInput(value);
  if (!iso) return null;
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const dateLabel = (value: unknown) => {
  const date = dateValue(value);
  if (!date) return '';
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const onDatePicked = (field: ProfileField, value: unknown) => {
  const date = value instanceof Date ? value : value ? new Date(String(value)) : null;
  if (!date || Number.isNaN(date.getTime())) {
    draft.value[field.key] = '';
  } else {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    draft.value[field.key] = `${date.getFullYear()}-${month}-${day}`;
  }
  dateMenus.value[field.key] = false;
};

const phoneDigits = (value: unknown) => {
  const raw = String(value ?? '').trim();
  let digits = raw.replace(/\D/g, '');
  if ((raw.startsWith('+') || digits.length > 10) && digits.startsWith('91') && digits.length > 10) {
    digits = digits.slice(2);
  }
  return digits;
};

const chipItems = (field: ProfileField) => (field.choices ? Object.values(field.choices) : []);

const usesChipGroup = (field: ProfileField) => {
  const format = fieldFormat(field, 'edit');
  if (format === 'chip') return Boolean(field.choices);
  return format === 'chips' && Boolean(field.choices && Object.keys(field.choices).length);
};

const chipMultiple = (field: ProfileField) => fieldFormat(field, 'edit') === 'chips';

const inputType = (field: ProfileField) => {
  const format = fieldFormat(field, 'edit');
  if (format === 'email') return 'email';
  if (format === 'number') return 'number';
  return 'text';
};

const fieldLocked = (field: ProfileField) => isFieldDisabled(field, draft.value) || isFieldReadonly(field, draft.value);

const columnClass = (field: ProfileField) => {
  const format = fieldFormat(field, 'edit');
  if (format === 'longtext' || format === 'chips' || format === 'chip' || format === 'json' || format === 'location' || field.multiple || field.cols === 12) {
    return 12;
  }
  return 6;
};

const readPoint = (value: unknown) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const latitude = record.latitude;
  const longitude = record.longitude;
  if (latitude === '' || latitude == null || longitude === '' || longitude == null) return null;
  return { latitude, longitude };
};

const syncLocation = () => {
  const latitude = draft.value.latitude;
  const longitude = draft.value.longitude;
  if (latitude === '' || latitude == null || longitude === '' || longitude == null) {
    draft.value.location = null;
    return;
  }
  const lat = Number(latitude);
  const lng = Number(longitude);
  draft.value.location = Number.isFinite(lat) && Number.isFinite(lng) ? { latitude: lat, longitude: lng } : null;
};

const applyMapPlace = (place: MapPlace) => {
  draft.value.latitude = place.latitude;
  draft.value.longitude = place.longitude;
  syncLocation();
  if (place.streetAddress) draft.value.street_address = place.streetAddress;
  if (place.locality) draft.value.locality = place.locality;
  if (place.city) draft.value.city = place.city;
  if (place.state) draft.value.state = place.state;
  if (place.pincode) draft.value.pincode = place.pincode;
  if (place.country) draft.value.country = place.country;
};

watch(
  () => props.modelValue,
  (isOpen) => {
    if (!isOpen) return;
    const next = valuesFromRecord(props.fields, props.values);
    for (const field of props.fields) {
      if (fieldFormat(field, 'edit') === 'date') next[field.key] = dateInput(next[field.key]);
    }
    const point = readPoint(next.location);
    if (point) {
      next.latitude = point.latitude;
      next.longitude = point.longitude;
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
  <component :is="smAndDown ? VBottomSheet : VDialog" v-model="open" :max-width="smAndDown ? undefined : 760"
    scrollable>
    <v-card rounded="lg" :class="{ 'profile-edit-sheet': smAndDown }">
      <v-sheet v-if="smAndDown" class="mx-auto mt-2" width="40" height="4" rounded color="grey-lighten-1" />
      <v-card-title class="d-flex align-center justify-space-between py-2 ">
        <div class="text-h5 font-weight-medium">{{ heading }}</div>
        <v-btn icon variant="text" aria-label="Close" :disabled="saving" @click="open = false">
          <v-icon :icon="mdiClose" />
        </v-btn>
      </v-card-title>
      <v-divider />
      <v-card-text class="pa-4">
        <v-form ref="form" @submit.prevent="submit">
          <v-row>
            <v-col v-for="field in visibleFields" :key="field.key" cols="12" :sm="columnClass(field)"
              :class="field.class" class="pb-0">
              <MapLocationPicker v-if="open && fieldFormat(field, 'edit') === 'location'"
                :latitude="String(draft.latitude || '')" :longitude="String(draft.longitude || '')" :label="field.label"
                :disabled="isFieldDisabled(field, draft) || isFieldReadonly(field, draft)"
                @update:latitude="draft.latitude = $event; syncLocation()"
                @update:longitude="draft.longitude = $event; syncLocation()" @picked="applyMapPlace" />
              <v-switch v-else-if="fieldFormat(field, 'edit') === 'boolean'" v-model="draft[field.key]"
                :label="field.label" color="primary" hide-details inset
                :disabled="isFieldDisabled(field, draft) || isFieldReadonly(field, draft)" />
              <v-select v-else-if="fieldFormat(field, 'edit') === 'choice'" v-model="draft[field.key]"
                :items="field.choices ? choiceOptions(field.choices) : []" item-title="label" item-value="value"
                :label="field.label" :rules="rulesFor(field)" variant="outlined"
                :density="smAndDown ? 'compact' : 'comfortable'" :multiple="Boolean(field.multiple)"
                :chips="Boolean(field.multiple)" :closable-chips="Boolean(field.multiple)" clearable
                :disabled="isFieldDisabled(field, draft)" :readonly="isFieldReadonly(field, draft)" />
              <v-input v-else-if="usesChipGroup(field)" v-model="draft[field.key]" class="chip-select" variant="plain"
                density="compact" :rules="rulesFor(field)" hide-details
                :disabled="isFieldDisabled(field, draft) || isFieldReadonly(field, draft)">
                <div class="w-100">
                  <div class="text-body-2 text-medium-emphasis mb-1">
                    {{ field.label }}
                    <span v-if="isFieldRequired(field, draft)" class="text-error">*</span>
                  </div>
                  <v-chip-group v-model="draft[field.key]" class="py-0" color="primary" variant="tonal"
                    :multiple="chipMultiple(field)"
                    :disabled="isFieldDisabled(field, draft) || isFieldReadonly(field, draft)">
                    <v-chip v-for="option in choiceOptions(field.choices || {})" :key="option.value" rounded="sm"
                      :value="option.value">
                      {{ option.label }}
                    </v-chip>
                  </v-chip-group>
                </div>
              </v-input>
              <v-combobox v-else-if="fieldFormat(field, 'edit') === 'chips'" v-model="draft[field.key]"
                :items="chipItems(field)" :label="field.label" :rules="rulesFor(field)" variant="outlined"
                :density="smAndDown ? 'compact' : 'comfortable'" multiple chips closable-chips
                :disabled="isFieldDisabled(field, draft)" :readonly="isFieldReadonly(field, draft)" />
              <v-menu v-else-if="isDateField(field)" v-model="dateMenus[field.key]" :close-on-content-click="false"
                location="bottom start">
                <template #activator="{ props: menuProps }">
                  <v-text-field v-bind="fieldLocked(field) ? {} : menuProps" :model-value="dateLabel(draft[field.key])"
                    :label="field.label" :rules="rulesFor(field)" variant="outlined"
                    :density="smAndDown ? 'compact' : 'comfortable'" readonly clearable :disabled="fieldLocked(field)"
                    @click:clear="draft[field.key] = ''">
                    <template #append-inner>
                      <v-icon :icon="mdiCalendar" />
                    </template>
                  </v-text-field>
                </template>
                <v-date-picker :model-value="dateValue(draft[field.key])" color="primary" show-adjacent-months
                  :max="isBirthDate(field) ? today : undefined" class="profile-date-picker"
                  @update:model-value="onDatePicked(field, $event)" />
              </v-menu>
              <div v-else-if="isPhoneField(field)">
                <div class="text-body-2 text-medium-emphasis mb-1">
                  {{ field.label }}
                  <span v-if="isFieldRequired(field, draft)" class="text-error">*</span>
                </div>
                <MobileInputField :model-value="phoneDigits(draft[field.key])" :label="field.label"
                  :country-id="phoneCountryIds[field.key] ?? null" :dialing-code="phoneDialingCodes[field.key] || ''"
                  :required="isFieldRequired(field, draft)" :disabled="fieldLocked(field)" hide-details
                  :density="smAndDown ? 'compact' : 'comfortable'" @update:model-value="draft[field.key] = $event"
                  @update:country-id="phoneCountryIds[field.key] = $event"
                  @update:dialing-code="phoneDialingCodes[field.key] = $event" />
              </div>
              <v-text-field v-else-if="fieldFormat(field, 'edit') === 'time' || fieldFormat(field, 'edit') === 'datetime'"
                v-model="draft[field.key]" :label="field.label" :rules="rulesFor(field)"
                :type="fieldFormat(field, 'edit') === 'time' ? 'time' : 'datetime-local'" variant="outlined"
                :density="smAndDown ? 'compact' : 'comfortable'" :disabled="isFieldDisabled(field, draft)"
                :readonly="isFieldReadonly(field, draft)" />
              <v-textarea v-else-if="fieldFormat(field, 'edit') === 'longtext' || fieldFormat(field, 'edit') === 'json'"
                v-model="draft[field.key]" :label="field.label" :rules="rulesFor(field)" variant="outlined"
                :density="smAndDown ? 'compact' : 'comfortable'" rows="3" auto-grow
                :maxlength="field.maxLength" :disabled="isFieldDisabled(field, draft)"
                :readonly="isFieldReadonly(field, draft)" />
              <v-text-field v-else v-model="draft[field.key]" :label="field.label" :rules="rulesFor(field)"
                :type="inputType(field)" variant="outlined" :density="smAndDown ? 'compact' : 'comfortable'"
                :maxlength="field.maxLength" :min="field.min" :max="field.max"
                :disabled="isFieldDisabled(field, draft)" :readonly="isFieldReadonly(field, draft)" />
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
      <v-divider />
      <v-card-actions class="pa-4">
        <v-row class="ma-0 w-100" dense>
          <v-col cols="6" class="ps-0 pe-1">
            <v-btn variant="outlined" class="text-none" block :disabled="saving" @click="open = false">Cancel</v-btn>
          </v-col>
          <v-col cols="6" class="pe-0 ps-1">
            <v-btn variant="flat" color="primary" class="text-none" block :loading="saving" @click="submit">Save</v-btn>
          </v-col>
        </v-row>
      </v-card-actions>
    </v-card>
  </component>
</template>

<style scoped>
.profile-edit-sheet {
  max-height: 92vh;
  display: flex;
  flex-direction: column;
}

.profile-edit-sheet :deep(.v-card-text) {
  overflow-y: auto;
}

.chip-select :deep(.v-input__control),
.chip-select :deep(.v-field__input) {
  width: 100%;
  padding: 0;
}

.chip-select :deep(.v-chip-group) {
  padding: 0;
}

.profile-date-picker {
  width: min(328px, calc(100vw - 48px));
}
</style>
