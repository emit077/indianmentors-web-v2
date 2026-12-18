<script setup lang="ts">
import { mdiTableLarge, mdiListBoxOutline, mdiAccountBoxOutline } from '@mdi/js';
import { computed, watch } from 'vue';
import { useDisplay } from 'vuetify';

// Phone-sized only — keep table + toggles on tablet/desktop widths.
const display = useDisplay();
const isMobileScreen = computed(() => display.smAndDown.value);

// Expose current tab to parent via v-model
const currentTab = defineModel<string>({ default: 'table' });

watch(
  isMobileScreen,
  (mobile) => {
    if (mobile) currentTab.value = 'card';
    else if (currentTab.value === 'card') currentTab.value = 'table';
  },
  { immediate: true }
);

const btnConfig = computed(() => {

  return [
    {
      icon: mdiTableLarge,
      value: 'table'
    },
    {
      icon: mdiListBoxOutline,
      value: 'list'
    },
    {
      icon: mdiAccountBoxOutline,
      value: 'card'
    },
    // {
    //   icon: mdiChartBellCurve,
    //   value: 'graph'
    // }
  ]
});

</script>
<template>
  <v-btn-toggle v-if="!isMobileScreen" v-model="currentTab" color="primary" variant="outlined" mandatory>
    <v-btn v-for="btn in btnConfig" :key="btn.value" :value="btn.value" :icon="btn.icon"></v-btn>
  </v-btn-toggle>
  <v-spacer></v-spacer>
  <v-tabs-window v-if="isMobileScreen" model-value="card">
    <v-tabs-window-item value="card">
      <slot name="card"></slot>
    </v-tabs-window-item>
  </v-tabs-window>
  <v-tabs-window v-else v-model="currentTab">
    <v-tabs-window-item v-for="btn in btnConfig" :key="btn.value" :value="btn.value">
      <slot :name="`${btn.value}`"></slot>
    </v-tabs-window-item>
  </v-tabs-window>
</template>
