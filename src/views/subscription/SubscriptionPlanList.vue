<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { createDebouncedSearch } from '@/utils/api/axios';
import {
  mdiCrownOutline,
  mdiDiamondStone,
  mdiHomeOutline,
  mdiMedal,
  mdiMonitor,
  mdiPencilOutline,
  mdiPlus,
  mdiTrayArrowDown,
  mdiTuneVariant
} from '@mdi/js';
import DataTable from '@/components/datatable/DataTable.vue';
import DtListTabbedUI from '@/components/datatable/DtListTabbedUI.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import ProfileCard from '@/components/shared/ProfileCard.vue';
import ProfileList from '@/components/shared/ProfileList.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import diamondPlanImage from '@/assets/icons/dimond.png';
import goldPlanImage from '@/assets/icons/gold.png';
import platinumPlanImage from '@/assets/icons/platinum.png';
import { useCountryStore } from '@/stores/country';
import $format from '@/utils/format';
import { encrypt } from '@/utils/helpers/crypto';
import pageConfig from './config/subscription_plan_list';
import SubscriptionSectionTabs from './components/SubscriptionSectionTabs.vue';
import { fetchSubscriptionPlans, type SubscriptionPlan } from './planApi';

interface PlanListRow extends SubscriptionPlan {
  location: string;
  schedule: string;
  price_label: string;
}

const router = useRouter();
const countryStore = useCountryStore();

const planList = ref<PlanListRow[]>([]);
const page = ref(1);
const totalPages = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(20);
const searchQuery = ref('');
const searchLoading = ref(false);
const activeTab = ref('table');

function planTypeImage(type?: string | null) {
  const key = String(type || '').trim().toLowerCase();
  if (key === 'gold') return goldPlanImage;
  if (key === 'diamond') return diamondPlanImage;
  if (key === 'platinum') return platinumPlanImage;
  return goldPlanImage;
}

function planTypeIcon(type?: string | null) {
  const key = String(type || '').trim().toLowerCase();
  if (key === 'gold') return mdiMedal;
  if (key === 'diamond') return mdiDiamondStone;
  if (key === 'platinum') return mdiCrownOutline;
  return mdiMedal;
}

function planModeIcon(mode: string) {
  return mode === 'Online' ? mdiMonitor : mdiHomeOutline;
}

function planTypeChipClass(type?: string | null) {
  const key = String(type || '').trim().toLowerCase();
  if (key === 'gold') return "#fea905";
  if (key === 'diamond') return "blue";
  if (key === 'platinum') return "#5d7ca2";
  return "gray";
}

function planModeChipClass(mode?: string | null) {
  return String(mode || '').trim().toLowerCase() === 'online'
    ? 'plan-chip plan-chip--online'
    : 'plan-chip plan-chip--offline';
}

function editPlanRoute(planId: number) {
  return { name: 'EditSubscriptionPlan', params: { id: encrypt(planId) } };
}

function toRow(plan: SubscriptionPlan): PlanListRow {
  const amount = Number(plan.price);
  return {
    ...plan,
    location: [plan.city, plan.state].filter(Boolean).join(', ') || '—',
    schedule: `${plan.days_in_a_week} days · ${plan.hours_per_day} hrs/day`,
    price_label: Number.isFinite(amount) ? $format.formatMoney(amount, countryStore.currencyType) : plan.price || '—'
  };
}

const searchFunction = async (query: string, signal?: AbortSignal) => {
  searchLoading.value = true;
  try {
    const response = await fetchSubscriptionPlans({
      search: query,
      page: page.value,
      page_size: itemsPerPage.value,
      signal
    });
    planList.value = response.plans.map(toRow);
    totalPages.value = response.total_pages;
    totalItems.value = response.total;
  } catch (err: unknown) {
    const name = err && typeof err === 'object' && 'name' in err ? String((err as { name?: string }).name) : '';
    if (name !== 'CanceledError' && name !== 'AbortError') {
      console.error('Plan list error:', err);
      planList.value = [];
      totalPages.value = 1;
      totalItems.value = 0;
    }
  } finally {
    searchLoading.value = false;
  }
};

const debouncedSearch = createDebouncedSearch(searchFunction, 300);

const handleSearch = async () => {
  page.value = 1;
  const query = searchQuery.value?.trim() || '';
  if (query.length > 0) {
    await debouncedSearch(query);
  } else {
    await searchFunction('');
  }
};

const showingFrom = computed(() => Math.min((page.value - 1) * itemsPerPage.value + 1, totalItems.value));
const showingTo = computed(() => Math.min(page.value * itemsPerPage.value, totalItems.value));

onMounted(() => {
  void countryStore.load();
  void searchFunction('');
});
</script>

