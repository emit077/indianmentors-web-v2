<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useDisplay } from 'vuetify';
import { mdiCalendar } from '@mdi/js';
import ErrorDialog from '@/components/dialog/ErrorDialog.vue';
import FormDialog from '@/components/dialog/FormDialog.vue';
import MapLocationPicker from '@/components/input/MapLocationPicker.vue';
import type { MapPlace } from '@/utils/googleMaps';
import { LOCATION_AUTO, readCurrentLocation } from '@/utils/geolocation';
import {
  createScheduling,
  formStateFrom,
  payloadFrom,
  schedulingErrorMessage,
  updateScheduling,
  type ScheduleFormState
} from '@/utils/scheduling/api';
import { loadScheduleOptions, type ScheduleOption, type ScheduleOptionSet } from '@/utils/scheduling/options';
import { formatScheduleDate, type ScheduleField, type ScheduleFormConfig, type ScheduleValue, type ScheduleValues } from '@/utils/scheduling/forms';

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    config: ScheduleFormConfig | null;
    record?: Record<string, unknown> | null;
    initialValues?: ScheduleValues;
    labels?: Record<string, string>;
    seeds?: ScheduleFormState['seeds'];
  }>(),
  { record: null, initialValues: () => ({}), labels: () => ({}), seeds: () => ({}) }
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  saved: [message: string];
}>();

const { smAndDown } = useDisplay();
const form = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null);
const values = ref<ScheduleValues>({});
const dateMenus = ref<Record<string, boolean>>({});
const labelHints = ref<Record<string, string>>({});
const seeded = ref<Partial<Record<string, ScheduleOption[]>>>({});
const options = ref<ScheduleOptionSet>({
  students: [],
  tutors: [],
  subjects: [],
  staff: [],
  batches: [],
  choices: {}
});
const loadingOptions = ref(false);
const saving = ref(false);
const serverError = ref('');
const errorOpen = ref(false);
const errorTitle = ref('');
const errorMessage = ref('');

const open = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
});

const recordId = computed(() => (typeof props.record?.id === 'number' ? props.record.id : null));
const title = computed(() => (recordId.value ? props.config?.editTitle : props.config?.title) || '');

const visibleFields = computed(() =>
  (props.config?.fields || []).filter((field) => !field.showWhen || field.showWhen(values.value))
);

const blankValues = () => {
  const next: ScheduleValues = { ...props.initialValues };
  for (const field of props.config?.fields || []) {
    if (next[field.key] == null || next[field.key] === '') next[field.key] = field.multiple ? [] : field.defaultValue || '';
  }
  return next;
};

const textOf = (value: ScheduleValue | undefined) => (Array.isArray(value) ? value.join(', ') : String(value ?? ''));
const formatDate = (value: ScheduleValue | undefined) => formatScheduleDate(textOf(value));

const isRequired = (field: ScheduleField) => {
  if (field.requiredWhen) return field.requiredWhen(values.value);
  return Boolean(field.required);
};

const fieldLabel = (field: ScheduleField) => (isRequired(field) ? `${field.label} *` : field.label);

const filled = (value: unknown) => (Array.isArray(value) ? value.length > 0 : String(value ?? '').trim().length > 0);

const rulesFor = (field: ScheduleField) => {
  const rules: Array<(value: unknown) => true | string> = [];
  if (isRequired(field) && field.kind !== 'location') {
    rules.push((value) => filled(value) || `${field.label} is required`);
  }
  if (field.kind === 'url') {
    rules.push((value) => {
      const text = String(value ?? '').trim();
      if (!text) return true;
      try {
        const url = new URL(text);
        return url.protocol === 'http:' || url.protocol === 'https:' || 'Enter a link starting with http:// or https://';
      } catch {
        return 'Enter a link starting with http:// or https://';
      }
    });
  }
  if (field.key === 'check_out_time') {
    rules.push((value) => {
      const end = String(value ?? '');
      const start = textOf(values.value.check_in_time);
      if (!end || !start) return true;
      return end > start || 'Check-out time must be after check-in time';
    });
  }
  if (field.kind === 'location' && isRequired(field)) {
    rules.push(() => textOf(values.value.latitude).length > 0 || `${field.label} is required`);
  }
  return rules;
};

const sourceOptions = (field: ScheduleField) => {
  const loaded = field.source ? options.value[field.source] : [];
  const batchId = textOf(values.value.batch);
  const batch = [...(seeded.value.batches || []), ...options.value.batches].find((item) => item.value === batchId);
  if (field.source === 'students' && batch?.students?.length) return batch.students;
  if (field.source === 'subjects' && batch?.subjects?.length) return batch.subjects;
  return loaded;
};

