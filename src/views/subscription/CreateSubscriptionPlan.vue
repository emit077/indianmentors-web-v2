<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { debounce } from 'lodash';
import {
  mdiChartBar,
  mdiDeleteOutline,
  mdiHomeOutline,
  mdiLayersTriple,
  mdiMonitor,
  mdiPlus
} from '@mdi/js';
import AmountInput from '@/components/input/AmountInput.vue';
import CityAutoCompleted from '@/components/input/CityAutoCompleted.vue';
import AuthSnackbar from '@/components/shared/AuthSnackbar.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import { useAuthSnackbar } from '@/composables/useAuthSnackbar';
import { useCountryStore } from '@/stores/country';
import { boards } from '@/constants/choice';
import type { MapPlace } from '@/utils/googleMaps';
import $format from '@/utils/format';
import pageConfig from './config/create_subscription_plan';
import SubscriptionSectionTabs from './components/SubscriptionSectionTabs.vue';
import {
  createPlanErrorMessage,
  createSubscriptionPlans,
  draftPlanErrorMessage,
  fetchDraftPlans,
  fetchGradeCount,
  type CreatePlanRateCard,
  type DraftPlanQuote,
  type DraftPlanRequest
} from './planApi';

interface BoardRateRow {
  id: number;
  board: string | null;
  homeFee: string;
  onlineFee: string;
  gradeDifference: string;
}

interface PlanColumn {
  key: string;
  planType: string;
  planMode: 'Offline' | 'Online';
}

interface GradeQuoteRow {
  grade: string;
  rates: Record<string, string>;
}

interface BoardQuote {
  board: string;
  daysInAWeek: number;
  hoursPerDay: number;
  gradeIncrement: string;
  grades: GradeQuoteRow[];
}

const DAY_OPTIONS = [3, 4, 5, 6] as const;
const PLAN_TYPES = ['Gold', 'Diamond', 'Platinum'] as const;
const PLAN_MODES = ['Offline', 'Online'] as const;

type DaysInAWeek = (typeof DAY_OPTIONS)[number];

const planColumns: PlanColumn[] = PLAN_MODES.flatMap((planMode) =>
  PLAN_TYPES.map((planType) => ({
    key: `${planType}|${planMode}`,
    planType,
    planMode
  }))
);

let nextRowId = 1;

function emptyRow(): BoardRateRow {
  return {
    id: nextRowId++,
    board: null,
    homeFee: '',
    onlineFee: '',
    gradeDifference: ''
  };
}

const countryStore = useCountryStore();
const { visible: noticeOpen, message: notice, type: noticeType, showError, showSuccess } = useAuthSnackbar();
const city = ref('');
const state = ref('');
const franchise = ref('');
const daysInAWeek = ref<DaysInAWeek>(4);
const gradeCount = ref(8);
const rows = ref<BoardRateRow[]>([emptyRow()]);
const quotes = ref<DraftPlanQuote[]>([]);
const openPanels = ref<string[]>([]);
const loading = ref(false);
const saving = ref(false);
const errorMessage = ref('');
let requestSerial = 0;

function positiveAmount(value: string) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}

function nonNegativeAmount(value: string) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}

function feeError(value: string) {
  if (!value.trim()) return '';
  return positiveAmount(value) === null ? 'Enter an hourly rate greater than 0.' : '';
}

function differenceError(value: string) {
  if (!value.trim()) return '';
  return nonNegativeAmount(value) === null ? 'Enter a difference of 0 or more.' : '';
}

function isDuplicateBoard(row: BoardRateRow) {
  if (!row.board) return false;
  return rows.value.some((other) => other.id !== row.id && other.board === row.board);
}

const selectedBoards = computed(() => new Set(rows.value.map((row) => row.board).filter((board): board is string => !!board)));

function boardItems(row: BoardRateRow) {
  return boards.filter((board) => board === row.board || !selectedBoards.value.has(board));
}

