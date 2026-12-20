<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { createDebouncedSearch, api } from '@/utils/axios';
import { encrypt } from '@/utils/crypto';
import { mdiPlus, mdiArrowRight, mdiTrayArrowDown, mdiTuneVariant, mdiDotsVertical } from '@mdi/js';

import ProfileCard from '@/components/shared/ProfileCard.vue';
import ProfileList from '@/components/shared/ProfileList.vue';
import DataTable from '@/components/datatable/DataTable.vue';
import DtListTabbedUI from '@/components/datatable/DtListTabbedUI.vue';
import DtProfile from '@/components/datatable/DtProfile.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import ScheduleFormDialog from '@/components/schedule/ScheduleFormDialog.vue';
import pageConfig from './config/batch_list';
import batchForm from './config/batch_form';
import URLS from '@/constants/urls';


const route = useRoute();

/** Hide the page title when this list is embedded in another screen. */
const embedded = computed(() => route.meta.embedded === true);

const batchList = ref<any[]>([]);
const page = ref(1);
const totalPages = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(20);
const selectedItems = ref<any[]>([]);

const searchQuery = ref('');
const searchLoading = ref(false);
/** Table, list, or card. The tab component switches phones to cards. */
const activeTab = ref<string>('table');
const formOpen = ref(false);

//  api call to get the batch list with pagination and search
const searchFunction = async (query: string, signal?: AbortSignal) => {
  searchLoading.value = true;

  try {
    const response = await api.get<any>(URLS.BATCH_LIST, {
      params: {
        search: query,
        page: page.value,
        page_size: itemsPerPage.value,
        include_total: true,
      },
      signal
    });

    const rows = Array.isArray(response.batches) ? response.batches : [];
    batchList.value = rows;
    totalPages.value = response.total_pages || 1;
    totalItems.value = response.total ?? rows.length;
  } catch (err: any) {
    if (err.name !== 'CanceledError' && err.name !== 'AbortError') {
      console.error('Search error:', err);
    }
  } finally {
    searchLoading.value = false;
  }
};


/** Wait until typing pauses so each keystroke does not hit the API. */
const debouncedSearch = createDebouncedSearch(searchFunction, 300);

/** Start again at page 1. An empty query loads the full list immediately. */
const handleSearch = async () => {
  page.value = 1;
  const query = searchQuery.value?.trim() || '';
  if (query.length > 0) {
    await debouncedSearch(query);
  } else {
    await searchFunction('');
  }
};

/** Keep the selected page and reload that slice of the current search. */
function updatePage(value: number) {
  page.value = value;
  void searchFunction(searchQuery.value?.trim() || '');
}

function openCreate() {
  formOpen.value = true;
}

/** Reload the current search so a newly saved batch appears in the list. */
function onSaved() {
  void searchFunction(searchQuery.value?.trim() || '');
}

// 
function onSelected(items: any[]) {
  selectedItems.value = items;
}

onMounted(() => {
  searchFunction('');
});
</script>

