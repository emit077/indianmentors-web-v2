<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { createDebouncedSearch, api } from '@/utils/api/axios';
import CommonHelpers from '@/utils/helpers/helper-functions';
import { encrypt } from '@/utils/helpers/crypto';
import { mdiTuneVariant, mdiTrayArrowDown, mdiTrendingUp, mdiCheckDecagram, mdiTranslate, mdiMapMarker, mdiStar, mdiNotebookOutline } from '@mdi/js';

const mobileScreen = CommonHelpers.isMobile();

import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import pageConfig from './config/tutor_list';
import female from '@/assets/images/gender/female.png';

const studentList = ref<any[]>([]);
const page = ref(1);
const totalPages = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(20);
const searchQuery = ref('');
const searchLoading = ref(false);

const searchFunction = async (query: string, signal?: AbortSignal) => {
  searchLoading.value = true;
  try {
    const response = await api.get<any>(pageConfig.API_URL, {
      params: { q: query, page: page.value },
      signal
    });
    studentList.value = response.students;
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

const debouncedSearch = createDebouncedSearch(searchFunction, 300);

const handleSearch = async () => {
  const query = searchQuery.value?.trim() || '';
  if (query.length > 0) {
    await debouncedSearch(query);
  } else {
    await searchFunction('');
  }
};

onMounted(async () => {
  searchFunction('');
});
</script>

<template>
  <ComponentTitle :config="pageConfig.pageHeaderConfig" />
  <!-- Search and Filter Section -->
  <v-row class="mb-4">
    <v-col cols="12" md="5" class="order-2 order-md-1">
      <v-text-field v-model="searchQuery" :placeholder="pageConfig.SEARCH_LABEL" variant="outlined" clearable
        hide-details @update:model-value="handleSearch" @keyup.enter="handleSearch">
        <template v-slot:prepend-inner>
          <div class="text-lightText d-flex align-center">
            <SvgSprite name="custom-search" style="width: 16px; height: 16px" />
          </div>
        </template>
      </v-text-field>
    </v-col>
    <v-col cols="12" md="7" class="justify-end d-flex order-1 order-md-2">
      <slot name="tableController">
        <v-btn class="" color="primary" size="small" :icon="mdiTuneVariant" rounded="sm" variant="tonal" title="Filter">
        </v-btn>
        <v-btn class="mx-2" color="primary" size="small" rounded="sm" variant="tonal" :icon="mdiTrayArrowDown"
          title="Download"> </v-btn>
      </slot>
    </v-col>
  </v-row>
  <!-- Search and Filter Section Ends -->
  <!-- Button Group Section -->
  <div class="text-left">
    <!-- Card Section -->
    <v-row no-gutters>
      <v-col cols="12" md="2" lg="4" class="pa-1" v-for="data in studentList" :key="data.user_table_id">
        <v-card rounded="md" class="mb-4 v-card--variant-outlined position-relative " variant="flat" color="">
          <v-sheet class="pa-4 text-center rounded-md position-relative overflow-hidden "
            style="border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important">
            <div class="d-flex align-center">
              <div class="position-relative mr-3" style="z-index: 1">
                <v-progress-circular model-value="80" :rotate="-200" :size="mobileScreen ? 90 : 90" :width="5"
                  color="primary">
                  <v-avatar :size="mobileScreen ? 80 : 80" class="border-lg bg-white">
                    <v-img :src="female" :alt="'female'" cover />
                  </v-avatar>
                </v-progress-circular>
              </div>
              <div style="position: relative; z-index: 1" class="text-center">
                <div class="d-flex align-center mb-2">
                  <h3 class="text-h5 font-weight-semibold  text-truncate">
                    {{ data.full_name || '' }}
                  </h3>
                  <v-icon class="ml-1 text-success" :icon="mdiCheckDecagram" size="22" />
                </div>
                <!-- address section -->
                <div class="d-flex align-center mb-2 ">
                  <v-icon size="16" color="" class="mr-1" :icon="mdiMapMarker"></v-icon>
                  <div class="text-body-2 text-truncate">
                    Raipur, Chhattisgarh,India
                  </div>
                </div>
                <!-- rating section -->
                <div class="d-flex align-center justify-space-between  mb-2 text-left">
                  <span class="mx-1 font-weight-bold  text-body-1">
                    <v-icon size="16" color="warning" class="warning" :icon="mdiStar"
                      style="margin-bottom: 2px;"></v-icon>
                    4.5 <br>
                    <span class="text-caption text-medium-emphasis ">
                      (14k Reviews)
                    </span>
                  </span>
                  <span class="mx-1 font-weight-bold  text-body-1">
                    10 Yrs<br>
                    <span class="text-caption text-medium-emphasis ">
                      Experience
                    </span>
                  </span>
                </div>

              </div>
            </div>
          </v-sheet>

          <v-card-text class="py-2">
            <div class="d-flex  mb-2 align-center ">
              <v-icon size="small" color="" class="mr-1 " :icon="mdiNotebookOutline"></v-icon>
              <div class="text-body-2 text-truncate">
                Mathematics, Science, Social Studies, English, Hindi, Tamil
              </div>
            </div>
            <!--  -->
            <div class="d-flex align-center ">
              <v-icon size="small" color="" class="mr-1" :icon="mdiTranslate"></v-icon>
              <div class="text-body-2 text-truncate">
                Hindi(Native), English(Fluent), Tamil(Fluent)
              </div>
            </div>
            <!--  -->
            <div class="text-body-2 text-medium-emphasis font-weight-medium text-truncate-3 my-3">Math Tutor |9 years of
              experience |
              Engineer | GCSE(edxcel,AQA) | IGCSE | Calculus | Algebra | AP Calculus | Trigonometry | Keystage|
              O/A-levels
              Engineer | GCSE(edxcel,AQA) | IGCSE | Calculus | Algebra | AP Calculus | Trigonometry | Keystage|
              O/A-levels
            </div>

            <v-row no-gutters class="mb-3">
              <v-col cols="6" md="6" class="">
                <h6 class="text-h3">₹<span class="font-poppins">1000</span>
                  <span class="text-caption text-medium-emphasis"> /hour</span>
                </h6>
              </v-col>
              <v-col cols="6" md="6" class="text-right">
                <v-chip class="font-weight-bold" color="success" variant="text" size="small">
                  <v-icon class="mr-1" :icon="mdiTrendingUp"></v-icon>
                  Popular Tutor
                </v-chip>
              </v-col>
            </v-row>
          </v-card-text>

          <v-card-actions class="">
            <RouterLink class="w-100" :to="{ name: 'BrowseTutorsProfile', params: { id: encrypt(data.id) } }"
              style="text-decoration: none; display: inline-block">
              <v-btn color="primary" variant="outlined" block>Know More</v-btn>
            </RouterLink>

          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </div>
  <!-- Pagination Section -->
  <v-row class="my-4 px-1">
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
</template>