const searchItems = (field: ScheduleField) => {
  const loaded = [...(seeded.value[field.source || ''] || []), ...sourceOptions(field)];
  const seen = new Set<string>();
  const unique = loaded.filter((item) => {
    if (seen.has(item.value)) return false;
    seen.add(item.value);
    return true;
  });
  const current = values.value[field.key];
  const selected = Array.isArray(current) ? current : current ? [String(current)] : [];
  const missing = selected
    .filter((value) => value && !unique.some((item) => item.value === value))
    .map((value) => ({ title: labelHints.value[field.key] || value, value }));
  return [...missing, ...unique];
};

const choiceItems = (field: ScheduleField) => {
  const remote = field.optionsKey ? options.value.choices[field.optionsKey] : undefined;
  return remote?.length ? remote : field.options || [];
};

const dateValue = (value: ScheduleValue | undefined) => {
  const text = textOf(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const [year, month, day] = text.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const onDatePicked = (field: ScheduleField, picked: unknown) => {
  const date = picked instanceof Date ? picked : picked ? new Date(String(picked)) : null;
  if (!date || Number.isNaN(date.getTime())) {
    values.value[field.key] = '';
  } else {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    values.value[field.key] = `${date.getFullYear()}-${month}-${day}`;
  }
  dateMenus.value[field.key] = false;
};

const onPlace = (place: MapPlace) => {
  values.value.location = place.formattedAddress || `${place.latitude}, ${place.longitude}`;
  values.value.latitude = place.latitude;
  values.value.longitude = place.longitude;
};

const tagsLocation = computed(() => props.config?.resource === 'sessions' && !recordId.value);

function showLocationError(error: unknown) {
  errorTitle.value = 'Location required';
  errorMessage.value = error instanceof Error ? error.message : 'Could not read your current location.';
  errorOpen.value = true;
}

const submit = async (intent: 'draft' | 'submit' | 'save') => {
  if (!props.config) return;
  serverError.value = '';
  if (intent !== 'draft') {
    const result = await form.value?.validate();
    if (!result?.valid) return;
  }
  saving.value = true;
  try {
    const body = payloadFrom(props.config, values.value, recordId.value ? 'save' : intent);
    if (tagsLocation.value) {
      try {
        const point = await readCurrentLocation();
        body.location = { latitude: Number(point.latitude), longitude: Number(point.longitude) };
        body.location_source = LOCATION_AUTO;
      } catch (error) {
        showLocationError(error);
        return;
      }
    }
    if (recordId.value) await updateScheduling(props.config.resource, recordId.value, body);
    else await createScheduling(props.config.resource, body);
    emit('saved', recordId.value ? 'Changes saved.' : props.config.successMessage);
    open.value = false;
  } catch (error) {
    serverError.value = schedulingErrorMessage(error);
  } finally {
    saving.value = false;
  }
};

watch(
  () => props.modelValue,
  async (isOpen) => {
    if (!isOpen || !props.config) return;
    serverError.value = '';
    if (props.record) {
      const state = formStateFrom(props.record);
      values.value = { ...blankValues(), ...state.values };
      labelHints.value = { ...props.labels, ...state.labels };
      seeded.value = state.seeds;
    } else {
      values.value = blankValues();
      labelHints.value = { ...props.labels };
      seeded.value = { ...props.seeds };
    }
    dateMenus.value = {};
    if (!props.record && props.config.resource === 'sessions') {
      void readCurrentLocation().catch((error) => showLocationError(error));
    }
    const sources = props.config.fields.flatMap((field) => (field.source ? [field.source] : []));
    loadingOptions.value = true;
    options.value = await loadScheduleOptions(sources);
    loadingOptions.value = false;
  },
  { immediate: true }
);
</script>

<template>
  <FormDialog v-if="config" v-model="open" :title="title" :fullscreen="Boolean(config.fullscreen)" :persistent="saving">
    <v-form ref="form" @submit.prevent="submit(recordId ? 'save' : 'submit')">
      <v-alert v-if="serverError" type="error" variant="tonal" class="mb-4" :text="serverError" />
      <v-row>
        <v-col v-for="field in visibleFields" :key="field.key" cols="12" :sm="field.cols || 12" class="pb-0">
          <v-autocomplete v-if="field.kind === 'search'" v-model="values[field.key]" :items="searchItems(field)"
            item-title="title" item-value="value" :label="fieldLabel(field)" :rules="rulesFor(field)"
            :loading="loadingOptions" :multiple="field.multiple" :chips="field.multiple"
            :closable-chips="field.multiple" variant="outlined" :density="smAndDown ? 'compact' : 'comfortable'"
            clearable no-data-text="No matches" />
          <v-combobox v-else-if="field.kind === 'staff'" v-model="values[field.key]" :label="fieldLabel(field)"
            :rules="rulesFor(field)" variant="outlined" :density="smAndDown ? 'compact' : 'comfortable'" clearable
            :placeholder="field.placeholder || 'Type a name'" />
          <v-select v-else-if="field.kind === 'select'" v-model="values[field.key]" :items="choiceItems(field)"
            :label="fieldLabel(field)" :rules="rulesFor(field)" variant="outlined"
            :density="smAndDown ? 'compact' : 'comfortable'" clearable />
          <v-menu v-else-if="field.kind === 'date'" v-model="dateMenus[field.key]" :close-on-content-click="false"
            location="bottom start">
            <template #activator="{ props: menuProps }">
              <v-text-field v-bind="menuProps" :model-value="formatDate(values[field.key])" :label="fieldLabel(field)"
                :rules="rulesFor(field)" variant="outlined" :density="smAndDown ? 'compact' : 'comfortable'" readonly
                clearable @click:clear="values[field.key] = ''">
                <template #append-inner>
                  <v-icon :icon="mdiCalendar" />
                </template>
              </v-text-field>
            </template>
            <v-date-picker :model-value="dateValue(values[field.key])" color="primary" show-adjacent-months
              class="schedule-date-picker" @update:model-value="onDatePicked(field, $event)" />
          </v-menu>
          <v-text-field v-else-if="field.kind === 'time'" v-model="values[field.key]" :label="fieldLabel(field)"
            :rules="rulesFor(field)" type="time" variant="outlined"
            :density="smAndDown ? 'compact' : 'comfortable'" />
          <v-textarea v-else-if="field.kind === 'textarea'" v-model="values[field.key]" :label="fieldLabel(field)"
            :rules="rulesFor(field)" variant="outlined" :density="smAndDown ? 'compact' : 'comfortable'" rows="3"
            auto-grow />
          <div v-else-if="field.kind === 'location'">
            <MapLocationPicker :latitude="textOf(values.latitude)" :longitude="textOf(values.longitude)"
              :label="fieldLabel(field)" @picked="onPlace" />
            <v-text-field v-model="values.location" class="mt-3" :label="fieldLabel(field)" :rules="rulesFor(field)"
              variant="outlined" :density="smAndDown ? 'compact' : 'comfortable'" placeholder="Or type the location" />
          </div>
          <v-text-field v-else v-model="values[field.key]" :label="fieldLabel(field)" :rules="rulesFor(field)"
            :type="field.kind === 'url' ? 'url' : 'text'" variant="outlined"
            :density="smAndDown ? 'compact' : 'comfortable'"
            :placeholder="field.kind === 'url' ? 'https://' : field.placeholder" />
        </v-col>
      </v-row>
    </v-form>
    <template #actions>
      <v-row class="ma-0 w-100" dense>
        <v-col cols="12" :sm="!recordId && config.draftLabel ? 4 : 6" class="ps-0 pe-sm-1">
          <v-btn variant="outlined" class="text-none" block :disabled="saving" @click="open = false">Cancel</v-btn>
        </v-col>
        <v-col v-if="!recordId && config.draftLabel" cols="12" sm="4" class="px-sm-1">
          <v-btn variant="tonal" color="primary" class="text-none" block :loading="saving" @click="submit('draft')">
            {{ config.draftLabel }}
          </v-btn>
        </v-col>
        <v-col cols="12" :sm="!recordId && config.draftLabel ? 4 : 6" class="pe-0 ps-sm-1">
          <v-btn variant="flat" color="primary" class="text-none" block :loading="saving"
            @click="submit(recordId ? 'save' : 'submit')">
            {{ recordId ? 'Save' : config.submitLabel }}
          </v-btn>
        </v-col>
      </v-row>
    </template>
  </FormDialog>
  <ErrorDialog v-model="errorOpen" type="error" :title="errorTitle" :message="errorMessage" />
</template>

<style scoped>
.schedule-date-picker {
  width: min(328px, calc(100vw - 48px));
}
</style>
