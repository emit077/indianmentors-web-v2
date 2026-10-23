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
import {
  displayFields,
  fieldFormat,
  isEmptyValue,
  isFieldRequired,
  labelFor,
  type AddressView,
  type DocumentView,
  type GuardianView,
  type ProfileField,
  type ProfileSection
} from '../config/profile_fields';
import { mdiDeleteOutline, mdiEmailOutline, mdiMapMarkerOutline, mdiOpenInNew, mdiPencilOutline, mdiPhoneOutline } from '@mdi/js';
import CommonHelpers from '@/utils/helpers/helper-functions';

const props = defineProps<{
  section: ProfileSection;
  values: Record<string, unknown>;
  addresses: AddressView[];
  guardians: GuardianView[];
  documents: DocumentView[];
}>();

const emit = defineEmits<{
  edit: [index: number];
  remove: [index: number];
}>();

const visibleFields = computed(() => displayFields(props.section.fields, props.values));

const columnSize = (field: ProfileField) => {
  const format = fieldFormat(field);
  if (format === 'longtext' || format === 'chips' || field.cols === 12) return 12;
  return field.cols || 3;
};

const chipItems = (field: ProfileField) => {
  const value = labelFor(field, props.values[field.key]);
  return Array.isArray(value) ? value : [];
};

const isBlank = (field: ProfileField) => {
  const format = fieldFormat(field);
  if (format === 'boolean') return false;
  if (format === 'chips') return chipItems(field).length === 0;
  return isEmptyValue(labelFor(field, props.values[field.key]));
};

const textValue = (field: ProfileField) => {
  const value = labelFor(field, props.values[field.key]);
  return typeof value === 'boolean' ? '' : String(value || '');
};

const boolValue = (field: ProfileField) => labelFor(field, props.values[field.key]) === true;

const isLink = (file: string) => /^https?:\/\//.test(file);

const guardianSummary = (guardian: GuardianView) =>
  [guardian.profession, guardian.jobType, guardian.designation].filter(Boolean).join(' · ') || 'Profession not added';

const addressLine = (address: AddressView) =>
  [address.locality, address.city, address.state, address.pincode].filter(Boolean).join(', ') || 'Location not added';
</script>

