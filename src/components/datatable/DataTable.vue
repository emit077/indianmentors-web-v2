<template>

  <div class="text-caption text-secondary mr-2 text-right font-weight-medium" style="height: 10px;">
    <span v-if="showSelect && selectedItems.length > 0" class="">
      {{ selectedItems.length }} items selected
    </span>
  </div>
  <v-data-table-server v-model="selectedItems" :return-object="returnObject || false" color="primary"
    v-model:items-per-page="localItemsPerPage" :headers="headers" :items="items" :items-length="totalItems"
    :loading="loading" :search="searchTrigger" :item-value="itemValue" :item-selectable="itemSelectable"
    :show-select="showSelect" :show-expand="showExpand" hide-default-footer class="data-table mt-5"
    @update:options="handleOptionsUpdate" @click:row="handleRowClick">
    <!-- Loading State -->
    <template v-slot:loading>
      <v-skeleton-loader type="table-row@10" />
    </template>

    <template v-for="header in headers" :key="header.key" #[`item.${header.key}`]="{ item, value }">
      <!-- Custom Column Slots -->
      <div v-if="header.formatType == $keys.DT_CUSTOM">
        <slot :name="`item.${header.key}`" :item="item" :value="value" :header="header"> </slot>
      </div>
      <!-- profile UI -->
      <div v-else-if="header.formatType == $keys.DT_LINK">
        <RouterLink class="name-link"
          :to="{ name: header.routeName, params: { id: encrypt(item[header.routeParam] || item.id) } }"
          style="text-decoration: none; display: inline-block">
          {{ item?.[header.key] }}
        </RouterLink>
      </div>
      <!-- profile UI -->
      <div v-else-if="header.formatType == $keys.DT_PROFILE">
        <DtProfile :profile-data="item[header.key] || item.user" :show-navigation="true" :navigation-param="item.id"
          :avatar-size="40" :show-subtitle="true" />
      </div>
      <!-- status UI -->
      <div v-else-if="header.formatType == $keys.DT_STATUS">
        <v-chip :color="$format.statusColor(item[header.key])" :variant="item?.variant || 'tonal'"
          :size="item.size || 'small'" rounded="md">
          <span class="text-caption font-weight-bold">
            {{ item?.[header.key] }}
          </span>
        </v-chip>
      </div>
      <!-- default -->
      <div v-else class="word-break">
        <span>{{ value }}</span>
      </div>
    </template>

    <!-- Expanded Row Slot -->
    <template v-if="showExpand" v-slot:expanded-row="{ item, columns }">
      <tr>
        <td :colspan="columns.length" class="pa-6 bg-surface">
          <slot name="expanded-row" :item="item" :columns="columns" />
        </td>
      </tr>
    </template>

    <!-- No Data State -->
    <template v-slot:no-data>
      <slot name="no-data">
        <div class="text-center pa-8">
          <v-icon size="64" color="grey-lighten-1" class="mb-4">mdi-database-off</v-icon>
          <h3 class="text-h6 mb-2">No Data Available</h3>
          <p class="text-body-2 text-medium-emphasis mb-4">
            {{ noDataMessage }}
          </p>
          <slot name="no-data-actions" />
        </div>
      </slot>
    </template>

    <!-- Footer Filters (if provided) -->
    <template v-if="$slots['tfoot']" v-slot:tfoot>
      <slot name="tfoot" />
    </template>
  </v-data-table-server>

  <!-- pagination -->
  <v-row v-if="showPagination" class="my-4 px-1">
    <v-col cols="12" md="6" class="text-caption text-secondary">
      Showing
      <span class="font-weight-bold px-1">
        {{ Math.min((props.page - 1) * props.itemsPerPage + 1, props.totalItems) }} - {{ Math.min(props.page *
          props.itemsPerPage, props.totalItems) }}
      </span>
      of
      <span class="font-weight-bold px-1">{{ props.totalItems }}</span>
    </v-col>
    <v-col cols="12" md="6" class="justify-center justify-md-end d-flex">
      <v-pagination class="dt_table_pagination" active-color="primary" color="secondary" variant="text" size="small"
        :model-value="page" :length="totalPages" :total-visible="7" @update:model-value="emit('update:page', $event)" />
    </v-col>
  </v-row>



</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import DtProfile from '@/components/datatable/DtProfile.vue';
import $keys from '@/constants/keys';
import { useRouter } from 'vue-router';
import { encrypt } from '@/utils/crypto';
import $format from '@/utils/format';
const router = useRouter();

export interface TableOptions {
  page: number;
  itemsPerPage: number;
  sortBy: { key: string; order: 'asc' | 'desc' }[];
  groupBy?: { key: string; order: 'asc' | 'desc' }[];
  search?: string;
}

