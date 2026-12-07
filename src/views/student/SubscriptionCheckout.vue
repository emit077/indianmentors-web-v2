<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { mdiAlertCircleOutline, mdiArrowLeft, mdiCheckCircleOutline, mdiRefresh } from '@mdi/js';
import { api } from '@/utils/api/axios';
import URLS from '@/utils/urls';
import $keys from '@/utils/keys';
import { decrypt } from '@/utils/helpers/crypto';
import DateInput from '@/components/input/DateInput.vue';
import { useAuthStore } from '@/stores/auth';
import { fetchSubscriptionPlan, type SubscriptionPlan } from '@/views/subscription/planApi';
import {
  CheckoutError,
  previewSubscription,
  purchaseSubscription,
  type CheckoutRequest,
  type InvoicePreview,
  type PaymentType
} from '@/views/subscription/subscriptionApi';
import { normalizeStudentProfile, type ProfileRecord } from './config/profile_fields';

interface ScheduleRow {
  due_date: string;
  amount: number;
}

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const isStudentAccount = computed(() => authStore.getUser()?.account_type === $keys.ACCOUNT_STUDENT);

const studentId = computed(() => {
  try {
    return decrypt(String(route.params.id || ''));
  } catch {
    return '';
  }
});
const planId = computed(() => Number(route.params.planId));

const loading = ref(true);
const loadError = ref('');
const studentData = ref<ProfileRecord>({});
const plan = ref<SubscriptionPlan | null>(null);
const profileView = computed(() => normalizeStudentProfile(studentData.value));

const durationOptions = [1, 2, 3, 4, 5, 6, 9, 12].map((months) => ({
  value: months,
  title: months === 1 ? '1 month' : `${months} months`
}));
const installmentOptions = Array.from({ length: 11 }, (_, index) => index + 2);

function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

const durationMonths = ref(1);
const numberOfStudents = ref(1);
const startDate = ref(todayIso());
const paymentType = ref<PaymentType>('Upfront');
const installmentCount = ref(3);
const promoInput = ref('');
const appliedPromo = ref('');
const promoError = ref('');
const isGst = ref(true);
const gstPercent = ref(18);
const isIgst = ref(false);

const invoice = ref<InvoicePreview | null>(null);
const schedule = ref<ScheduleRow[]>([]);
const customized = ref(false);
const previewing = ref(false);
const previewError = ref('');
let previewToken = 0;
let timer: ReturnType<typeof setTimeout> | undefined;

const submitting = ref(false);
const submitError = ref('');
const issued = ref<{ id: number; payable_amount: number } | null>(null);

const studentName = computed(() => String(profileView.value.values.display_name || 'Student'));
const classLabel = computed(() => {
  const id = String(profileView.value.values.class_name || '');
  return profileView.value.optionLabels.classes[id] || id;
});
const studentCity = computed(() => {
  const named = profileView.value.addresses.filter((address) => String(address.city || '').trim());
  const primary = named.find((address) => address.is_primary_service_location);
  return String((primary || named[0])?.city || '').trim();
});

const studentDetails = computed(() => {
  const values = profileView.value.values;
  return [
    { label: 'Name', value: studentName.value },
    { label: 'Student ID', value: String(values.student_id || '') },
    { label: 'Class', value: classLabel.value },
    { label: 'Board', value: String(values.board || '') },
    { label: 'City', value: studentCity.value },
    { label: 'Mobile', value: profileView.value.contactMobile || String(values.mobile || '') },
    { label: 'Email', value: profileView.value.contactEmail || String(values.email || '') }
  ].filter((row) => row.value);
});

const planDetails = computed(() => {
  const current = plan.value;
  if (!current) return [];
  return [
    { label: 'Plan', value: `${current.plan_type} ${current.plan_mode}` },
    { label: 'Class', value: current.grade_name },
    { label: 'Board', value: current.board },
    { label: 'City', value: current.city },
    { label: 'Days a week', value: String(current.days_in_a_week) },
    { label: 'Hours a day', value: String(current.hours_per_day) },
    { label: 'Monthly price', value: inr(Number(current.price)) }
  ].filter((row) => row.value);
});

function inr(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number.isFinite(amount) ? amount : 0);
}

function dateText(value: string) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

const cents = (value: number) => Math.round(value * 100);

