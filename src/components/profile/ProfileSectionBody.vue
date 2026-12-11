<!--
  Body of one section card on the StudentProfile Profile tab.

  Section: picks a layout from the section config.
  - fields: Basic, Academic, Tutoring, and Tutor preferences. Values use displayFormat
    (text, date, choice, chips, boolean, phone, email, long text).
  - addresses: address cards with type, primary flag, and travel note.
  - guardians: parent or guardian cards with contact actions.
  - documents: uploaded files, with an open link when the file is a URL.

  Use case: StudentProfile renders this inside every section card. Edit and remove
  events go back to the page, which opens ProfileRecordDialog or the delete confirm.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { mdiOpenInNew, mdiPencilOutline, mdiPhoneOutline, mdiTrashCanOutline } from '@mdi/js';
import CommonHelpers from '@/utils/helper-functions';
import $format from '@/utils/format';
import MESSAGES from '@/constants/messages';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const props = defineProps<{
  section: any;
  values: any;
}>();

const emit = defineEmits<{
  edit: [index: number];
  remove: [index: number];
}>();

const isBlank = (field: any, value?: unknown) => {
  if (field.displayFormat === 'boolean') return false;
  const current = value === undefined ? textValue(field) : value;
  if (field.displayFormat === 'chips') return !Array.isArray(current) || current.length === 0;
  if (field.displayFormat === 'location') return !current || typeof current !== 'object';
  if (field.displayFormat === 'json') {
    if (!current || typeof current !== 'object' || Array.isArray(current)) return current == null || current === '';
    return Object.keys(current).length === 0;
  }
  if (current === undefined || current === null || current === '') return true;
  return false;
};

const shown = (field: any, value: unknown) => {
  if (field.displayFormat === 'location' && value && typeof value === 'object') {
    const point = value as { latitude?: unknown; longitude?: unknown };
    return `${point.latitude}, ${point.longitude}`;
  }
  if (field.displayFormat === 'json' && value && typeof value === 'object') return JSON.stringify(value);
  if (field.displayFormat === 'time' && value) {
    return $format.time(value, String(value));
  }
  if (field.displayFormat === 'datetime' && value) {
    return $format.datetime(value, String(value));
  }
  if (field.displayFormat === 'date' && value) {
    return $format.date(value, String(value));
  }
  if (field.displayFormat === 'choice' || field.displayFormat === 'chip' || field.displayFormat === 'chips') {
    return choiceLabel(field, value);
  }
  if (value == null) return '';
  return String(value);
};


const visibleFields = computed(() => props.section.fields.filter((field: any) => !field.hidden));
const gridFields = computed(() => visibleFields.value.filter((field: any) => field.displayFormat !== 'custom'));
const customFields = computed(() => visibleFields.value.filter((field: any) => field.displayFormat === 'custom'));
const sectionRecords = computed(() => {
  const records = props.values?.[props.section.sectionKey];
  return Array.isArray(records) ? records : [];
});
const columnSize = (field: any) => field.cols ?? (props.section.layout === 'split' ? 6 : 3);

const camelKey = (key: string) => key.replace(/_([a-z])/g, (_match: string, letter: string) => letter.toUpperCase());

