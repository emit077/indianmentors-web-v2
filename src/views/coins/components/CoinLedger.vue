<script setup lang="ts">
import { computed, ref } from 'vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import { coinLedgerFilters } from '../config/coins';
import $format from '@/utils/format';
import type { CoinEntryType, CoinLedgerEntry } from '../types';

const props = defineProps<{
  entries: CoinLedgerEntry[];
}>();

const page = ref(1);
const itemsPerPage = 8;
const searchQuery = ref('');
const entryType = ref<'all' | CoinEntryType>('all');

const headers = [
  { title: 'Date', key: 'createdAt', sortable: false },
  // { title: 'Type', key: 'entryType', sortable: false },
  { title: 'Details', key: 'description', sortable: false },
  { title: 'Coins', key: 'coins', sortable: false, align: 'end' as const },
  { title: 'Balance', key: 'balanceAfter', sortable: false, align: 'end' as const },
  { title: 'Reference', key: 'reference', sortable: false }
];

const filtered = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  return props.entries.filter((entry) => {
    if (entryType.value !== 'all' && entry.entryType !== entryType.value) return false;
    if (!query) return true;
    return [entry.description, entry.reference, $format.entryTypeLabel(entry.entryType)].join(' ').toLowerCase().includes(query);
  });
});

const totalItems = computed(() => filtered.value.length);
const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / itemsPerPage)));
const pageItems = computed(() => {
  const start = (page.value - 1) * itemsPerPage;
  return filtered.value.slice(start, start + itemsPerPage);
});

function handleSearch() {
  page.value = 1;
}

function setFilter(value: 'all' | CoinEntryType) {
  if (entryType.value === value) return;
  entryType.value = value;
  page.value = 1;
}
</script>

<template>
  <v-card variant="outlined" elevation="0" rounded="lg" class="bg-surface">
    <div class="d-flex flex-column flex-lg-row align-lg-center justify-space-between ga-4 pa-4 pa-sm-5">
      <div>
        <h3 class="text-h6 font-weight-bold mb-1">Transactions</h3>
        <p class="text-body-2 text-lightText mb-0">View your coin purchase history and usage details.</p>
      </div>
      <div class="d-flex flex-column flex-sm-row align-stretch align-sm-center ga-2">
        <v-text-field v-model="searchQuery" placeholder="Search transactions..." variant="outlined" density="compact"
          hide-details clearable class="coin-search" @update:model-value="handleSearch">
          <template #prepend-inner>
            <div class="text-lightText d-flex align-center">
              <SvgSprite name="custom-search" style="width: 16px; height: 16px" />
            </div>
          </template>
        </v-text-field>
        <div class="d-flex flex-wrap ga-2">
          <v-btn v-for="filter in coinLedgerFilters" :key="filter.value" size="small" rounded="md"
            :variant="entryType === filter.value ? 'flat' : 'outlined'"
            :color="entryType === filter.value ? 'primary' : 'secondary'" @click="setFilter(filter.value)">
            {{ filter.title }}
          </v-btn>
        </div>
      </div>
    </div>
    <v-divider />

    <v-card-text class="pa-4 pa-sm-5">
      <div v-if="pageItems.length" class="d-md-none">
        <v-card v-for="entry in pageItems" :key="entry.id" variant="outlined" elevation="0" rounded="lg"
          class="bg-surface mb-3">
          <v-card-text>
            <div class="d-flex justify-space-between align-start ga-3">
              <div class="min-width-0">
                <h6 class="text-subtitle-1 mb-0 text-break">{{ entry.description }}</h6>
                <span class="text-caption text-lightText">{{ $format.formatCoinDate(entry.createdAt) }}</span>
                <div class="text-caption text-lightText text-break">Ref {{ entry.reference }}</div>
                <div v-if="entry.balanceAfter != null" class="text-caption text-lightText">
                  Balance {{ $format.formatCoins(entry.balanceAfter) }}
                </div>
              </div>
              <div class="text-right flex-shrink-0">
                <h6 class="text-subtitle-1 mb-1" :class="entry.entryType === 'credit' ? 'text-success' : 'text-error'">
                  {{ $format.formatSignedCoins(entry.entryType, entry.coins) }}
                </h6>
                <v-chip :color="entry.entryType === 'credit' ? 'success' : 'error'" size="small" variant="tonal"
                  rounded="md">
                  {{ $format.entryTypeLabel(entry.entryType) }}
                </v-chip>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </div>

      <v-data-table v-if="pageItems.length" class="data-table d-none d-md-block" color="primary" :headers="headers"
        :items="pageItems" item-value="id" hide-default-footer :items-per-page="-1">
        <template #item.createdAt="{ item }">
          {{ $format.formatCoinDate(item.createdAt) }}
        </template>
        <template #item.entryType="{ item }">
          <v-chip :color="item.entryType === 'credit' ? 'success' : 'error'" size="small" variant="tonal" rounded="md">
            {{ $format.entryTypeLabel(item.entryType) }}
          </v-chip>
        </template>
        <template #item.coins="{ item }">
          <span class="text-subtitle-1" :class="item.entryType === 'credit' ? 'text-success' : 'text-error'">
            {{ $format.formatSignedCoins(item.entryType, item.coins) }}
          </span>
        </template>
        <template #item.balanceAfter="{ item }">
          {{ item.balanceAfter == null ? '—' : $format.formatCoins(item.balanceAfter) }}
        </template>
      </v-data-table>

      <div v-else class="coin-empty text-center">
        <h6 class="text-subtitle-1 mb-1">No transactions found</h6>
        <p class="text-body-2 text-lightText mb-0">Try a different search or filter.</p>
      </div>
    </v-card-text>

    <v-row v-if="totalItems > itemsPerPage" class="px-4 px-sm-5 pb-4">
      <v-col cols="12" md="6" class="text-caption text-secondary">
        Showing
        <span class="font-weight-bold px-1">
          {{ (page - 1) * itemsPerPage + 1 }} - {{ Math.min(page * itemsPerPage, totalItems) }}
        </span>
        of
        <span class="font-weight-bold px-1">{{ totalItems }}</span>
      </v-col>
      <v-col cols="12" md="6" class="d-flex justify-center justify-md-end">
        <v-pagination v-model="page" class="dt_table_pagination" active-color="primary" color="secondary" variant="text"
          size="small" rounded :length="totalPages" :total-visible="5" />
      </v-col>
    </v-row>
  </v-card>
</template>

<style scoped lang="scss">
.coin-search {
  width: 100%;
  min-width: 0;

  @media (min-width: 960px) {
    width: 240px;
  }
}

.coin-empty {
  border: 1px dashed rgb(var(--v-theme-borderLight));
  border-radius: 12px;
  padding: 48px 16px;
}

.data-table {
  :deep(.v-data-table__thead) {
    background-color: rgb(var(--v-theme-surface));
  }

  :deep(.v-data-table__tr:hover) {
    background: rgb(var(--v-theme-primary), 0.06);
  }

  :deep(.v-data-table__td) {
    padding: 12px 10px;
    border-bottom: solid 1px rgb(var(--v-theme-borderLight)) !important;
  }

  :deep(.v-data-table__th) {
    font-weight: 600;
    text-transform: uppercase;
    font-size: 0.75rem;
    letter-spacing: 0.5px;
  }
}
</style>
