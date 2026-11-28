<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { mdiContentSaveOutline, mdiPencilOutline } from '@mdi/js';
import AmountInput from '@/components/input/AmountInput.vue';
import CityAutoCompleted from '@/components/input/CityAutoCompleted.vue';
import AuthSnackbar from '@/components/shared/AuthSnackbar.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import { useAuthSnackbar } from '@/composables/useAuthSnackbar';
import { useCountryStore } from '@/stores/country';
import { boards } from '@/utils/choice';
import type { MapPlace } from '@/utils/googleMaps';
import { decrypt } from '@/utils/helpers/crypto';
import pageConfig from './config/edit_subscription_plan';
import SubscriptionSectionTabs from './components/SubscriptionSectionTabs.vue';
import {
  fetchGradeOptions,
  fetchPlanErrorMessage,
  fetchSubscriptionPlan,
  updatePlanErrorMessage,
  updateSubscriptionPlan,
  type GradeOption
} from './planApi';

const DAY_OPTIONS = [3, 4, 5, 6] as const;
const PLAN_TYPES = ['Gold', 'Diamond', 'Platinum'] as const;
const PLAN_MODES = ['Offline', 'Online'] as const;

type DaysInAWeek = (typeof DAY_OPTIONS)[number];

const route = useRoute();
const router = useRouter();
const countryStore = useCountryStore();
const { visible: noticeOpen, message: notice, type: noticeType, showError, showSuccess } = useAuthSnackbar();

const loading = ref(true);
const saving = ref(false);
const loadError = ref('');
const planId = ref<number | null>(null);

const planType = ref<(typeof PLAN_TYPES)[number]>('Gold');
const planMode = ref<(typeof PLAN_MODES)[number]>('Offline');
const board = ref<string | null>(null);
const gradeId = ref<number | null>(null);
const daysInAWeek = ref<DaysInAWeek>(4);
const hoursPerDay = ref(4);
const city = ref('');
const state = ref('');
const country = ref('');
const franchise = ref('');
const price = ref('');
const displayPrice = ref('');
const grades = ref<GradeOption[]>([]);

function positiveAmount(value: string) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}

function amountError(value: string, label: string) {
  if (!value.trim()) return `${label} is required.`;
  return positiveAmount(value) === null ? `Enter a valid ${label.toLowerCase()}.` : '';
}

const priceError = computed(() => amountError(price.value, 'Price'));
const displayPriceError = computed(() => {
  const base = amountError(displayPrice.value, 'Display price');
  if (base) return base;
  const charged = positiveAmount(price.value);
  const shown = positiveAmount(displayPrice.value);
  if (charged !== null && shown !== null && shown < charged) {
    return 'Display price cannot be less than the charged price.';
  }
  return '';
});

const canSave = computed(() => {
  return (
    !!planId.value &&
    !!planType.value &&
    !!planMode.value &&
    !!board.value &&
    !!city.value.trim() &&
    !!state.value.trim() &&
    !!country.value.trim() &&
    !priceError.value &&
    !displayPriceError.value &&
    hoursPerDay.value >= 1 &&
    hoursPerDay.value <= 24 &&
    !saving.value &&
    !loading.value
  );
});

function onCitySelected(place: MapPlace) {
  city.value = place.city || place.locality || place.formattedAddress;
  if (place.state) state.value = place.state;
}

async function loadPlan() {
  loading.value = true;
  loadError.value = '';
  try {
    const rawId = decrypt(String(route.params.id || ''));
    const id = Number(rawId);
    if (!Number.isFinite(id) || id <= 0) {
      loadError.value = 'Invalid plan link.';
      return;
    }
    planId.value = id;

    const [plan, gradeRows] = await Promise.all([
      fetchSubscriptionPlan(id),
      fetchGradeOptions().catch(() => [] as GradeOption[])
    ]);

    grades.value = gradeRows;
    planType.value = (PLAN_TYPES.includes(plan.plan_type as (typeof PLAN_TYPES)[number])
      ? plan.plan_type
      : 'Gold') as (typeof PLAN_TYPES)[number];
    planMode.value = (PLAN_MODES.includes(plan.plan_mode as (typeof PLAN_MODES)[number])
      ? plan.plan_mode
      : 'Offline') as (typeof PLAN_MODES)[number];
    board.value = plan.board || null;
    gradeId.value = plan.grade;
    daysInAWeek.value = (DAY_OPTIONS.includes(plan.days_in_a_week as DaysInAWeek)
      ? plan.days_in_a_week
      : 4) as DaysInAWeek;
    hoursPerDay.value = plan.hours_per_day || 4;
    city.value = plan.city;
    state.value = plan.state;
    country.value = plan.country || countryStore.selected?.country_name?.trim() || '';
    franchise.value = plan.franchise;
    price.value = plan.price ? String(plan.price) : '';
    displayPrice.value = plan.display_price ? String(plan.display_price) : plan.price ? String(plan.price) : '';
  } catch (error) {
    loadError.value = fetchPlanErrorMessage(error);
  } finally {
    loading.value = false;
  }
}

