<!--
  Batch details: one tutoring batch, its tutor, students, subjects, and class sessions.
  Opened from the Batches list. Edit uses the same batch form as the list.
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { mdiAlertCircleOutline, mdiRefresh } from '@mdi/js';
import AuthSnackbar from '@/components/shared/AuthSnackbar.vue';
import ConfirmationDialog from '@/components/dialog/ConfirmationDialog.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import { useAuthSnackbar } from '@/composables/useAuthSnackbar';
import { decrypt, encrypt } from '@/utils/helpers/crypto';
import {
  asScheduleRecord,
  getScheduling,
  listScheduling,
  schedulingErrorMessage,
  startClassSession,
  type ScheduleRecord
} from '@/utils/scheduling/api';
import { formatScheduleDate } from '@/utils/scheduling/forms';
import ScheduleFormDialog from '@/components/schedule/ScheduleFormDialog.vue';
import batchForm from './config/batch_form';
import BatchSessions, { type BatchSessionItem } from './components/BatchSessions.vue';

interface PersonLink {
  id: number;
  name: string;
  code: string;
}

interface BatchView {
  id: number;
  code: string;
  name: string;
  reference: string;
  tutor: PersonLink | null;
  status: string;
  active: boolean;
  students: PersonLink[];
  subjects: { id: number; name: string }[];
  created: string;
  modified: string;
}

const route = useRoute();
const loading = ref(false);
const sessionsLoading = ref(false);
const error = ref<string | null>(null);
const sessionError = ref('');
const batch = ref<BatchView | null>(null);
const editing = ref<ScheduleRecord | null>(null);
const sessions = ref<BatchSessionItem[]>([]);
const sessionPage = ref(1);
const sessionPages = ref(1);
const formOpen = ref(false);
const startOpen = ref(false);
const starting = ref(false);
const { visible, message, type, showSuccess, showError } = useAuthSnackbar();

