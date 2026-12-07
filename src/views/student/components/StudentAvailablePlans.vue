<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { mdiAlertCircleOutline, mdiRefresh } from '@mdi/js';
import { api } from '@/utils/api/axios';
import URLS from '@/utils/urls';
import SubscriptionPlanCard from '@/components/cards/SubscriptionPlanCard.vue';
import StudentCurrentPlanCard from './StudentCurrentPlanCard.vue';
import { fetchGradeOptions, fetchSubscriptionPlans, type SubscriptionPlan } from '@/views/subscription/planApi';
import { fetchStudentSubscriptions, type StudentSubscriptionRecord } from '@/views/subscription/subscriptionApi';

const props = defineProps<{
  studentId: string;
  classId: string;
  board: string;
  city: string;
}>();

interface ClassGrade {
  id: string;
  className: string;
  gradeId: number | null;
  gradeName: string;
}

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const error = ref('');
const currentLoading = ref(false);
const currentError = ref('');
const subscriptions = ref<StudentSubscriptionRecord[]>([]);
const plans = ref<SubscriptionPlan[]>([]);
const page = ref(1);
const totalPages = ref(1);
const totalItems = ref(0);
const gradeName = ref('');
const className = ref('');
const resolvedGrade = ref<ClassGrade | null>(null);
const pageSize = 12;
const planMode = ref<'Online' | 'Offline'>('Online');
let requestId = 0;
let subscriptionRequest = 0;

const currentPlans = computed(() =>
  subscriptions.value.filter((item) => {
    const status = item.subscription_status.trim().toLowerCase();
    return status === 'active' || status === 'on hold';
  })
);

const missing = computed(() => {
  const gaps: string[] = [];
  if (!props.classId) gaps.push('class');
  if (!props.board.trim()) gaps.push('board');
  if (!props.city.trim()) gaps.push('city');
  return gaps;
});

const featuredPlanId = computed(() => plans.value.find((plan) => plan.plan_type.toLowerCase() === 'diamond')?.id ?? null);
const selectedPlanId = ref<number | null>(null);

const comparisonRows = [
  { label: 'Learning focus', gold: 'Homework and concepts', diamond: 'Practice and revision', platinum: 'Exam preparation' },
  { label: 'Progress updates', gold: 'Monthly', diamond: 'Every two weeks', platinum: 'Weekly' },
  { label: 'Parent updates', gold: 'Monthly', diamond: 'Every two weeks', platinum: 'Weekly' },
  { label: 'Support', gold: 'Standard', diamond: 'Priority', platinum: 'Premium' }
];

const comparisonTypes = computed(() => {
  const order = ['Platinum', 'Diamond', 'Gold'] as const;
  const present = new Set(plans.value.map((plan) => plan.plan_type.trim().toLowerCase()));
  return order.filter((type) => present.has(type.toLowerCase()));
});

function comparisonValue(row: (typeof comparisonRows)[number], type: (typeof comparisonTypes.value)[number]) {
  return row[type.toLowerCase() as 'gold' | 'diamond' | 'platinum'];
}

const matchLabel = computed(() => {
  const grade = gradeName.value && gradeName.value !== className.value ? gradeName.value : '';
  return [grade, className.value, props.board.trim(), props.city.trim()].filter(Boolean).join(' · ');
});