function addRow() {
  if (rows.value.length >= boards.length) return;
  rows.value.push(emptyRow());
}

function removeRow(id: number) {
  if (rows.value.length === 1) {
    rows.value = [emptyRow()];
    return;
  }
  rows.value = rows.value.filter((row) => row.id !== id);
}

const rateCards = computed<CreatePlanRateCard[]>(() =>
  rows.value.flatMap((row) => {
    if (!row.board || isDuplicateBoard(row)) return [];
    const offline = positiveAmount(row.homeFee);
    const online = positiveAmount(row.onlineFee);
    const increment = nonNegativeAmount(row.gradeDifference);
    if (offline === null || online === null || increment === null) return [];
    return [
      {
        board: row.board,
        offline_hourly_rate: offline,
        online_hourly_rate: online,
        grade_increment: increment,
        grade_count: gradeCount.value,
        days_in_a_week: daysInAWeek.value
      }
    ];
  })
);

const quoteRequests = computed<DraftPlanRequest[]>(() => rateCards.value);

const countryName = computed(() => countryStore.selected?.country_name?.trim() || '');

const locationReady = computed(
  () => !!city.value.trim() && !!state.value.trim() && !!countryName.value
);

const canCreate = computed(() => locationReady.value && rateCards.value.length > 0 && !saving.value);

function onCitySelected(place: MapPlace) {
  city.value = place.city || place.locality || place.formattedAddress;
  if (place.state) state.value = place.state;
}

async function createPlans() {
  if (!canCreate.value) {
    if (!countryName.value) showError('Select a country first.');
    else if (!city.value.trim()) showError('Enter a city.');
    else if (!state.value.trim()) showError('Enter the state for this plan location.');
    else if (!rateCards.value.length) showError('Complete at least one board row.');
    return;
  }

  saving.value = true;
  try {
    const result = await createSubscriptionPlans({
      city: city.value.trim(),
      state: state.value.trim(),
      country: countryName.value,
      franchise: franchise.value.trim(),
      rate_cards: rateCards.value
    });
    showSuccess(
      result.created_count > 0
        ? `Created ${result.created_count} subscription plan${result.created_count === 1 ? '' : 's'}.`
        : 'Subscription plans created successfully.'
    );
  } catch (error) {
    showError(createPlanErrorMessage(error));
  } finally {
    saving.value = false;
  }
}

const quoteKey = computed(() => JSON.stringify(quoteRequests.value));

const loadQuotes = debounce(async (requests: DraftPlanRequest[]) => {
  const serial = ++requestSerial;
  if (!requests.length) {
    quotes.value = [];
    errorMessage.value = '';
    loading.value = false;
    return;
  }

  loading.value = true;
  errorMessage.value = '';
  try {
    const batches = await Promise.all(requests.map((request) => fetchDraftPlans(request)));
    if (serial !== requestSerial) return;
    quotes.value = batches.flat();
  } catch (error) {
    if (serial !== requestSerial) return;
    quotes.value = [];
    errorMessage.value = draftPlanErrorMessage(error);
  } finally {
    if (serial === requestSerial) loading.value = false;
  }
}, 400);

watch(quoteKey, () => {
  void loadQuotes(quoteRequests.value);
});

onMounted(async () => {
  await countryStore.load();
  try {
    gradeCount.value = await fetchGradeCount();
  } catch {
    gradeCount.value = 8;
  }
});

onUnmounted(() => {
  loadQuotes.cancel();
  requestSerial += 1;
});

