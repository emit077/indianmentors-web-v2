<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { createDebouncedSearch, api } from '@/utils/api/axios';
import { mdiTrayArrowDown, mdiTuneVariant, mdiArrowRight, mdiCashMultiple } from '@mdi/js';

import URLS from '@/utils/urls';
import ProfileCard from '@/components/shared/ProfileCard.vue';
import ProfileList from '@/components/shared/ProfileList.vue';
import DataTable from '@/components/datatable/DataTable.vue';
import DtListTabbedUI from '@/components/datatable/DtListTabbedUI.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import pageConfig from './config/payout_list';

const payoutList = ref<any[]>([]);
const page = ref(1);
const totalPages = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(20);
const searchQuery = ref('');
const searchLoading = ref(false);
const activeTab = ref<string>('table');

const formatAmount = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

const getStatusColor = (status: string) => {
  const statusMap: Record<string, string> = {
    Paid: 'success',
    Processing: 'warning',
    Scheduled: 'info',
    Failed: 'error',
    Hold: 'default'
  };
  return statusMap[status] ?? 'default';
};

const transformForDisplay = (items: any[]) =>
  items.map((item) => ({
    ...item,
    student_id: item.payout_id,
    signup_date: item.paid_on,
    amount: typeof item.amount === 'number' ? formatAmount(item.amount) : item.amount
  }));

const searchFunction = async (query: string, signal?: AbortSignal) => {
  searchLoading.value = true;
  try {
    const response = await api.get<any>(URLS.PAYOUT_LIST, {
      params: { q: query, page: page.value },
      signal
    });
    const items = response.payouts ?? response.data ?? [];
    payoutList.value = transformForDisplay(items);
    totalPages.value = response.total_pages ?? 1;
    totalItems.value = response.total ?? items.length;
  } catch (err: any) {
    if (err.name !== 'CanceledError' && err.name !== 'AbortError') {
      payoutList.value = transformForDisplay(getMockPayouts());
      totalPages.value = 1;
      totalItems.value = payoutList.value.length;
    }
  } finally {
    searchLoading.value = false;
  }
};

const getMockPayouts = () => [
  {
    id: 1,
    payout_id: 'PAY-2026-09',
    user: { full_name: 'Ananya Sharma', name: 'Ananya Sharma', gender: 'Female', mobile: '98450 22118', profile_completion_per: 95 },
    role: 'Counsellor',
    amount: 72400,
    period: 'Sep 2026',
    paid_on: '01 Oct 2026',
    status: 'Paid'
  },
  {
    id: 2,
    payout_id: 'PAY-2026-08',
    user: { full_name: 'Rahul Mehta', name: 'Rahul Mehta', gender: 'Male', mobile: '98100 44210', profile_completion_per: 88 },
    role: 'Mentor',
    amount: 41200,
    period: 'Sep 2026',
    paid_on: '01 Oct 2026',
    status: 'Paid'
  },
  {
    id: 3,
    payout_id: 'PAY-2026-10',
    user: { full_name: 'Priya Nair', name: 'Priya Nair', gender: 'Female', mobile: '98765 11023', profile_completion_per: 80 },
    role: 'Mentor',
    amount: 38500,
    period: 'Oct 2026',
    paid_on: '01 Nov 2026',
    status: 'Scheduled'
  },
  {
    id: 4,
    payout_id: 'PAY-2026-10-C',
    user: { full_name: 'Ananya Sharma', name: 'Ananya Sharma', gender: 'Female', mobile: '98450 22118', profile_completion_per: 95 },
    role: 'Counsellor',
    amount: 85000,
    period: 'Oct 2026',
    paid_on: '01 Nov 2026',
    status: 'Processing'
  }
];

const debouncedSearch = createDebouncedSearch(searchFunction, 300);

const handleSearch = async () => {
  const query = searchQuery.value?.trim() || '';
  if (query.length > 0) {
    await debouncedSearch(query);
  } else {
    await searchFunction('');
  }
};

onMounted(() => searchFunction(''));
</script>

