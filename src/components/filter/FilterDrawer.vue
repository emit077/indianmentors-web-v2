<!--
  Shared list filters. Pass `enabled` to turn each field on or off.

  Desktop: a drawer from the right. Mobile: a bottom sheet.
  Fields sit one per line, under Location, Academics, Status, Dates, and People.
  A heading shows only when that screen has turned on a field in it.
  Apply keeps only the enabled values. Closing discards unapplied edits.
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { debounce } from 'lodash';
import { useDisplay } from 'vuetify';
import { VBottomSheet, VNavigationDrawer } from 'vuetify/components';
import { mdiClose } from '@mdi/js';
import { ALL_FILTERS, emptyFilters, filtersFor, type FilterKey, type FilterValues } from '@/components/filter/filters';
import DateRangeInput from '@/components/input/DateRangeInput.vue';
import UserDropDown from '@/components/input/UserDropDown.vue';
import { api } from '@/utils/axios';
import { boards } from '@/constants/choice';
import { useCountryStore } from '@/stores/country';
import URLS from '@/constants/urls';

interface NamedOption {
  id: number;
  name: string;
}

interface ClassOption extends NamedOption {
  gradeId: number | null;
  gradeName: string;
}

interface CityOption extends NamedOption {
  state: string;
}

const PROFILE_STATUSES = ['In-compete', 'Verification Pending', 'Profile Verified'];

const STATUSES = [
  'Unassigned',
  'Contact Pending',
  'Follow-up Required',
  'Contact Attempted',
  'Counseling Scheduled',
  'Counseling re-Scheduled',
  'Counseling cancelled',
  'Demo Requested',
  'Recruiter Assigned',
  'Virtual Interaction Pending',
  'Virtual Interaction Scheduled',
  'Virtual Interaction re-Scheduled',
  'Virtual Interaction Cancelled',
  'Virtual Interaction Failed',
  'Demo Pending [looking for coordinator]',
  'Demo Scheduled',
  'Demo re-Scheduled',
  'Decision Pending',
  'Demo Cancelled',
  'Demo Failed',
  'Demo Success : Subscription Pending',
  'Quote Shared',
  'Quote Revised',
  'Quote Rejected',
  'Quote Accepted',
  'Salary Negotiation Pending',
  'Waiting for batch creation',
  'Batch Created',
  'Lead Lost'
];

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal'
];

const BLOCKED_OPTIONS = [
  { title: 'Blocked', value: 'yes' },
  { title: 'Not blocked', value: 'no' }
];

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    filters?: FilterValues;
    /** Filters to show. Omit it to show every filter. */
    enabled?: FilterKey[];
    /** Override the lead-status list when this screen uses a different status. */
    statusItems?: string[];
    profileStatusItems?: string[];
  }>(),
  {
    filters: () => emptyFilters(),
    enabled: () => [...ALL_FILTERS]
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  'update:filters': [value: FilterValues];
  apply: [value: FilterValues];
}>();

const { smAndDown } = useDisplay();
const sheet = computed(() => smAndDown.value);
const shellProps = computed(() =>
  sheet.value
    ? {}
    : {
      location: 'end' as const,
      temporary: true,
      width: 400,
      // Draw over the app bar so the panel is the full viewport, not the area under the bar.
      order: -1
    }
);
const countryStore = useCountryStore();
const draft = ref<FilterValues>(emptyFilters());
const grades = ref<Array<NamedOption & { order: number }>>([]);
const classes = ref<ClassOption[]>([]);
const subjects = ref<NamedOption[]>([]);
const cities = ref<CityOption[]>([]);
const selectedCity = ref<CityOption | null>(null);
const optionsLoading = ref(false);
const cityLoading = ref(false);
const optionsError = ref('');
const loaded = { grades: false, classes: false, subjects: false };
let citySerial = 0;

const open = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
});

const enabledSet = computed(() => new Set(props.enabled));

function isOn(key: FilterKey) {
  return enabledSet.value.has(key);
}

function shows(...keys: FilterKey[]) {
  return keys.some((key) => enabledSet.value.has(key));
}

const statusChoices = computed(() => props.statusItems ?? STATUSES);
const profileStatusChoices = computed(() => props.profileStatusItems ?? PROFILE_STATUSES);

const field = {
  density: 'compact' as const,
  variant: 'outlined' as const,
  hideDetails: true,
  clearable: true
};

