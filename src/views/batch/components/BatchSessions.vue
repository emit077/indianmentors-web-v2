<script setup lang="ts">
export interface BatchSessionItem {
  id: number;
  when: string;
  student: string;
  subject: string;
  topic: string;
  status: string;
  verification: string;
}

defineProps<{
  sessions: BatchSessionItem[];
  loading: boolean;
  error: string;
  page: number;
  pages: number;
}>();

const emit = defineEmits<{
  page: [value: number];
}>();

function statusColor(status: string) {
  if (status === 'Approved' || status === 'Completed') return 'success';
  if (status === 'Cancelled' || status === 'No-Show' || status === 'Rejected') return 'error';
  if (status === 'Scheduled' || status === 'Pending' || status === 'Pending Confirmation') return 'warning';
  return 'primary';
}
</script>

<template>
  <v-card variant="outlined" class="bg-surface pa-4">
    <div class="text-subtitle-1 font-weight-medium mb-3">Class sessions</div>
    <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-3" />
    <p v-if="error" class="text-body-2 text-error mb-3">{{ error }}</p>
    <div v-else-if="!loading && !sessions.length" class="text-body-2 text-medium-emphasis">
      No class sessions for this batch yet.
    </div>
    <v-card v-for="session in sessions" :key="session.id" variant="outlined" class="pa-3 mb-3">
      <div class="d-flex flex-column flex-sm-row justify-space-between ga-2">
        <div>
          <div class="text-body-2 font-weight-medium">{{ session.student || 'Student' }}</div>
          <div class="text-caption text-medium-emphasis">{{ session.when || 'Date not set' }}</div>
        </div>
        <v-chip v-if="session.status" size="small" variant="tonal" :color="statusColor(session.status)">
          {{ session.status }}
        </v-chip>
      </div>
      <div v-if="session.subject || session.topic" class="text-body-2 mt-2">
        {{ [session.subject, session.topic].filter(Boolean).join(' · ') }}
      </div>
      <div v-if="session.verification" class="text-caption text-medium-emphasis mt-1">
        Parent verification: {{ session.verification }}
      </div>
    </v-card>
    <div v-if="pages > 1" class="d-flex justify-center mt-2">
      <v-pagination :model-value="page" :length="pages" :total-visible="5" density="comfortable"
        @update:model-value="emit('page', $event)" />
    </div>
  </v-card>
</template>