<template>
  <ComponentTitle :config="pageConfig.pageHeaderConfig" />
  <v-row class="mb-4">
    <v-col cols="12" md="5" class="order-2 order-md-1">
      <v-text-field
        v-model="searchQuery"
        placeholder="Search by payout ID or payee..."
        variant="outlined"
        clearable
        hide-details
        @update:model-value="handleSearch"
        @keyup.enter="handleSearch"
      >
        <template v-slot:prepend-inner>
          <div class="text-lightText d-flex align-center">
            <SvgSprite name="custom-search" style="width: 16px; height: 16px" />
          </div>
        </template>
      </v-text-field>
    </v-col>
    <v-col cols="12" md="7" class="justify-end d-flex order-1 order-md-2">
      <v-btn color="primary" size="small" :icon="mdiTuneVariant" rounded="sm" variant="tonal" title="Filter" />
      <v-btn
        class="mx-2"
        color="primary"
        size="small"
        rounded="sm"
        variant="tonal"
        :icon="mdiTrayArrowDown"
        title="Download"
      />
    </v-col>
  </v-row>
  <div class="text-left">
    <DtListTabbedUI v-model="activeTab">
      <template #table>
        <DataTable
          :headers="pageConfig.dataTableConfig.headers"
          :items="payoutList"
          :total-items="totalItems"
          :loading="searchLoading"
          :items-per-page="itemsPerPage"
          :search="searchQuery"
          item-value="id"
          search-placeholder="Search payouts..."
          no-data-message="No payouts found. Try adjusting your search criteria."
        >
          <template #item.amount="{ item }">
            <span class="font-weight-medium text-success">{{ item.amount }}</span>
          </template>
          <template #item.status="{ item }">
            <v-chip :color="getStatusColor(item.status)" size="small" variant="tonal">
              {{ item.status }}
            </v-chip>
          </template>
          <template #item.DT_BTNS>
            <v-btn size="small" color="primary" variant="tonal" :icon="mdiCashMultiple" title="View Payout" />
            <v-btn
              size="small"
              color="primary"
              variant="tonal"
              :icon="mdiArrowRight"
              class="ml-2"
              title="View Details"
            />
          </template>
        </DataTable>
      </template>
      <template #list>
        <div v-for="data in payoutList" :key="data.id ?? data.payout_id">
          <ProfileList :config="pageConfig.profileListConfig" :data="data">
            <template #actionBtn>
              <div class="mb-3 text-right">
                <v-btn size="x-small" color="primary" variant="outlined">View Details</v-btn>
              </div>
            </template>
          </ProfileList>
        </div>
      </template>
      <template #card>
        <v-row no-gutters>
          <v-col cols="12" md="4" class="pa-1" v-for="data in payoutList" :key="data.id ?? data.payout_id">
            <ProfileCard :config="pageConfig.profileCardConfig" :data="data">
              <template #actionBtn="{ item }">
                <div class="mb-3 d-flex justify-space-between">
                  <v-chip :color="getStatusColor(item.status)" size="small" variant="tonal">
                    {{ item.status }}
                  </v-chip>
                  <v-btn color="primary" variant="outlined" size="small">View Details</v-btn>
                </div>
              </template>
            </ProfileCard>
          </v-col>
        </v-row>
      </template>
    </DtListTabbedUI>
  </div>
  <v-row class="my-4 px-1" v-if="activeTab !== 'graph'">
    <v-col cols="12" md="6" class="text-caption text-secondary">
      Showing
      <span class="font-weight-bold px-1">
        {{ Math.min((page - 1) * itemsPerPage + 1, totalItems) }} -
        {{ Math.min(page * itemsPerPage, totalItems) }}
      </span>
      of
      <span class="font-weight-bold px-1">{{ totalItems }}</span>
    </v-col>
    <v-col cols="12" md="6" class="justify-center justify-md-end d-flex">
      <v-pagination
        class="dt_table_pagination"
        active-color="primary"
        color="secondary"
        variant="text"
        size="small"
        rounded
        v-model="page"
        :length="totalPages"
        :total-visible="7"
        @update:model-value="searchFunction(searchQuery)"
      />
    </v-col>
  </v-row>
</template>
