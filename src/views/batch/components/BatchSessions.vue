<script setup lang="ts">
import { ref, watch } from 'vue';
import $format from '@/utils/format';
import { api } from '@/utils/axios';
import URLS from '@/constants/urls';

const props = defineProps<{
  batchId: number | null;
}>();

interface ClassSession {
  id: number;
  session_id?: unknown;
  session_date?: unknown;
  check_in_time?: unknown;
  check_out_time?: unknown;
  note?: unknown;
  status?: string;
  session_duration?: unknown;
}

const sessions = ref<ClassSession[]>([]);
const loading = ref(false);
const error = ref('');
const page = ref(1);
const pages = ref(1);
const total = ref(0);

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function requestError(err: unknown) {
  const data = asRecord((err as { response?: { data?: unknown } })?.response?.data);
  const message = data?.message;
  return typeof message === 'string' && message.trim() ? message.trim() : 'Request failed.';
}

async function load() {
  if (!props.batchId) {
    sessions.value = [];
    total.value = 0;
    return;
  }
  loading.value = true;
  error.value = '';
  try {
    const payload = await api.get<unknown>(URLS.CLASS_LIST, {
      params: { batch: props.batchId, page: page.value, page_size: 10, include_total: true }
    });
    const body = asRecord(payload);
    const rows = Array.isArray(body?.class_sessions) ? body.class_sessions : [];
    sessions.value = rows.flatMap((row) => {
      const record = asRecord(row);
      return record && typeof record.id === 'number' ? [record as unknown as ClassSession] : [];
    });
    total.value = typeof body?.total === 'number' ? body.total : sessions.value.length;
    pages.value = typeof body?.total_pages === 'number' ? Math.max(1, body.total_pages || 1) : 1;
  } catch (err) {
    sessions.value = [];
    total.value = 0;
    error.value = requestError(err);
  } finally {
    loading.value = false;
  }
}

function onPage(next: number) {
  page.value = next;
  load();
}

watch(() => props.batchId, () => {
  page.value = 1;
  load();
}, { immediate: true });

function statusColor(status: string | undefined) {
  const value = String(status || '').toLowerCase();
  if (value === 'approved' || value === 'completed') return 'success';
  if (value === 'cancelled' || value === 'rejected' || value === 'disputed') return 'error';
  if (value === 'active' || value === 'pending approval' || value === 'pending') return 'warning';
  return 'primary';
}
</script>

<template>
  <v-card variant="outlined" class="bg-surface" rounded="md">
    <v-card-text class="py-3">
      <h5 class="text-h5 mb-0">Recent sessions</h5>
    </v-card-text>
    <v-divider />
    <v-progress-linear v-if="loading" indeterminate color="primary" />
    <div v-if="error" class="pa-6">
      <p class="text-body-1 text-error mb-0">{{ error }}</p>
    </div>
    <div v-else-if="!loading && !sessions.length" class="pa-6">
      <p class="text-body-1 text-lightText mb-0">No classes for this batch yet.</p>
    </div>
    <!-- Recent sessions list -->
    <v-list v-else class="py-0" aria-label="Class sessions" rounded="md">
      <v-list-item v-for="session in sessions" :key="session.id" class="py-4 px-4 px-sm-6">
        <div class="d-flex ga-3 align-start">
          <v-avatar size="40" variant="tonal" :color="statusColor(session.status)" rounded="md" class="flex-shrink-0">
            <div class="d-block">
              <div class="text-subtitle-1">
                {{ $format.dateFormat(session.session_date, 'DD') }}
              </div>
              <div class="text-caption mt-n2">
                {{ $format.dateFormat(session.session_date, 'MM') }}
              </div>
            </div>
          </v-avatar>
          <div class="min-width-0 flex-grow-1">
            <div class="d-flex flex-column flex-sm-row align-sm-start justify-space-between ga-1 ga-sm-3">
              <div class="min-width-0">
                <h6 class="text-subtitle-1 mb-0 text-break">#{{ session.session_id }}</h6>
                <span class="text-caption text-lightText text-break">{{ $format.time(session.check_in_time) }} - {{
                  $format.time(session.check_out_time) }}
                  <span class="text-caption text-success font-weight-medium" v-if="session.session_duration">({{
                    session.session_duration }} min)</span></span>
                <div v-if="session.note" class="text-caption text-lightText text-break">{{ session.note }}</div>
              </div>
              <span v-if="session.status" class="text-subtitle-2 font-weight-medium flex-shrink-0"
                :class="`text-${statusColor(session.status)}`">
                {{ session.status }}
              </span>
            </div>
          </div>
        </div>
      </v-list-item>
    </v-list>
    <template v-if="pages > 1">
      <v-divider />
      <div class="d-flex justify-center pa-4">
        <v-pagination :model-value="page" :length="pages" :total-visible="5" density="comfortable" size="small"
          @update:model-value="onPage" />
      </div>
    </template>
  </v-card>
</template>