<template>

  <v-row v-if="section.layout === 'fields'">
    <v-col v-if="!visibleFields.length" cols="12">
      <p class="text-body-2 text-medium-emphasis mb-0">Nothing added in this section yet.</p>
    </v-col>
    <v-col v-for="field in visibleFields" :key="field.key" cols="12" sm="6" :md="columnSize(field)">
      <v-sheet rounded="md" class="px-3 h-100" :class="field.class">
        <div class="text-body-1 text-medium-emphasis mb-1">
          {{ field.label }}
          <span v-if="isFieldRequired(field, values)" class="text-error">*</span>
        </div>
        <div v-if="isBlank(field)" class="text-body-2">-</div>
        <div v-else-if="fieldFormat(field) === 'chips'" class="d-flex flex-wrap ga-1">
          <v-chip v-for="item in chipItems(field)" :key="item" size="small" color="primary" variant="tonal">
            {{ item }}
          </v-chip>
        </div>
        <v-chip v-else-if="fieldFormat(field) === 'boolean'" size="small"
          :color="boolValue(field) ? 'success' : 'secondary'" variant="tonal">
          {{ boolValue(field) ? 'Yes' : 'No' }}
        </v-chip>
        <div v-else class="text-body-1 font-weight-medium text-break">{{ textValue(field) }}</div>
      </v-sheet>
    </v-col>
  </v-row>

  <v-row v-else-if="section.layout === 'addresses'">
    <v-col v-if="!addresses.length" cols="12">
      <p class="text-body-2 text-medium-emphasis mb-0">No address added yet.</p>
    </v-col>
    <v-col v-for="(address, index) in addresses" :key="`${address.addressType}-${index}`" cols="12" md="6">
      <v-card variant="outlined" rounded="md" class="pa-4 h-100">
        <div class="d-flex align-start justify-space-between ga-2 mb-3">
          <div class="d-flex flex-wrap ga-2">
            <v-chip size="small" color="primary" variant="tonal">{{ address.addressType }}</v-chip>
            <v-chip v-if="address.isPrimary" size="small" color="success" variant="flat">Primary</v-chip>
          </div>
          <div class="d-flex">
            <v-btn icon variant="text" size="small" aria-label="Edit address" @click="emit('edit', index)">
              <v-icon :icon="mdiPencilOutline" />
            </v-btn>
            <v-btn icon variant="text" size="small" color="error" aria-label="Delete address"
              @click="emit('remove', index)">
              <v-icon :icon="mdiDeleteOutline" />
            </v-btn>
          </div>
        </div>
        <div class="d-flex align-start">
          <v-icon size="18" color="primary" class="mr-2 mt-1" :icon="mdiMapMarkerOutline" />
          <div>
            <div class="text-body-1 font-weight-medium">{{ address.streetAddress || 'Street not added' }}</div>
            <div class="text-body-2 text-medium-emphasis">{{ addressLine(address) }}</div>
            <div class="text-body-2">{{ address.country }}</div>
            <div v-if="address.landmark" class="text-caption text-medium-emphasis mt-1">Landmark: {{ address.landmark }}
            </div>
          </div>
        </div>
        <div class="d-flex flex-wrap ga-2 mt-3">
          <v-chip size="small" :color="address.canTravelToTutor ? 'success' : 'secondary'" variant="tonal">
            {{ address.canTravelToTutor ? 'Can travel to tutor' : 'Does not travel to tutor' }}
          </v-chip>
        </div>
        <p v-if="address.commuteNotes" class="text-body-2 mt-2 mb-0">{{ address.commuteNotes }}</p>
      </v-card>
    </v-col>
  </v-row>

  <v-row v-else-if="section.layout === 'guardians'">
    <v-col v-if="!guardians.length" cols="12">
      <p class="text-body-2 text-medium-emphasis mb-0">No guardian added yet. Add a parent or guardian and mark the
        primary contact.</p>
    </v-col>
    <v-col v-for="(guardian, index) in guardians" :key="`${guardian.name}-${index}`" cols="12" md="6">
      <v-card variant="outlined" rounded="md" class="pa-4 h-100">
        <div class="d-flex align-start justify-space-between ga-3">
          <div>
            <div class="text-subtitle-1 font-weight-bold">{{ guardian.name }}</div>
            <div class="text-body-2 text-medium-emphasis">{{ guardian.relationship || 'Relationship not added' }}</div>
          </div>
          <div class="d-flex align-center">
            <v-chip v-if="guardian.isPrimaryContact" size="small" color="primary" variant="flat">Primary</v-chip>
            <v-btn icon variant="text" size="small" aria-label="Edit guardian" @click="emit('edit', index)">
              <v-icon :icon="mdiPencilOutline" />
            </v-btn>
            <v-btn icon variant="text" size="small" color="error" aria-label="Delete guardian"
              @click="emit('remove', index)">
              <v-icon :icon="mdiDeleteOutline" />
            </v-btn>
          </div>
        </div>
        <div class="d-flex flex-wrap ga-1 my-3">
          <v-chip v-for="role in guardian.roles" :key="role" size="small" color="secondary" variant="tonal">{{ role
            }}</v-chip>
        </div>
        <div class="d-flex flex-column ga-2">
          <v-btn v-if="guardian.mobileNumber" variant="text" color="primary" class="text-none justify-start px-0"
            @click="CommonHelpers.launchDialpad(guardian.mobileNumber)">
            <v-icon start size="18" :icon="mdiPhoneOutline" />
            {{ guardian.mobileNumber }}
          </v-btn>
          <div v-if="guardian.whatsappNumber" class="text-body-2">WhatsApp {{ guardian.whatsappNumber }}</div>
          <div v-if="guardian.alternateContactNumber" class="text-body-2">Alternate {{ guardian.alternateContactNumber
            }}</div>
          <v-btn v-if="guardian.email" variant="text" color="primary" class="text-none justify-start px-0"
            :href="`mailto:${guardian.email}`">
            <v-icon start size="18" :icon="mdiEmailOutline" />
            {{ guardian.email }}
          </v-btn>
        </div>
        <div class="text-body-2 mt-3">{{ guardianSummary(guardian) }}</div>
        <div v-if="guardian.annualIncomeRange" class="text-caption text-medium-emphasis mt-1">Income {{
          guardian.annualIncomeRange }}</div>
      </v-card>
    </v-col>
  </v-row>

  <v-row v-else>
    <v-col v-if="!documents.length" cols="12">
      <p class="text-body-2 text-medium-emphasis mb-0">No documents uploaded. Report cards, assignments, and ID proof
        appear here.</p>
    </v-col>
    <v-col v-for="(document, index) in documents" :key="`${document.documentType}-${index}`" cols="12" md="6">
      <v-card variant="outlined" rounded="md" class="pa-4 h-100">
        <div class="d-flex align-center justify-space-between ga-3">
          <div>
            <v-chip size="small" color="primary" variant="tonal" class="mb-2">{{ document.documentType }}</v-chip>
            <div class="text-body-2 font-weight-medium text-break">{{ document.description || 'No description' }}</div>
            <div v-if="document.uploadedAt" class="text-caption text-medium-emphasis mt-1">Uploaded {{
              document.uploadedAt }}</div>
          </div>
          <div class="d-flex">
            <v-btn v-if="isLink(document.file)" :href="document.file" target="_blank" rel="noopener" icon variant="text"
              size="small" color="primary" :aria-label="`Open ${document.documentType}`">
              <v-icon :icon="mdiOpenInNew" />
            </v-btn>
            <v-btn icon variant="text" size="small" aria-label="Edit document" @click="emit('edit', index)">
              <v-icon :icon="mdiPencilOutline" />
            </v-btn>
            <v-btn icon variant="text" size="small" color="error" aria-label="Delete document"
              @click="emit('remove', index)">
              <v-icon :icon="mdiDeleteOutline" />
            </v-btn>
          </div>
        </div>
      </v-card>
    </v-col>
  </v-row>
</template>