// Props
interface Props {
  headers: any[];
  items: any[];
  totalItems: number;
  loading?: boolean;
  itemsPerPage?: number;
  itemValue?: string | ((item: any) => string | number);
  itemSelectable?: (item: any) => boolean;
  showSelect?: boolean;
  showExpand?: boolean;
  showSearch?: boolean;
  showHeader?: boolean;
  showTotalCount?: boolean;
  showFilteredCount?: boolean;
  searchPlaceholder?: string;
  searchIcon?: string;
  noDataMessage?: string;
  search?: string;
  navigate?: string;
  showPagination?: boolean;
  page?: number;
  totalPages?: number;
  returnObject?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  itemsPerPage: 10,
  itemValue: 'id',
  showSelect: false,
  showExpand: false,
  showSearch: true,
  showHeader: true,
  showTotalCount: true,
  showFilteredCount: true,
  searchPlaceholder: 'Search...',
  searchIcon: 'mdi-magnify',
  noDataMessage: 'No data available',
  search: '',
  navigate: '',
  showPagination: true,
  page: 1,
  totalPages: 1,
  returnObject: false
});

// Emits
const emit = defineEmits<{
  'update:options': [options: TableOptions];
  'update:items-per-page': [value: number];
  'update:search': [value: string];
  'row-click': [event: MouseEvent, item: any];
  'update:page': [value: number];
  action: [action: string, item: any, data?: any];
  view: [item: any];
  edit: [item: any];
  delete: [item: any];
  select: [items: any[]];
}>();

// Local state
const localSearch = ref(props.search);
const localItemsPerPage = ref(props.itemsPerPage);
const searchTrigger = ref('');
/** Full row objects for the checked checkboxes. */
const selectedItems = ref<any[]>([]);

watch(selectedItems, (value) => {
  emit('select', value);
});

// Computed
const computedItemValue = computed(() => {
  if (typeof props.itemValue === 'function') {
    return props.itemValue;
  }
  return props.itemValue;
});

const handleNavigate = (id: string | number | null | undefined) => {
  if (!props.navigate || id === null || id === undefined || id === '') return;
  router.push({ name: props.navigate, params: { id: encrypt(id) } });
};

// Watch for external search changes
watch(
  () => props.search,
  (newValue) => {
    if (newValue !== localSearch.value) {
      localSearch.value = newValue;
    }
  }
);

// Watch for itemsPerPage changes
watch(
  () => props.itemsPerPage,
  (newValue) => {
    if (newValue !== localItemsPerPage.value) {
      localItemsPerPage.value = newValue;
    }
  }
);

watch(localItemsPerPage, (newValue) => {
  emit('update:items-per-page', newValue);
});

// Handlers
const handleSearchChange = (value: string) => {
  localSearch.value = value || '';
  searchTrigger.value = String(Date.now());
  emit('update:search', localSearch.value);
};

const handleOptionsUpdate = (options: TableOptions) => {
  emit('update:options', {
    ...options,
    search: localSearch.value
  });
};

const handleRowClick = (event: MouseEvent, item: { item: any }) => {
  emit('row-click', event, item.item);
};

// Expose action handlers for child components
const handleAction = (action: string, item: any, data?: any) => {
  emit('action', action, item, data);

  // Emit specific action events
  switch (action) {
    case 'view':
      emit('view', item);
      break;
    case 'edit':
      emit('edit', item);
      break;
    case 'delete':
      emit('delete', item);
      break;
  }
};

// Expose methods
defineExpose({
  handleAction
});
</script>

<style scoped lang="scss">
.data-table-card {
  overflow: hidden;
}

.data-table {
  :deep(.v-data-table__thead) {
    background-color: rgb(var(--v-theme-surface));
  }

  :deep(.v-data-table__tr) {
    transition: all 0.2s ease;
  }

  :deep(.v-data-table__tr:hover) {
    background: rgb(var(--v-theme-primary), 0.1);
  }

  :deep(.v-data-table__td) {
    padding: 10px;
    border-bottom: solid 1px rgb(var(--v-theme-primary), 0.1) !important;
    border-collapse: collapse;
  }

  :deep(.v-data-table__th) {
    font-weight: 600;
    text-transform: uppercase;
    font-size: 0.75rem;
    letter-spacing: 0.5px;
  }

  // Hide default loading progress bar
  :deep(.v-data-table__progress),
  :deep(.v-progress-linear),
  :deep(.v-data-table__top),
  :deep(.v-data-table__wrapper > .v-progress-linear) {
    display: none !important;
    visibility: hidden !important;
    height: 0 !important;
    min-height: 0 !important;
    max-height: 0 !important;
  }
}

// Mobile optimizations
@media (max-width: 600px) {
  .search-field {
    :deep(.v-field) {
      font-size: 16px; // Prevents zoom on iOS
    }
  }

  .data-table {

    :deep(.v-data-table__td),
    :deep(.v-data-table__th) {
      padding: 12px 8px;
      font-size: 0.875rem;
    }
  }
}

// Touch-friendly buttons
@media (hover: none) and (pointer: coarse) {
  :deep(.v-btn) {
    min-width: 44px;
    min-height: 44px;
  }
}
</style>
