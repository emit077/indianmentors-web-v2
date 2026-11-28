<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { mdiDeleteOutline, mdiPencilOutline, mdiPlus, mdiTrayArrowDown, mdiTuneVariant } from '@mdi/js';
import AuthSnackbar from '@/components/shared/AuthSnackbar.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import DataTable from '@/components/datatable/DataTable.vue';
import DtListTabbedUI from '@/components/datatable/DtListTabbedUI.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import ScheduleFormDialog from './schedule/ScheduleFormDialog.vue';
import { scheduleForms } from './schedule/forms';
import { useScheduleList } from './schedule/useScheduleList';
import { sectionLists, type SectionListConfig } from './sectionLists';

const route = useRoute();
const activeTab = ref('table');
const resource = computed(() => {
  const section = String(route.meta.section || '');
  return section in scheduleForms ? scheduleForms[section].resource : null;
});
const config = computed<SectionListConfig>(() => {
  const section = String(route.meta.section || '');
  return sectionLists[section] ?? sectionLists.counsellings;
});
const formConfig = computed(() => scheduleForms[String(route.meta.section || '')] || null);
const pageHeaderConfig = computed(() => ({
  pageTitle: config.value.pageTitle,
  breadcrumbs: [
    { title: 'Home', disabled: false, to: { name: 'Default' } },
    { title: config.value.pageTitle, disabled: true }
  ]
}));

const {
  searchQuery,
  page,
  itemsPerPage,
  items,
  loading,
  totalItems,
  totalPages,
  formOpen,
  editing,
  deleteId,
  deleting,
  visible,
  message,
  type,
  onSearchInput,
  onPage,
  openCreate,
  openEdit,
  askDelete,
  confirmDelete,
  onSaved,
  rangeStart,
  rangeEnd
} = useScheduleList(resource);
</script>

<template>
  <ComponentTitle :config="pageHeaderConfig" />

  <v-row class="mb-4 align-center">
    <v-col cols="8" md="5">
      <v-text-field v-model="searchQuery" :placeholder="config.searchPlaceholder" variant="outlined" clearable
        hide-details @update:model-value="onSearchInput">
        <template #prepend-inner>
          <div class="text-lightText d-flex align-center">
            <SvgSprite name="custom-search" style="width: 16px; height: 16px" />
          </div>
        </template>
      </v-text-field>
    </v-col>
    <v-col cols="4" md="7" class="justify-end d-flex">
      <v-btn color="primary" size="small" :icon="mdiTuneVariant" rounded="sm" variant="tonal" title="Filter" />
      <v-btn class="mx-2" color="primary" size="small" rounded="sm" variant="tonal" :icon="mdiTrayArrowDown"
        title="Download" />
      <v-tooltip location="top">
        <template #activator="{ props }">
          <v-btn v-bind="props" color="primary" size="small" variant="flat" rounded="sm" :icon="mdiPlus"
            :title="config.addLabel" :disabled="!formConfig" @click="openCreate" />
        </template>
        <span>{{ config.addLabel }}</span>
      </v-tooltip>
    </v-col>
  </v-row>

  <DtListTabbedUI v-model="activeTab">
    <template #table>
      <DataTable :headers="config.headers" :items="items" :total-items="totalItems" :loading="loading"
        :items-per-page="itemsPerPage" item-value="id" :search-placeholder="config.searchPlaceholder"
        :no-data-message="config.emptyMessage">
        <template #item.actions="{ item }">
          <div class="d-flex justify-end ga-1">
            <v-btn size="small" variant="text" color="primary" :icon="mdiPencilOutline" aria-label="Edit"
              @click="openEdit(item.id)" />
            <v-btn size="small" variant="text" color="error" :icon="mdiDeleteOutline" aria-label="Delete"
              @click="askDelete(item.id)" />
          </div>
        </template>
      </DataTable>
    </template>
    <template #list>
      <v-card v-if="!items.length && !loading" variant="outlined" rounded="md" class="pa-6 text-center mt-5">
        <div class="text-body-1 text-medium-emphasis">{{ config.emptyMessage }}</div>
      </v-card>
      <v-card v-for="row in items" :key="row.id" variant="outlined" rounded="md" class="pa-4 mt-3">
        <div v-for="header in config.headers.filter((column) => column.key !== 'actions')" :key="header.key"
          class="d-flex justify-space-between ga-3 py-1">
          <span class="text-body-2 text-medium-emphasis">{{ header.title }}</span>
          <span class="text-body-2 text-right">{{ row[header.key] || '—' }}</span>
        </div>
        <div class="d-flex justify-end ga-2 mt-2">
          <v-btn size="small" variant="text" color="primary" class="text-none" @click="openEdit(row.id)">Edit</v-btn>
          <v-btn size="small" variant="text" color="error" class="text-none" @click="askDelete(row.id)">Delete</v-btn>
        </div>
      </v-card>
    </template>
    <template #card>
      <v-row v-if="items.length">
        <v-col v-for="row in items" :key="row.id" cols="12" md="6" lg="4">
          <v-card variant="outlined" rounded="md" class="pa-4 h-100">
            <div class="text-subtitle-1 font-weight-medium mb-2">{{ row.reference || row.name || row.student }}</div>
            <div v-for="header in config.headers.filter((column) => column.key !== 'actions' && column.key !== 'reference')"
              :key="header.key" class="d-flex justify-space-between ga-3 py-1">
              <span class="text-caption text-medium-emphasis">{{ header.title }}</span>
              <span class="text-body-2 text-right">{{ row[header.key] || '—' }}</span>
            </div>
            <div class="d-flex justify-end ga-2 mt-2">
              <v-btn size="small" variant="text" color="primary" class="text-none" @click="openEdit(row.id)">Edit</v-btn>
              <v-btn size="small" variant="text" color="error" class="text-none" @click="askDelete(row.id)">Delete</v-btn>
            </div>
          </v-card>
        </v-col>
      </v-row>
      <v-card v-else-if="!loading" variant="outlined" rounded="md" class="pa-6 text-center mt-5">
        <div class="text-body-1 text-medium-emphasis">{{ config.emptyMessage }}</div>
      </v-card>
    </template>
  </DtListTabbedUI>

  <v-row class="my-4 px-1">
    <v-col cols="12" md="6" class="text-caption text-secondary">
      Showing
      <span class="font-weight-bold px-1">{{ rangeStart() }} - {{ rangeEnd() }}</span>
      of
      <span class="font-weight-bold px-1">{{ totalItems }}</span>
    </v-col>
    <v-col cols="12" md="6" class="justify-center justify-md-end d-flex">
      <v-pagination class="dt_table_pagination" active-color="primary" color="secondary" variant="text" size="small"
        rounded :model-value="page" :length="totalPages" :total-visible="7" @update:model-value="onPage" />
    </v-col>
  </v-row>

  <ScheduleFormDialog v-model="formOpen" :config="formConfig" :record="editing" @saved="onSaved" />

  <v-dialog :model-value="Boolean(deleteId)" max-width="420" @update:model-value="deleteId = $event ? deleteId : null">
    <v-card rounded="md">
      <v-card-title class="text-h6 pa-4">Delete this record?</v-card-title>
      <v-card-text class="text-body-2">This removes it from the schedule.</v-card-text>
      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="text" class="text-none" :disabled="deleting" @click="deleteId = null">Cancel</v-btn>
        <v-btn color="error" class="text-none" :loading="deleting" @click="confirmDelete">Delete</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
  <AuthSnackbar v-model="visible" :message="message" :type="type" />
</template>
