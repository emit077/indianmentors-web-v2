<script setup lang="ts">
import { computed } from 'vue';
import { useTheme } from 'vuetify';
import { batchHourState, hoursLabel } from './batchHours';

const props = defineProps<{
  total: number | null;
  delivered: number | null;
  remaining: number | null;
}>();

const theme = useTheme();
const state = computed(() => batchHourState(props.total, props.delivered, props.remaining));

const chartSeries = computed(() => [
  {
    name: 'Hours',
    data: [props.total != null && props.total > 0 ? props.total : 0, Math.max(state.value.remaining ?? 0, 0)]
  }
]);

const chartOptions = computed(() => {
  const colors = theme.current.value.colors;
  return {
    chart: {
      type: 'bar',
      fontFamily: 'inherit',
      toolbar: { show: false },
      animations: { enabled: true }
    },
    plotOptions: {
      bar: {
        horizontal: true,
        borderRadius: 4,
        barHeight: '45%',
        distributed: true
      }
    },
    colors: [colors.primary, colors.primary200 || colors.secondary200],
    dataLabels: {
      enabled: true,
      formatter: (value: number) => hoursLabel(value),
      style: { fontSize: '12px', fontWeight: 600, colors: [colors.darkText] }
    },
    legend: { show: false },
    grid: { strokeDashArray: 4 },
    xaxis: {
      categories: ['Total hours', 'Remaining hours'],
      labels: {
        formatter: (value: string) => hoursLabel(Number(value))
      }
    },
    yaxis: {
      labels: { style: { fontSize: '13px', colors: colors.lightText } }
    },
    tooltip: {
      y: { formatter: (value: number) => hoursLabel(value) }
    }
  };
});
</script>

<template>
  <v-card variant="outlined" class="bg-surface h-100">
    <v-card-text class="pa-4 pa-md-5">
      <h5 class="text-h5 mb-1">Batch progress</h5>
      <p class="text-body-2 text-medium-emphasis mb-4">{{ state.headline }}</p>
      <v-progress-linear :model-value="state.hasTotal ? state.percent : 0" :color="state.color" height="10"
        rounded="pill" class="mb-2" />
      <div class="d-flex flex-wrap justify-space-between ga-2 text-caption text-medium-emphasis mb-4">
        <span>Taught {{ hoursLabel(delivered) }}</span>
        <span>{{ state.percentLabel }}</span>
      </div>
      <apexchart type="bar" height="160" :options="chartOptions" :series="chartSeries" />
    </v-card-text>
  </v-card>
</template>
