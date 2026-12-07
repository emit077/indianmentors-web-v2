<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { createDebouncedSearch, api } from '@/utils/api/axios';
import CommonHelpers from '@/utils/helpers/helper-functions';
import { encrypt } from '@/utils/helpers/crypto';
import { mdiPlus, mdiPhone, mdiArrowRight, mdiTrayArrowDown, mdiTuneVariant } from '@mdi/js';

import FilterDrawer from '@/components/filter/FilterDrawer.vue';
import { activeFilterCount, emptyFilters, filterQueryParams, STUDENT_FILTERS, type FilterValues } from '@/components/filter/filters';
import URLS from '@/utils/urls';
import ProfileCard from '@/components/shared/ProfileCard.vue';
import ProfileList from '@/components/shared/ProfileList.vue';
import DataTable from '@/components/datatable/DataTable.vue';
import DtListTabbedUI from '@/components/datatable/DtListTabbedUI.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import pageConfig from './config/student_list';


// Router setup
const route = useRoute();
const router = useRouter();
const embedded = computed(() => route.meta.embedded === true);

// Student data
const studentList = ref<any[]>([]);
const page = ref(1);
const totalPages = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(20);

// Search setup
const searchQuery = ref('');
const filterOpen = ref(false);
const filters = ref<FilterValues>(emptyFilters());
const searchLoading = ref(false);
const activeTab = ref<string>('table');
// Create search function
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
      signal // Pass signal to cancel previous requests
    });

    const rows = Array.isArray(response.students) ? response.students : [];
    studentList.value = rows.map((student: any) => ({
      ...student,
      email: student.email || student.user?.email || ''
    }));
    totalPages.value = response.total_pages;
    totalItems.value = response.total;
  } catch (err: any) {
    // Ignore cancellation errors
    if (err.name !== 'CanceledError' && err.name !== 'AbortError') {
      console.error('Search error:', err);
    }
  } finally {
    searchLoading.value = false;
  }
};
// Create debounced search (300ms delay)
const debouncedSearch = createDebouncedSearch(searchFunction, 300);

// Handle search input - call debounced function directly (better than watch)
const handleSearch = async () => {
  page.value = 1;
  const query = searchQuery.value?.trim() || '';
  if (query.length > 0) {
    await debouncedSearch(query);
  } else {
    // If search is cleared, fetch all students
    await searchFunction('');
  }
};

onMounted(async () => {
  searchFunction('');
});

watch(filters, () => {
  page.value = 1;
  void searchFunction(searchQuery.value?.trim() || '');
});

function classAndBoard(item: { class_name?: string; board?: string }) {
  return [item.class_name, item.board].filter(Boolean).join(' - ');
}
</script>

