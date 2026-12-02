<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { createDebouncedSearch } from '@/utils/api/axios';
import { encrypt } from '@/utils/helpers/crypto';
import { mdiPlus, mdiArrowRight, mdiTrayArrowDown, mdiTuneVariant } from '@mdi/js';

import ProfileCard from '@/components/shared/ProfileCard.vue';
import ProfileList from '@/components/shared/ProfileList.vue';
import DataTable from '@/components/datatable/DataTable.vue';
import DtListTabbedUI from '@/components/datatable/DtListTabbedUI.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import ScheduleFormDialog from '@/components/schedule/ScheduleFormDialog.vue';
import pageConfig from './config/batch_list';
import batchForm from './config/batch_form';
import { listScheduling, type ScheduleRecord } from '@/utils/scheduling/api';

interface BatchRow {
  id: number;
  batch_id: string;
  tutor_name: string;
  tutor_code: string;
  student_count: string;
  subjects: string;
  status: string;
  batch_mode: string;
  batch_hours: string;
  fee: string;
  created: string;
}

const route = useRoute();
const embedded = computed(() => route.meta.embedded === true);

const batchList = ref<BatchRow[]>([]);
const page = ref(1);
const totalPages = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(20);

const searchQuery = ref('');
const searchLoading = ref(false);
const activeTab = ref<string>('table');
const formOpen = ref(false);

function text(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function subjectNames(value: unknown) {
  if (!Array.isArray(value)) return '';
  return value
    .map((row) => {
      if (!row || typeof row !== 'object') return '';
      const item = row as Record<string, unknown>;
      return text(item.subject_name) || text(item.name);
    })
    .filter(Boolean)
    .join(', ');
}

function countOf(details: unknown, ids: unknown) {
  if (Array.isArray(details) && details.length) return details.length;
  if (Array.isArray(ids)) return ids.length;
  return 0;
}

function money(value: unknown) {
  const raw = text(value);
  const amount = Number(raw);
  if (!raw || !Number.isFinite(amount)) return '—';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
}

function createdOn(value: unknown) {
  const raw = text(value);
  const date = new Date(raw);
  if (!raw || Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function statusColor(status: string) {
  const value = status.toLowerCase();
  if (value === 'active' || value === 'ongoing') return 'success';
  if (value === 'on hold' || value === 'pending') return 'warning';
  if (value === 'completed') return 'info';
  if (value === 'cancelled' || value === 'inactive') return 'error';
  return 'secondary';
}

function toRow(record: ScheduleRecord): BatchRow {
  return {
    id: record.id,
    batch_id: text(record.batch_id) || `#${record.id}`,
    tutor_name: text(record.tutor_name) || '—',
    tutor_code: text(record.tutor_code) || '—',
    student_count: String(countOf(record.student_details, record.students)),
    subjects: subjectNames(record.subject_details) || '—',
    status: text(record.batch_status) || '—',
    batch_mode: text(record.batch_mode) || '—',
    batch_hours: text(record.batch_hours) || '0',
    fee: money(record.tuition_fee_per_hour),
    created: createdOn(record.created)
  };
}

const searchFunction = async (query: string, signal?: AbortSignal) => {
  searchLoading.value = true;

  try {
    const response = await listScheduling('batches', {
      search: query,
      page: page.value,
      pageSize: itemsPerPage.value,
      signal
    });

    batchList.value = response.records.map(toRow);
    totalPages.value = response.totalPages;
    totalItems.value = response.total;
  } catch (err: unknown) {
    const name = err && typeof err === 'object' && 'name' in err ? String(err.name) : '';
    if (name !== 'CanceledError' && name !== 'AbortError') {
      console.error('Search error:', err);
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

function openCreate() {
  formOpen.value = true;
}

function onSaved() {
  searchFunction(searchQuery.value?.trim() || '');
}

onMounted(() => {
  searchFunction('');
});
</script>

<template>
  <ComponentTitle v-if="!embedded" :config="pageConfig.pageHeaderConfig" />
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
        <v-btn color="primary" size="small" :icon="mdiTuneVariant" variant="tonal" title="Filter" />
        <v-btn class="mx-2" color="primary" size="small" variant="tonal" :icon="mdiTrayArrowDown" title="Download" />
        <v-tooltip location="top">
          <template #activator="{ props }">
            <v-btn v-bind="props" color="primary" size="small" variant="flat" :icon="mdiPlus" title="Add new batch"
              @click="openCreate" />
          </template>
          <span>Add new batch</span>
        </v-tooltip>
      </slot>
    </v-col>
  </v-row>

  <div class="text-left">
    <DtListTabbedUI v-model="activeTab">
      <template #table>
        <DataTable :headers="pageConfig.dataTableConfig.headers" :items="batchList" :total-items="totalItems"
          navigate="BatchDetails" :loading="searchLoading" :items-per-page="itemsPerPage" :search="searchQuery"
          item-value="id" search-placeholder="Search batches..."
          no-data-message="No batches found. Try adjusting your search or add the first batch.">
          <template #item.tutor_name="{ item }">
            <div class="text-body-2 font-weight-medium">{{ item.tutor_name }}</div>
            <div v-if="item.tutor_code !== '—'" class="text-caption text-medium-emphasis">{{ item.tutor_code }}</div>
          </template>
          <template #item.status="{ item }">
            <v-chip size="small" variant="tonal" :color="statusColor(item.status)">
              {{ item.status }}
            </v-chip>
          </template>
          <template #item.DT_BTNS="{ item }">
            <RouterLink :to="{ name: 'BatchDetails', params: { id: encrypt(item.id) } }"
              style="text-decoration: none; display: inline-block">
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
                <div>
                  <div class="text-subtitle-1 font-weight-medium text-truncate">{{ item.batch_id }}</div>
                  <div class="text-caption text-medium-emphasis">{{ item.tutor_name }}</div>
                </div>
              </template>
              <template #actionBtn="{ item }">
                <div class="mb-3 d-flex justify-end">
                  <v-btn color="primary" variant="outlined" :to="{ name: 'BatchDetails', params: { id: encrypt(item.id) } }">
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

  <v-row v-if="activeTab !== 'graph'" class="my-4 px-1">
    <v-col cols="12" md="6" class="text-caption text-secondary">
      Showing
      <span class="font-weight-bold px-1">
        {{ Math.min((page - 1) * itemsPerPage + 1, totalItems) }} - {{ Math.min(page * itemsPerPage, totalItems) }}
      </span>
      of
      <span class="font-weight-bold px-1">{{ totalItems }}</span>
    </v-col>
    <v-col cols="12" md="6" class="justify-center justify-md-end d-flex">
      <v-pagination class="dt_table_pagination" active-color="primary" color="secondary" variant="text" size="small"
        v-model="page" :length="totalPages" :total-visible="7" @update:model-value="searchFunction(searchQuery)" />
    </v-col>
  </v-row>

  <ScheduleFormDialog v-model="formOpen" :config="batchForm" @saved="onSaved" />
</template>
