<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';
import DtProfile from '@/components/datatable/DtProfile.vue';

export interface RosterPerson {
  key: string;
  name: string;
  code: string;
  to: RouteLocationRaw | null;
  routeName?: string;
  profileId?: string;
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
            <template v-if="person.routeName && person.profileId">
              <DtProfile :profile-data="{ full_name: person.name }" :subtitle="person.code"
                :show-subtitle="Boolean(person.code)" :show-navigation="Boolean(person.routeName && person.profileId)"
                :navigation-route="person.routeName" :navigation-param="person.profileId" :avatar-size="40" />
            </template>
            <template v-else>
              <div class="text-body-2">{{ person.name }}</div>
            </template>
          </div>
        </div>
      </v-col>
    </v-row>
  </v-card>
</template>
