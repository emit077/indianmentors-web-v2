<script setup lang="ts">
import { computed, ref } from 'vue';
import coinIcon from '@/assets/images/coins/coin.png';
import ConfirmationDialog from '@/components/dialog/ConfirmationDialog.vue';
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

const confirmMessage = computed(() => {
  const pack = selectedPack.value;
  if (!pack) return '';
  return `Add ${$format.formatCoins(pack.coins)} coins for ${$format.formatMoney(pack.price, pack.currency)}.`;
});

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

    <ConfirmationDialog
      v-model="confirmOpen"
      type="confirm"
      title="Top up coins"
      :message="confirmMessage"
      confirm-text="Confirm top up"
      @confirm="confirmPurchase"
    />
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
