<script setup lang="ts">
import { useRoute } from 'vue-router';

const route = useRoute();
</script>

<template>
  <v-tabs :model-value="String(route.name || '')" color="primary" class="mb-6" show-arrows>
    <v-tab value="SubscriptionPlanList" :to="{ name: 'SubscriptionPlanList' }" class="text-none">
      Plans
    </v-tab>
    <v-tab value="CreateSubscriptionPlan" :to="{ name: 'CreateSubscriptionPlan' }" class="text-none">
      Create plan
    </v-tab>
    <v-tab value="SubscriptionQuotes" :to="{ name: 'SubscriptionQuotes' }" class="text-none">
      Quotes
    </v-tab>
    <v-tab value="SubscriptionHistory" :to="{ name: 'SubscriptionHistory' }" class="text-none">
      Subscription history
    </v-tab>
  </v-tabs>
</template>