<template>
  <ComponentTitle v-if="!embedded" :config="pageConfig.pageHeaderConfig" />
  <!-- Search and Filter Section -->
  <v-row class="mb-4 align-center">
    <v-col cols="8" md="5" class=" order-md-1">
      <v-text-field v-model="searchQuery" placeholder="Search students..." variant="outlined" clearable hide-details
        @update:model-value="handleSearch" @keyup.enter="handleSearch">
        <template v-slot:prepend-inner>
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
          <v-btn color="primary" size="small" :icon="mdiTuneVariant" rounded="sm" variant="tonal" title="Filter"
            aria-label="Filter students" @click="filterOpen = true" />
        </v-badge>
        <v-btn class="mx-2" color="primary" size="small" rounded="sm" variant="tonal" :icon="mdiTrayArrowDown"
          title="Download"> </v-btn>
        <v-tooltip location="top" color="red">
          <template v-slot:activator="{ props }">
            <v-btn v-bind="props" color="primary" size="small" variant="flat" rounded="sm" :icon="mdiPlus"
              @click="router.push('/student/add')" title="Add New Student">
            </v-btn>
          </template>
          <span>Add New Student</span>
        </v-tooltip>
      </slot>
    </v-col>
  </v-row>
  <!-- Search and Filter Section Ends -->
  <!-- Button Group Section -->
  <div class="text-left">
    <DtListTabbedUI v-model="activeTab">
      <!-- Table Section -->
      <template #table>
        <DataTable :headers="pageConfig.dataTableConfig.headers" :items="studentList" :total-items="totalItems"
          navigate="StudentProfile" :loading="searchLoading" :items-per-page="itemsPerPage" :search="searchQuery"
          item-value="id" search-placeholder="Search students..."
          no-data-message="No students found. Try adjusting your search criteria or add your first student.">
          <template #item.class_name="{ item }">
            <div>
              <span class="text-body-2 font-weight-medium">{{ classAndBoard(item) }}</span>
            </div>
          </template>
          <!-- Action Buttons -->
          <template #item.DT_BTNS="{ item }">
            <div>
              <v-btn size="small" color="primary" variant="tonal" :icon="mdiPhone" title="Call"
                @click="CommonHelpers.launchDialpad(item.mobile)"></v-btn>
              <RouterLink class="ml-2" :to="{ name: 'StudentProfile', params: { id: encrypt(item.id) } }"
                style="text-decoration: none; display: inline-block">
                <v-btn size="small" color="primary" variant="tonal" :icon="mdiArrowRight" title="View Profile"></v-btn>
              </RouterLink>
            </div>
          </template>
          <!-- Action Buttons Ends -->
        </DataTable>
      </template>
      <!-- List Section -->
      <template #list>
        <div v-for="data in studentList" :key="data.id">
          <ProfileList :config="pageConfig.profileListConfig" :data="data">
            <template #actionBtn="{ item, con }">
              <div class="mb-3 text-right">
                <v-btn width="x-small" color="primary" variant="outlined"
                  :to="{ name: 'StudentProfile', params: { id: encrypt(item.id) } }">
                  visit Profile
                </v-btn>
              </div>
            </template>
          </ProfileList>
        </div>
      </template>
      <!-- Card Section -->
      <template #card>
        <v-row no-gutters>
          <v-col cols="12" md="4" class="pa-1" v-for="data in studentList" :key="data.id">
            <ProfileCard :config="pageConfig.profileCardConfig" :data="data">
              <template #classAndBoard="{ item, con }">
                <div class="">
                  <div class="text-caption text-medium-emphasis mb-1">Class & board</div>
                  <div class="text-subtitle-2 text-truncate">{{ classAndBoard(item) }}</div>
                </div>
              </template>

              <template #actionBtn="{ item, con }">
                <div class="mb-3 d-flex justify-space-between">
                  <v-btn color="primary" variant="outlined" width="48%"
                    @click="CommonHelpers.launchDialpad(item.mobile)"> Call</v-btn>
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
      <!-- Button Group Section Ends -->
    </DtListTabbedUI>
  </div>
  <!-- Pagination Section (hidden for graph tab) -->
  <v-row class="my-4 px-1" v-if="activeTab !== 'graph'">
    <v-col cols="12" md="6" class="text-caption text-secondary">
      Showing
      <span class="font-weight-bold px-1">
        {{ Math.min((page - 1) * itemsPerPage + 1, totalItems) }} - {{ Math.min(page * itemsPerPage, totalItems) }}
      </span>
      of
      <span class="font-weight-bold px-1"> {{ totalItems }} </span>
    </v-col>
    <v-col cols="12" md="6" class="justify-center justify-md-end d-flex">
      <v-pagination class="dt_table_pagination" active-color="primary" color="secondary" variant="text" size="small"
        rounded v-model="page" :length="totalPages" :total-visible="7"
        @update:model-value="searchFunction(searchQuery)"></v-pagination></v-col>
  </v-row>
  <FilterDrawer v-model="filterOpen" v-model:filters="filters" :enabled="STUDENT_FILTERS" />
</template>
