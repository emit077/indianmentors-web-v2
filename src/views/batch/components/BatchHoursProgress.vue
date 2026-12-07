<script setup lang="ts">
import { computed } from 'vue';
import CardHeader from '@/components/shared/CardHeader.vue';
import { batchHourState, hoursLabel } from './batchHours';

const props = defineProps<{
  total: number | null;
  delivered: number | null;
  remaining: number | null;
}>();

const state = computed(() => batchHourState(props.total, props.delivered, props.remaining));

const rows = computed(() => [
  { label: 'Delivered', value: hoursLabel(props.delivered), color: 'primary' },
  { label: 'Remaining', value: hoursLabel(state.value.remaining), color: state.value.overDelivered ? 'warning' : 'success' },
  { label: 'Total', value: hoursLabel(props.total), color: 'warning' }
]);
</script>

<template>
  <CardHeader title="Teaching hours">
    <div class="pa-6">
      <div class="d-flex justify-space-between ga-3 mb-2">
        <p class="text-body-1 mb-0">{{ hoursLabel(delivered) }} taught</p>
        <p class="text-body-1 mb-0">{{ state.percentLabel }}</p>
      </div>
      <v-progress-linear :model-value="state.percent" :color="state.color" height="6" rounded
        :aria-label="`Teaching hours ${state.percentLabel} taught`" />
      <v-list class="py-5" aria-label="Teaching hour breakdown">
        <v-list-item v-for="row in rows" :key="row.label" rounded="md" class="px-0">
          <template #prepend>
            <v-avatar size="8" :color="row.color" />
          </template>
          <span class="text-body-1">{{ row.label }}</span>
          <template #append>
            <span class="text-body-1">{{ row.value }}</span>
          </template>
        </v-list-item>
      </v-list>
      <p class="text-caption text-lightText mb-0">{{ state.summary }}</p>
    </div>
  </CardHeader>
</template>
