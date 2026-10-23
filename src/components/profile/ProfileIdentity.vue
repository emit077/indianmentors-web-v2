<!--
  Identity card on the left of StudentProfile.

  Section: photo, display name, action buttons, and the Quick Info list.
  StudentIdentityPanel supplies the student values. This component only lays them out.

  Use case: see who the student is and call, email, or open sessions without
  scrolling the profile sections. A status row, such as Account status, shows a dot
  and turns green while the account is active.
-->
<script setup lang="ts">
import profilePlaceholder from '@/assets/images/profile-placeholder.jpg';
import { mdiCircle } from '@mdi/js';
import type { ProfileAction, ProfileQuickInfo } from './types';

withDefaults(
  defineProps<{
    name: string;
    subtitle?: string;
    photo?: string;
    photoAlt?: string;
    actions?: ProfileAction[];
    quickInfo?: ProfileQuickInfo[];
  }>(),
  {
    subtitle: '',
    photo: '',
    photoAlt: 'Profile photo',
    actions: () => [],
    quickInfo: () => []
  }
);
</script>

<template>
  <v-card variant="outlined" rounded="md" class="pa-6 pa-md-5 h-100 bg-surface">
    <div class="d-flex flex-column align-center">
      <v-avatar size="112" color="surface">
        <v-img :src="photo || profilePlaceholder" :alt="photoAlt" cover />
      </v-avatar>
      <h2 class="text-h4 font-weight-bold text-center mt-4 mb-1 text-break">{{ name || 'Profile' }}</h2>
      <div v-if="subtitle" class="text-body-2 text-medium-emphasis text-center">{{ subtitle }}</div>
    </div>

    <div v-if="actions.length" class="d-flex justify-space-between mt-6">
      <div v-for="action in actions" :key="action.label" class="text-center flex-grow-1">
        <v-btn
          icon
          variant="text"
          color="secondary"
          :disabled="action.disabled"
          :aria-label="action.label"
          @click="action.run"
        >
          <v-icon :icon="action.icon" />
        </v-btn>
        <div class="text-caption text-medium-emphasis">{{ action.label }}</div>
      </div>
    </div>

    <div v-if="quickInfo.length" class="px-2">
      <v-divider class="my-3" />
      <div class="text-h5 font-weight-medium mb-3">Quick Info</div>
      <v-divider class="mb-3" />
      <div v-for="row in quickInfo" :key="row.label" class="d-flex align-center justify-space-between ga-3 py-2">
        <span class="text-body-1 text-medium-emphasis">{{ row.label }}</span>
        <span
          class="d-inline-flex align-center text-body-1 font-weight-medium text-right text-no-wrap flex-shrink-0"
          :class="row.status && row.active ? 'text-success' : ''"
        >
          <v-icon
            v-if="row.status && row.value"
            :icon="mdiCircle"
            size="8"
            class="mr-2"
            :color="row.active ? 'success' : 'secondary'"
          />
          {{ row.value || '-' }}
        </span>
      </div>
    </div>
  </v-card>
</template>
