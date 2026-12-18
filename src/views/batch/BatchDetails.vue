<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { decrypt } from '@/utils/crypto';
import { api } from '@/utils/axios';
import URLS from '@/constants/urls';

interface BatchRecord {
  id: number;
  [key: string]: unknown;
}

import pageConfig from './config/batchdetails';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import DisplayFileds from '@/components/card_layout/DisplayFileds.vue';
import SectionLayout from '@/components/card_layout/SectionLayout.vue';
import DtProfile from '@/components/datatable/DtProfile.vue';
import BatchProgress from './components/BatchProgress.vue';
import BatchSessions from './components/BatchSessions.vue';
import BatchEditDialog from './components/BatchEditDialog.vue';
import AuthSnackbar from '@/components/shared/AuthSnackbar.vue';

const route = useRoute();
const batch_data = ref<BatchRecord | null>(null);
const editOpen = ref(false);
const savedOpen = ref(false);

// The route param is an encrypted id. A bad link yields null instead of a request.
function batchId() {
  try {
    const value = Number(decrypt(String(route.params.id || '')));
    return Number.isInteger(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function asBatch(value: unknown): BatchRecord | null {
  const record = asRecord(value);
  return record && typeof record.id === 'number' ? (record as BatchRecord) : null;
}

const openBatchId = computed(() => batchId());

// Fetch this batch. Leave `batch` empty when the link or the request fails.
async function load() {
  const id = batchId();
  if (!id) {
    batch_data.value = null;
    return;
  }
  try {
    batch_data.value = asBatch(await api.get<unknown>(URLS.SCHEDULING_BATCH(id)));
  } catch {
    batch_data.value = null;
  }
}

// Reload when the open batch changes, including the first visit.
watch(openBatchId, () => {
  load();
}, { immediate: true });
</script>

<template>
  <ComponentTitle :config="pageConfig.pageHeaderConfig" />

  <!-- batch progress -->
  <SectionLayout :section="pageConfig.batchProgress">
    <template #body>
      <BatchProgress :total="batch_data?.batch_hours" :delivered="batch_data?.delivered_hours"
        :remaining="batch_data?.remaining_hours" />
    </template>
  </SectionLayout>
  <!-- batch information -->
  <SectionLayout :section="pageConfig.batchInformation" @edit="editOpen = true">
    <template #body>
      <DisplayFileds :fields="pageConfig.batchInformation.fields" :data="batch_data">
        <template #created_by="{ data }">
          <DtProfile :profile-data="data.created_by"
            :subtitle="data.created_by?.account_type || data.created_by?.display_id" :show-navigation="true"
            :avatar-size="40" :show-subtitle="true" />
        </template>
      </DisplayFileds>
    </template>
  </SectionLayout>
  <!-- students information -->
  <v-row>
    <v-col cols="12" :md="pageConfig.studentsInformation.cols">
      <SectionLayout :section="pageConfig.studentsInformation">
        <template #body>
          <DisplayFileds :fields="pageConfig.studentsInformation?.fields || []" :data="batch_data">
            <template #student="{ data }">
              <DtProfile :profile-data="data.student" :subtitle="data.student?.display_id" :show-navigation="true"
                :avatar-size="40" :show-subtitle="true" />
            </template>
            <template #tutor="{ data }">
              <DtProfile :profile-data="data.tutor" :subtitle="data.tutor?.account_type" :show-navigation="true"
                :avatar-size="40" :show-subtitle="true" />
            </template>
            <template #academic_counsellor="{ data }">
              <DtProfile :profile-data="data.academic_counsellor" :subtitle="data.academic_counsellor?.account_type"
                :show-navigation="true" :avatar-size="40" :show-subtitle="true" />
            </template>
            <template #academic_coordinator="{ data }">
              <DtProfile :profile-data="data.academic_coordinator" :subtitle="data.academic_coordinator?.account_type"
                :show-navigation="true" :avatar-size="40" :show-subtitle="true" />
            </template>
          </DisplayFileds>
        </template>
      </SectionLayout>
    </v-col>
    <v-col cols="12" :md="pageConfig.peoplesInformation.cols">
      <BatchSessions :batch-id="openBatchId" />
    </v-col>
  </v-row>
  <BatchEditDialog v-model="editOpen" :title="pageConfig.batchEditForm.title" :fields="pageConfig.batchEditForm.fields"
    :record="batch_data" @saved="savedOpen = true; load()" />
  <AuthSnackbar v-model="savedOpen" message="Batch updated." type="success" />
</template>