function text(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function wholeNumber(value: unknown) {
  const amount = Number(value);
  return Number.isInteger(amount) ? amount : null;
}

function errorMessage(err: unknown, fallback = 'Could not load plans.') {
  if (!isRecord(err)) return fallback;
  const response = isRecord(err.response) ? err.response : null;
  const data = response && isRecord(response.data) ? response.data : null;
  return text(data?.message) || text(err.message) || fallback;
}

async function loadCurrentPlan() {
  const token = ++subscriptionRequest;
  currentError.value = '';
  if (!props.studentId) {
    subscriptions.value = [];
    currentLoading.value = false;
    return;
  }

  currentLoading.value = true;
  try {
    const rows = await fetchStudentSubscriptions(props.studentId);
    if (token !== subscriptionRequest) return;
    subscriptions.value = rows;
  } catch (err) {
    if (token !== subscriptionRequest) return;
    subscriptions.value = [];
    currentError.value = errorMessage(err, 'Could not load the current plan.');
  } finally {
    if (token === subscriptionRequest) currentLoading.value = false;
  }
}

async function classGrade(classId: string): Promise<ClassGrade | null> {
  const [classes, grades] = await Promise.all([
    api.get<unknown>(URLS.MASTER_CLASSES, { skipDefaultErrorHandling: true }),
    fetchGradeOptions()
  ]);
  const rows = Array.isArray(classes) ? classes : [];
  const match = rows.find((row) => isRecord(row) && text(row.id) === classId);
  if (!isRecord(match)) return null;
  const name = text(match.grade_name);
  const linkedId = wholeNumber(match.grade);
  const grade = grades.find((item) => item.id === linkedId) || grades.find((item) => item.grade_name.toLowerCase() === name.toLowerCase());
  return {
    id: classId,
    className: text(match.class_name),
    gradeId: grade?.id ?? linkedId,
    gradeName: grade?.grade_name || name
  };
}

async function load() {
  const token = ++requestId;
  error.value = '';
  if (missing.value.length) {
    plans.value = [];
    totalItems.value = 0;
    totalPages.value = 1;
    gradeName.value = '';
    className.value = '';
    resolvedGrade.value = null;
    return;
  }

  loading.value = true;
  try {
    const grade = resolvedGrade.value?.id === props.classId ? resolvedGrade.value : await classGrade(props.classId);
    if (token !== requestId) return;
    resolvedGrade.value = grade;
    className.value = grade?.className || '';
    gradeName.value = grade?.gradeName || '';
    if (!grade?.gradeId) {
      plans.value = [];
      totalItems.value = 0;
      totalPages.value = 1;
      error.value = 'This class is not linked to a grade, so plans cannot be matched.';
      return;
    }

    const response = await fetchSubscriptionPlans({
      grade: grade.gradeId,
      board: props.board,
      city: props.city,
      plan_mode: planMode.value,
      page: page.value,
      page_size: pageSize
    });
    if (token !== requestId) return;
    plans.value = response.plans;
    totalItems.value = response.total;
    totalPages.value = response.total_pages;
    if (selectedPlanId.value && !response.plans.some((plan) => plan.id === selectedPlanId.value)) {
      selectedPlanId.value = null;
    }
  } catch (err) {
    if (token !== requestId) return;
    plans.value = [];
    totalItems.value = 0;
    totalPages.value = 1;
    error.value = errorMessage(err);
  } finally {
    if (token === requestId) loading.value = false;
  }
}

watch(
  () => props.studentId,
  () => {
    void loadCurrentPlan();
  },
  { immediate: true }
);

watch(
  () => [props.classId, props.board.trim(), props.city.trim(), planMode.value],
  () => {
    page.value = 1;
    selectedPlanId.value = null;
    void load();
  },
  { immediate: true }
);

function buyPlan(plan: SubscriptionPlan) {
  selectedPlanId.value = plan.id;
  void router.push({ name: 'SubscriptionCheckout', params: { id: String(route.params.id), planId: plan.id } });
}

function onPage(next: number) {
  page.value = next;
  void load();
}
</script>

<template>
  <v-card class="bg-surface" variant="outlined">
    <v-card-item class="px-4 px-md-5 py-3">
      <div class="text-h6 font-weight-medium">Subscription</div>
      <div v-if="matchLabel" class="text-body-2 text-medium-emphasis mt-1">{{ matchLabel }}</div>
    </v-card-item>
    <v-divider />
    <v-card-text class="pa-4 pa-md-5">
      <v-skeleton-loader v-if="currentLoading" type="article" class="mb-5" />

      <div v-else-if="currentError" class="text-center py-4 mb-5">
        <v-icon :icon="mdiAlertCircleOutline" size="32" color="error" class="mb-2" />
        <p class="text-body-2 text-medium-emphasis mb-3">{{ currentError }}</p>
        <v-btn color="primary" variant="flat" size="small" class="text-none" @click="loadCurrentPlan">
          <v-icon :icon="mdiRefresh" start />
          Retry
        </v-btn>
      </div>

      <div v-else-if="currentPlans.length" class="d-flex flex-column ga-3 mb-5">
        <div class="text-subtitle-1 font-weight-medium">Current plan</div>
        <StudentCurrentPlanCard v-for="plan in currentPlans" :key="plan.id" :plan="plan" />
      </div>

      <div v-if="currentPlans.length && !missing.length" class="text-subtitle-1 font-weight-medium mb-3">
        Available plans
      </div>

      <div v-if="!missing.length" class="d-flex justify-center mb-4">
        <v-btn-toggle v-model="planMode" mandatory divided color="primary" variant="outlined" density="compact"
          class="plan-mode-toggle">
          <v-btn value="Online" size="small" class="text-none px-4">Online</v-btn>
          <v-btn value="Offline" size="small" class="text-none px-4">Offline</v-btn>
        </v-btn-toggle>
      </div>

      <div v-if="missing.length" class="text-body-2 text-medium-emphasis">
        Add {{ missing.join(', ') }} on this profile to see plans for this student.
      </div>

      <div v-else-if="loading" class="d-flex flex-column ga-3">
        <v-skeleton-loader v-for="index in 3" :key="index" type="article" />
      </div>

      <div v-else-if="error" class="text-center py-6">
        <v-icon :icon="mdiAlertCircleOutline" size="40" color="error" class="mb-3" />
        <p class="text-body-2 text-medium-emphasis mb-4">{{ error }}</p>
        <v-btn color="primary" variant="flat" class="text-none" @click="load">
          <v-icon :icon="mdiRefresh" start />
          Retry
        </v-btn>
      </div>

      <div v-else-if="!plans.length" class="text-body-2 text-medium-emphasis">
        No {{ planMode.toLowerCase() }} plans are available for {{ matchLabel || 'this grade, board, and city' }}.
      </div>

      <v-row v-else align="stretch">
        <v-col v-for="plan in plans" :key="plan.id" cols="12" md="6" lg="4" class="d-flex">
          <SubscriptionPlanCard class="w-100" :plan="plan" :featured="plan.id === featuredPlanId"
            :selected="plan.id === selectedPlanId" :audience="plan.grade_name || gradeName"
            @select="buyPlan(plan)" />
        </v-col>
      </v-row>



      <div v-if="!missing.length && totalPages > 1" class="d-flex justify-center justify-md-end mt-4">
        <v-pagination active-color="primary" color="secondary" variant="text" size="small" :model-value="page"
          :length="totalPages" :total-visible="5" @update:model-value="onPage" />
      </div>
    </v-card-text>
  </v-card>
</template>

<style scoped>
.plan-mode-toggle {
  width: fit-content;
}

.comparison-scroll {
  overflow-x: auto;
}
</style>
