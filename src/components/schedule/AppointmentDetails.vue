<!--
  Detail view for a counselling, interview, virtual interaction, or demo.
  The feature page passes the section and its detail config. Edit uses that section's form.
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { mdiAlertCircleOutline, mdiRefresh } from '@mdi/js';
import AuthSnackbar from '@/components/shared/AuthSnackbar.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import { useAuthSnackbar } from '@/composables/useAuthSnackbar';
import { decrypt, encrypt } from '@/utils/helpers/crypto';
import { asScheduleRecord, getScheduling, schedulingErrorMessage, type ScheduleRecord } from '@/utils/scheduling/api';
import {
  statusColor,
  toAppointmentView,
  type AppointmentDetailConfig,
  type AppointmentView,
  type ProfileRoute
} from '@/utils/scheduling/details';
import { type ScheduleFormConfig, type ScheduleResource } from '@/utils/scheduling/forms';
import ScheduleFormDialog from './ScheduleFormDialog.vue';

const props = defineProps<{
  section: ScheduleResource;
  detail: AppointmentDetailConfig;
  form: ScheduleFormConfig;
}>();

const route = useRoute();
const loading = ref(false);
const error = ref<string | null>(null);
const record = ref<ScheduleRecord | null>(null);
const view = ref<AppointmentView | null>(null);
const formOpen = ref(false);
const { visible, message, type, showSuccess } = useAuthSnackbar();
let request = 0;

const recordId = computed(() => {
  try {
    const value = Number(decrypt(String(route.params.id || '')));
    return Number.isInteger(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
});

const pageHeaderConfig = computed(() => ({
  pageTitle: view.value?.title || props.detail.singular || 'Details',
  breadcrumbs: [
    { title: 'Home', disabled: false, to: { name: 'Default' } },
    {
      title: props.detail.listTitle || 'Schedule',
      disabled: false,
      to: { name: props.detail.listRoute }
    },
    { title: view.value?.reference || 'Details', disabled: true }
  ]
}));

function profileTo(name: ProfileRoute, id: number) {
  return { name, params: { id: encrypt(id) } };
}

async function load() {
  const token = ++request;
  error.value = null;
  record.value = null;
  view.value = null;
  const config = props.detail;
  if (!recordId.value) {
    error.value = `This ${config.singular.toLowerCase()} link is not valid.`;
    loading.value = false;
    return;
  }
  loading.value = true;
  try {
    const next = asScheduleRecord(await getScheduling(props.section, recordId.value));
    if (token !== request) return;
    if (!next) {
      error.value = `${config.singular} not found.`;
      return;
    }
    record.value = next;
    view.value = toAppointmentView(config, next);
  } catch (err) {
    if (token !== request) return;
    error.value = schedulingErrorMessage(err);
  } finally {
    if (token === request) loading.value = false;
  }
}

async function onSaved(text: string) {
  showSuccess(text);
  await load();
}

watch([recordId, () => props.detail], load, { immediate: true });
</script>

<template>
  <ComponentTitle :config="pageHeaderConfig" />

  <v-row v-if="loading">
    <v-col cols="12" md="4">
      <v-skeleton-loader type="article" />
    </v-col>
    <v-col cols="12" md="8">
      <v-skeleton-loader type="list-item-two-line@4" />
    </v-col>
  </v-row>

  <v-row v-else-if="error" class="justify-center">
    <v-col cols="12" md="8">
      <v-card variant="outlined" color="surface" class="pa-8 text-center">
        <v-icon :icon="mdiAlertCircleOutline" size="64" color="error" class="mb-4" />
        <h2 class="text-h6 mb-3">Could not open this {{ detail?.singular?.toLowerCase() || 'record' }}</h2>
        <p class="text-body-2 text-medium-emphasis mb-6">{{ error }}</p>
        <v-btn color="primary" variant="flat" class="text-none" @click="load">
          <v-icon :icon="mdiRefresh" start />
          Retry
        </v-btn>
      </v-card>
    </v-col>
  </v-row>

  <v-row v-else-if="view && detail">
    <v-col cols="12" md="4">
      <v-card variant="outlined" color="surface" class="pa-4 pa-md-5">
        <div class="text-caption text-medium-emphasis">{{ detail.singular }}</div>
        <h2 class="text-h5 font-weight-bold text-break mt-1 mb-3">{{ view.title }}</h2>
        <v-chip v-if="view.status" size="small" variant="tonal" :color="statusColor(view.status)">
          {{ view.status }}
        </v-chip>

        <div class="mt-4">
          <div v-if="view.schedule" class="d-flex flex-wrap justify-space-between ga-2 py-2">
            <span class="text-body-2 text-medium-emphasis">Schedule</span>
            <span class="text-body-2 text-right text-break">{{ view.schedule }}</span>
          </div>
          <div v-for="item in view.confirmations" :key="item.label"
            class="d-flex flex-wrap justify-space-between align-center ga-2 py-2">
            <span class="text-body-2 text-medium-emphasis">{{ item.label }}</span>
            <v-chip size="small" variant="tonal" :color="statusColor(item.value)">{{ item.value }}</v-chip>
          </div>
          <div v-for="fact in view.facts" :key="fact.label" class="d-flex flex-wrap justify-space-between ga-2 py-2">
            <span class="text-body-2 text-medium-emphasis">{{ fact.label }}</span>
            <a v-if="fact.href" class="text-body-2 text-primary text-decoration-none text-right text-break"
              :href="fact.href" target="_blank" rel="noopener noreferrer">
              {{ fact.value }}
            </a>
            <span v-else class="text-body-2 text-right text-break">{{ fact.value }}</span>
          </div>
          <div v-for="person in view.people" :key="person.label" class="py-2">
            <div class="d-flex flex-wrap justify-space-between ga-2">
              <span class="text-body-2 text-medium-emphasis">{{ person.label }}</span>
              <RouterLink v-if="person.profile && person.id" class="text-body-2 text-primary text-decoration-none text-right"
                :to="profileTo(person.profile, person.id)">
                {{ person.name || person.code }}
              </RouterLink>
              <span v-else class="text-body-2 text-right">{{ person.name || '—' }}</span>
            </div>
            <div v-if="person.code" class="text-caption text-medium-emphasis text-right">{{ person.code }}</div>
          </div>
          <div v-for="item in view.meta" :key="item.label" class="d-flex flex-wrap justify-space-between ga-2 py-2">
            <span class="text-body-2 text-medium-emphasis">{{ item.label }}</span>
            <span class="text-body-2 text-right">{{ item.value }}</span>
          </div>
        </div>

        <v-btn block color="primary" variant="tonal" class="text-none mt-4" @click="formOpen = true">
          Edit {{ detail.singular.toLowerCase() }}
        </v-btn>
      </v-card>
    </v-col>

    <v-col cols="12" md="8">
      <v-card variant="outlined" color="surface" class="pa-4">
        <div class="text-subtitle-1 font-weight-medium mb-3">Notes</div>
        <div v-if="!view.notes.length" class="text-body-2 text-medium-emphasis">No notes yet.</div>
        <div v-for="(note, index) in view.notes" :key="note.label" :class="index < view.notes.length - 1 ? 'mb-4' : ''">
          <div class="text-caption text-medium-emphasis mb-1">{{ note.label }}</div>
          <div class="text-body-2 text-break">{{ note.value }}</div>
        </div>
      </v-card>
    </v-col>
  </v-row>

  <ScheduleFormDialog v-model="formOpen" :config="form" :record="record" @saved="onSaved" />
  <AuthSnackbar v-model="visible" :message="message" :type="type" />
</template>