async function savePlan() {
  if (!canSave.value || planId.value === null) {
    if (!city.value.trim()) showError('Enter a city.');
    else if (!state.value.trim()) showError('Enter the state.');
    else if (!country.value.trim()) showError('Enter the country.');
    else if (!board.value) showError('Select a board.');
    else if (priceError.value) showError(priceError.value);
    else if (displayPriceError.value) showError(displayPriceError.value);
    return;
  }

  saving.value = true;
  try {
    await updateSubscriptionPlan(planId.value, {
      plan_type: planType.value,
      plan_mode: planMode.value,
      days_in_a_week: daysInAWeek.value,
      hours_per_day: hoursPerDay.value,
      city: city.value.trim(),
      state: state.value.trim(),
      country: country.value.trim(),
      franchise: franchise.value.trim(),
      grade: gradeId.value,
      board: board.value,
      price: Number(price.value),
      display_price: Number(displayPrice.value)
    });
    showSuccess('Subscription plan updated.');
    await router.push({ name: 'SubscriptionPlanList' });
  } catch (error) {
    showError(updatePlanErrorMessage(error));
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  await countryStore.load();
  await loadPlan();
});
</script>

<template>
  <AuthSnackbar v-model="noticeOpen" :message="notice" :type="noticeType" />
  <ComponentTitle :config="pageConfig.pageHeaderConfig" />
  <SubscriptionSectionTabs />

  <v-alert v-if="loadError" type="error" variant="tonal" class="mb-4">
    {{ loadError }}
    <template #append>
      <v-btn class="text-none" size="small" variant="text" :to="{ name: 'SubscriptionPlanList' }">Back to plans</v-btn>
    </template>
  </v-alert>

  <v-card v-else elevation="1" rounded="lg" class="bg-surface mb-4">
    <v-card-text class="pa-4 pa-md-5">
      <div class="d-flex align-start ga-3 mb-4">
        <v-avatar color="primary" variant="tonal" rounded="lg" size="42">
          <v-icon :icon="mdiPencilOutline" size="22" />
        </v-avatar>
        <div>
          <div class="text-h6 font-weight-bold">Plan details</div>
          <div class="text-body-2 text-medium-emphasis">
            Edit one plan at a time. Changes apply only to this plan.
          </div>
        </div>
      </div>

      <v-skeleton-loader v-if="loading" type="article, actions" />

      <template v-else>
        <v-row dense>
          <v-col cols="12" sm="6" md="4">
            <v-select
              v-model="planType"
              :items="[...PLAN_TYPES]"
              label="Plan type"
              variant="outlined"
              density="comfortable"
              hide-details="auto"
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-select
              v-model="planMode"
              :items="[...PLAN_MODES]"
              label="Plan mode"
              variant="outlined"
              density="comfortable"
              hide-details="auto"
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-select
              v-model="board"
              :items="boards"
              label="Board"
              variant="outlined"
              density="comfortable"
              hide-details="auto"
              clearable
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-select
              v-model="gradeId"
              :items="grades"
              item-title="grade_name"
              item-value="id"
              label="Grade"
              variant="outlined"
              density="comfortable"
              hide-details="auto"
              clearable
            />
          </v-col>
          <v-col cols="6" sm="6" md="4">
            <v-select
              v-model="daysInAWeek"
              :items="[...DAY_OPTIONS]"
              label="Days / week"
              variant="outlined"
              density="comfortable"
              hide-details="auto"
            />
          </v-col>
          <v-col cols="6" sm="6" md="4">
            <v-text-field
              v-model.number="hoursPerDay"
              type="number"
              min="1"
              max="24"
              label="Hours / day"
              variant="outlined"
              density="comfortable"
              hide-details="auto"
            />
          </v-col>
        </v-row>

        <v-row dense class="mt-1">
          <v-col cols="12" sm="6" md="4">
            <CityAutoCompleted
              v-model="city"
              label="City"
              placeholder="Search city"
              density="comfortable"
              hide-details="auto"
              @selected="onCitySelected"
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-text-field
              v-model="state"
              label="State"
              placeholder="e.g. Delhi"
              variant="outlined"
              density="comfortable"
              hide-details="auto"
              :error-messages="city.trim() && !state.trim() ? 'State is required.' : ''"
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-text-field
              v-model="country"
              label="Country"
              variant="outlined"
              density="comfortable"
              hide-details="auto"
              :error-messages="!country.trim() ? 'Country is required.' : ''"
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-text-field
              v-model="franchise"
              label="Franchise"
              placeholder="Optional"
              variant="outlined"
              density="comfortable"
              hide-details="auto"
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <AmountInput
              v-model="price"
              label="Price"
              placeholder="0"
              :min="0"
              step="1"
              :error-messages="price.trim() ? priceError : ''"
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <AmountInput
              v-model="displayPrice"
              label="Display price"
              placeholder="0"
              :min="0"
              step="1"
              :error-messages="displayPrice.trim() ? displayPriceError : ''"
            />
          </v-col>
        </v-row>

        <div class="d-flex flex-wrap align-center ga-2 mt-4">
          <v-btn class="text-none" variant="tonal" color="secondary" :to="{ name: 'SubscriptionPlanList' }">
            Cancel
          </v-btn>
          <v-spacer />
          <v-btn
            class="text-none"
            color="primary"
            :prepend-icon="mdiContentSaveOutline"
            :loading="saving"
            :disabled="!canSave"
            @click="savePlan"
          >
            Save plan
          </v-btn>
        </div>
      </template>
    </v-card-text>
  </v-card>
</template>
