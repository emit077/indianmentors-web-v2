<script setup lang="ts">
import { computed, ref } from 'vue';
import { mdiCheck, mdiDeleteOutline, mdiPencilOutline, mdiPlus, mdiTrayArrowDown, mdiTuneVariant } from '@mdi/js';
import AuthSnackbar from '@/components/shared/AuthSnackbar.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import DataTable from '@/components/datatable/DataTable.vue';
import DtListTabbedUI from '@/components/datatable/DtListTabbedUI.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import pageConfig from './config/session_list';
import ScheduleFormDialog from '@/views/workspace/schedule/ScheduleFormDialog.vue';
import { schedulingErrorMessage, verifyClassSession } from '@/views/workspace/schedule/api';
import { scheduleForms } from '@/views/workspace/schedule/forms';
import { useScheduleList } from '@/views/workspace/schedule/useScheduleList';

const activeTab = ref('table');
const resource = computed(() => scheduleForms.sessions.resource);
const sessionForm = scheduleForms.sessions;
const verifyId = ref<number | null>(null);
const verifyStatus = ref('Verified');
const disputeNote = ref('');
const verifying = ref(false);
const verificationOptions = ['Pending Verification', 'Verified', 'Dispute Raised'];
const headers = [
  { title: 'Session', key: 'reference', minWidth: '120px', sortable: false },
  { title: 'Student', key: 'student', minWidth: '160px', sortable: false },
  { title: 'Batch', key: 'name', minWidth: '120px', sortable: false },
  { title: 'Schedule', key: 'schedule', minWidth: '180px', sortable: false },
  { title: 'Status', key: 'status', sortable: false },
  { title: 'Parent verification', key: 'verification', minWidth: '160px', sortable: false },
  { title: 'Actions', key: 'actions', align: 'end', sortable: false, formatType: 'dt_custom' }
];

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
  showError,
  rangeStart,
  rangeEnd
} = useScheduleList(resource);

function openVerify(id: number) {
  verifyId.value = id;
  verifyStatus.value = 'Verified';
  disputeNote.value = '';
}

async function saveVerify() {
  if (!verifyId.value) return;
  verifying.value = true;
  try {
    await verifyClassSession(verifyId.value, verifyStatus.value, disputeNote.value);
    verifyId.value = null;
    onSaved('Parent verification updated.');
  } catch (error) {
    showError(schedulingErrorMessage(error));
  } finally {
    verifying.value = false;
  }
}
</script>

