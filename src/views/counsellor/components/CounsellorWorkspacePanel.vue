<script setup lang="ts">
import CounsellorAttendance from './CounsellorAttendance.vue';
import {
  dummyCounsellor,
  maskedAccountLabel,
  payoutRows,
  payoutSummary,
  settingsFields
} from '../config/counsellor_profile';

defineProps<{
  tab: 'attendance' | 'payout' | 'settings';
}>();
</script>

<template>
  <CounsellorAttendance v-if="tab === 'attendance'" />

  <v-card v-else-if="tab === 'payout'" class="bg-surface" variant="outlined" rounded="md">
    <v-card-item class="px-4 px-md-5 py-3">
      <div class="text-h5 font-weight-medium">Payout</div>
      <div class="text-body-2 text-medium-emphasis">
        {{ dummyCounsellor.bank.bankName }} {{ maskedAccountLabel(dummyCounsellor.bank) }}
      </div>
    </v-card-item>
    <v-divider />
    <v-card-text class="pa-4 pa-md-5">
      <v-row class="mb-2">
        <v-col v-for="item in payoutSummary" :key="item.label" cols="6" sm="3">
          <div class="text-body-2 text-medium-emphasis">{{ item.label }}</div>
          <div class="text-h6 font-weight-medium">{{ item.value }}</div>
        </v-col>
      </v-row>
      <v-divider class="mb-2" />
      <div
        v-for="row in payoutRows"
        :key="row.reference"
        class="d-flex align-center justify-space-between ga-3 py-3"
      >
        <div>
          <div class="text-body-1 font-weight-medium">{{ row.period }}</div>
          <div class="text-body-2 text-medium-emphasis">{{ row.reference }}</div>
        </div>
        <div class="text-right">
          <div class="text-body-1 font-weight-medium">{{ row.amount }}</div>
          <v-chip size="small" color="success" variant="tonal" class="mt-1">{{ row.status }}</v-chip>
        </div>
      </div>
    </v-card-text>
  </v-card>

  <v-card v-else class="bg-surface" variant="outlined" rounded="md">
    <v-card-item class="px-4 px-md-5 py-3">
      <div class="text-h5 font-weight-medium">Settings</div>
    </v-card-item>
    <v-divider />
    <v-card-text class="pa-4 pa-md-5">
      <v-row>
        <v-col v-for="field in settingsFields" :key="field.label" cols="12" sm="6">
          <div class="text-body-1 text-medium-emphasis mb-1">{{ field.label }}</div>
          <div class="text-body-1 font-weight-medium text-break">{{ field.value }}</div>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>
