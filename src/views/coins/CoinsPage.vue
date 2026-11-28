<script setup lang="ts">
import { ref } from 'vue';
import coinStackIcon from '@/assets/images/coins/coin-stack.png';
import coinIcon from '@/assets/images/coins/coin.png';
import AuthSnackbar from '@/components/shared/AuthSnackbar.vue';
import { useAuthSnackbar } from '@/composables/useAuthSnackbar';
import pageConfig, { coinPacks, dummyLedger, dummyWallet } from './config/coins';
import BuyCoins from './components/BuyCoins.vue';
import CoinLedger from './components/CoinLedger.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import $format from '@/utils/format';
import type { CoinLedgerEntry, CoinPack, CoinWallet } from './types';

const wallet = ref<CoinWallet>({ ...dummyWallet, packs: coinPacks });
const entries = ref<CoinLedgerEntry[]>(dummyLedger.map((entry) => ({ ...entry })));
const topUpOpen = ref(false);
const { visible, message, type, showSuccess } = useAuthSnackbar();

function onTopUp(pack: CoinPack) {
  const coins = $format.packTotalCoins(pack);
  const balance = wallet.value.balance + coins;
  wallet.value = {
    ...wallet.value,
    balance,
    totalCredit: wallet.value.totalCredit + coins
  };
  entries.value = [
    {
      id: `txn-${Date.now()}`,
      entryType: 'credit',
      coins,
      balanceAfter: balance,
      description: `Coin top up · ${pack.name}`,
      reference: `COIN-${String(Date.now()).slice(-4)}`,
      createdAt: new Date().toISOString()
    },
    ...entries.value
  ];
  topUpOpen.value = false;
  showSuccess(`${$format.formatCoins(coins)} coins added to your balance.`);
}
</script>

<template>
  <ComponentTitle :config="pageConfig.pageHeaderConfig" />


  <v-row justify="start" class="mb-4">
    <v-col cols="12" md="12" lg="12" class="d-flex">
      <v-card variant="outlined" elevation="0" rounded="lg" class="bg-surface pa-1 d-flex flex-grow-1 w-100">
        <v-sheet color="primary50" rounded="lg" class="d-flex flex-wrap align-center ga-3 pa-4 flex-grow-1 w-100">
          <img :src="coinStackIcon" alt="" height="90" class="flex-shrink-0" />
          <div class="min-width-0 flex-grow-1 pl-2">
            <div class="text-body-2 text-lightText">Available Coins</div>
            <div class="text-h2 font-weight-bold text-break">{{ $format.formatCoins(wallet.balance) }}</div>
            <!-- <div class="text-body-1 font-weight-medium">Coins</div> -->
          </div>
          <!-- <v-btn color="primary" variant="flat" rounded="md" class="text-none flex-shrink-0 font-weight-medium"
            @click="topUpOpen = true">
            + coins
          </v-btn> -->
        </v-sheet>
      </v-card>
    </v-col>
  </v-row>
  <div class="d-flex justify-end mb-4">
    <v-btn color="primary" variant="flat" rounded="sm" class="text-none flex-shrink-0 font-weight-medium mr-2">
      +100 &hairsp;
      <img :src="coinIcon" alt="" height="16" class="flex-shrink-0" />
    </v-btn>
    <v-btn color="primary" variant="flat" rounded="sm" class="text-none flex-shrink-0 font-weight-medium mr-2">
      +500 &hairsp;
      <img :src="coinIcon" alt="" height="16" class="flex-shrink-0" />
    </v-btn>
    <v-btn color="primary" variant="flat" rounded="sm" class="text-none flex-shrink-0 font-weight-medium mr-2">
      +1000 &hairsp;
      <img :src="coinIcon" alt="" height="16" class="flex-shrink-0" />
    </v-btn>
  </div>
  <v-dialog v-model="topUpOpen" max-width="760">
    <v-card variant="outlined" elevation="0" rounded="lg" class="bg-surface">
      <v-card-item>
        <v-card-title class="text-h6">Add coins</v-card-title>
        <v-card-subtitle class="text-wrap">Choose a pack to top up your balance.</v-card-subtitle>
        <template #append>
          <v-btn icon="mdi-close" variant="text" aria-label="Close" @click="topUpOpen = false" />
        </template>
      </v-card-item>
      <v-divider />
      <v-card-text>
        <BuyCoins :packs="coinPacks" @purchased="onTopUp" />
      </v-card-text>
    </v-card>
  </v-dialog>

  <CoinLedger :entries="entries" />

  <AuthSnackbar v-model="visible" :message="message" :type="type" />
</template>
