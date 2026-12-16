<script setup lang="ts">
// Loads the batch for this route. The record stays in `batch` for the page to render.
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { decrypt } from '@/utils/crypto';
import { asScheduleRecord, getScheduling, type ScheduleRecord } from '@/utils/scheduling/api';

//  components imports
import pageConfig from './config/batchdetails';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import DisplayFileds from '@/components/card_layout/DisplayFileds.vue';
import SectionLayout from '@/components/card_layout/SectionLayout.vue';
import DtProfile from '@/components/datatable/DtProfile.vue';

const route = useRoute();
const batch_data = ref<ScheduleRecord | null>(null);

// The route param is an encrypted id. A bad link yields null instead of a request.
function batchId() {
  try {
    const value = Number(decrypt(String(route.params.id || '')));
    return Number.isInteger(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

// Fetch this batch. Leave `batch` empty when the link or the request fails.
async function load() {
  const id = batchId();
  if (!id) {
    batch_data.value = null;
    return;
  }
  try {
    batch_data.value = asScheduleRecord(await getScheduling('batches', id));
  } catch {
    batch_data.value = null;
  }
}

const progress = computed(() => {
  const total = Number(batch_data.value?.batch_hours);
  const delivered = Number(batch_data.value?.delivered_hours);
  if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(delivered)) return 0;
  return Math.min(100, Math.round((delivered / total) * 100));
});

// Reload when the open batch changes, including the first visit.
watch(() => route.params.id, () => {
  load();
}, { immediate: true });
</script>

<template>
  <ComponentTitle :config="pageConfig.pageHeaderConfig" />
  <!-- {{ batch }} -->
  <SectionLayout :section="pageConfig.batchInformation">
    <template #body>
      <DisplayFileds :fields="pageConfig.batchInformation.fields" :data="batch_data">
        <template #created_by="{ data }">
          <DtProfile :profile-data="data.created_by"
            :subtitle="data.created_by?.account_type || data.created_by?.display_id" :show-navigation="true"
            :avatar-size="40" :show-subtitle="true" />
        </template>
      </DisplayFileds>
    </template>
  </SectionLayout>
  <SectionLayout :section="pageConfig.batchProgress">
    <template #body>
      <div class="text-center">
        <v-progress-circular :model-value="progress" :size="100" :width="15" color="primary" bg-color="secondary100"> {{
          progress }}%
        </v-progress-circular>
        <p class="text-h5  text-primary mt-3">
          {{ batch_data?.delivered_hours }} / {{ batch_data?.batch_hours }}
        </p>
      </div>
    </template>
  </SectionLayout>


  {{ batch_data }}
</template>
