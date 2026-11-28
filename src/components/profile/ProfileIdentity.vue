<!--
  Identity card for student, tutor, and counsellor profiles.

  Section: photo, name, optional subtitle, action buttons, and the Quick Info list.
  Each profile page supplies its own values. This component only lays them out.

  A status row shows a dot. Pass color for that dot, or set active to paint it green.
-->
<script setup lang="ts">
import { ref } from 'vue';
import profilePlaceholder from '@/assets/images/profile-placeholder.png';
import { mdiCameraOutline, mdiCircle } from '@mdi/js';
import ProfilePhotoCrop from './ProfilePhotoCrop.vue';
import type { ProfileAction, ProfileQuickInfo } from './types';

withDefaults(
  defineProps<{
    name: string;
    subtitle?: string;
    photo?: string;
    photoAlt?: string;
    editable?: boolean;
    actions?: ProfileAction[];
    quickInfo?: ProfileQuickInfo[];
  }>(),
  {
    subtitle: '',
    photo: '',
    photoAlt: 'Profile photo',
    editable: false,
    actions: () => [],
    quickInfo: () => []
  }
);

const emit = defineEmits<{
  change: [photo: string];
}>();

const fileInput = ref<HTMLInputElement | null>(null);
const cropOpen = ref(false);
const cropSource = ref('');
const photoError = ref('');

const onFile = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  photoError.value = '';
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    photoError.value = 'Use a JPG or PNG photo.';
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    photoError.value = 'Photo must be under 8 MB.';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    cropSource.value = String(reader.result || '');
    cropOpen.value = true;
  };
  reader.readAsDataURL(file);
};

const usePhoto = (dataUrl: string) => {
  emit('change', dataUrl);
};
</script>

<template>
  <v-card variant="outlined" rounded="md" class="pa-6 pa-md-5 h-100 bg-surface">
    <div class="d-flex flex-column align-center">
      <div class="position-relative">
        <v-avatar size="112" color="surface">
          <v-img :src="photo || profilePlaceholder" :alt="photoAlt" cover />
        </v-avatar>
        <v-btn v-if="editable" class="photo-edit" icon size="small" color="primary" variant="flat"
          aria-label="Change profile photo" @click="fileInput?.click()">
          <v-icon :icon="mdiCameraOutline" size="18" />
        </v-btn>
        <input ref="fileInput" class="d-none" type="file" accept="image/jpeg,image/png,image/webp"
          aria-label="Upload profile photo" @change="onFile" />
      </div>
      <p v-if="photoError" class="text-caption text-error text-center mt-2 mb-0">{{ photoError }}</p>
      <h2 class="text-h4 font-weight-bold text-center mt-4 mb-1 text-break">{{ name || 'Profile' }}</h2>
      <div v-if="subtitle" class="text-body-2 text-medium-emphasis text-center">{{ subtitle }}</div>
    </div>

    <div v-if="actions.length || $slots.quickActions" class="d-flex justify-space-between mt-6">
      <div v-for="action in actions" :key="action.label" class="text-center flex-grow-1">
        <v-btn icon variant="text" color="secondary" :disabled="action.disabled" :aria-label="action.label"
          @click="action.run">
          <v-icon :icon="action.icon" />
        </v-btn>
        <div class="text-caption text-medium-emphasis">{{ action.label }}</div>
      </div>
      <slot name="quickActions"></slot>
    </div>



    <div v-if="quickInfo.length" class="px-2">
      <v-divider class="my-3" />
      <div class="text-h5 font-weight-medium mb-3">Quick Info</div>
      <v-divider class="mb-3" />
      <div v-for="row in quickInfo" :key="row.label" class="d-flex align-center justify-space-between ga-3 py-2">
        <span class="text-body-1 text-medium-emphasis">{{ row.label }}</span>
        <span class="d-inline-flex align-center text-body-1 font-weight-medium text-right text-no-wrap flex-shrink-0"
          :class="row.status && row.active ? 'text-success' : ''">
          <v-icon v-if="row.status && row.value" :icon="mdiCircle" size="8" class="mr-2"
            :color="row.color || (row.active ? 'success' : 'secondary')" />
          {{ row.value || '-' }}
        </span>
      </div>
    </div>
  </v-card>
  <ProfilePhotoCrop v-model="cropOpen" :source="cropSource" @save="usePhoto" />
</template>

<style scoped>
.photo-edit {
  position: absolute;
  right: 0;
  bottom: 0;
}
</style>
