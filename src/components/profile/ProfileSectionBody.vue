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
import { mdiOpenInNew, mdiPhoneOutline } from '@mdi/js';
import CommonHelpers from '@/utils/helpers/helper-functions';
import $format from '@/utils/formate';
import MESSAGES from '@/utils/messages';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const props = defineProps<{
  section: any;
  values: any;
}>();

const emit = defineEmits<{
  edit: [index: number];
  remove: [index: number];
}>();

const isBlank = (field: any, value: any) => {
  if (field.displayFormat === 'boolean') return false;
  if (field.displayFormat === 'chips') return field.choices?.length === 0;

  if (!value)
    value = textValue(field);

  if (value === undefined || value === null || value === '') return true;
}


const visibleFields = computed(() => props.section.fields.filter((field: any) => !field.hidden));
const columnSize = (field: any) => { return field.cols ?? 3; };

const textValue = (field: any) => {
  const bucket = props.values?.[props.section.sectionKey];
  if (bucket && typeof bucket === 'object' && !Array.isArray(bucket)) {
    return bucket[field.key];
  }
  return props.values?.[field.key];
};

const isLink = (file: string) => /^https?:\/\//.test(file);

</script>

<template>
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
              {{ item }}
            </v-chip>
          </div>
          <v-chip v-else-if="field.displayFormat === 'boolean'" size="small"
            :color="textValue(field) ? 'success' : 'secondary'" variant="tonal">
            {{ $format.booleanFormat(textValue(field)) }}
          </v-chip>
          <div v-else class="text-body-1 font-weight-medium text-break">{{ textValue(field) }}</div>
        </v-sheet>
      </slot>
    </v-col>
  </v-row>
  <!-- for split-view layout -->
  <v-row v-else-if="section.layout === 'split'">
    <v-col v-if="!visibleFields.length" cols="12">
      <p class="text-body-2 text-medium-emphasis mb-0">{{ MESSAGES.NO_RECORDS }}</p>
    </v-col>
    <v-col v-for="(value, index) in props.values[props.section.sectionKey]" :key="`split-${index}`" cols="12" md="6">
      <v-card variant="outlined" rounded="md" class="pa-4 h-100">
        <v-row>
          <v-col v-for="field in visibleFields" :key="field.key" cols="12" sm="6" :md="columnSize(field)">
            <slot :name="field.key" :field="field" :value="value">
              <v-sheet rounded="md" class="px-3 h-100" :class="field.class">
                <div class="text-body-1 text-medium-emphasis mb-1">
                  {{ field.label }}
                  <span v-if="field.required" class="text-error">*</span>
                </div>
                <div v-if="isBlank(field, value[field.key])" class="text-body-2">-</div>
                <div v-else class="text-body-1 font-weight-medium text-break">{{ value[field.key] }}</div>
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
    <v-col v-for="(guardian, index) in props.values[props.section.sectionKey]" :key="`split-${index}`" cols="12" md="4">
      <v-card variant="outlined" rounded="md" class="pa-4 h-100">
        <div>
          <v-chip color="primary" variant="flat" rounded="sm" size="small" class="mt-n11 font-weight-bold"
            v-if="guardian.isPrimaryContact">
            Primary
          </v-chip>
          <div class="text-subtitle-1 font-weight-bold">{{ guardian.name }} <span class="text-body-2 text-semibold">({{
            guardian.relationship }})</span>
          </div>
          <v-btn v-if="guardian.mobileNumber" variant="text" color="primary" class="text-none justify-start px-0"
            @click="CommonHelpers.launchDialpad(guardian.mobileNumber)">
            <v-icon start size="18" :icon="mdiPhoneOutline" />
            {{ guardian.mobileNumber }}
          </v-btn>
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
        <div class="d-flex align-start ga-3">
          <v-avatar color="primary" variant="tonal" size="42" rounded="md">
            <SvgSprite name="custom-document-text-outline" style="width: 20px; height: 20px" />
          </v-avatar>
          <div class="flex-grow-1 min-width-0">
            <div class="text-subtitle-1 font-weight-medium text-break">{{ document.documentType || 'Document' }}</div>
            <div class="text-body-2 text-break">{{ document.description || document.file || '-' }}</div>
            <div v-if="document.uploadedAt" class="text-caption text-medium-emphasis mt-1">Uploaded {{
              document.uploadedAt }}</div>
            <v-btn v-if="isLink(document.file)" :href="document.file" target="_blank" rel="noopener" variant="text"
              color="primary" class="text-none px-0 mt-1" :aria-label="`Open ${document.documentType}`">
              <v-icon start size="18" :icon="mdiOpenInNew" />
              Open
            </v-btn>
          </div>
        </div>
      </v-card>
    </v-col>
  </v-row>
</template>
