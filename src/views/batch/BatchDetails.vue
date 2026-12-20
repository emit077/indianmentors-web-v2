<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { decrypt } from '@/utils/crypto';
import { api } from '@/utils/axios';
import URLS from '@/constants/urls';
import $keys from '@/constants/keys';
import $format from '@/utils/format';

interface BatchRecord {
  id: number;
  [key: string]: unknown;
}

import pageConfig from './config/batchdetails';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import DisplayFileds from '@/components/card_layout/DisplayFileds.vue';
import SectionLayout from '@/components/card_layout/SectionLayout.vue';
import DtProfile from '@/components/datatable/DtProfile.vue';
import DtSubsctiptionLink from '@/components/datatable/DtSubsctiptionLink.vue';
import BatchProgress from './components/BatchProgress.vue';
import BatchSessions from './components/BatchSessions.vue';
import BatchEditDialog from './components/BatchEditDialog.vue';
import ReassigmentDialog, { type ReassignUser } from '@/components/dialog/ReassigmentDialog.vue';
import AuthSnackbar from '@/components/shared/AuthSnackbar.vue';

type ReassignField = 'tutor' | 'academic_counsellor' | 'academic_coordinator';
type ReassignTarget =
  | ReassignField
  | typeof $keys.ACCOUNT_TEACHER
  | typeof $keys.ACCOUNT_ACADEMIC_COUNSELLOR
  | typeof $keys.ACCOUNT_ACADEMIC_COORDINATOR;

const route = useRoute();
const batch_data = ref<BatchRecord | null>(null);
const editOpen = ref(false);
const savedOpen = ref(false);
const savedMessage = ref('Batch updated.');
const savedType = ref<'success' | 'error'>('success');
const reassignOpen = ref(false);
const reassignSaving = ref(false);
const reassignField = ref<ReassignField | null>(null);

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

function requestError(err: unknown) {
  const data = asRecord((err as { response?: { data?: unknown } })?.response?.data);
  const errors = asRecord(data?.errors);
  if (errors) {
    const parts = Object.entries(errors).flatMap(([key, value]) => {
      const detail = Array.isArray(value) ? value.map(String).join(' ') : String(value ?? '').trim();
      return detail ? [`${key}: ${detail}`] : [];
    });
    if (parts.length) return parts.join(' ');
  }
  const message = data?.message;
  return typeof message === 'string' && message.trim() ? message.trim() : 'Request failed.';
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
    batch_data.value = asBatch(await api.get<unknown>(URLS.BATCH(id)));
  } catch {
    batch_data.value = null;
  }
}

// Reload when the open batch changes, including the first visit.
watch(openBatchId, () => {
  load();
}, { immediate: true });

const reassignTitle = computed(() => {
  if (reassignField.value === 'academic_counsellor') return 'Reassign counsellor';
  if (reassignField.value === 'academic_coordinator') return 'Reassign coordinator';
  return 'Reassign tutor';
});

const reassignUserType = computed(() => {
  if (reassignField.value === 'academic_counsellor') return 'counsellor';
  if (reassignField.value === 'academic_coordinator') return 'coordinator';
  return 'tutor';
});

function personUserId(value: unknown) {
  const record = asRecord(value);
  const id = Number(record?.user_id ?? record?.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const currentReassignUserId = computed(() => {
  if (!reassignField.value) return null;
  return personUserId(batch_data.value?.[reassignField.value]);
});

function toReassignField(value: ReassignTarget): ReassignField | null {
  if (value === 'tutor' || value === $keys.ACCOUNT_TEACHER) return 'tutor';
  if (value === 'academic_counsellor' || value === $keys.ACCOUNT_ACADEMIC_COUNSELLOR) return 'academic_counsellor';
  if (value === 'academic_coordinator' || value === $keys.ACCOUNT_ACADEMIC_COORDINATOR) return 'academic_coordinator';
  return null;
}

function openReassign(field: ReassignTarget) {
  const next = toReassignField(field);
  if (!next) return;
  reassignField.value = next;
  reassignOpen.value = true;
}

async function saveReassign(user: ReassignUser) {
  const id = batchId();
  const field = reassignField.value;
  if (!id || !field) return;
  reassignSaving.value = true;
  try {
    const payload = field === 'tutor' ? { tutor: user.id } : { [field]: user.userId ?? user.id };
    await api.patch(URLS.BATCH_UPDATE(id), payload);
    reassignOpen.value = false;
    savedMessage.value = 'Assignment updated.';
    savedType.value = 'success';
    savedOpen.value = true;
    await load();
  } catch (error) {
    savedMessage.value = requestError(error);
    savedType.value = 'error';
    savedOpen.value = true;
  } finally {
    reassignSaving.value = false;
  }
}</script>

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
        <template #subscription="{ data }">
          <DtSubsctiptionLink :subscription="data.subscription" :avatar-size="40" :show-navigation="true"
            :show-subtitle="true" />
        </template>
        <template #created_by="{ data }">
          <DtProfile :profile-data="{ name: `${data.created_by.name} (${data.created_by?.account_type})`, ...data }"
            :subtitle="$format.datetime(data?.created)" :show-navigation="true" :avatar-size="40"
            :show-subtitle="true" />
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
              <!-- <v-btn variant="text" color="primary" class="text-none" size="small"
                  @click="openReassign($keys.ACCOUNT_TUTOR)">
                  Reassign
                </v-btn> -->
            </template>
            <template #academic_counsellor="{ data }">
              <div class="d-flex align-center justify-space-between ga-2 flex-wrap">
                <DtProfile :profile-data="data.academic_counsellor" :subtitle="data.academic_counsellor?.account_type"
                  :show-navigation="true" :avatar-size="40" :show-subtitle="true" />
                <v-btn variant="text" color="primary" class="text-none" size="small"
                  @click="openReassign($keys.ACCOUNT_ACADEMIC_COUNSELLOR)">
                  Reassign
                </v-btn>
              </div>
            </template>
            <template #academic_coordinator="{ data }">
              <div class="d-flex align-center justify-space-between ga-2 flex-wrap">
                <DtProfile :profile-data="data.academic_coordinator" :subtitle="data.academic_coordinator?.account_type"
                  :show-navigation="true" :avatar-size="40" :show-subtitle="true" />
                <v-btn variant="text" color="primary" class="text-none" size="small"
                  @click="openReassign($keys.ACCOUNT_ACADEMIC_COORDINATOR)">
                  Reassign
                </v-btn>
              </div>
            </template>
          </DisplayFileds>
        </template>
      </SectionLayout>
    </v-col>
    <v-col cols="12" :md="pageConfig.peoplesInformation.cols">
      <!-- batch sessions -->
      <BatchSessions :batch-id="openBatchId" />
    </v-col>
  </v-row>
  {{ batch_data }}
  <BatchEditDialog v-model="editOpen" :title="pageConfig.batchEditForm.title" :fields="pageConfig.batchEditForm.fields"
    :record="batch_data" @saved="savedMessage = 'Batch updated.'; savedType = 'success'; savedOpen = true; load()" />
  <ReassigmentDialog v-model="reassignOpen" :title="reassignTitle" :user-type="reassignUserType"
    :current-user-id="currentReassignUserId" :saving="reassignSaving" @save="saveReassign" />
  <AuthSnackbar v-model="savedOpen" :message="savedMessage" :type="savedType" />
</template>