const scheduleTotal = computed(() => schedule.value.reduce((sum, row) => sum + (Number(row.amount) || 0), 0));
const scheduleDifference = computed(() =>
  invoice.value ? (cents(invoice.value.payable_amount) - cents(scheduleTotal.value)) / 100 : 0
);
const scheduleError = computed(() => {
  if (paymentType.value !== 'Installment') return '';
  if (!schedule.value.length) return '';
  if (schedule.value.some((row) => !row.due_date)) return 'Every instalment needs a due date.';
  if (schedule.value.some((row) => !(Number(row.amount) > 0))) return 'Every instalment amount must be more than zero.';
  if (scheduleDifference.value !== 0) {
    return scheduleDifference.value > 0
      ? `${inr(scheduleDifference.value)} of the amount payable is not assigned to an instalment.`
      : `Instalments are ${inr(Math.abs(scheduleDifference.value))} more than the amount payable.`;
  }
  return '';
});

const canConfirm = computed(
  () =>
    !isStudentAccount.value &&
    !!invoice.value &&
    !previewing.value &&
    !previewError.value &&
    !scheduleError.value &&
    !submitting.value &&
    !!studentId.value
);

function buildRequest(): CheckoutRequest {
  const body: CheckoutRequest = {
    student: Number(studentId.value),
    plan: planId.value,
    start_date: startDate.value || undefined,
    duration_months: durationMonths.value,
    number_of_students: Math.max(1, Math.floor(Number(numberOfStudents.value) || 1)),
    payment_type: paymentType.value,
    invoice_type: isGst.value ? 'GST Invoice' : 'Non GST Invoice',
    is_igst: isGst.value && isIgst.value,
    promo_code: appliedPromo.value
  };
  if (isGst.value) body.gst_percent = Number(gstPercent.value) || 0;
  if (paymentType.value === 'Installment') body.number_of_installments = installmentCount.value;
  return body;
}

async function runPreview() {
  const token = ++previewToken;
  previewing.value = true;
  previewError.value = '';
  try {
    const result = await previewSubscription(buildRequest());
    if (token !== previewToken) return;
    invoice.value = result;
    schedule.value = result.installments.map((row) => ({ due_date: row.due_date, amount: row.amount }));
    customized.value = false;
  } catch (err) {
    if (token !== previewToken) return;
    const failure = err instanceof CheckoutError ? err : new CheckoutError('Could not build the invoice.');
    if (failure.fields.promo_code) {
      promoError.value = failure.fields.promo_code;
      appliedPromo.value = '';
      return;
    }
    invoice.value = null;
    schedule.value = [];
    previewError.value = failure.message;
  } finally {
    if (token === previewToken) previewing.value = false;
  }
}

function schedulePreview() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => void runPreview(), 300);
}

watch(
  [
    durationMonths,
    numberOfStudents,
    startDate,
    paymentType,
    installmentCount,
    appliedPromo,
    isGst,
    gstPercent,
    isIgst
  ],
  () => {
    if (!loading.value && !loadError.value) schedulePreview();
  }
);

function applyPromo() {
  const code = promoInput.value.trim().toUpperCase();
  promoInput.value = code;
  promoError.value = '';
  appliedPromo.value = code;
}

function removePromo() {
  promoInput.value = '';
  promoError.value = '';
  appliedPromo.value = '';
}

function editRow(index: number, field: 'due_date' | 'amount', value: string) {
  const row = schedule.value[index];
  if (!row) return;
  if (field === 'amount') row.amount = Number(value);
  else row.due_date = value;
  customized.value = true;
}

function balanceLastRow() {
  const last = schedule.value[schedule.value.length - 1];
  if (!last || !invoice.value) return;
  const others = schedule.value.slice(0, -1).reduce((sum, row) => sum + (Number(row.amount) || 0), 0);
  last.amount = (cents(invoice.value.payable_amount) - cents(others)) / 100;
  customized.value = true;
}

async function confirm() {
  if (!canConfirm.value) return;
  submitting.value = true;
  submitError.value = '';
  const body = buildRequest();
  if (paymentType.value === 'Installment') {
    delete body.number_of_installments;
    body.installments = schedule.value.map((row) => ({ due_date: row.due_date, amount: Number(row.amount) }));
  }
  try {
    issued.value = await purchaseSubscription(body);
  } catch (err) {
    submitError.value = err instanceof Error ? err.message : 'Could not issue the subscription.';
  } finally {
    submitting.value = false;
  }
}

function backToProfile() {
  void router.push({ name: 'StudentProfile', params: { id: String(route.params.id) } });
}

