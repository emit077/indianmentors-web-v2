<script setup lang="ts">
import { computed } from 'vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import SubscriptionSectionTabs from './components/SubscriptionSectionTabs.vue';

const pageHeaderConfig = computed(() => ({
  pageTitle: 'Quotes',
  breadcrumbs: [
    { title: 'Home', disabled: false, to: { name: 'Default' } },
    { title: 'Subscription', disabled: true },
    { title: 'Quotes', disabled: true }
  ]
}));
</script>

<template>
  <ComponentTitle :config="pageHeaderConfig" />
  <SubscriptionSectionTabs />
  <v-card variant="outlined" elevation="0" rounded="lg" class="bg-surface">
    <v-card-text class="pa-8 pa-sm-12 text-center">
      <div class="text-h6 mb-2">Quotes</div>
      <div class="text-body-2 text-medium-emphasis">Quotes will show here.</div>
    </v-card-text>
  </v-card>
</template>
