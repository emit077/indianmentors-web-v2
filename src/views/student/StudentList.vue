<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { createDebouncedSearch, api } from '@/utils/axios';
import CommonHelpers from '@/utils/helper-functions';
import { encrypt } from '@/utils/crypto';
import { mdiPlus, mdiPhone, mdiArrowRight, mdiTrayArrowDown, mdiTuneVariant } from '@mdi/js';

import FilterDrawer from '@/components/filter/FilterDrawer.vue';
import { activeFilterCount, emptyFilters, filterQueryParams, STUDENT_FILTERS, type FilterValues } from '@/components/filter/filters';
import URLS from '@/constants/urls';
import ProfileCard from '@/components/shared/ProfileCard.vue';
import ProfileList from '@/components/shared/ProfileList.vue';
import DataTable from '@/components/datatable/DataTable.vue';
import DtListTabbedUI from '@/components/datatable/DtListTabbedUI.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import pageConfig from './config/student_list';

const route = useRoute();
const router = useRouter();

/** Hide the page title when this list is embedded in another screen. */
const embedded = computed(() => route.meta.embedded === true);

const studentList = ref<any[]>([]);
const page = ref(1);
const totalPages = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(20);

const searchQuery = ref('');
const filterOpen = ref(false);
const filters = ref<FilterValues>(emptyFilters());
const searchLoading = ref(false);
/** Table, list, or card. The tab component switches phones to cards. */
const activeTab = ref<string>('table');

/** Load the current page. `signal` lets a newer search cancel this request. */
const searchFunction = async (query: string, signal?: AbortSignal) => {
  searchLoading.value = true;

  try {
    const response = await api.get<any>(URLS.STUDENT_LIST, {
      params: {
        search: query,
        page: page.value,
        page_size: itemsPerPage.value,
        include_total: true,
        ...filterQueryParams(filters.value, STUDENT_FILTERS)
      },
      signal
    });

    const rows = Array.isArray(response.students) ? response.students : [];
    studentList.value = rows.map((student: any) => ({
      ...student,
      email: student.email || student.user?.email || ''
    }));
    totalPages.value = response.total_pages;
    totalItems.value = response.total;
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
const updatePage = (value: number) => {
  page.value = value;
  void searchFunction(searchQuery.value?.trim() || '');
};

onMounted(() => {
  searchFunction('');
});

/** Filters change the result set, so return to the first page. */
watch(filters, () => {
  page.value = 1;
  void searchFunction(searchQuery.value?.trim() || '');
});

/** Class and board share one column, for example "10 - CBSE". */
function classAndBoard(item: { class_name?: string; board?: string }) {
  return [item.class_name, item.board].filter(Boolean).join(' - ');
}
</script>

<template>
  <ComponentTitle v-if="!embedded" :config="pageConfig.pageHeaderConfig" />

  <!-- Search resets the page. Filter, download, and add stay on the right. -->
  <v-row class="mb-4 align-center">
    <v-col cols="8" md="5" class="order-md-1">
      <v-text-field v-model="searchQuery" placeholder="Search students..." variant="outlined" clearable hide-details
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
        <v-badge :model-value="activeFilterCount(filters, STUDENT_FILTERS) > 0"
          :content="activeFilterCount(filters, STUDENT_FILTERS)" color="primary">
          <v-btn color="primary" size="small" :icon="mdiTuneVariant" variant="tonal" title="Filter"
            aria-label="Filter students" @click="filterOpen = true" />
        </v-badge>
        <v-btn class="mx-2" color="primary" size="small" variant="tonal" :icon="mdiTrayArrowDown" title="Download" />
        <v-tooltip location="top">
          <template #activator="{ props }">
            <v-btn v-bind="props" color="primary" size="small" variant="flat" :icon="mdiPlus" title="Add New Student"
              @click="router.push('/student/add')" />
          </template>
          <span>Add New Student</span>
        </v-tooltip>
      </slot>
    </v-col>
  </v-row>

  <!-- Same student rows in table, list, and card. Paging stays on the table. -->
  <div class="text-left">
    <DtListTabbedUI v-model="activeTab">
      <template #table>
        <DataTable :headers="pageConfig.dataTableConfig.headers" :items="studentList" :total-items="totalItems"
          navigate="StudentProfile" :loading="searchLoading" :items-per-page="itemsPerPage" :search="searchQuery"
          :page="page" :total-pages="totalPages" item-value="id" search-placeholder="Search students..."
          no-data-message="No students found. Try adjusting your search criteria or add your first student."
          @update:page="updatePage">
          <template #item.class_name="{ item }">
            <span class="text-body-2 font-weight-medium">{{ classAndBoard(item) }}</span>
          </template>
          <template #item.DT_BTNS="{ item }">
            <v-btn size="small" color="primary" variant="tonal" :icon="mdiPhone" title="Call"
              @click="CommonHelpers.launchDialpad(item.mobile)" />
            <RouterLink class="ml-2 text-decoration-none"
              :to="{ name: 'StudentProfile', params: { id: encrypt(item.id) } }">
              <v-btn size="small" color="primary" variant="tonal" :icon="mdiArrowRight" title="View Profile" />
            </RouterLink>
          </template>
        </DataTable>
      </template>

      <template #list>
        <div v-for="data in studentList" :key="data.id">
          <ProfileList :config="pageConfig.profileListConfig" :data="data">
            <template #actionBtn="{ item }">
              <div class="mb-3 text-right">
                <v-btn color="primary" variant="outlined"
                  :to="{ name: 'StudentProfile', params: { id: encrypt(item.id) } }">
                  visit Profile
                </v-btn>
              </div>
            </template>
          </ProfileList>
        </div>
      </template>

      <template #card>
        <v-row no-gutters>
          <v-col v-for="data in studentList" :key="data.id" cols="12" md="4" class="pa-1">
            <ProfileCard :config="pageConfig.profileCardConfig" :data="data">
              <template #classAndBoard="{ item }">
                <div class="text-caption text-medium-emphasis mb-1">Class & board</div>
                <div class="text-subtitle-2 text-truncate">{{ classAndBoard(item) }}</div>
              </template>
              <template #actionBtn="{ item }">
                <div class="mb-3 d-flex justify-space-between">
                  <v-btn color="primary" variant="outlined" width="48%"
                    @click="CommonHelpers.launchDialpad(item.mobile)">Call</v-btn>
                  <v-btn color="primary" variant="outlined" width="48%"
                    :to="{ name: 'StudentProfile', params: { id: encrypt(item.id) } }">
                    visit Profile
                  </v-btn>
                </div>
              </template>
            </ProfileCard>
          </v-col>
        </v-row>
      </template>
    </DtListTabbedUI>
  </div>

  <FilterDrawer v-model="filterOpen" v-model:filters="filters" :enabled="STUDENT_FILTERS" />
</template>
