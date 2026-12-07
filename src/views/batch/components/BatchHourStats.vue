<script setup lang="ts">
import { computed } from 'vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import { batchHourState, hoursLabel } from './batchHours';

const props = defineProps<{
  total: number | null;
  delivered: number | null;
  remaining: number | null;
  classes: number | null;
}>();

const state = computed(() => batchHourState(props.total, props.delivered, props.remaining));

const cards = computed(() => [
  {
    label: 'Delivered',
    value: hoursLabel(props.delivered),
    caption: state.value.hasTotal ? `${state.value.percentLabel} taught` : 'Hours not set',
    color: 'primary',
    icon: 'custom-clock-outline'
  },
  {
    label: 'Remaining',
    value: hoursLabel(state.value.remaining),
    caption: state.value.overDelivered ? 'Above the total' : 'Still to teach',
    color: 'success',
    icon: 'custom-calendar-outline'
  },
  {
    label: 'Total hours',
    value: hoursLabel(props.total),
    caption: 'Allocated to this batch',
    color: 'warning',
    icon: 'custom-calendar'
  },
  {
    label: 'Classes',
    value: props.classes == null ? '—' : String(props.classes),
    caption: props.classes == null ? 'Loading sessions' : props.classes === 1 ? 'Session recorded' : 'Sessions recorded',
    color: 'error',
    icon: 'custom-calendar-check'
  }
]);
</script>

<template>
  <v-row>
    <v-col v-for="card in cards" :key="card.label" cols="12" sm="6" lg="3">
      <v-card variant="outlined" elevation="0" class="bg-surface h-100" rounded="lg">
        <v-card-text>
          <div class="d-flex align-center ga-3">
            <v-avatar variant="tonal" :color="card.color" rounded="md">
              <SvgSprite :name="card.icon" style="width: 20px; height: 20px" />
            </v-avatar>
            <h6 class="text-subtitle-1 mb-0">{{ card.label }}</h6>
          </div>
          <v-sheet class="pa-4 mt-4" color="containerBg" rounded="lg">
            <h5 class="text-h5 mb-0">{{ card.value }}</h5>
            <p class="text-body-1 mb-0" :class="`text-${card.color}`">{{ card.caption }}</p>
          </v-sheet>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>
