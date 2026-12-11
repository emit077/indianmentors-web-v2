<script setup lang="ts">
export interface BatchSessionItem {
  id: number;
  reference: string;
  dateLabel: string;
  day: string;
  month: string;
  time: string;
  duration: string;
  topic: string;
  status: string;
  note: string;
  student: string;
  subject: string;
  mode: string;
}

defineProps<{
  sessions: BatchSessionItem[];
  loading: boolean;
  error: string;
  page: number;
  pages: number;
  total: number;
}>();

const emit = defineEmits<{
  page: [value: number];
}>();

function statusColor(status: string) {
  const value = status.toLowerCase();
  if (value === 'approved' || value === 'completed') return 'success';
  if (value === 'cancelled' || value === 'rejected' || value === 'disputed') return 'error';
  if (value === 'active' || value === 'pending approval' || value === 'pending') return 'warning';
  return 'primary';
}

function mark(session: BatchSessionItem) {
  return session.day || session.reference.slice(0, 2).toUpperCase();
}

function subtitle(session: BatchSessionItem) {
  const date = session.day && session.month ? `${session.day} ${session.month}` : session.dateLabel;
  return [date, session.time, session.duration, session.subject, session.student, session.mode].filter(Boolean).join(' · ');
}
</script>

<template>
  <v-card variant="outlined" class="bg-surface" rounded="md">
    <v-card-text class="pb-2">
      <div class="d-flex justify-space-between align-center ga-3">
        <h5 class="text-h5 mb-0">Sessions</h5>
        <span v-if="total" class="text-caption text-lightText">{{ total }}</span>
      </div>
    </v-card-text>
    <v-divider />
    <v-progress-linear v-if="loading" indeterminate color="primary" />
    <div v-if="error" class="pa-6">
      <p class="text-body-1 text-error mb-0">{{ error }}</p>
    </div>
    <div v-else-if="!loading && !sessions.length" class="pa-6">
      <p class="text-body-1 text-lightText mb-0">No classes for this batch yet.</p>
    </div>
    <v-list v-else class="py-0" aria-label="Class sessions">
      <v-list-item v-for="session in sessions" :key="session.id" class="py-4 px-4 px-sm-6">
        <div class="d-flex ga-3 align-start">
          <v-avatar size="40" variant="tonal" :color="statusColor(session.status)" rounded="md" class="flex-shrink-0">
            <span class="text-subtitle-1">{{ mark(session) }}</span>
          </v-avatar>
          <div class="min-width-0 flex-grow-1">
            <div class="d-flex flex-column flex-sm-row align-sm-start justify-space-between ga-1 ga-sm-3">
              <div class="min-width-0">
                <h6 class="text-subtitle-1 mb-0 text-break">{{ session.topic || session.reference }}</h6>
                <span class="text-caption text-lightText text-break">{{ subtitle(session) || session.reference }}</span>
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
          @update:model-value="emit('page', $event)" />
      </div>
    </template>
  </v-card>
</template>
