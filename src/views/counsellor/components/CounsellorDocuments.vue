<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  documentCategories,
  type DocumentCategory,
  type StaffDocument
} from '../config/counsellor_profile';
import {
  mdiCardAccountDetailsOutline,
  mdiCashMultiple,
  mdiCertificateOutline,
  mdiFileDocumentOutline,
  mdiFileSign,
  mdiShieldCheckOutline,
  mdiStarOutline,
  mdiUpdate
} from '@mdi/js';

const props = defineProps<{
  documents: StaffDocument[];
}>();

const category = ref<'all' | DocumentCategory>('all');
const preview = ref<StaffDocument | null>(null);

const categoryIcons: Record<DocumentCategory, string> = {
  'Offer Letter': mdiFileDocumentOutline,
  'ID Proofs': mdiCardAccountDetailsOutline,
  'Experience Certificates': mdiCertificateOutline,
  'Appraisal Letters': mdiStarOutline,
  'Salary Slips': mdiCashMultiple,
  'Policy Documents': mdiShieldCheckOutline,
  Contracts: mdiFileSign
};

const visibleDocuments = computed(() => {
  if (category.value === 'all') return props.documents;
  return props.documents.filter((document) => document.category === category.value);
});

const countFor = (value: 'all' | DocumentCategory) => {
  if (value === 'all') return props.documents.length;
  return props.documents.filter((document) => document.category === value).length;
};
</script>

<template>
  <v-chip-group v-model="category" mandatory column selected-class="text-primary" class="mb-4">
    <v-chip value="all" variant="outlined" filter :aria-label="`All documents, ${countFor('all')}`">
      All
      <span class="text-medium-emphasis ml-1">{{ countFor('all') }}</span>
    </v-chip>
    <v-chip
      v-for="item in documentCategories"
      :key="item"
      :value="item"
      variant="outlined"
      filter
      :aria-label="`${item}, ${countFor(item)} ${countFor(item) === 1 ? 'document' : 'documents'}`"
    >
      {{ item }}
      <span class="text-medium-emphasis ml-1">{{ countFor(item) }}</span>
    </v-chip>
  </v-chip-group>

  <v-row v-if="visibleDocuments.length">
    <v-col v-for="document in visibleDocuments" :key="document.id" cols="12" sm="6">
      <v-card variant="outlined" rounded="md" class="pa-4 h-100">
        <div class="d-flex align-start ga-3">
          <v-avatar color="primary" variant="tonal" size="42" rounded="md">
            <v-icon :icon="categoryIcons[document.category]" size="20" />
          </v-avatar>
          <div class="doc-copy flex-grow-1">
            <div class="text-body-1 font-weight-medium text-break">{{ document.title }}</div>
            <div class="text-caption text-medium-emphasis mt-1">{{ document.reference }}</div>
            <div class="text-caption text-medium-emphasis">Updated {{ document.updatedOn }}</div>
            <v-chip v-if="document.autoUpdated" size="x-small" color="info" variant="tonal" class="mt-2">
              <v-icon :icon="mdiUpdate" start size="12" />
              Auto-updated
            </v-chip>
          </div>
          <v-btn
            variant="text"
            color="primary"
            class="text-none"
            :aria-label="`View ${document.title}`"
            @click="preview = document"
          >
            View
          </v-btn>
        </div>
      </v-card>
    </v-col>
  </v-row>
  <p v-else class="text-body-2 text-medium-emphasis mb-0">No documents in this category.</p>

  <v-dialog :model-value="Boolean(preview)" max-width="480" @update:model-value="preview = $event ? preview : null">
    <v-card v-if="preview" rounded="md">
      <v-card-title class="text-h6 pa-4 text-wrap">{{ preview.title }}</v-card-title>
      <v-card-text>
        <div class="text-caption text-medium-emphasis">Category</div>
        <div class="text-body-1 mb-3">{{ preview.category }}</div>
        <div class="text-caption text-medium-emphasis">Reference</div>
        <div class="text-body-1 mb-3">{{ preview.reference }}</div>
        <div class="text-caption text-medium-emphasis">Updated</div>
        <div class="text-body-1 mb-3">{{ preview.updatedOn }}</div>
        <p class="text-body-2 mb-0">
          Sample document for this profile. The file will open from the staff document store once that store is
          connected.
        </p>
      </v-card-text>
      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="text" class="text-none" color="primary" @click="preview = null">Close</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.doc-copy {
  min-width: 0;
}
</style>
