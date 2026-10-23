<!--
  Add or edit dialog for a repeating record on StudentProfile.

  Section: one form, chosen by kind.
  - address: type, street, city, pincode, primary flag, and travel details.
  - guardian: name, relationship, phones, email, profession, and roles.
  - document: type, file, and description.

  Use case: Add on the Address, Guardians, or Documents card, and Edit on an
  existing card. Save returns the record to StudentProfile, which stores the
  full list. Delete stays on the section card, not in this dialog.
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  addressTypeChoices,
  choiceOptions,
  documentTypeChoices,
  incomeChoices,
  jobTypeChoices,
  professionChoices,
  relationshipChoices,
  roleChoices
} from '@/utils/choice';
import type { AddressView, DocumentView, GuardianView } from '../config/profile_fields';

type RecordKind = 'address' | 'guardian' | 'document';

const props = defineProps<{
  modelValue: boolean;
  kind: RecordKind;
  mode: 'add' | 'edit';
  record: AddressView | GuardianView | DocumentView | null;
  saving?: boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  save: [record: AddressView | GuardianView | DocumentView];
}>();

const form = ref();
const address = ref<AddressView>(emptyAddress());
const guardian = ref<GuardianView>(emptyGuardian());
const documentRecord = ref<DocumentView>(emptyDocument());

const open = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
});

const title = computed(() => {
  const action = props.mode === 'add' ? 'Add' : 'Edit';
  if (props.kind === 'address') return `${action} address`;
  if (props.kind === 'guardian') return `${action} guardian`;
  return `${action} document`;
});

const required = (label: string) => (value: unknown) => (String(value || '').trim() ? true : `${label} is required`);

const choiceKey = (label: string, choices: Record<string, string>) =>
  Object.entries(choices).find(([, text]) => text.toLowerCase() === label.toLowerCase())?.[0] || label;

watch(
  () => props.modelValue,
  (isOpen) => {
    if (!isOpen) return;
    if (props.kind === 'address') {
      const source = (props.record as AddressView | null) || emptyAddress();
      address.value = { ...source, addressType: choiceKey(source.addressType, addressTypeChoices) };
    } else if (props.kind === 'guardian') {
      const source = (props.record as GuardianView | null) || emptyGuardian();
      guardian.value = {
        ...source,
        roles: [...source.roles].map((role) => choiceKey(role, roleChoices)),
        relationship: choiceKey(source.relationship, relationshipChoices),
        profession: choiceKey(source.profession, professionChoices),
        jobType: choiceKey(source.jobType, jobTypeChoices),
        annualIncomeRange: choiceKey(source.annualIncomeRange, incomeChoices)
      };
    } else {
      const source = (props.record as DocumentView | null) || emptyDocument();
      documentRecord.value = { ...source, documentType: choiceKey(source.documentType, documentTypeChoices) };
    }
  }
);

const submit = async () => {
  const result = await form.value?.validate();
  if (!result?.valid) return;
  if (props.kind === 'address') emit('save', { ...address.value });
  else if (props.kind === 'guardian') emit('save', { ...guardian.value, roles: [...guardian.value.roles] });
  else emit('save', { ...documentRecord.value });
};

function emptyAddress(): AddressView {
  return {
    addressType: 'current',
    country: 'India',
    state: '',
    city: '',
    locality: '',
    streetAddress: '',
    pincode: '',
    landmark: '',
    isPrimary: false,
    canTravelToTutor: false,
    commuteNotes: ''
  };
}

function emptyGuardian(): GuardianView {
  return {
    name: '',
    relationship: '',
    mobileNumber: '',
    whatsappNumber: '',
    alternateContactNumber: '',
    email: '',
    profession: '',
    jobType: '',
    designation: '',
    annualIncomeRange: '',
    isPrimaryContact: false,
    roles: []
  };
}

function emptyDocument(): DocumentView {
  return { documentType: 'report_card', file: '', description: '', uploadedAt: '' };
}
</script>

