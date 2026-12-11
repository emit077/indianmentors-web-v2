<script setup lang="ts">
import { computed } from 'vue';
import { mdiCrown, mdiDiamondStone, mdiMedal } from '@mdi/js';
import { useTheme } from 'vuetify';
import $format from '@/utils/format';
import { formatScheduleDate } from '@/utils/scheduling/forms';
import type { StudentSubscriptionRecord } from '@/views/subscription/subscriptionApi';

const props = defineProps<{
  plan: StudentSubscriptionRecord;
}>();

const theme = useTheme();

const title = computed(() => props.plan.plan_name || props.plan.plan_type || 'Subscription');

const icon = computed(() => {
  const type = String(props.plan.plan_type || '').trim().toLowerCase();
  if (type === 'diamond') return mdiDiamondStone;
  if (type === 'platinum') return mdiCrown;
  return mdiMedal;
});

const subtitle = computed(() => {
  const type = props.plan.plan_type && props.plan.plan_type !== title.value ? props.plan.plan_type : '';
  return [type, props.plan.grade_name, props.plan.board].filter(Boolean).join(' · ');
});

const period = computed(() =>
  [formatScheduleDate(props.plan.start_date), formatScheduleDate(props.plan.end_date)].filter(Boolean).join(' – ')
);

const progress = computed(() => {
  const start = parseDay(props.plan.start_date);
  const end = parseDay(props.plan.end_date);
  if (!start || !end || end < start) return null;
  const day = 86400000;
  const total = Math.round((end.getTime() - start.getTime()) / day) + 1;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let elapsed = 0;
  if (today > end) elapsed = total;
  else if (today >= start) elapsed = Math.round((today.getTime() - start.getTime()) / day) + 1;
  const remaining = Math.max(total - elapsed, 0);
  const percent = total ? Math.min(100, Math.round((elapsed / total) * 100)) : 0;
  return { total, elapsed, remaining, percent };
});

const payment = computed(() => {
  const rows = props.plan.installments || [];
  if (!rows.length) return null;
  const paid = rows
    .filter((row) => String(row.status || '').trim().toLowerCase() === 'paid')
    .reduce((sum, row) => sum + amountOf(row.amount), 0);
  const total = rows.reduce((sum, row) => sum + amountOf(row.amount), 0);
  if (total <= 0) return null;
  const paidCount = rows.filter((row) => String(row.status || '').trim().toLowerCase() === 'paid').length;
  return {
    paid,
    total,
    percent: Math.min(100, Math.round((paid / total) * 100)),
    paidCount,
    count: rows.length
  };
});

const paymentCaption = computed(() => {
  const current = payment.value;
  if (!current || current.count <= 1) return '';
  return `${current.paidCount} of ${current.count} installments`;
});

const stats = computed(() => {
  const plan = props.plan;
  const payable = money(plan.payable_amount);
  const price = money(plan.price);
  const paymentLabel =
    plan.payment_type === 'Installment' && plan.number_of_installments > 1
      ? `${plan.payment_type} · ${plan.number_of_installments}`
      : plan.payment_type;
  return [
    { label: 'Price', value: price && price !== payable ? price : '' },
    { label: 'Teaching hours', value: countLabel(plan.teaching_hours) },
    { label: 'Classes a week', value: countLabel(plan.classes_per_week) },
  ].filter((row) => row.value);
});

const chartSeries = computed(() => {
  const current = progress.value;
  if (!current || current.total <= 0) return [];
  return [current.elapsed, current.remaining];
});

const chartOptions = computed(() => {
  const colors = theme.current.value.colors;
  const percent = progress.value?.percent ?? 0;
  return {
    chart: {
      type: 'donut',
      fontFamily: 'inherit',
      toolbar: { show: false },
      animations: { enabled: true }
    },
    labels: ['Used', 'Left'],
    colors: [colors.primary, colors.primary200 || colors.secondary200],
    stroke: { width: 0 },
    dataLabels: { enabled: false },
    legend: { show: false },
    states: {
      hover: { filter: { type: 'none' } },
      active: { filter: { type: 'none' } }
    },
    tooltip: {
      y: {
        formatter: (value: number) => days(value)
      }
    },
    plotOptions: {
      pie: {
        expandOnClick: false,
        donut: {
          size: '65%',
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: '12px',
              fontWeight: 500,
              color: colors.lightText,
              offsetY: 18
            },
            value: {
              show: true,
              fontSize: '22px',
              fontWeight: 700,
              color: colors.darkText,
              offsetY: -14
            },
            total: {
              show: true,
              showAlways: true,
              label: 'Used',
              fontSize: '12px',
              fontWeight: 500,
              color: colors.lightText,
              formatter: () => `${percent}%`
            }
          }
        }
      }
    }
  };
});

function statusColor(status: string) {
  const value = String(status || '').trim().toLowerCase();
  if (value === 'active') return 'success';
  if (value === 'on hold') return 'warning';
  if (value === 'cancelled') return 'error';
  if (value === 'expired') return 'secondary';
  return 'primary';
}

function money(value: string | number) {
  const amount = Number(value);
  if (value === '' || !Number.isFinite(amount)) return '';
  return $format.formatMoney(amount);
}

function amountOf(value: string) {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : 0;
}

function countLabel(value: number) {
  if (!Number.isFinite(value) || value <= 0) return '';
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
}

function days(value: number) {
  const count = Math.max(0, Math.round(value));
  return `${count} ${count === 1 ? 'day' : 'days'}`;
}

function parseDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}
</script>

<template>
  <v-card variant="outlined" class="bg-surface">
    <v-card-text class="pa-4 pa-md-5">
      <v-row align="center">
        <v-col cols="12" sm="6" md="7">
          <div class="d-flex align-center ga-3 plan-copy mb-4">
            <v-avatar color="primary50" size="40">
              <v-icon :icon="icon" color="primary" size="22" />
            </v-avatar>
            <div class="plan-copy">
              <div class="text-h5 font-weight-bold text-break">{{ title }}</div>
              <div v-if="subtitle" class="text-body-2 text-medium-emphasis text-break">{{ subtitle }}</div>
            </div>
          </div>
          <v-row dense>
            <v-col cols="6">
              <v-sheet color="secondary50" class="pa-3 h-100">
                <div class="text-caption text-medium-emphasis">Period</div>
                <div class="text-body-2 font-weight-medium text-break">{{ period }}</div>
              </v-sheet>
            </v-col>
            <v-col v-for="item in stats" :key="item.label" cols="6">
              <v-sheet color="secondary50" class="pa-3 h-100">
                <div class="text-caption text-medium-emphasis">{{ item.label }}</div>
                <div class="text-body-2 font-weight-medium text-break">{{ item.value }}</div>
              </v-sheet>
            </v-col>
          </v-row>
        </v-col>
        <v-col cols="12" sm="6" md="5" class="d-flex justify-center align-end">
          <apexchart v-if="chartSeries.length" type="donut" height="220" width="220" :options="chartOptions"
            :series="chartSeries" />
          <div v-else class="text-body-2 text-medium-emphasis py-6 text-center">The plan period is not set.</div>
          <template v-if="progress">
            <!-- <div class="d-flex flex-wrap justify-center ga-4">
              <p class="text-h6 text-medium-emphasis">
                45/96 Hours
              </p>
            </div>
            <div v-if="progress.remaining === 0" class="text-caption text-medium-emphasis mt-1">Plan period is complete
            </div> -->
          </template>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<style scoped>
.plan-copy {
  min-width: 0;
}
</style>