<template>
  <ComponentTitle v-if="!embedded" :config="pageConfig.pageHeaderConfig" />

  <!-- Search resets the page. Filter, download, and add stay on the right. -->
  <v-row class="mb-4 align-center">
    <v-col cols="8" md="5" class="order-md-1">
      <v-text-field v-model="searchQuery" placeholder="Search batches..." variant="outlined" clearable hide-details
        @update:model-value="handleSearch" @keyup.enter="handleSearch">
        <template #prepend-inner>
          <div class="text-lightText d-flex align-center">
            <SvgSprite name="custom-search" style="width: 16px; height: 16px" />
          </div>
        </template>
      </v-text-field>
    </v-col>
    <v-col cols="4" md="7" class="justify-end d-flex order-md-2">
      <slot name="tableController">

        <v-tooltip location="top">
          <template #activator="{ props }">
            <v-btn class="mx-1" v-bind="props" color="primary" size="small" variant="flat" :icon="mdiPlus"
              title="Add new batch" @click="openCreate" />
          </template>
          <span>Add new batch</span>
        </v-tooltip>
        <v-btn class="mx-1" color="primary" size="small" :icon="mdiTuneVariant" variant="tonal" title="Filter" />
        <v-btn class="mx-1" color="primary" size="small" variant="tonal" :icon="mdiTrayArrowDown" title="Download" />
        <v-btn class="mx-1" color="primary" size="small" variant="tonal" :icon="mdiDotsVertical" title="Download" />
      </slot>
    </v-col>
  </v-row>

  <!-- Same batch rows in table, list, and card. Paging stays on the table. -->
  <div class="text-left">
    <DtListTabbedUI v-model="activeTab">
      <template #table>
        <DataTable :headers="pageConfig.dataTableConfig.headers" :items="batchList" :total-items="totalItems"
          navigate="BatchDetails" :loading="searchLoading" :items-per-page="itemsPerPage" :search="searchQuery"
          :page="page" :total-pages="totalPages" :show-select="true" :item-value="'id'" :selected-items="selectedItems"
          @select="onSelected" search-placeholder="Search batches..."
          no-data-message="No batches found. Try adjusting your search or add the first batch."
          @update:page="updatePage">
          <!-- Split the id so a long code stays inside the column. -->
          <template #item.batch_id="{ item }">
            <RouterLink class="text-primary name-link text-decoration-none d-inline-block"
              :to="{ name: 'BatchDetails', params: { id: encrypt(item.id) } }">
              <div class="text-subtitle-1 font-weight-medium text-truncate">#{{ item.batch_id.slice(0, 7) }}</div>
              <div class="text-subtitle-1 font-weight-medium text-truncate">{{ item.batch_id.slice(7, 15) }}</div>
            </RouterLink>
          </template>
          <!-- Counsellor and coordinator share this cell. -->
          <template #item.academic_counsellor="{ item }">
            <DtProfile v-if="item.academic_counsellor" :profile-data="item.academic_counsellor"
              :subtitle="item.academic_counsellor?.account_type" :show-navigation="true" :navigation-param="item.id"
              :avatar-size="40" :show-subtitle="true" />
            <DtProfile v-if="item.academic_coordinator" :profile-data="item.academic_coordinator"
              :subtitle="item.academic_coordinator?.account_type" :show-navigation="true" :navigation-param="item.id"
              :avatar-size="40" :show-subtitle="true" class="mt-2" />
          </template>
          <!-- Shown for the student account, whose config includes an actions column. -->
          <template #item.DT_BTNS="{ item }">
            <RouterLink class="text-decoration-none d-inline-block"
              :to="{ name: 'BatchDetails', params: { id: encrypt(item.id) } }">
              <v-btn size="small" color="primary" variant="tonal" :icon="mdiArrowRight" title="View batch" />
            </RouterLink>
          </template>
        </DataTable>
      </template>

      <template #list>
        <div v-for="data in batchList" :key="data.id">
          <ProfileList :config="pageConfig.profileListConfig" :data="data">
            <template #batchIdentity="{ item }">
              <div class="text-subtitle-1 font-weight-medium text-truncate">{{ item.batch_id }}</div>
              <div class="text-caption text-medium-emphasis">{{ item.tutor_name }}</div>
            </template>
            <template #actionBtn="{ item }">
              <div class="mb-3 text-right">
                <v-btn color="primary" variant="outlined"
                  :to="{ name: 'BatchDetails', params: { id: encrypt(item.id) } }">
                  View batch
                </v-btn>
              </div>
            </template>
          </ProfileList>
        </div>
      </template>

      <template #card>
        <v-row no-gutters>
          <v-col v-for="data in batchList" :key="data.id" cols="12" md="4" class="pa-1">
            <ProfileCard :config="pageConfig.profileCardConfig" :data="data">
              <template #batchIdentity="{ item }">
                <div class="text-subtitle-1 font-weight-medium text-truncate">{{ item.batch_id }}</div>
                <div class="text-caption text-medium-emphasis">{{ item.tutor_name }}</div>
              </template>
              <template #actionBtn="{ item }">
                <div class="mb-3 d-flex justify-end">
                  <v-btn color="primary" variant="outlined"
                    :to="{ name: 'BatchDetails', params: { id: encrypt(item.id) } }">
                    View batch
                  </v-btn>
                </div>
              </template>
            </ProfileCard>
          </v-col>
        </v-row>
      </template>
    </DtListTabbedUI>
  </div>

  <ScheduleFormDialog v-model="formOpen" :config="batchForm" @saved="onSaved" />
</template>
