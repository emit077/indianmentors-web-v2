<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { mdiArrowRight, mdiDeleteOutline, mdiPencilOutline, mdiPlus, mdiTrayArrowDown, mdiTuneVariant } from '@mdi/js';
import { encrypt } from '@/utils/crypto';
import AuthSnackbar from '@/components/shared/AuthSnackbar.vue';
import ConfirmationDialog from '@/components/dialog/ConfirmationDialog.vue';
import ProfileCard from '@/components/shared/ProfileCard.vue';
import ProfileList from '@/components/shared/ProfileList.vue';
import DataTable from '@/components/datatable/DataTable.vue';
import DtListTabbedUI from '@/components/datatable/DtListTabbedUI.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import ScheduleFormDialog from '@/components/schedule/ScheduleFormDialog.vue';
import { useScheduleList } from '@/composables/useScheduleList';
import { createdLabel, fieldOrDash, fieldText, scheduleLabel } from '@/utils/scheduling/display';
import { statusColor } from '@/utils/scheduling/details';
import type { ScheduleRecord } from '@/utils/scheduling/api';
import pageConfig from './config/virtual_interaction_list';
import formConfig from './config/virtual_interaction_form';

interface InteractionRow {
  id: number;
  reference: string;
  student_name: string;
  student_code: string;
  teacher_name: string;
  schedule: string;
  topics: string;
  recruiter: string;
  status: string;
  created: string;
}

const route = useRoute();
const embedded = computed(() => route.meta.embedded === true);
const activeTab = ref('table');
const resource = computed(() => formConfig.resource);

const {
  searchQuery,
  page,
  itemsPerPage,
  items,
  records,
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
  onSaved
} = useScheduleList(resource);

function toRow(record: ScheduleRecord): InteractionRow {
  return {
    id: record.id,
    reference: fieldText(record.reference_code) || `#${record.id}`,
    student_name: fieldOrDash(record.student_name),
    student_code: fieldOrDash(record.student_code),
    teacher_name: fieldOrDash(record.teacher_name),
    schedule: scheduleLabel(record.interaction_date, record.interaction_time),
    topics: fieldOrDash(record.subject_topics),
    recruiter: fieldOrDash(record.recruiter_name),
    status: fieldOrDash(record.status),
    created: createdLabel(record.created)
  };
}

const rows = computed(() =>
  items.value.map((item) => toRow(records.value[item.id] ?? { id: item.id, reference_code: item.reference, student_name: item.student, teacher_name: item.teacher, status: item.status }))
);

function detailTo(id: number) {
  return { name: 'VirtualInteractionDetails', params: { id: encrypt(id) } };
}
</script>

<template>
  <ComponentTitle v-if="!embedded" :config="pageConfig.pageHeaderConfig" />
  <v-row class="mb-4 align-center">
    <v-col cols="8" md="5" class="order-md-1">
      <v-text-field v-model="searchQuery" placeholder="Search virtual interactions..." variant="outlined" clearable
        hide-details @update:model-value="onSearchInput" @keyup.enter="onSearchInput(searchQuery)">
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
            <v-btn v-bind="props" color="primary" size="small" variant="flat" :icon="mdiPlus"
              title="Add new virtual interaction" @click="openCreate" />
          </template>
          <span>Add new virtual interaction</span>
        </v-tooltip>
      </slot>
    </v-col>
  </v-row>

  <div class="text-left">
    <DtListTabbedUI v-model="activeTab">
      <template #table>
        <DataTable :headers="pageConfig.dataTableConfig.headers" :items="rows" :total-items="totalItems"
          navigate="VirtualInteractionDetails" :loading="loading" :items-per-page="itemsPerPage" :search="searchQuery"
          item-value="id" search-placeholder="Search virtual interactions..."
          no-data-message="No virtual interactions found. Try adjusting your search or schedule the first one.">
          <template #item.student_name="{ item }">
            <div class="text-body-2 font-weight-medium">{{ item.student_name }}</div>
            <div v-if="item.student_code !== '—'" class="text-caption text-medium-emphasis">{{ item.student_code }}
            </div>
          </template>
          <template #item.status="{ item }">
            <v-chip size="small" variant="tonal" :color="statusColor(item.status)">
              {{ item.status }}
            </v-chip>
          </template>
          <template #item.DT_BTNS="{ item }">
            <div class="d-flex justify-end ga-1">
              <v-btn size="small" variant="text" color="primary" :icon="mdiPencilOutline" aria-label="Edit interaction"
                @click.stop="openEdit(item.id)" />
              <v-btn size="small" variant="text" color="error" :icon="mdiDeleteOutline" aria-label="Delete interaction"
                @click.stop="askDelete(item.id)" />
              <RouterLink :to="detailTo(item.id)" style="text-decoration: none; display: inline-block">
                <v-btn size="small" color="primary" variant="tonal" :icon="mdiArrowRight" title="View interaction" />
              </RouterLink>
            </div>
          </template>
        </DataTable>
      </template>

      <template #list>
        <div v-for="data in rows" :key="data.id">
          <ProfileList :config="pageConfig.profileListConfig" :data="data">
            <template #interactionIdentity="{ item }">
              <div class="text-subtitle-1 font-weight-medium text-truncate">{{ item.reference }}</div>
              <div class="text-caption text-medium-emphasis">{{ item.student_name }}</div>
            </template>
            <template #actionBtn="{ item }">
              <div class="mb-3 d-flex flex-wrap justify-end ga-2">
                <v-btn size="small" variant="text" color="primary" class="text-none"
                  @click="openEdit(item.id)">Edit</v-btn>
                <v-btn size="small" variant="text" color="error" class="text-none"
                  @click="askDelete(item.id)">Delete</v-btn>
                <v-btn color="primary" variant="outlined" :to="detailTo(item.id)">View interaction</v-btn>
              </div>
            </template>
          </ProfileList>
        </div>
      </template>

      <template #card>
        <v-row no-gutters>
          <v-col v-for="data in rows" :key="data.id" cols="12" md="4" class="pa-1">
            <ProfileCard :config="pageConfig.profileCardConfig" :data="data">
              <template #interactionIdentity="{ item }">
                <div>
                  <div class="text-subtitle-1 font-weight-medium text-truncate">{{ item.reference }}</div>
                  <div class="text-caption text-medium-emphasis">{{ item.student_name }}</div>
                </div>
              </template>
              <template #actionBtn="{ item }">
                <div class="mb-3 d-flex flex-wrap justify-end ga-2">
                  <v-btn size="small" variant="text" color="primary" class="text-none"
                    @click="openEdit(item.id)">Edit</v-btn>
                  <v-btn size="small" variant="text" color="error" class="text-none"
                    @click="askDelete(item.id)">Delete</v-btn>
                  <v-btn color="primary" variant="outlined" :to="detailTo(item.id)">View interaction</v-btn>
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
        v-model="page" :length="totalPages" :total-visible="7" @update:model-value="onPage" />
    </v-col>
  </v-row>

  <ScheduleFormDialog v-model="formOpen" :config="formConfig" :record="editing" @saved="onSaved" />
  <ConfirmationDialog :model-value="Boolean(deleteId)" type="delete" title="Delete this virtual interaction?"
    message="This removes it from the schedule." :loading="deleting"
    @update:model-value="deleteId = $event ? deleteId : null" @confirm="confirmDelete" />
  <AuthSnackbar v-model="visible" :message="message" :type="type" />
</template>
