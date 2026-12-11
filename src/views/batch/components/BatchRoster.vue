<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';

export interface RosterPerson {
  key: string;
  name: string;
  code: string;
  to: RouteLocationRaw | null;
}

export interface RosterGroup {
  key: string;
  role: string;
  people: RosterPerson[];
}

defineProps<{
  groups: RosterGroup[];
}>();
</script>

<template>
  <v-card variant="outlined" class="bg-surface">
    <v-card-text class="pb-2">
      <h5 class="text-h5 mb-0">Stakeholders</h5>
    </v-card-text>
    <v-divider />
    <v-row class="ma-0">
      <v-col v-for="group in groups" :key="group.key" cols="12" sm="6" lg="4" class="pa-0">
        <div class="pa-4 h-100">
          <div class="text-caption text-medium-emphasis mb-2">{{ group.role }}</div>
          <div v-for="person in group.people" :key="person.key" class="mb-3">
            <component :is="person.to ? 'router-link' : 'div'" class="text-decoration-none d-block"
              v-bind="person.to ? { to: person.to } : {}">
              <div class="text-subtitle-1 text-break" :class="person.to ? 'text-primary' : 'text-darkText'">
                {{ person.name }}
              </div>
              <div v-if="person.code" class="text-caption text-lightText text-break">{{ person.code }}</div>
            </component>
          </div>
        </div>
      </v-col>
    </v-row>
  </v-card>
</template>
