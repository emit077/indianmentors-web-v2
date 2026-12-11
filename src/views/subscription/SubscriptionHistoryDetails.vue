<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { mdiRefresh } from '@mdi/js';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import StudentCurrentPlanCard from '@/views/student/components/StudentCurrentPlanCard.vue';
import { decrypt, encrypt } from '@/utils/crypto';
import $format from '@/utils/format';
import { fetchStudentSubscription, type StudentSubscriptionRecord } from './subscriptionApi';

const route = useRoute();
const loading = ref(true);
const error = ref('');
const record = ref<StudentSubscriptionRecord | null>(null);

const pageHeaderConfig = computed(() => ({
  pageTitle: record.value?.plan_name || 'Subscription',
  pageDescription: 'Issued subscription details',
  showBackButton: true,
  breadcrumbs: [
    { title: 'Home', disabled: false, to: { name: 'Default' } },
    { title: 'Subscription history', disabled: false, to: { name: 'SubscriptionHistory' } },
    { title: record.value?.student_name || 'Details', disabled: true }
  ]
}));

function statusColor(status: string) {
  const key = status.trim().toLowerCase();
  if (key === 'active' || key === 'paid') return 'success';
  if (key === 'on hold' || key === 'pending') return 'warning';
  if (key === 'cancelled') return 'error';
  if (key === 'expired') return 'secondary';
  return 'primary';
}

function subscriptionId() {
  try {
    const value = Number(decrypt(String(route.params.id || '')));
    return Number.isInteger(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

const studentRoute = computed(() => {
  const studentId = record.value?.student;
  if (!studentId) return null;
  return { name: 'StudentProfile', params: { id: encrypt(studentId) } };
});

const summary = computed(() => {
  const plan = record.value;
  if (!plan) return [];
  const payment =
    plan.payment_type === 'Installment' && plan.number_of_installments > 1
      ? `${plan.payment_type} · ${plan.number_of_installments}`
      : plan.payment_type;
  const gst = plan.gst_percent
    ? `${$format.money(plan.gst_amount)} · ${plan.gst_percent}%`
    : $format.money(plan.gst_amount);
  return [
    { label: 'Student ID', value: $format.dash(plan.student_code) },
    { label: 'Plan type', value: $format.dash(plan.plan_type) },
    { label: 'Grade', value: $format.dash(plan.grade_name) },
    { label: 'Board', value: $format.dash(plan.board) },
    { label: 'Status', value: $format.dash(plan.subscription_status) },
    { label: 'Payment', value: $format.dash(payment) },
    { label: 'Invoice', value: $format.dash(plan.invoice_type) },
    { label: 'IGST', value: $format.booleanFormat(plan.is_igst) },
    { label: 'Price', value: $format.money(plan.price) },
    { label: 'Discount', value: $format.money(plan.discount_amount) },
    { label: 'GST', value: gst },
    { label: 'Payable', value: $format.money(plan.payable_amount) },
    { label: 'Teaching hours', value: plan.teaching_hours ? $format.hours(plan.teaching_hours) : $format.empty },
    { label: 'Classes a week', value: plan.classes_per_week ? String(plan.classes_per_week) : $format.empty },
    { label: 'Students', value: plan.number_of_students ? String(plan.number_of_students) : $format.empty },
    { label: 'Subjects', value: plan.number_of_subjects ? String(plan.number_of_subjects) : $format.empty },
    { label: 'Promo code', value: $format.dash(plan.promo_code) },
    { label: 'Issued by', value: $format.dash(plan.issued_by_name) },
    { label: 'Issued on', value: $format.datetime(plan.created) }
  ];
});

async function load() {
  const id = subscriptionId();
  loading.value = true;
  error.value = '';
  record.value = null;
  if (!id) {
    loading.value = false;
    error.value = 'This subscription link is not valid.';
    return;
  }
  try {
    record.value = await fetchStudentSubscription(id);
  } catch {
    error.value = 'Could not load this subscription.';
  } finally {
    loading.value = false;
  }
}

watch(() => route.params.id, () => {
  void load();
}, { immediate: true });
</script>

<template>
  <ComponentTitle :config="pageHeaderConfig" />

  <v-skeleton-loader v-if="loading" type="article, table" />

  <v-alert v-else-if="error" type="error" variant="tonal" rounded="md">
    {{ error }}
    <template #append>
      <v-btn size="small" variant="text" class="text-none" :prepend-icon="mdiRefresh" @click="load">Retry</v-btn>
    </template>
  </v-alert>

  <template v-else-if="record">
    <div class="d-flex flex-column flex-sm-row align-sm-center justify-space-between ga-3 mb-4">
      <div class="text-body-2 text-medium-emphasis">
        <RouterLink v-if="studentRoute" :to="studentRoute" class="text-primary text-decoration-none font-weight-medium">
          {{ record.student_name || 'Student' }}
        </RouterLink>
        <span v-else>{{ record.student_name || 'Student' }}</span>
        <span v-if="record.student_code"> · {{ record.student_code }}</span>
      </div>
      <v-chip :color="statusColor(record.subscription_status)" variant="tonal">
        {{ record.subscription_status || 'Unknown' }}
      </v-chip>
    </div>

    <StudentCurrentPlanCard :plan="record" class="mb-4" />

    <v-card variant="outlined" class="mb-4">
      <v-card-title class="text-subtitle-1 font-weight-bold px-4 px-sm-6 pt-4">Details</v-card-title>
      <v-card-text class="px-4 px-sm-6 pb-4">
        <v-row>
          <v-col v-for="item in summary" :key="item.label" cols="12" sm="6" md="4">
            <div class="text-caption text-medium-emphasis">{{ item.label }}</div>
            <div class="text-body-1">{{ item.value }}</div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <v-card variant="outlined">
      <v-card-title class="text-subtitle-1 font-weight-bold px-4 px-sm-6 pt-4">Installments</v-card-title>
      <v-card-text class="px-4 px-sm-6 pb-4">
        <div v-if="!record.installments.length" class="text-body-2 text-medium-emphasis">
          No installments are recorded for this subscription.
        </div>

        <div v-else class="d-md-none">
          <v-card v-for="row in record.installments" :key="row.id" variant="tonal" class="mb-2 pa-3">
            <div class="d-flex align-center justify-space-between ga-2">
              <div class="text-subtitle-2">Installment {{ row.sequence || '—' }}</div>
              <v-chip size="small" variant="tonal" :color="statusColor(row.status)">{{ row.status || '—' }}</v-chip>
            </div>
            <div class="text-body-2 mt-2">{{ $format.money(row.amount) }}</div>
            <div class="text-caption text-medium-emphasis">Due {{ $format.date(row.due_date) }}</div>
          </v-card>
        </div>

        <v-table v-if="record.installments.length" class="d-none d-md-block" density="comfortable">
          <thead>
            <tr>
              <th>Installment</th>
              <th>Due date</th>
              <th class="text-end">Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in record.installments" :key="row.id">
              <td>{{ row.sequence || '—' }}</td>
              <td>{{ $format.date(row.due_date) }}</td>
              <td class="text-end">{{ $format.money(row.amount) }}</td>
              <td>
                <v-chip size="small" variant="tonal" :color="statusColor(row.status)">{{ row.status || '—' }}</v-chip>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>
    </v-card>
  </template>
</template>