const recordValue = (record: Record<string, unknown> | undefined, field: { key: string; aliases?: string[] }) => {
  if (!record) return undefined;
  const keys = [field.key, ...(field.aliases || []), camelKey(field.key)];
  for (const key of keys) {
    const value = record[key];
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return undefined;
};

const textValue = (field: any) => {
  const bucket = props.values?.[props.section.sectionKey];
  if (bucket && typeof bucket === 'object' && !Array.isArray(bucket)) {
    return bucket[field.key];
  }
  return props.values?.[field.key];
};

const choiceLabel = (field: { choices?: Record<string, string> }, value: unknown) => {
  if (value === undefined || value === null || value === '') return '';
  const raw = String(value);
  const choices = field.choices;
  if (!choices) return raw;
  return choices[raw] || choices[raw.toLowerCase()] || raw;
};

const isLink = (file: string) => /^https?:\/\//.test(file);

</script>

<template>
  <v-card class="profile-section mb-4 bg-surface" variant="outlined" rounded="md">
    <v-card-item class="px-4 px-md-5 py-3">
      <div class="d-flex align-center justify-space-between ga-3">
        <div class="text-h5 font-weight-medium">{{ section.title }}</div>
        <!-- Action buttons for edit and add -->
        <slot name="card-actions">
        </slot>
        <!--  -->
      </div>
    </v-card-item>
    <v-divider />
    <v-card-text class="pa-4 pa-md-5">
      <!-- for fields layout -->
      <v-row v-if="section.layout === 'fields'">
        <v-col v-if="!visibleFields.length" cols="12">
          <p class="text-body-2 text-medium-emphasis mb-0">Nothing added in this section yet.</p>
        </v-col>
        <v-col v-for="field in visibleFields" :key="field.key" cols="12" sm="6" :md="columnSize(field)">
          <slot :name="field.key" :field="field" :value="textValue(field)">
            <v-sheet rounded="md" class="px-3 h-100" :class="field.class">
              <div class="text-body-1 text-medium-emphasis mb-1">
                {{ field.label }}
                <span v-if="field.required" class="text-error">*</span>
              </div>
              <div v-if="isBlank(field)" class="text-body-2">-</div>
              <div v-else-if="field.displayFormat === 'chips'" class="d-flex flex-wrap ga-1">
                <v-chip v-for="item in textValue(field)" :key="item" size="small" color="primary" variant="tonal">
                  {{ choiceLabel(field, item) }}
                </v-chip>
              </div>
              <v-chip v-else-if="field.displayFormat === 'boolean'" size="small"
                :color="textValue(field) ? 'success' : 'secondary'" variant="tonal">
                {{ $format.booleanFormat(textValue(field)) }}
              </v-chip>
              <div v-else class="text-body-1 font-weight-medium text-break">
                {{ shown(field, textValue(field)) }}
              </div>
            </v-sheet>
          </slot>
        </v-col>
      </v-row>
      <!-- for split-view layout -->
      <v-row v-else-if="section.layout === 'split'">
        <v-col v-if="!sectionRecords.length" cols="12">
          <p class="text-body-2 text-medium-emphasis mb-0">{{ MESSAGES.NO_RECORDS }}</p>
        </v-col>
        <v-col v-for="(value, index) in sectionRecords" :key="`split-${index}`" cols="12" md="6">
          <v-card variant="outlined" rounded="md" class="pa-4 h-100">
            <div class="d-flex justify-end ga-1 mb-2">
              <v-btn size="small" variant="text" color="primary" class="text-none" aria-label="Edit record"
                @click="emit('edit', index)">
                <v-icon :icon="mdiPencilOutline" start />
                Edit
              </v-btn>
              <v-btn size="small" variant="text" color="error" class="text-none" aria-label="Remove record"
                @click="emit('remove', index)">
                <v-icon :icon="mdiTrashCanOutline" start />
                Remove
              </v-btn>
            </div>
            <div v-for="field in customFields" :key="field.key" class="mb-3">
              <slot :name="field.key" :field="field" :value="value">
                <v-chip color="primary" variant="flat" rounded="sm" size="small" class="font-weight-bold">
                  {{ shown(field, recordValue(value, field)) }}
                </v-chip>
              </slot>
            </div>
            <v-row dense>
              <v-col v-for="field in gridFields" :key="field.key" cols="12" :sm="columnSize(field) >= 12 ? 12 : 6"
                :md="columnSize(field)">
                <slot :name="field.key" :field="field" :value="recordValue(value, field)">
                  <v-sheet rounded="md" class="px-3 py-2 h-100" :class="field.class">
                    <div class="text-caption text-medium-emphasis mb-1">
                      {{ field.label }}
                    </div>
                    <div v-if="isBlank(field, recordValue(value, field))" class="text-body-2">-</div>
                    <v-chip v-else-if="field.displayFormat === 'boolean'" size="small"
                      :color="recordValue(value, field) === true ? 'success' : 'secondary'" variant="tonal">
                      {{ $format.booleanFormat(recordValue(value, field) === true) }}
                    </v-chip>
                    <div v-else class="text-body-1 font-weight-medium text-break">{{ shown(field, recordValue(value,
                      field)) }}
                    </div>
                  </v-sheet>
                </slot>
              </v-col>
            </v-row>
          </v-card>
        </v-col>
      </v-row>
      <!-- gardians -->
      <v-row v-else-if="section.layout === 'guardians'">
        <v-col v-if="!props.values[props.section.sectionKey]" cols="12">
          <p class="text-body-2 text-medium-emphasis mb-0">{{ MESSAGES.NO_RECORDS }}</p>
        </v-col>
        <v-col v-for="(guardian, index) in props.values[props.section.sectionKey]" :key="`split-${index}`" cols="12"
          md="4">
          <v-card variant="outlined" rounded="md" class="pa-4 h-100">
            <div>
              <div class="d-flex justify-end ga-1">
                <v-btn size="small" variant="text" color="primary" class="text-none" aria-label="Edit guardian"
                  @click="emit('edit', index)">
                  <v-icon :icon="mdiPencilOutline" start />
                  Edit
                </v-btn>
                <v-btn size="small" variant="text" color="error" class="text-none" aria-label="Remove guardian"
                  @click="emit('remove', index)">
                  <v-icon :icon="mdiTrashCanOutline" start />
                  Remove
                </v-btn>
              </div>
              <v-chip v-if="guardian.tag" color="primary" variant="flat" rounded="sm" size="small"
                class="font-weight-bold mb-2">
                {{ guardian.tag }}
              </v-chip>
              <div class="text-subtitle-1 font-weight-bold">
                {{ guardian.name || [guardian.first_name, guardian.last_name].filter(Boolean).join(' ') }}
                <span class="text-body-2 text-semibold">({{ guardian.relation || guardian.relationship }})</span>
              </div>
              <v-btn v-if="guardian.mobile || guardian.mobileNumber" variant="text" color="primary"
                class="text-none justify-start px-0"
                @click="CommonHelpers.launchDialpad(guardian.mobile || guardian.mobileNumber)">
                <v-icon start size="18" :icon="mdiPhoneOutline" />
                {{ guardian.mobile || guardian.mobileNumber }}
              </v-btn>
              <div v-if="guardian.email" class="text-body-2 text-break">{{ guardian.email }}</div>
              <div v-if="guardian.profession || guardian.job_type" class="text-body-2 text-break">
                {{ [guardian.profession, guardian.job_type].filter(Boolean).join(' · ') }}
              </div>
              <div v-if="guardian.enable_notifications === false" class="text-caption text-medium-emphasis">
                Notifications off</div>
            </div>
          </v-card>
        </v-col>
      </v-row>
      <v-row v-else-if="section.layout === 'documents'">
        <v-col v-if="!props.values[props.section.sectionKey]?.length" cols="12">
          <p class="text-body-2 text-medium-emphasis mb-0">{{ MESSAGES.NO_RECORDS }}</p>
        </v-col>
        <v-col v-for="(document, index) in props.values[props.section.sectionKey]" :key="`document-${index}`" cols="12"
          md="4">
          <v-card variant="outlined" rounded="md" class="pa-4 h-100">
            <div class="d-flex justify-end ga-1 mb-2">
              <v-btn size="small" variant="text" color="primary" class="text-none" aria-label="Edit document"
                @click="emit('edit', index)">
                <v-icon :icon="mdiPencilOutline" start />
                Edit
              </v-btn>
              <v-btn size="small" variant="text" color="error" class="text-none" aria-label="Remove document"
                @click="emit('remove', index)">
                <v-icon :icon="mdiTrashCanOutline" start />
                Remove
              </v-btn>
            </div>
            <div class="d-flex align-start ga-3">
              <v-avatar color="primary" variant="tonal" size="42" rounded="md">
                <SvgSprite name="custom-document-text-outline" style="width: 20px; height: 20px" />
              </v-avatar>
              <div class="flex-grow-1 min-width-0">
                <div class="text-subtitle-1 font-weight-medium text-break">{{ document.document_type ||
                  document.documentType || 'Document' }}
                </div>
                <div class="text-body-2 text-break">{{ document.notes || document.description || $format.empty }}</div>
                <div class="d-flex flex-wrap ga-1 mt-2">
                  <v-chip size="small" :color="document.consent_given ? 'success' : 'secondary'" variant="tonal">
                    {{ document.consent_given ? 'Consent given' : 'No consent' }}
                  </v-chip>
                  <v-chip size="small" :color="document.is_verified ? 'success' : 'secondary'" variant="tonal">
                    {{ document.is_verified ? 'Verified' : 'Not verified' }}
                  </v-chip>
                </div>
                <v-btn v-if="isLink(String(document.file || ''))" :href="document.file" target="_blank" rel="noopener"
                  variant="text" color="primary" class="text-none px-0 mt-1"
                  :aria-label="`Open ${document.document_type || 'document'}`">
                  <v-icon start size="18" :icon="mdiOpenInNew" />
                  Open
                </v-btn>
              </div>
            </div>
          </v-card>
        </v-col>
      </v-row>
      <!-- <ProfileSectionBody :section="section" :values="sectionValues" @edit="openRecord(section, $event)"
        @remove="confirmDelete(section, $event)" /> -->
    </v-card-text>
  </v-card>




</template>