const boardQuotes = computed<BoardQuote[]>(() => {
  const byBoard = new Map<string, DraftPlanQuote[]>();
  for (const quote of quotes.value) {
    const list = byBoard.get(quote.board) ?? [];
    list.push(quote);
    byBoard.set(quote.board, list);
  }

  return [...byBoard.entries()].map(([board, plans]) => {
    const byGrade = new Map<number, DraftPlanQuote[]>();
    for (const plan of plans) {
      const order = plan.grade_order || plan.grade_difference + 1;
      const list = byGrade.get(order) ?? [];
      list.push(plan);
      byGrade.set(order, list);
    }
    const first = plans[0];
    return {
      board,
      daysInAWeek: first?.days_in_a_week ?? 0,
      hoursPerDay: first?.hours_per_day ?? 0,
      gradeIncrement: first?.grade_increment ?? '',
      grades: [...byGrade.entries()]
        .sort((left, right) => left[0] - right[0])
        .map(([order, gradePlans]) => ({
          grade: gradePlans.find((plan) => plan.grade_name)?.grade_name || `Grade ${order}`,
          rates: Object.fromEntries(gradePlans.map((plan) => [`${plan.plan_type}|${plan.plan_mode}`, plan.monthly_rate]))
        }))
    };
  });
});

watch(
  boardQuotes,
  (next) => {
    const names = next.map((quote) => quote.board);
    openPanels.value = [...new Set([...openPanels.value.filter((name) => names.includes(name)), ...names])];
  },
  { immediate: true }
);

const ratesSubtitle = computed(() => {
  const cityName = city.value.trim();
  const schedule = `Monthly rate for ${daysInAWeek.value} days a week.`;
  return cityName ? `${cityName} · ${schedule}` : schedule;
});

function moneyLabel(value: string) {
  const amount = Number(value);
  return Number.isFinite(amount) ? $format.formatMoney(amount, countryStore.currencyType) : '—';
}

function boardSummary(quote: BoardQuote) {
  return `${quote.hoursPerDay} Days a Week`;
}

function modeClass(column: PlanColumn) {
  return column.planMode === 'Offline' ? 'mode-offline' : 'mode-online';
}
</script>