<template>
  <v-dialog v-model="open" max-width="760" scrollable>
    <v-card rounded="md">
      <v-card-title class="d-flex align-center justify-space-between pa-4">
        <span class="text-h6">{{ title }}</span>
        <v-btn icon variant="text" aria-label="Close" :disabled="saving" @click="open = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>
      <v-divider />
      <v-card-text class="pa-4">
        <v-form ref="form" @submit.prevent="submit">
          <v-row v-if="kind === 'address'">
            <v-col cols="12" sm="6">
              <v-select v-model="address.addressType" :items="choiceOptions(addressTypeChoices)" item-title="label" item-value="value" label="Address type" variant="outlined" density="comfortable" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="address.country" label="Country" variant="outlined" density="comfortable" :rules="[required('Country')]" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="address.state" label="State" variant="outlined" density="comfortable" :rules="[required('State')]" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="address.city" label="City" variant="outlined" density="comfortable" :rules="[required('City')]" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="address.locality" label="Locality" variant="outlined" density="comfortable" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="address.pincode" label="Pincode" variant="outlined" density="comfortable" :rules="[required('Pincode')]" />
            </v-col>
            <v-col cols="12">
              <v-text-field v-model="address.streetAddress" label="Street address" variant="outlined" density="comfortable" :rules="[required('Street address')]" />
            </v-col>
            <v-col cols="12">
              <v-text-field v-model="address.landmark" label="Landmark" variant="outlined" density="comfortable" />
            </v-col>
            <v-col cols="12">
              <v-textarea v-model="address.commuteNotes" label="Commute notes" variant="outlined" density="comfortable" rows="2" auto-grow />
            </v-col>
            <v-col cols="12" sm="6">
              <v-switch v-model="address.isPrimary" label="Primary address" color="primary" hide-details inset />
            </v-col>
            <v-col cols="12" sm="6">
              <v-switch v-model="address.canTravelToTutor" label="Can travel to tutor" color="primary" hide-details inset />
            </v-col>
          </v-row>

          <v-row v-else-if="kind === 'guardian'">
            <v-col cols="12" sm="6">
              <v-text-field v-model="guardian.name" label="Name" variant="outlined" density="comfortable" :rules="[required('Name')]" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select v-model="guardian.relationship" :items="choiceOptions(relationshipChoices)" item-title="label" item-value="value" label="Relationship" variant="outlined" density="comfortable" clearable />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="guardian.mobileNumber" label="Mobile" type="tel" variant="outlined" density="comfortable" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="guardian.whatsappNumber" label="WhatsApp" type="tel" variant="outlined" density="comfortable" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="guardian.alternateContactNumber" label="Alternate number" type="tel" variant="outlined" density="comfortable" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="guardian.email" label="Email" type="email" variant="outlined" density="comfortable" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select v-model="guardian.profession" :items="choiceOptions(professionChoices)" item-title="label" item-value="value" label="Profession" variant="outlined" density="comfortable" clearable />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select v-model="guardian.jobType" :items="choiceOptions(jobTypeChoices)" item-title="label" item-value="value" label="Job type" variant="outlined" density="comfortable" clearable />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="guardian.designation" label="Designation" variant="outlined" density="comfortable" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select v-model="guardian.annualIncomeRange" :items="choiceOptions(incomeChoices)" item-title="label" item-value="value" label="Income range" variant="outlined" density="comfortable" clearable />
            </v-col>
            <v-col cols="12">
              <v-select v-model="guardian.roles" :items="choiceOptions(roleChoices)" item-title="label" item-value="value" label="Roles" variant="outlined" density="comfortable" multiple chips closable-chips />
            </v-col>
            <v-col cols="12">
              <v-switch v-model="guardian.isPrimaryContact" label="Primary contact" color="primary" hide-details inset />
            </v-col>
          </v-row>

          <v-row v-else>
            <v-col cols="12" sm="6">
              <v-select v-model="documentRecord.documentType" :items="choiceOptions(documentTypeChoices)" item-title="label" item-value="value" label="Document type" variant="outlined" density="comfortable" :rules="[required('Document type')]" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="documentRecord.file" label="File link" variant="outlined" density="comfortable" :rules="[required('File link')]" />
            </v-col>
            <v-col cols="12">
              <v-textarea v-model="documentRecord.description" label="Description" variant="outlined" density="comfortable" rows="2" auto-grow />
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