<template>
  <ComponentTitle :config="pageConfig.pageHeaderConfig" />
  <SubscriptionSectionTabs />

  <v-row class="mb-4 align-center">
    <v-col cols="8" md="5" class="order-md-1">
      <v-text-field v-model="searchQuery" placeholder="Search plans by city, board, grade..." variant="outlined"
        clearable hide-details @update:model-value="handleSearch" @keyup.enter="handleSearch">
        <template #prepend-inner>
          <div class="text-lightText d-flex align-center">
            <SvgSprite name="custom-search" style="width: 16px; height: 16px" />
          </div>
        </template>
      </v-text-field>
    </v-col>
    <v-col cols="4" md="7" class="justify-end d-flex order-md-2">
      <v-btn color="primary" size="small" :icon="mdiTuneVariant" rounded="sm" variant="tonal" title="Filter" />
      <v-btn class="mx-2" color="primary" size="small" rounded="sm" variant="tonal" :icon="mdiTrayArrowDown"
        title="Download" />
      <v-tooltip location="top">
        <template #activator="{ props }">
          <v-btn v-bind="props" color="primary" size="small" variant="flat" rounded="sm" :icon="mdiPlus"
            title="Create plan" @click="router.push({ name: 'CreateSubscriptionPlan' })" />
        </template>
        <span>Create plan</span>
      </v-tooltip>
    </v-col>
  </v-row>

  <div class="text-left">
    <DtListTabbedUI v-model="activeTab">
      <template #table>
        <DataTable :headers="pageConfig.dataTableConfig.headers" :items="planList" :total-items="totalItems"
          :loading="searchLoading" :items-per-page="itemsPerPage" :search="searchQuery" item-value="id"
          search-placeholder="Search plans..."
          no-data-message="No subscription plans found. Create a plan to get started.">

          <template #item.plan_type="{ item }">
            <v-chip size="small" rounded="sm" variant="tonal" class="font-weight-bold"
              :color="planTypeChipClass(item.plan_type)">
              <v-icon start :icon="planTypeIcon(item.plan_type)" size="16" />
              {{ item.plan_type }}
            </v-chip>
          </template>
          <template #item.plan_mode="{ item }">
            <v-chip size="small" rounded="sm" variant="tonal" class="font-weight-medium font-weight-bold" :color="item.plan_mode == 'Online' ? 'primary'
              : 'success'">
              {{ item.plan_mode }}
            </v-chip>
          </template>
          <template #item.DT_BTNS="{ item }">
            <v-btn size="small" color="primary" variant="tonal" :icon="mdiPencilOutline" title="Edit plan"
              :to="editPlanRoute(item.id)" />
          </template>
        </DataTable>
      </template>

      <template #list>
        <div v-for="data in planList" :key="data.id">
          <ProfileList :config="pageConfig.profileListConfig" :data="data">
            <template #planTitle="{ item }">
              <div>
                <div class="text-subtitle-1 font-weight-medium">{{ item.board }} · {{ item.plan_type }}</div>
                <div class="text-caption text-medium-emphasis">{{ item.plan_mode }} · #{{ item.id }}</div>
              </div>
            </template>
            <template #actionBtn="{ item }">
              <div class="mb-3 text-right">
                <v-btn size="small" color="primary" variant="tonal" class="text-none" :prepend-icon="mdiPencilOutline"
                  :to="editPlanRoute(item.id)">
                  Edit
                </v-btn>
              </div>
            </template>
          </ProfileList>
        </div>
      </template>

      <template #card>
        <v-row no-gutters>
          <v-col v-for="data in planList" :key="data.id" cols="12" md="4" class="pa-1">
            <ProfileCard :config="pageConfig.profileCardConfig" :data="data">
              <template #planTitle="{ item }">
                <div>
                  <div class="text-subtitle-1 font-weight-medium">{{ item.board }} · {{ item.plan_type }}</div>
                  <div class="text-caption text-medium-emphasis">{{ item.plan_mode }} · #{{ item.id }}</div>
                </div>
              </template>
              <template #actionBtn="{ item }">
                <div class="mb-3 text-right">
                  <v-btn size="small" color="primary" variant="tonal" class="text-none" :prepend-icon="mdiPencilOutline"
                    :to="editPlanRoute(item.id)">
                    Edit
                  </v-btn>
                </div>
              </template>
            </ProfileCard>
          </v-col>
        </v-row>
      </template>
    </DtListTabbedUI>
  </div>

  <v-row v-if="activeTab !== 'graph'" class="my-4 px-1">
    <v-col cols="12" md="6" class="text-caption text-secondary">
      Showing
      <span class="font-weight-bold px-1">{{ showingFrom }} - {{ showingTo }}</span>
      of
      <span class="font-weight-bold px-1">{{ totalItems }}</span>
    </v-col>
    <v-col cols="12" md="6" class="justify-center justify-md-end d-flex">
      <v-pagination class="dt_table_pagination" active-color="primary" color="secondary" variant="text" size="small"
        rounded v-model="page" :length="totalPages" :total-visible="7"
        @update:model-value="searchFunction(searchQuery)" />
    </v-col>
  </v-row>
</template>

<style scoped>
.plan-chip {
  border: 0 !important;
  box-shadow: none !important;
}

.plan-type-icon {
  margin-inline-end: 6px;
  object-fit: contain;
  flex-shrink: 0;
}

.plan-chip :deep(.v-icon) {
  color: inherit !important;
  opacity: 1;
}

.plan-chip--gold {
  background: #fff1c9 !important;
  color: #8a6414 !important;
}

.plan-chip--diamond {
  background: #DBEAFE !important;
  color: #2563EB !important;
}

.plan-chip--platinum {
  background: #e4ecff !important;
  color: #3b4f9a !important;
}

.plan-chip--online {
  background: #efe7ff !important;
  color: #5b3d9a !important;
}

.plan-chip--offline {
  background: #e3f6ea !important;
  color: #2f6b45 !important;
}

.plan-chip--neutral {
  background: #eef1f4 !important;
  color: #4a5568 !important;
}
</style>