<template>
  <ComponentTitle :config="pageConfig.pageHeaderConfig" />
  <v-row class="mb-4">
    <v-col cols="12" md="5" class="order-2 order-md-1">
      <v-text-field v-model="searchQuery" placeholder="Search sessions..." variant="outlined" clearable hide-details
        @update:model-value="onSearchInput">
        <template #prepend-inner>
          <div class="text-lightText d-flex align-center">
            <SvgSprite name="custom-search" style="width: 16px; height: 16px" />
          </div>
        </template>
      </v-text-field>
    </v-col>
    <v-col cols="12" md="7" class="justify-end d-flex order-1 order-md-2">
      <v-btn color="primary" size="small" :icon="mdiTuneVariant" rounded="sm" variant="tonal" title="Filter" />
      <v-btn class="mx-2" color="primary" size="small" rounded="sm" variant="tonal" :icon="mdiTrayArrowDown"
        title="Download" />
      <v-tooltip location="top">
        <template #activator="{ props }">
          <v-btn v-bind="props" color="primary" size="small" variant="flat" rounded="sm" :icon="mdiPlus"
            title="Add new session" @click="openCreate" />
        </template>
        <span>Add new session</span>
      </v-tooltip>
    </v-col>
  </v-row>

  <DtListTabbedUI v-model="activeTab">
    <template #table>
      <DataTable :headers="headers" :items="items" :total-items="totalItems" :loading="loading"
        :items-per-page="itemsPerPage" item-value="id" search-placeholder="Search sessions..."
        no-data-message="No sessions found. Try adjusting your search or add the first one.">
        <template #item.actions="{ item }">
          <div class="d-flex justify-end ga-1">
            <v-btn size="small" variant="text" color="success" :icon="mdiCheck" aria-label="Verify"
              @click="openVerify(item.id)" />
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
        <div class="text-body-1 text-medium-emphasis">No sessions found.</div>
      </v-card>
      <v-card v-for="row in items" :key="row.id" variant="outlined" rounded="md" class="pa-4 mt-3">
        <div v-for="header in headers.filter((column) => column.key !== 'actions')" :key="header.key"
          class="d-flex justify-space-between ga-3 py-1">
          <span class="text-body-2 text-medium-emphasis">{{ header.title }}</span>
          <span class="text-body-2 text-right">{{ row[header.key] || '—' }}</span>
        </div>
        <div class="d-flex justify-end ga-2 mt-2">
          <v-btn size="small" variant="text" color="success" class="text-none" @click="openVerify(row.id)">Verify</v-btn>
          <v-btn size="small" variant="text" color="primary" class="text-none" @click="openEdit(row.id)">Edit</v-btn>
          <v-btn size="small" variant="text" color="error" class="text-none" @click="askDelete(row.id)">Delete</v-btn>
        </div>
      </v-card>
    </template>
    <template #card>
      <v-row v-if="items.length">
        <v-col v-for="row in items" :key="row.id" cols="12" md="6" lg="4">
          <v-card variant="outlined" rounded="md" class="pa-4 h-100">
            <div class="text-subtitle-1 font-weight-medium mb-2">{{ row.reference }}</div>
            <div v-for="header in headers.filter((column) => column.key !== 'actions' && column.key !== 'reference')"
              :key="header.key" class="d-flex justify-space-between ga-3 py-1">
              <span class="text-caption text-medium-emphasis">{{ header.title }}</span>
              <span class="text-body-2 text-right">{{ row[header.key] || '—' }}</span>
            </div>
            <div class="d-flex justify-end ga-2 mt-2">
              <v-btn size="small" variant="text" color="success" class="text-none" @click="openVerify(row.id)">Verify</v-btn>
              <v-btn size="small" variant="text" color="primary" class="text-none" @click="openEdit(row.id)">Edit</v-btn>
              <v-btn size="small" variant="text" color="error" class="text-none" @click="askDelete(row.id)">Delete</v-btn>
            </div>
          </v-card>
        </v-col>
      </v-row>
      <v-card v-else-if="!loading" variant="outlined" rounded="md" class="pa-6 text-center mt-5">
        <div class="text-body-1 text-medium-emphasis">No sessions found.</div>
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

  <ScheduleFormDialog v-model="formOpen" :config="sessionForm" :record="editing" @saved="onSaved" />

  <v-dialog :model-value="Boolean(verifyId)" max-width="480" @update:model-value="verifyId = $event ? verifyId : null">
    <v-card rounded="md">
      <v-card-title class="text-h6 pa-4">Parent verification</v-card-title>
      <v-card-text>
        <v-select v-model="verifyStatus" :items="verificationOptions" label="Verification status" variant="outlined" />
        <v-textarea v-if="verifyStatus === 'Dispute Raised'" v-model="disputeNote" label="Dispute note"
          variant="outlined" rows="3" auto-grow />
      </v-card-text>
      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="text" class="text-none" :disabled="verifying" @click="verifyId = null">Cancel</v-btn>
        <v-btn color="primary" class="text-none" :loading="verifying" @click="saveVerify">Save</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <v-dialog :model-value="Boolean(deleteId)" max-width="420" @update:model-value="deleteId = $event ? deleteId : null">
    <v-card rounded="md">
      <v-card-title class="text-h6 pa-4">Delete this session?</v-card-title>
      <v-card-text class="text-body-2">Draft sessions can be deleted. Submitted sessions can be deleted by staff.</v-card-text>
      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="text" class="text-none" :disabled="deleting" @click="deleteId = null">Cancel</v-btn>
        <v-btn color="error" class="text-none" :loading="deleting" @click="confirmDelete">Delete</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
  <AuthSnackbar v-model="visible" :message="message" :type="type" />
</template>
