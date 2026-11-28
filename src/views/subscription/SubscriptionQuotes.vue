<script setup lang="ts">
import SectionPage from '@/views/workspace/SectionPage.vue';
import SubscriptionSectionTabs from './components/SubscriptionSectionTabs.vue';
</script>

<template>
  <SectionPage title="Quotes" parent-title="Subscription" empty-message="Quotes will show here.">
    <SubscriptionSectionTabs />
  </SectionPage>
</template>