<template>
  <AuthSnackbar v-model="noticeOpen" :message="notice" :type="noticeType" />
  <ComponentTitle :config="pageConfig.pageHeaderConfig" />
  <SubscriptionSectionTabs />

  <v-card elevation="1" rounded="lg" class="bg-surface plan-form mb-4">
    <v-card-text class="pa-4 pa-md-5">
      <div class="d-flex align-start ga-3 mb-4">
        <v-avatar color="primary" variant="tonal" rounded="lg" size="42">
          <v-icon :icon="mdiLayersTriple" size="22" />
        </v-avatar>
        <div>
          <div class="text-h6 font-weight-bold">Plan Configuration</div>
          <div class="text-body-2 text-medium-emphasis">
            Add boards and define fees, online rates, and grade differences.
          </div>
        </div>
      </div>

      <v-row dense class="mb-2">
        <v-col cols="12" md="4" lg="3">

          <CityAutoCompleted v-model="city" label="City" placeholder="Search city" density="comfortable"
            hide-details="auto" @selected="onCitySelected" />
        </v-col>
        <!-- <v-col cols="12" md="4" lg="3">
          <v-text-field v-model="state" label="State" placeholder="e.g. Delhi" variant="outlined" density="comfortable"
            hide-details="auto" :error-messages="city.trim() && !state.trim() ? 'State is required.' : ''" />
        </v-col>
        <v-col cols="12" md="4" lg="3">
          <v-text-field v-model="franchise" label="Franchise" placeholder="Optional" variant="outlined"
            density="comfortable" hide-details="auto" />
        </v-col> -->
      </v-row>

      <v-row v-for="(row, index) in rows" :key="row.id" dense align="start" class="mb-1">
        <v-col cols="12" sm="6" md="3">
          <v-select v-model="row.board" :items="boardItems(row)" label="Board" placeholder="Select board"
            variant="outlined" density="comfortable" hide-details="auto" clearable
            :error-messages="isDuplicateBoard(row) ? 'This board is already added.' : ''" />
        </v-col>
        <v-col cols="6" sm="6" md="3">
          <AmountInput v-model="row.homeFee" label="Home fee / hr" placeholder="100" :min="1" step="1"
            :error-messages="feeError(row.homeFee)" />
        </v-col>
        <v-col cols="6" sm="6" md="2">
          <AmountInput v-model="row.onlineFee" label="Online fee / hr" placeholder="80" :min="1" step="1"
            :error-messages="feeError(row.onlineFee)" />
        </v-col>
        <v-col cols="10" sm="5" md="3">
          <AmountInput v-model="row.gradeDifference" label="Grade difference" placeholder="50" :min="0" step="1"
            :error-messages="differenceError(row.gradeDifference)" />
        </v-col>
        <v-col cols="2" sm="1" md="1" class="d-flex justify-end align-center">
          <v-btn :icon="mdiDeleteOutline" size="small" variant="text" color="error"
            :aria-label="`Remove ${row.board || `board ${index + 1}`}`" @click="removeRow(row.id)" />
        </v-col>
      </v-row>

      <div class="d-flex flex-wrap align-center ga-2 mt-3">
        <v-btn class="text-none" size="small" color="primary" variant="tonal" :prepend-icon="mdiPlus"
          :disabled="rows.length >= boards.length" @click="addRow">
          Add Board
        </v-btn>
        <v-spacer />
        <v-btn class="text-none" color="primary" :loading="saving" :disabled="!canCreate" @click="createPlans">
          Create Plans
        </v-btn>
      </div>
    </v-card-text>
  </v-card>

  <v-card elevation="1" rounded="lg" class="bg-surface mb-4">
    <div class="d-flex flex-wrap align-start justify-space-between ga-3 pa-4 pa-md-5 pb-3">
      <div class="d-flex align-start ga-3">
        <v-avatar color="primary" variant="tonal" rounded="lg" size="42">
          <v-icon :icon="mdiChartBar" size="22" />
        </v-avatar>
        <div>
          <div class="text-h6 font-weight-bold">Plan Rates by Board</div>
          <div class="text-body-2 text-medium-emphasis">{{ ratesSubtitle }}</div>
        </div>
      </div>
      <v-btn-toggle v-model="daysInAWeek" mandatory divided color="primary" variant="outlined" density="comfortable"
        class="days-toggle">
        <v-btn v-for="days in DAY_OPTIONS" :key="days" :value="days" class="text-none px-3">
          {{ days }} days
        </v-btn>
      </v-btn-toggle>
    </div>

    <v-card-text class="pa-4 pa-md-5 pt-2">
      <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-3" rounded />
      <v-alert v-if="errorMessage" type="error" variant="tonal" density="compact" class="mb-3">
        {{ errorMessage }}
      </v-alert>
      <p v-else-if="loading && !boardQuotes.length" class="text-body-2 text-medium-emphasis mb-0">
        Calculating plan rates.
      </p>
      <p v-else-if="!boardQuotes.length" class="text-body-2 text-medium-emphasis mb-0">
        Complete a board row to calculate plan rates.
      </p>

      <v-expansion-panels v-model="openPanels" multiple variant="accordion" class="rate-panels">
        <v-expansion-panel v-for="quote in boardQuotes" :key="quote.board" :value="quote.board" elevation="0"
          rounded="lg" class="rate-panel mb-3">
          <v-expansion-panel-title class="py-3 px-4">
            <div class="d-flex flex-wrap align-center ga-2">
              <h6 class="text-body-2 font-weight-bold text-primary">{{ quote.board }}</h6>
            </div>
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <div class="overflow-x-auto rate-table-wrap">
              <v-table density="comfortable" class="rate-table">
                <thead>
                  <tr>
                    <th rowspan="2" class="text-left grade-cell">Grade</th>
                    <th colspan="3" class="text-center mode-offline mode-group">
                      <span class="d-inline-flex align-center justify-center ga-1">
                        <v-icon :icon="mdiHomeOutline" size="16" />
                        Offline (Home Tutoring)
                      </span>
                    </th>
                    <th colspan="3" class="text-center mode-online mode-group">
                      <span class="d-inline-flex align-center justify-center ga-1">
                        <v-icon :icon="mdiMonitor" size="16" />
                        Online (Live Classes)
                      </span>
                    </th>
                  </tr>
                  <tr>
                    <th v-for="column in planColumns" :key="column.key" class="text-center" :class="modeClass(column)">
                      {{ column.planType }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="grade in quote.grades" :key="grade.grade">
                    <td class="grade-cell">{{ grade.grade }}</td>
                    <td v-for="column in planColumns" :key="column.key" class="text-center text-no-wrap amount-cell"
                      :class="modeClass(column)">
                      {{ moneyLabel(grade.rates[column.key] ?? '') }}
                    </td>
                  </tr>
                </tbody>
              </v-table>
            </div>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </v-card-text>
  </v-card>
</template>

<style scoped>
.plan-form :deep(input[type='number']) {
  appearance: textfield;
  -moz-appearance: textfield;
}

.plan-form :deep(input[type='number']::-webkit-outer-spin-button),
.plan-form :deep(input[type='number']::-webkit-inner-spin-button) {
  appearance: none;
  margin: 0;
}

.days-toggle {
  flex-wrap: wrap;
}

.rate-panels :deep(.v-expansion-panel) {
  border: 1px solid rgb(var(--v-theme-borderLight));
  overflow: hidden;
}

.rate-panels :deep(.v-expansion-panel-title) {
  background: rgb(var(--v-theme-surface));
}

.rate-panels :deep(.v-expansion-panel-text__wrapper) {
  padding: 0;
}

.rate-table-wrap {
  border-top: 1px solid rgb(var(--v-theme-borderLight));
}

.v-table.rate-table :deep(.v-table__wrapper > table) {
  border-collapse: collapse;
}

.v-table.rate-table :deep(.v-table__wrapper > table > thead > tr > th) {
  font-size: 0.75rem !important;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: none !important;
  border: none !important;
  box-shadow: none !important;
  height: auto !important;
  padding: 12px 14px !important;
  white-space: nowrap;
}

.v-table.rate-table :deep(.v-table__wrapper > table > tbody > tr > td) {
  border-bottom: 1px solid rgb(var(--v-theme-borderLight)) !important;
  border-top: none !important;
  border-left: none !important;
  border-right: none !important;
  padding: 12px 14px !important;
  color: rgb(var(--v-theme-darkText));
}

.v-table.rate-table :deep(.v-table__wrapper > table > tbody > tr:last-child > td) {
  border-bottom: none !important;
}

.v-table.rate-table :deep(.v-table__wrapper > table > thead > tr > th.mode-offline),
.v-table.rate-table :deep(.v-table__wrapper > table > thead > tr > th.mode-online),
.v-table.rate-table :deep(.v-table__wrapper > table > thead > tr > th.grade-cell) {
  background: rgb(var(--v-theme-primary50)) !important;
  color: rgb(var(--v-theme-primary)) !important;
}

.v-table.rate-table :deep(.v-table__wrapper > table > thead > tr > th.mode-group) {
  font-weight: 700;
}

.v-table.rate-table :deep(.v-table__wrapper > table > thead > tr > th.grade-cell),
.v-table.rate-table :deep(.v-table__wrapper > table > tbody > tr > td.grade-cell) {
  position: sticky;
  left: 0;
  z-index: 1;
  font-weight: 600;
  text-align: left !important;
}

.v-table.rate-table :deep(.v-table__wrapper > table > tbody > tr > td.grade-cell) {
  background: rgb(var(--v-theme-surface)) !important;
  color: rgb(var(--v-theme-darkText));
}

.v-table.rate-table :deep(.v-table__wrapper > table > tbody > tr > td.amount-cell) {
  font-weight: 500;
}
</style>
