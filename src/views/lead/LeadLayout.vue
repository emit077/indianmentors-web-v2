<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';

const route = useRoute();

const header = {
  pageTitle: 'Lead',
  breadcrumbs: [
    { title: 'Home', disabled: false, to: { name: 'Default' } },
    { title: 'Lead', disabled: true }
  ]
};

const tabs = [
  { title: 'Student lead', value: 'students', to: '/leads/students' },
  { title: 'Tutor lead', value: 'tutors', to: '/leads/tutors' },
  { title: 'Unidentified', value: 'unidentified', to: '/leads/unidentified' }
];

const active = computed(() => tabs.find((tab) => route.path.startsWith(tab.to))?.value ?? 'students');
</script>

<template>
  <ComponentTitle :config="header" />
  <v-tabs :model-value="active" color="primary" class="mb-4" show-arrows density="comfortable">
    <v-tab v-for="tab in tabs" :key="tab.value" :value="tab.value" :to="tab.to" class="text-none">
      {{ tab.title }}
    </v-tab>
  </v-tabs>
  <router-view />
</template>
