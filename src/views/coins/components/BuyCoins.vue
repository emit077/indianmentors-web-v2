<script setup lang="ts">
import { ref } from 'vue';
import coinIcon from '@/assets/images/coins/coin.png';
import $format from '@/utils/format';
import type { CoinPack } from '../types';
defineProps<{
  packs: CoinPack[];
}>();

const emit = defineEmits<{
  purchased: [pack: CoinPack];
}>();

const confirmOpen = ref(false);
const selectedPack = ref<CoinPack | null>(null);

function openConfirm(pack: CoinPack) {
  selectedPack.value = pack;
  confirmOpen.value = true;
}

function confirmPurchase() {
  if (!selectedPack.value) return;
  const pack = selectedPack.value;
  confirmOpen.value = false;
  emit('purchased', pack);
}
</script>

<template>
  <div class="h-100 w-100">
    <div class="d-flex flex-wrap align-start ga-3 h-100">
      <v-card v-for="pack in packs" :key="pack.id" variant="outlined" elevation="0" rounded="md"
        class="bg-surface coin-pack-card">
        <v-card-text class="pa-3">
          <div class="d-flex align-center">
            <img :src="coinIcon" :alt="pack.name" height="30" class="flex-shrink-0" />
            <div class="text-subtitle-1 font-weight-medium text-no-wrap">
              &hairsp; X {{ $format.formatCoins(pack.coins) }} coins
            </div>
          </div>
          <v-btn color="primary" variant="flat" rounded="sm" size="small" class="text-none font-weight-medium mt-2"
            @click="openConfirm(pack)">
            Get it for <span class="text-decoration-line-through px-1">
              &hairsp;{{ $format.formatMoney(pack.price + 20, pack.currency) }}&hairsp;
            </span>
            <b>&hairsp; {{ $format.formatMoney(pack.price, pack.currency) }}</b>
          </v-btn>
        </v-card-text>
      </v-card>
    </div>

    <v-dialog v-model="confirmOpen" max-width="440">
      <v-card v-if="selectedPack" variant="outlined" elevation="0" rounded="lg" class="bg-surface">
        <v-card-item>
          <v-card-title class="text-h6">Top up coins</v-card-title>
        </v-card-item>
        <v-divider />
        <v-card-text class="text-center">
          <img :src="coinIcon" :alt="selectedPack.name" width="48" height="48" class="mb-3" />
          <p class="text-h5 font-weight-bold mb-1">{{ $format.formatCoins(selectedPack.coins) }} coins</p>
          <p class="text-body-1 text-lightText mb-0">
            Add these coins for
            <span class="font-weight-medium text-primary">{{ $format.formatMoney(selectedPack.price,
              selectedPack.currency) }}</span>.
          </p>
        </v-card-text>
        <v-card-actions class="px-4 pb-4 d-flex flex-column flex-sm-row ga-2">
          <v-btn color="secondary" variant="outlined" rounded="md" class="text-none flex-grow-1"
            @click="confirmOpen = false">Cancel</v-btn>
          <v-btn color="primary" variant="flat" rounded="md" class="text-none flex-grow-1"
            @click="confirmPurchase">Confirm top up</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<style scoped>
.coin-pack-card {
  width: fit-content;
  max-width: 100%;
  flex: 0 0 auto;
}

.coin-pack-card :deep(.v-btn) {
  width: 100%;
}
</style>
