<!--
  Class sessions for one student, shown in the Session tab of StudentProfile.

  Loads /api/scheduling/class-sessions/?student=<id> and lists date, batch,
  tutor, topic, and status. Pagination stays on this student.
-->
<script setup lang="ts">
import { ref, watch } from 'vue';
import { mdiRefresh } from '@mdi/js';
import { encrypt } from '@/utils/helpers/crypto';
import { listScheduling, schedulingErrorMessage, type ScheduleRecord } from '@/utils/scheduling/api';
import { formatScheduleDate } from '@/utils/scheduling/forms';

const props = defineProps<{
  studentId: string;
}>();

interface SessionItem {
  id: number;
  reference: string;
  when: string;
  duration: string;
  topic: string;
  status: string;
  note: string;
  batchId: number | null;
  batchCode: string;
  tutor: string;
}

const loading = ref(false);
const error = ref('');
const sessions = ref<SessionItem[]>([]);
const page = ref(1);
const pages = ref(1);
const total = ref(0);
let request = 0;

function text(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function clock(value: unknown) {
  const raw = text(value);
  return /^\d{2}:\d{2}/.test(raw) ? raw.slice(0, 5) : raw;
}

function minutesOf(value: unknown) {
  const raw = clock(value);
  const match = /^(\d{2}):(\d{2})$/.exec(raw);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function durationLabel(start: unknown, end: unknown) {
  const from = minutesOf(start);
  const to = minutesOf(end);
  if (from == null || to == null || to <= from) return '';
  const minutes = to - from;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  if (!rest) return `${hours} h`;
  return `${hours} h ${rest} min`;
}

function statusColor(status: string) {
  const value = status.toLowerCase();
  if (value === 'approved' || value === 'completed') return 'success';
  if (value === 'cancelled' || value === 'rejected' || value === 'disputed') return 'error';
  if (value === 'active' || value === 'pending approval' || value === 'pending' || value === 'draft') return 'warning';
  return 'primary';
}

function batchTo(id: number) {
  return { name: 'BatchDetails', params: { id: encrypt(id) } };
}

function toView(record: ScheduleRecord): SessionItem {
  const batchId = Number(record.batch);
  const when = [formatScheduleDate(text(record.session_date)), clock(record.check_in_time), clock(record.check_out_time)]
    .filter(Boolean)
    .join(' · ');
  return {
    id: record.id,
    reference: text(record.session_id) || text(record.reference_code) || `#${record.id}`,
    when,
    duration: durationLabel(record.check_in_time, record.check_out_time),
    topic: text(record.topic_covered),
    status: text(record.status),
    note: text(record.note),
    batchId: Number.isInteger(batchId) && batchId > 0 ? batchId : null,
    batchCode: text(record.batch_code),
    tutor: text(record.tutor_name)
  };
}

async function load() {
  const token = ++request;
  if (!props.studentId) {
    sessions.value = [];
    total.value = 0;
    pages.value = 1;
    error.value = 'Student ID is required';
    loading.value = false;
    return;
  }
  loading.value = true;
  error.value = '';
  try {
    const result = await listScheduling('sessions', {
      page: page.value,
      pageSize: 10,
      query: { student: props.studentId }
    });
    if (token !== request) return;
    sessions.value = result.records.map(toView);
    pages.value = result.totalPages;
    total.value = result.total;
  } catch (err) {
    if (token !== request) return;
    sessions.value = [];
    total.value = 0;
    pages.value = 1;
    error.value = schedulingErrorMessage(err);
  } finally {
    if (token === request) loading.value = false;
  }
}

function onPage(next: number) {
  page.value = next;
  void load();
}

watch(
  () => props.studentId,
  () => {
    page.value = 1;
    void load();
  },
  { immediate: true }
);
</script>

<template>
  <v-card class="bg-surface" variant="outlined" rounded="md">
    <v-card-item class="px-4 px-md-5 py-3">
      <div class="d-flex align-center justify-space-between ga-3">
        <div class="text-h6 font-weight-medium">Sessions</div>
        <div v-if="total" class="text-caption text-medium-emphasis">{{ total }}</div>
      </div>
    </v-card-item>
    <v-divider />
    <v-card-text class="pa-4 pa-md-5">
      <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-3" />
      <div v-if="error" class="d-flex flex-column flex-sm-row align-sm-center justify-space-between ga-3">
        <p class="text-body-2 text-error mb-0">{{ error }}</p>
        <v-btn color="primary" variant="tonal" class="text-none" @click="load">
          <v-icon :icon="mdiRefresh" start />
          Retry
        </v-btn>
      </div>
      <p v-else-if="!loading && !sessions.length" class="text-body-2 text-medium-emphasis mb-0">
        No class sessions for this student yet.
      </p>
      <v-card v-for="session in sessions" :key="session.id" variant="outlined" class="pa-3 mb-3">
        <div class="d-flex flex-column flex-sm-row justify-space-between ga-2">
          <div class="min-width-0">
            <div class="text-body-2 font-weight-medium text-break">{{ session.reference }}</div>
            <div class="text-caption text-medium-emphasis">{{ session.when || 'Date not set' }}</div>
          </div>
          <div class="d-flex flex-wrap ga-2">
            <v-chip v-if="session.duration" size="small" variant="tonal" color="secondary">
              {{ session.duration }}
            </v-chip>
            <v-chip v-if="session.status" size="small" variant="tonal" :color="statusColor(session.status)">
              {{ session.status }}
            </v-chip>
          </div>
        </div>
        <div class="d-flex flex-column ga-1 mt-2">
          <div v-if="session.batchCode || session.batchId" class="d-flex justify-space-between ga-3">
            <span class="text-caption text-medium-emphasis">Batch</span>
            <RouterLink v-if="session.batchId" :to="batchTo(session.batchId)"
              class="text-body-2 text-primary text-decoration-none text-right text-break">
              {{ session.batchCode || 'Open batch' }}
            </RouterLink>
            <span v-else class="text-body-2 text-right text-break">{{ session.batchCode }}</span>
          </div>
          <div v-if="session.tutor" class="d-flex justify-space-between ga-3">
            <span class="text-caption text-medium-emphasis">Tutor</span>
            <span class="text-body-2 text-right text-break">{{ session.tutor }}</span>
          </div>
        </div>
        <div v-if="session.topic" class="text-body-2 mt-2 text-break">{{ session.topic }}</div>
        <div v-if="session.note" class="text-caption text-medium-emphasis mt-1 text-break">{{ session.note }}</div>
      </v-card>
      <div v-if="pages > 1" class="d-flex justify-center mt-2">
        <v-pagination :model-value="page" :length="pages" :total-visible="5" density="comfortable" size="small"
          @update:model-value="onPage" />
      </div>
    </v-card-text>
  </v-card>
</template>