function message(err: unknown, fallback: string) {
  const failure = err as { message?: string; response?: { data?: { message?: string } } };
  return failure.response?.data?.message || failure.message || fallback;
}

async function load() {
  loading.value = true;
  loadError.value = '';
  if (!studentId.value || !Number.isInteger(planId.value)) {
    loadError.value = 'This checkout link is not valid.';
    loading.value = false;
    return;
  }
  try {
    const [profile, selectedPlan] = await Promise.all([
      api.get<ProfileRecord>(URLS.STUDENT_PROFILE, {
        params: { student_table_id: studentId.value },
        skipDefaultErrorHandling: true
      }),
      fetchSubscriptionPlan(planId.value)
    ]);
    studentData.value = profile && typeof profile === 'object' ? (profile as ProfileRecord) : {};
    plan.value = selectedPlan;
  } catch (err) {
    loadError.value = message(err, 'Could not load the student or plan.');
    loading.value = false;
    return;
  }
  loading.value = false;
  await runPreview();
}

onMounted(load);
onBeforeUnmount(() => {
  if (timer) clearTimeout(timer);
  previewToken += 1;
});
</script>

<template>
  <div>
    <div class="d-flex align-center ga-2 mb-4">
      <v-btn :icon="mdiArrowLeft" variant="text" aria-label="Back to student profile" @click="backToProfile" />
      <div>
        <h2 class="text-h3 font-weight-bold">Review and confirm subscription</h2>
        <div class="text-body-2 text-medium-emphasis">Set the terms, check the invoice, and adjust the instalments.
        </div>
      </div>
    </div>

    <v-skeleton-loader v-if="loading" type="article, article" />

    <div v-else-if="loadError" class="text-center py-10">
      <v-icon :icon="mdiAlertCircleOutline" size="40" color="error" class="mb-3" />
      <p class="text-body-2 text-medium-emphasis mb-4">{{ loadError }}</p>
      <v-btn color="primary" variant="flat" class="text-none" @click="load">
        <v-icon :icon="mdiRefresh" start />
        Retry
      </v-btn>
    </div>

    <v-card v-else-if="issued" variant="outlined" class="bg-surface text-center pa-8">
      <v-icon :icon="mdiCheckCircleOutline" size="56" color="success" class="mb-3" />
      <div class="text-h4 mb-1">Subscription issued</div>
      <p class="text-body-1 text-medium-emphasis mb-6">
        {{ studentName }} now has an active {{ invoice?.plan_name }} subscription for {{ inr(issued.payable_amount) }}.
      </p>
      <v-btn color="primary" variant="flat" class="text-none" @click="backToProfile">Back to student profile</v-btn>
    </v-card>

    <v-row v-else>
      <v-col cols="12" lg="7">
        <v-card variant="outlined" class="bg-surface mb-4">
          <v-card-item class="px-4 px-md-5 py-3">
            <div class="text-h6 font-weight-medium">Student Details</div>
          </v-card-item>
          <v-divider />
          <v-card-text class="pa-4 pa-md-5">
            <v-row dense>
              <v-col v-for="row in studentDetails" :key="row.label" cols="6" md="4">
                <div class="text-caption text-medium-emphasis">{{ row.label }}</div>
                <div class="text-body-2 font-weight-medium text-break">{{ row.value }}</div>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <v-card variant="outlined" class="bg-surface mb-4">
          <v-card-item class="px-4 px-md-5 py-3">
            <div class="text-h6 font-weight-medium">Plan Details</div>
          </v-card-item>
          <v-divider />
          <v-card-text class="pa-4 pa-md-5">
            <v-row dense>
              <v-col v-for="row in planDetails" :key="row.label" cols="6" md="4">
                <div class="text-caption text-medium-emphasis">{{ row.label }}</div>
                <div class="text-body-2 font-weight-medium">{{ row.value }}</div>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <v-card variant="outlined" class="bg-surface mb-4">
          <v-card-item class="px-4 px-md-5 py-3">
            <div class="text-h6 font-weight-medium">Subscription terms</div>
          </v-card-item>
          <v-divider />
          <v-card-text class="pa-4 pa-md-5">
            <v-row>
              <v-col cols="12">
                <v-switch v-model="isGst" label="GST invoice" color="primary" hide-details density="comfortable" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-select v-model="durationMonths" label="Duration" :items="durationOptions" item-title="title"
                  item-value="value" variant="outlined" density="comfortable" hide-details="auto" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model.number="numberOfStudents" label="Number of students" type="number" min="1"
                  max="20" variant="outlined" density="comfortable" hide-details="auto" />
              </v-col>
              <v-col cols="12" sm="6">
                <DateInput v-model="startDate" label="Start date" density="comfortable" />
              </v-col>
              <v-col cols="12" sm="6">
                <div class="d-flex ga-2">
                  <v-text-field v-model="promoInput" label="Promo code" variant="outlined" density="comfortable"
                    hide-details="auto" :error-messages="promoError" :disabled="!!appliedPromo"
                    @keyup.enter="applyPromo" />
                  <v-btn v-if="!appliedPromo" variant="tonal" color="primary" class="text-none mt-1"
                    :disabled="!promoInput.trim()" @click="applyPromo">Apply</v-btn>
                  <v-btn v-else variant="text" class="text-none mt-1" @click="removePromo">Remove</v-btn>
                </div>
                <div v-if="invoice?.promo" class="text-caption text-success mt-1">
                  {{ invoice.promo.code }} applied, saving {{ inr(invoice.promo.discount) }}.
                </div>
              </v-col>

              <v-col cols="12">
                <div class="text-subtitle-2 mb-1">Payment type</div>
                <v-radio-group v-model="paymentType" inline hide-details>
                  <v-radio label="Upfront" value="Upfront" color="primary" />
                  <v-radio label="Installment" value="Installment" color="primary" />
                </v-radio-group>
              </v-col>
              <v-col v-if="paymentType === 'Installment'" cols="12" sm="6">
                <v-select v-model="installmentCount" label="Number of installments" :items="installmentOptions"
                  variant="outlined" density="comfortable" hide-details="auto" />
              </v-col>


            </v-row>
          </v-card-text>
        </v-card>

        <v-card v-if="paymentType === 'Installment'" variant="outlined" class="bg-surface">
          <v-card-item class="px-4 px-md-5 py-3">
            <div class="d-flex align-center justify-space-between ga-3 flex-wrap">
              <div class="text-h6 font-weight-medium">Instalment schedule</div>
              <v-btn variant="text" size="small" class="text-none" :disabled="previewing || !customized"
                @click="runPreview">Reset to equal split</v-btn>
            </div>
            <div class="text-body-2 text-medium-emphasis">Change any due date or amount. The total must match the
              amount payable.</div>
          </v-card-item>
          <v-divider />
          <v-card-text class="pa-4 pa-md-5">
            <v-table v-if="schedule.length" density="comfortable">
              <thead>
                <tr>
                  <th style="width: 48px">#</th>
                  <th>Due date</th>
                  <th class="text-right">Amount (INR)</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in schedule" :key="index">
                  <td>{{ index + 1 }}</td>
                  <td>
                    <DateInput :model-value="row.due_date" label="Due date" variant="underlined" density="compact"
                      hide-details @update:model-value="(value) => editRow(index, 'due_date', value)" />
                  </td>
                  <td>
                    <v-text-field :model-value="row.amount" type="number" min="0" step="0.01" variant="underlined"
                      density="compact" hide-details class="amount-input"
                      @update:model-value="(value: string) => editRow(index, 'amount', value)" />
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="2" class="font-weight-medium">Total</td>
                  <td class="text-right font-weight-medium">{{ inr(scheduleTotal) }}</td>
                </tr>
              </tfoot>
            </v-table>
            <div v-else class="text-body-2 text-medium-emphasis">The schedule will show once the invoice is ready.
            </div>
            <v-alert v-if="scheduleError" type="warning" variant="tonal" density="compact" class="mt-3">
              {{ scheduleError }}
              <template v-if="scheduleDifference !== 0" #append>
                <v-btn size="small" variant="text" class="text-none" @click="balanceLastRow">Put it on the last</v-btn>
              </template>
            </v-alert>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" lg="5">
        <div class="invoice-column">
          <v-card variant="outlined" class="bg-surface">
            <v-card-item class="px-4 px-md-5 py-3">
              <div class="d-flex align-center justify-space-between ga-3">
                <div class="text-h6 font-weight-medium">Invoice preview</div>
                <v-chip size="small" :color="isGst ? 'primary' : 'secondary'" variant="tonal">
                  {{ isGst ? 'GST invoice' : 'Non-GST invoice' }}
                </v-chip>
              </div>
            </v-card-item>
            <v-divider />
            <v-progress-linear v-if="previewing" indeterminate height="2" />
            <v-card-text class="pa-4 pa-md-5">
              <v-alert v-if="previewError" type="error" variant="tonal" density="compact">{{ previewError }}</v-alert>

              <template v-else-if="invoice">
                <div class="d-flex justify-space-between ga-3 mb-4">
                  <div>
                    <div class="text-caption text-medium-emphasis">Billed to</div>
                    <div class="text-body-2 font-weight-medium">{{ studentName }}</div>
                    <div class="text-caption text-medium-emphasis">{{ profileView.values.student_id }}</div>
                  </div>
                  <div class="text-right">
                    <div class="text-caption text-medium-emphasis">Period</div>
                    <div class="text-body-2 font-weight-medium">{{ dateText(invoice.start_date) }}</div>
                    <div class="text-caption text-medium-emphasis">to {{ dateText(invoice.end_date) }}</div>
                  </div>
                </div>

                <v-table density="compact" class="mb-3">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th class="text-right">Qty</th>
                      <th class="text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="item in invoice.line_items" :key="item.description">
                      <td class="py-2">
                        <div class="text-body-2">{{ item.description }}</div>
                        <div class="text-caption text-medium-emphasis">
                          {{ inr(item.unit_price) }} a month, {{ item.months }} month{{ item.months > 1 ? 's' : '' }}
                          <template v-if="item.students > 1"> for {{ item.students }} students</template>
                        </div>
                      </td>
                      <td class="text-right">{{ item.quantity }}</td>
                      <td class="text-right">{{ inr(item.amount) }}</td>
                    </tr>
                  </tbody>
                </v-table>

                <div class="summary-row"><span>Subtotal</span><span>{{ inr(invoice.price) }}</span></div>
                <div v-if="invoice.discount_amount > 0" class="summary-row text-success">
                  <span>Discount<template v-if="invoice.promo"> ({{ invoice.promo.code }})</template></span>
                  <span>- {{ inr(invoice.discount_amount) }}</span>
                </div>
                <div class="summary-row"><span>Taxable amount</span><span>{{ inr(invoice.taxable_amount) }}</span>
                </div>
                <template v-if="invoice.invoice_type === 'GST Invoice'">
                  <template v-if="invoice.is_igst">
                    <div class="summary-row"><span>IGST ({{ invoice.gst_percent }}%)</span><span>{{
                      inr(invoice.igst_amount) }}</span></div>
                  </template>
                  <template v-else>
                    <div class="summary-row"><span>CGST ({{ invoice.gst_percent / 2 }}%)</span><span>{{
                      inr(invoice.cgst_amount) }}</span></div>
                    <div class="summary-row"><span>SGST ({{ invoice.gst_percent / 2 }}%)</span><span>{{
                      inr(invoice.sgst_amount) }}</span></div>
                  </template>
                </template>
                <v-divider class="my-3" />
                <div class="summary-row text-h6 font-weight-bold"><span>Amount payable</span><span>{{
                  inr(invoice.payable_amount) }}</span></div>

                <div class="text-caption text-medium-emphasis mt-2">
                  {{ invoice.teaching_hours }} teaching hours, {{ invoice.classes_per_week }} classes a week.
                </div>

                <v-divider class="my-4" />
                <div class="text-subtitle-2 mb-2">
                  {{ invoice.payment_type === 'Installment' ? `Payment in ${schedule.length} instalments` : `Pay
                  upfront` }}
                </div>
                <div v-for="(row, index) in schedule" :key="index" class="summary-row text-body-2">
                  <span>
                    <template v-if="schedule.length > 1">{{ index + 1 }}. </template>{{ row.due_date ?
                      dateText(row.due_date) : 'No date' }}
                  </span>
                  <span>{{ inr(Number(row.amount) || 0) }}</span>
                </div>
              </template>

              <v-skeleton-loader v-else type="paragraph, paragraph" />

              <v-alert v-if="submitError" type="error" variant="tonal" density="compact" class="mt-4">{{ submitError
                }}</v-alert>

              <v-btn block color="primary" variant="flat" size="large" class="text-none mt-4" :disabled="!canConfirm"
                :loading="submitting" @click="confirm">
                Confirm and issue subscription
              </v-btn>
              <div v-if="isStudentAccount" class="text-caption text-medium-emphasis text-center mt-2">
                Your academic counsellor will confirm this subscription with you.
              </div>
            </v-card-text>
          </v-card>
        </div>
      </v-col>
    </v-row>
  </div>
</template>

<style scoped>
.invoice-column {
  position: sticky;
  top: 16px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 3px 0;
}

.amount-input :deep(input) {
  text-align: right;
}
</style>