const batchId = computed(() => {
  try {
    const value = Number(decrypt(String(route.params.id || '')));
    return Number.isInteger(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
});

const pageHeaderConfig = computed(() => ({
  pageTitle: batch.value?.name || batch.value?.code || 'Batch',
  breadcrumbs: [
    { title: 'Home', disabled: false, to: { name: 'Default' } },
    { title: 'Batches', disabled: false, to: { name: 'BatchList' } },
    { title: batch.value?.code || 'Details', disabled: true }
  ]
}));

function text(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function clock(value: unknown) {
  const raw = text(value);
  return /^\d{2}:\d{2}/.test(raw) ? raw.slice(0, 5) : raw;
}

function formatStamp(value: unknown) {
  const raw = text(value);
  const date = new Date(raw);
  if (!raw || Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function people(value: unknown, codeKey: string): PersonLink[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((row) => {
    if (!row || typeof row !== 'object') return [];
    const item = row as Record<string, unknown>;
    const id = Number(item.id);
    if (!Number.isInteger(id) || id <= 0) return [];
    const code = text(item[codeKey]);
    const name = text(item.name) || code || `#${id}`;
    return [{ id, name, code }];
  });
}

function toBatchView(record: ScheduleRecord): BatchView {
  const tutorId = Number(record.tutor);
  const tutorName = text(record.tutor_name);
  const tutorCode = text(record.tutor_code);
  const subjects = Array.isArray(record.subject_details) ? record.subject_details : [];
  return {
    id: record.id,
    code: text(record.batch_id) || text(record.batch_code),
    name: text(record.name),
    reference: text(record.reference_code),
    status: text(record.batch_status) || text(record.status),
    tutor: Number.isInteger(tutorId) && tutorId > 0
      ? { id: tutorId, name: tutorName || tutorCode || 'Tutor', code: tutorCode }
      : null,
    active: text(record.batch_status).toLowerCase() !== 'inactive' && text(record.batch_status).toLowerCase() !== 'cancelled' && record.is_active !== false,
    students: people(record.student_details, 'student_id'),
    subjects: subjects.flatMap((row) => {
      if (!row || typeof row !== 'object') return [];
      const item = row as Record<string, unknown>;
      const id = Number(item.id);
      const name = text(item.subject_name) || text(item.name);
      if (!Number.isInteger(id) || id <= 0 || !name) return [];
      return [{ id, name }];
    }),
    created: formatStamp(record.created),
    modified: formatStamp(record.modified)
  };
}

function toSessionView(record: ScheduleRecord): BatchSessionItem {
  const when = [formatScheduleDate(text(record.session_date)), clock(record.check_in_time), clock(record.check_out_time)]
    .filter(Boolean)
    .join(' · ');
  return {
    id: record.id,
    when,
    student: text(record.student_name),
    subject: text(record.subject_name),
    topic: text(record.topic_covered),
    status: text(record.status),
    verification: text(record.parent_verification_status)
  };
}

function profileTo(name: 'StudentProfile' | 'MentorProfile', id: number) {
  return { name, params: { id: encrypt(id) } };
}

async function loadSessions() {
  if (!batchId.value) return;
  sessionsLoading.value = true;
  sessionError.value = '';
  try {
    const result = await listScheduling('sessions', {
      page: sessionPage.value,
      pageSize: 10,
      query: { batch: batchId.value }
    });
    sessions.value = result.records.map(toSessionView);
    sessionPages.value = result.totalPages;
  } catch (err) {
    sessions.value = [];
    sessionError.value = schedulingErrorMessage(err);
  } finally {
    sessionsLoading.value = false;
  }
}

async function load() {
  error.value = null;
  batch.value = null;
  editing.value = null;
  sessions.value = [];
  sessionError.value = '';
  if (!batchId.value) {
    error.value = 'This batch link is not valid.';
    return;
  }
  loading.value = true;
  try {
    const record = asScheduleRecord(await getScheduling('batches', batchId.value));
    if (!record) {
      error.value = 'Batch not found.';
      return;
    }
    editing.value = record;
    batch.value = toBatchView(record);
    sessionPage.value = 1;
    await loadSessions();
  } catch (err) {
    error.value = schedulingErrorMessage(err);
  } finally {
    loading.value = false;
  }
}

function onSessionPage(next: number) {
  sessionPage.value = next;
  loadSessions();
}

const startMessage = computed(() => {
  const label = batch.value?.name || batch.value?.code || 'this batch';
  return `This creates a class session for ${label}.`;
});

function askStartClass() {
  if (!batch.value?.active) return;
  startOpen.value = true;
}

async function confirmStartClass() {
  if (!batchId.value || starting.value) return;
  starting.value = true;
  try {
    await startClassSession(batchId.value);
    startOpen.value = false;
    showSuccess('Class started.');
    await loadSessions();
  } catch (err) {
    showError(schedulingErrorMessage(err));
  } finally {
    starting.value = false;
  }
}

async function onSaved(text: string) {
  showSuccess(text);
  await load();
}

watch(batchId, () => {
  sessionPage.value = 1;
  load();
}, { immediate: true });
</script>

<template>
  <ComponentTitle :config="pageHeaderConfig" />

  <v-row v-if="loading">
    <v-col cols="12" md="4">
      <v-skeleton-loader type="article" />
    </v-col>
    <v-col cols="12" md="8">
      <v-skeleton-loader type="list-item-two-line@4" />
    </v-col>
  </v-row>

  <v-row v-else-if="error" class="justify-center">
    <v-col cols="12" md="8">
      <v-card variant="outlined" class="bg-surface pa-8 text-center">
        <v-icon :icon="mdiAlertCircleOutline" size="64" color="error" class="mb-4" />
        <h2 class="text-h6 mb-3">Could not open this batch</h2>
        <p class="text-body-2 text-medium-emphasis mb-6">{{ error }}</p>
        <v-btn color="primary" variant="flat" class="text-none" @click="load">
          <v-icon :icon="mdiRefresh" start />
          Retry
        </v-btn>
      </v-card>
    </v-col>
  </v-row>

  <template v-else-if="batch">
    <v-row>
      <v-col cols="12" md="4">
        <v-card variant="outlined" class="bg-surface pa-4 pa-md-5">
          <div class="text-caption text-medium-emphasis">Batch</div>
          <h2 class="text-h5 font-weight-bold text-break mt-1 mb-1">{{ batch.name || batch.code || 'Batch' }}</h2>
          <div v-if="batch.name && batch.code" class="text-body-2 text-medium-emphasis mb-3">{{ batch.code }}</div>
          <v-chip size="small" variant="tonal" :color="batch.status.toLowerCase() === 'on hold' ? 'warning' : batch.active ? 'success' : 'secondary'">
            {{ batch.status || (batch.active ? 'Active' : 'Inactive') }}
          </v-chip>

          <div class="mt-4">
            <div class="d-flex justify-space-between ga-3 py-2">
              <span class="text-body-2 text-medium-emphasis">Tutor</span>
              <RouterLink v-if="batch.tutor" class="text-body-2 text-primary text-decoration-none text-right text-break"
                :to="profileTo('MentorProfile', batch.tutor.id)">
                {{ batch.tutor.name }}
              </RouterLink>
              <span v-else class="text-body-2">—</span>
            </div>
            <div v-if="batch.tutor?.code" class="d-flex justify-space-between ga-3 py-2">
              <span class="text-body-2 text-medium-emphasis">Tutor ID</span>
              <span class="text-body-2 text-right">{{ batch.tutor.code }}</span>
            </div>
            <div v-if="batch.reference" class="d-flex justify-space-between ga-3 py-2">
              <span class="text-body-2 text-medium-emphasis">Reference</span>
              <span class="text-body-2 text-right">{{ batch.reference }}</span>
            </div>
            <div v-if="batch.created" class="d-flex justify-space-between ga-3 py-2">
              <span class="text-body-2 text-medium-emphasis">Created</span>
              <span class="text-body-2 text-right">{{ batch.created }}</span>
            </div>
            <div v-if="batch.modified" class="d-flex justify-space-between ga-3 py-2">
              <span class="text-body-2 text-medium-emphasis">Updated</span>
              <span class="text-body-2 text-right">{{ batch.modified }}</span>
            </div>
          </div>

          <v-btn block color="success" variant="flat" class="text-none mt-4" :disabled="!batch.active"
            @click="askStartClass">
            Start class
          </v-btn>
          <v-btn block color="primary" variant="tonal" class="text-none mt-2" @click="formOpen = true">
            Edit batch
          </v-btn>
        </v-card>
      </v-col>

      <v-col cols="12" md="8">
        <v-card variant="outlined" class="bg-surface pa-4 mb-4">
          <div class="text-subtitle-1 font-weight-medium mb-2">Students ({{ batch.students.length }})</div>
          <div v-if="!batch.students.length" class="text-body-2 text-medium-emphasis">No students in this batch.</div>
          <v-list v-else class="bg-transparent py-0" nav aria-label="Students">
            <v-list-item v-for="student in batch.students" :key="student.id"
              :to="profileTo('StudentProfile', student.id)">
              <v-list-item-title>{{ student.name }}</v-list-item-title>
              <v-list-item-subtitle v-if="student.code">{{ student.code }}</v-list-item-subtitle>
            </v-list-item>
          </v-list>
        </v-card>

        <v-card variant="outlined" class="bg-surface pa-4 mb-4">
          <div class="text-subtitle-1 font-weight-medium mb-3">Subjects</div>
          <div v-if="!batch.subjects.length" class="text-body-2 text-medium-emphasis">No subjects assigned.</div>
          <div v-else class="d-flex flex-wrap ga-2">
            <v-chip v-for="subject in batch.subjects" :key="subject.id" size="small" color="primary" variant="tonal">
              {{ subject.name }}
            </v-chip>
          </div>
        </v-card>

        <BatchSessions :sessions="sessions" :loading="sessionsLoading" :error="sessionError" :page="sessionPage"
          :pages="sessionPages" @page="onSessionPage" />
      </v-col>
    </v-row>
  </template>

  <ScheduleFormDialog v-model="formOpen" :config="batchForm" :record="editing" @saved="onSaved" />
  <ConfirmationDialog v-model="startOpen" type="confirm" title="Start this class?" :message="startMessage"
    confirm-text="Start class" :loading="starting" @confirm="confirmStartClass" />
  <AuthSnackbar v-model="visible" :message="message" :type="type" />
</template>
