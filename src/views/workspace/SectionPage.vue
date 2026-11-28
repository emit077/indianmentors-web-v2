<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';

interface SectionMeta {
  pageTitle?: string;
  emptyMessage?: string;
  parentTitle?: string;
}

const props = defineProps<{
  title?: string;
  emptyMessage?: string;
  parentTitle?: string;
}>();

const route = useRoute();
const meta = computed(() => route.meta as SectionMeta);

const title = computed(() => props.title || meta.value.pageTitle || 'Section');
const emptyMessage = computed(
  () => props.emptyMessage || meta.value.emptyMessage || 'Nothing to show yet.'
);
const parentTitle = computed(() => props.parentTitle || meta.value.parentTitle);

const pageHeaderConfig = computed(() => ({
  pageTitle: title.value,
  breadcrumbs: [
    { title: 'Home', disabled: false, to: { name: 'Default' } },
    ...(parentTitle.value ? [{ title: parentTitle.value, disabled: true }] : []),
    { title: title.value, disabled: true }
  ]
}));
</script>

<template>
  <ComponentTitle :config="pageHeaderConfig" />
  <slot />
  <v-card variant="outlined" elevation="0" rounded="lg" class="bg-surface">
    <v-card-text class="pa-8 pa-sm-12 text-center">
      <div class="text-h6 mb-2">{{ title }}</div>
      <div class="text-body-2 text-medium-emphasis">{{ emptyMessage }}</div>
    </v-card-text>
  </v-card>
</template>