const classItems = computed(() => {
  if (!isOn('grade') || draft.value.gradeId == null) return classes.value;
  return classes.value.filter((item) => item.gradeId === draft.value.gradeId);
});

const stateItems = computed(() => {
  const extra = cities.value.map((city) => city.state).filter((state) => state && !INDIAN_STATES.includes(state));
  return [...INDIAN_STATES, ...new Set(extra)];
});

const cityItems = computed(() => {
  const map = new Map<number, CityOption>();
  if (selectedCity.value) map.set(selectedCity.value.id, selectedCity.value);
  for (const city of cities.value) map.set(city.id, city);
  return [...map.values()];
});

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function text(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function wholeNumber(value: unknown) {
  const id = Number(value);
  return Number.isInteger(id) ? id : null;
}

function rowsOf(payload: unknown) {
  return Array.isArray(payload) ? payload : [];
}

async function loadCities(query: string) {
  const serial = ++citySerial;
  cityLoading.value = true;
  try {
    const payload = await api.get<unknown>(URLS.MASTER_CITIES, {
      params: { search: query.trim(), limit: 50 },
      skipDefaultErrorHandling: true
    });
    if (serial !== citySerial) return;
    cities.value = rowsOf(payload).flatMap((row) => {
      const record = asRecord(row);
      const id = wholeNumber(record?.id);
      const name = text(record?.name);
      if (id === null || !name) return [];
      return [{ id, name, state: text(record?.state) }];
    });
  } catch {
    if (serial === citySerial) optionsError.value = 'Some filter options could not be loaded.';
  } finally {
    if (serial === citySerial) cityLoading.value = false;
  }
}

const searchCities = debounce((query: string) => {
  void loadCities(query);
}, 300);

function onPincode(value: unknown) {
  draft.value.pincode = String(value ?? '').replace(/\D/g, '').slice(0, 6);
}

function onCitySearch(value: string) {
  const query = value ?? '';
  if (selectedCity.value && query === selectedCity.value.name) return;
  searchCities(query);
}

async function loadGrades() {
  if (loaded.grades) return;
  const payload = await api.get<unknown>(URLS.MASTER_GRADES, { skipDefaultErrorHandling: true });
  grades.value = rowsOf(payload)
    .flatMap((row) => {
      const record = asRecord(row);
      const id = wholeNumber(record?.id);
      const name = text(record?.grade_name);
      if (id === null || !name) return [];
      return [{ id, name, order: wholeNumber(record?.order) ?? 0 }];
    })
    .sort((left, right) => left.order - right.order || left.id - right.id);
  loaded.grades = true;
}

async function loadClasses() {
  if (loaded.classes) return;
  const payload = await api.get<unknown>(URLS.MASTER_CLASSES, { skipDefaultErrorHandling: true });
  classes.value = rowsOf(payload).flatMap((row) => {
    const record = asRecord(row);
    const id = wholeNumber(record?.id);
    const name = text(record?.class_name);
    if (id === null || !name) return [];
    return [{ id, name, gradeId: wholeNumber(record?.grade), gradeName: text(record?.grade_name) }];
  });
  loaded.classes = true;
}

async function loadSubjects() {
  if (loaded.subjects) return;
  const payload = await api.get<unknown>(URLS.MASTER_SUBJECTS, { skipDefaultErrorHandling: true });
  subjects.value = rowsOf(payload).flatMap((row) => {
    const record = asRecord(row);
    const id = wholeNumber(record?.id);
    const name = text(record?.subject_name);
    if (id === null || !name) return [];
    return [{ id, name }];
  });
  loaded.subjects = true;
}

async function loadOptions() {
  const jobs: Promise<unknown>[] = [];
  if (isOn('country')) jobs.push(countryStore.load());
  if (isOn('grade')) jobs.push(loadGrades());
  if (isOn('class')) jobs.push(loadClasses());
  if (isOn('subject')) jobs.push(loadSubjects());
  if (isOn('city') && cities.value.length === 0) jobs.push(loadCities(''));
  if (!jobs.length) return;
  optionsLoading.value = true;
  optionsError.value = '';
  const results = await Promise.allSettled(jobs);
  if (results.some((result) => result.status === 'rejected') || (isOn('country') && countryStore.loadError)) {
    optionsError.value = 'Some filter options could not be loaded.';
  }
  optionsLoading.value = false;
}

function apply() {
  const next = filtersFor(draft.value, props.enabled);
  emit('update:filters', next);
  emit('apply', next);
  open.value = false;
}

function clearDraft() {
  draft.value = emptyFilters();
  selectedCity.value = null;
}

watch(
  () => draft.value.cityId,
  (id) => {
    if (id == null) {
      selectedCity.value = null;
      return;
    }
    const match = cities.value.find((city) => city.id === id) || (selectedCity.value?.id === id ? selectedCity.value : null);
    selectedCity.value = match;
    if (match?.state && isOn('state')) draft.value.state = match.state;
  }
);

watch(
  () => draft.value.gradeId,
  (gradeId) => {
    const selected = classes.value.find((item) => item.id === draft.value.classId);
    if (selected && gradeId != null && selected.gradeId !== gradeId) draft.value.classId = null;
  }
);

watch(
  () => props.modelValue,
  (isOpen) => {
    if (!isOpen) return;
    draft.value = { ...props.filters };
    const city = cities.value.find((item) => item.id === draft.value.cityId);
    selectedCity.value = city || null;
    void loadOptions();
  }
);

onBeforeUnmount(() => {
  searchCities.cancel();
  citySerial += 1;
});
</script>

<template>
  <component :is="sheet ? VBottomSheet : VNavigationDrawer" v-model="open" class="filter-shell" v-bind="shellProps">
    <v-card " elevation=" 0" class="d-flex flex-column" :class="sheet ? 'filter-sheet' : 'filter-drawer h-100'"
      :rounded="sheet ? 't-lg' : '0'">
      <v-sheet v-if="sheet" class="mx-auto mt-2 flex-shrink-0" width="40" height="4" rounded color="grey-lighten-1" />
      <div class="d-flex align-center justify-space-between px-4 py-3 flex-shrink-0">
        <div class="text-h6 text-darkText">Filters</div>
        <v-btn icon variant="text" aria-label="Close filters" @click="open = false">
          <v-icon :icon="mdiClose" />
        </v-btn>
      </div>
      <v-divider />
      <div class="filter-body flex-grow-1 px-4 py-3">
        <v-progress-linear v-if="optionsLoading" indeterminate color="primary" class="mb-3" />
        <v-alert v-if="optionsError" type="warning" variant="tonal" density="compact" class="mb-3"
          :text="optionsError" />
        <div class="d-flex flex-column ga-5">
          <section v-if="shows('country', 'state', 'city', 'pincode')">
            <div class="text-subtitle-2 text-medium-emphasis mb-2">Location</div>
            <div class="d-flex flex-column ga-3">
              <v-autocomplete v-if="isOn('country')" v-bind="field" v-model="draft.countryId"
                :items="countryStore.countries" item-title="country_name" item-value="id" label="Country"
                :loading="countryStore.loading" no-data-text="No countries" />
              <v-autocomplete v-if="isOn('state')" v-bind="field" :model-value="draft.state || null" :items="stateItems"
                label="State" no-data-text="No states" @update:model-value="draft.state = $event || ''" />
              <v-autocomplete v-if="isOn('city')" v-bind="field" v-model="draft.cityId" :items="cityItems"
                item-title="name" item-value="id" label="City" :loading="cityLoading" :custom-filter="() => true"
                no-data-text="No cities" @update:search="onCitySearch">
                <template #item="{ props: itemProps, item }">
                  <v-list-item v-bind="itemProps" :subtitle="item.raw.state || undefined" />
                </template>
              </v-autocomplete>
              <v-text-field v-if="isOn('pincode')" v-bind="field" :model-value="draft.pincode" label="Pincode"
                inputmode="numeric" maxlength="6" @update:model-value="onPincode" />
            </div>
          </section>

          <section v-if="shows('grade', 'class', 'board', 'subject')">
            <div class="text-subtitle-2 text-medium-emphasis mb-2">Academics</div>
            <div class="d-flex flex-column ga-3">
              <v-select v-if="isOn('grade')" v-bind="field" v-model="draft.gradeId" :items="grades" item-title="name"
                item-value="id" label="Grade" no-data-text="No grades" />
              <v-autocomplete v-if="isOn('class')" v-bind="field" v-model="draft.classId" :items="classItems"
                item-title="name" item-value="id" label="Class" no-data-text="No classes">
                <template #item="{ props: itemProps, item }">
                  <v-list-item v-bind="itemProps" :subtitle="item.raw.gradeName || undefined" />
                </template>
              </v-autocomplete>
              <v-select v-if="isOn('board')" v-bind="field" :model-value="draft.board || null" :items="boards"
                label="Board" @update:model-value="draft.board = $event || ''" />
              <v-autocomplete v-if="isOn('subject')" v-bind="field" v-model="draft.subjectId" :items="subjects"
                item-title="name" item-value="id" label="Subject" no-data-text="No subjects" />
            </div>
          </section>

          <section v-if="shows('status', 'profileStatus', 'blocked')">
            <div class="text-subtitle-2 text-medium-emphasis mb-2">Status</div>
            <div class="d-flex flex-column ga-3">
              <v-autocomplete v-if="isOn('status')" v-bind="field" :model-value="draft.status || null"
                :items="statusChoices" label="Status" @update:model-value="draft.status = $event || ''" />
              <v-select v-if="isOn('profileStatus')" v-bind="field" :model-value="draft.profileStatus || null"
                :items="profileStatusChoices" label="Profile status"
                @update:model-value="draft.profileStatus = $event || ''" />
              <v-select v-if="isOn('blocked')" v-bind="field" :model-value="draft.blocked || null"
                :items="BLOCKED_OPTIONS" label="Blocked" placeholder="Any"
                @update:model-value="draft.blocked = $event || ''" />
            </div>
          </section>

          <section v-if="shows('signup', 'lastActive')">
            <div class="text-subtitle-2 text-medium-emphasis mb-2">Dates</div>
            <div class="d-flex flex-column ga-3">
              <DateRangeInput v-if="isOn('signup')" v-bind="field" :from="draft.signupFrom" :to="draft.signupTo"
                label="Signup" @update:from="draft.signupFrom = $event" @update:to="draft.signupTo = $event" />
              <DateRangeInput v-if="isOn('lastActive')" v-bind="field" :from="draft.lastActiveFrom"
                :to="draft.lastActiveTo" label="Last active" @update:from="draft.lastActiveFrom = $event"
                @update:to="draft.lastActiveTo = $event" />
            </div>
          </section>

          <section
            v-if="shows('academicCounsellor', 'admissionCounsellor', 'admissionCoordinator', 'customerSupport', 'tutorRecruiter', 'tutor')">
            <div class="text-subtitle-2 text-medium-emphasis mb-2">People</div>
            <div class="d-flex flex-column ga-3">
              <UserDropDown v-if="isOn('academicCounsellor')" v-model="draft.academicCounsellorId"
                user-type="counsellor" label="Academic Counsellor" density="compact" hide-details />
              <UserDropDown v-if="isOn('admissionCounsellor')" v-model="draft.admissionCounsellorId"
                user-type="counsellor" label="Admission Counsellor" density="compact" hide-details />
              <UserDropDown v-if="isOn('admissionCoordinator')" v-model="draft.admissionCoordinatorId"
                user-type="coordinator" label="Admission Coordinator" density="compact" hide-details />
              <UserDropDown v-if="isOn('customerSupport')" v-model="draft.customerSupportId" user-type="staff"
                label="Customer Support" density="compact" hide-details />
              <UserDropDown v-if="isOn('tutorRecruiter')" v-model="draft.tutorRecruiterId" user-type="staff"
                label="Tutor Recruiter" density="compact" hide-details />
              <UserDropDown v-if="isOn('tutor')" v-model="draft.tutorId" user-type="tutor" label="Tutor"
                density="compact" hide-details />
            </div>
          </section>
        </div>
      </div>
      <v-divider />
      <div class="px-4 py-3 flex-shrink-0">
        <v-row class="ma-0" dense>
          <v-col cols="6" class="ps-0 pe-1">
            <v-btn variant="outlined" class="text-none" block @click="clearDraft">Clear</v-btn>
          </v-col>
          <v-col cols="6" class="pe-0 ps-1">
            <v-btn color="primary" variant="flat" class="text-none" block @click="apply">
              Apply
            </v-btn>
          </v-col>
        </v-row>
      </div>
    </v-card>
  </component>
</template>

<style scoped>
.filter-sheet {
  max-height: min(92dvh, 92vh);
  overflow: hidden;
  padding-bottom: env(safe-area-inset-bottom);
}

.filter-drawer {
  overflow: hidden;
}

.filter-shell:deep(.v-navigation-drawer__content) {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.filter-body {
  min-height: 0;
  overflow-y: auto;
}
</style>
