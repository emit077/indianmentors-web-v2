<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { mdiArrowRight } from '@mdi/js';
import DataTable from '@/components/datatable/DataTable.vue';
import DtListTabbedUI from '@/components/datatable/DtListTabbedUI.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import ProfileCard from '@/components/shared/ProfileCard.vue';
import ProfileList from '@/components/shared/ProfileList.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import { createDebouncedSearch } from '@/utils/axios';
import { encrypt } from '@/utils/crypto';
import $format from '@/utils/format';
import pageConfig from './config/subscription_history';
import SubscriptionSectionTabs from './components/SubscriptionSectionTabs.vue';
import { fetchSubscriptionHistory, type StudentSubscriptionRecord } from './subscriptionApi';

interface HistoryRow {
  id: number;
  student_code: string;
  student_name: string;
  plan_name: string;
  plan_type: string;
  grade_board: string;
  period: string;
  payable_label: string;
  subscription_status: string;
}

const history = ref<HistoryRow[]>([]);
const page = ref(1);
const totalPages = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(20);
const searchQuery = ref('');
const searchLoading = ref(false);
const loadError = ref('');
const activeTab = ref('table');

function statusColor(status: string) {
  const key = status.trim().toLowerCase();
  if (key === 'active') return 'success';
  if (key === 'on hold') return 'warning';
  if (key === 'cancelled') return 'error';
  return 'secondary';
}

function detailsRoute(id: number) {
  return { name: 'SubscriptionHistoryDetails', params: { id: encrypt(id) } };
}

function toRow(record: StudentSubscriptionRecord): HistoryRow {
  const period = [$format.date(record.start_date), $format.date(record.end_date)].filter((value) => value !== $format.empty).join(' – ');
  return {
    id: record.id,
    student_code: record.student_code || $format.empty,
    student_name: record.student_name || $format.empty,
    plan_name: record.plan_name || record.plan_type || $format.empty,
    plan_type: record.plan_type,
    grade_board: [record.grade_name, record.board].filter(Boolean).join(' · ') || $format.empty,
    period: period || $format.empty,
    payable_label: $format.money(record.payable_amount),
    subscription_status: record.subscription_status || $format.empty
  };
}

const searchFunction = async (query: string, signal?: AbortSignal) => {
  searchLoading.value = true;
  loadError.value = '';
  try {
    const response = await fetchSubscriptionHistory({
      search: query,
      page: page.value,
      page_size: itemsPerPage.value,
      signal
    });
    history.value = response.subscriptions.map(toRow);
    totalPages.value = response.total_pages;
    totalItems.value = response.total;
  } catch (err: unknown) {
    const name = err && typeof err === 'object' && 'name' in err ? String((err as { name?: string }).name) : '';
    if (name === 'CanceledError' || name === 'AbortError') return;
    history.value = [];
    totalPages.value = 1;
    totalItems.value = 0;
    loadError.value = 'Could not load subscription history.';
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

const showingFrom = computed(() => (totalItems.value ? Math.min((page.value - 1) * itemsPerPage.value + 1, totalItems.value) : 0));
const showingTo = computed(() => Math.min(page.value * itemsPerPage.value, totalItems.value));

onMounted(() => {
  void searchFunction('');
});
</script>

<template>
  <ComponentTitle :config="pageConfig.pageHeaderConfig" />
  <SubscriptionSectionTabs />

  <v-alert v-if="loadError" type="error" variant="tonal" class="mb-4" rounded="md">
    {{ loadError }}
    <template #append>
      <v-btn size="small" variant="text" class="text-none" @click="searchFunction(searchQuery)">Retry</v-btn>
    </template>
  </v-alert>

  <v-row class="mb-4 align-center">
    <v-col cols="12" md="5">
      <v-text-field v-model="searchQuery" placeholder="Search by student, plan, or promo code..." variant="outlined"
        clearable hide-details @update:model-value="handleSearch" @keyup.enter="handleSearch">
        <template #prepend-inner>
          <div class="text-lightText d-flex align-center">
            <SvgSprite name="custom-search" style="width: 16px; height: 16px" />
          </div>
        </template>
      </v-text-field>
    </v-col>
  </v-row>

  <div class="text-left">
    <DtListTabbedUI v-model="activeTab">
      <template #table>
        <DataTable :headers="pageConfig.dataTableConfig.headers" :items="history" :total-items="totalItems"
          :loading="searchLoading" :items-per-page="itemsPerPage" :search="searchQuery" item-value="id"
          search-placeholder="Search subscriptions..."
          no-data-message="No subscriptions found. Issued subscriptions will show here.">
          <template #item.subscription_status="{ item }">
            <v-chip size="small" variant="tonal" :color="statusColor(item.subscription_status)">
              {{ item.subscription_status }}
            </v-chip>
          </template>
          <template #item.DT_BTNS="{ item }">
            <v-btn size="small" color="primary" variant="tonal" :icon="mdiArrowRight" title="View details"
              :to="detailsRoute(item.id)" />
          </template>
        </DataTable>
      </template>

      <template #list>
        <div v-for="data in history" :key="data.id">
          <ProfileList :config="pageConfig.profileListConfig" :data="data">
            <template #historyTitle="{ item }">
              <div>
                <div class="text-subtitle-1 font-weight-medium">{{ item.plan_name }}</div>
                <div class="text-caption text-medium-emphasis">{{ item.student_code }} · {{ item.plan_type || 'Plan' }}
                </div>
              </div>
            </template>
            <template #actionBtn="{ item }">
              <div class="mb-3 text-right">
                <v-btn size="small" color="primary" variant="tonal" class="text-none" :to="detailsRoute(item.id)">
                  View details
                </v-btn>
              </div>
            </template>
          </ProfileList>
        </div>
      </template>

      <template #card>
        <v-row no-gutters>
          <v-col v-for="data in history" :key="data.id" cols="12" md="4" class="pa-1">
            <ProfileCard :config="pageConfig.profileCardConfig" :data="data">
              <template #historyTitle="{ item }">
                <div class="d-flex align-center justify-space-between ga-2">
                  <div class="text-subtitle-1 font-weight-medium">{{ item.plan_name }}</div>
                  <v-chip size="small" variant="tonal" :color="statusColor(item.subscription_status)">
                    {{ item.subscription_status }}
                  </v-chip>
                </div>
                <div class="text-caption text-medium-emphasis">{{ item.student_code }}</div>
              </template>
              <template #actionBtn="{ item }">
                <div class="mb-3 text-right">
                  <v-btn size="small" color="primary" variant="tonal" class="text-none" :to="detailsRoute(item.id)">
                    View details
                  </v-btn>
                </div>
              </template>
            </ProfileCard>
          </v-col>
        </v-row>
      </template>
    </DtListTabbedUI>
    <div v-if="!searchLoading && !history.length" class="d-md-none text-center text-body-2 text-medium-emphasis pa-8">
      No subscriptions found. Issued subscriptions will show here.
    </div>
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
