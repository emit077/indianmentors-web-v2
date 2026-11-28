<script setup lang="ts">
import { ref } from 'vue';
import { mdiTrayArrowDown, mdiTuneVariant } from '@mdi/js';
import DataTable from '@/components/datatable/DataTable.vue';
import DtListTabbedUI from '@/components/datatable/DtListTabbedUI.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const searchQuery = ref('');
const activeTab = ref('table');
const headers = [
  { title: 'Name', key: 'full_name', minWidth: '140px', sortable: false },
  { title: 'Mobile', key: 'mobile', sortable: false },
  { title: 'City', key: 'city', sortable: false },
  { title: 'Signup date', key: 'signup_date', sortable: false }
];
</script>

<template>
  <v-row class="mb-4 align-center">
    <v-col cols="8" md="5">
      <v-text-field v-model="searchQuery" placeholder="Search unidentified leads..." variant="outlined" clearable
        hide-details>
        <template #prepend-inner>
          <div class="text-lightText d-flex align-center">
            <SvgSprite name="custom-search" style="width: 16px; height: 16px" />
          </div>
        </template>
      </v-text-field>
    </v-col>
    <v-col cols="4" md="7" class="justify-end d-flex">
      <v-btn color="primary" size="small" :icon="mdiTuneVariant" rounded="sm" variant="tonal" title="Filter" />
      <v-btn class="ms-2" color="primary" size="small" rounded="sm" variant="tonal" :icon="mdiTrayArrowDown"
        title="Download" />
    </v-col>
  </v-row>

  <DtListTabbedUI v-model="activeTab">
    <template #table>
      <DataTable :headers="headers" :items="[]" :total-items="0" :items-per-page="20" :search="searchQuery"
        item-value="id" search-placeholder="Search unidentified leads..."
        no-data-message="No unidentified leads yet." />
    </template>
    <template #list>
      <v-card variant="outlined" rounded="md" class="pa-6 text-center">
        <div class="text-body-1 text-medium-emphasis">No unidentified leads yet.</div>
      </v-card>
    </template>
    <template #card>
      <v-card variant="outlined" rounded="md" class="pa-6 text-center">
        <div class="text-body-1 text-medium-emphasis">No unidentified leads yet.</div>
      </v-card>
    </template>
  </DtListTabbedUI>
</template>
