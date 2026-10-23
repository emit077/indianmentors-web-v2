<script setup lang="ts">
import { computed } from 'vue';
import CommonHelpers from '@/utils/helpers/helper-functions';
import profilePlaceholder from '@/assets/images/profile-placeholder.jpg';
import { statusColor, type CounsellorProfile } from '../config/counsellor_profile';
import { mdiCircle, mdiEmailOutline, mdiPhoneOutline } from '@mdi/js';

const props = defineProps<{
  profile: CounsellorProfile;
}>();

const fullName = computed(() => `${props.profile.firstName} ${props.profile.lastName}`.trim());
const accountActive = computed(() => props.profile.status === 'Active');

const quickInfo = computed(() => [
  { label: 'Employee ID', value: props.profile.employeeId, status: false },
  { label: 'Joined on', value: props.profile.dateOfJoining, status: false },
  { label: 'Last active', value: props.profile.lastActive, status: false },
  { label: 'Account status', value: props.profile.status, status: true }
]);

const openMail = () => {
  if (!props.profile.email) return;
  window.location.href = `mailto:${props.profile.email}`;
};

const actions = computed(() => [
  {
    label: 'Call',
    icon: mdiPhoneOutline,
    disabled: !props.profile.mobile,
    run: () => CommonHelpers.launchDialpad(props.profile.mobile)
  },
  {
    label: 'Email',
    icon: mdiEmailOutline,
    disabled: !props.profile.email,
    run: openMail
  }
]);
</script>

<template>
  <v-card variant="outlined" rounded="md" class="pa-6 pa-md-5 h-100 bg-surface">
    <div class="d-flex flex-column align-center">
      <v-avatar size="112" color="surface">
        <v-img :src="profilePlaceholder" :alt="`${fullName} profile photo`" cover />
      </v-avatar>
      <h2 class="text-h4 font-weight-bold text-center mt-4 mb-1">{{ fullName }}</h2>
      <div class="text-body-1 text-medium-emphasis text-center">{{ profile.designation }}</div>
    </div>

    <div class="d-flex justify-space-between mt-6">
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

    <div class="px-2">
      <v-divider class="my-3" />
      <div class="text-h5 font-weight-medium mb-3">Quick Info</div>
      <v-divider class="mb-3" />
      <div v-for="row in quickInfo" :key="row.label" class="d-flex align-center justify-space-between ga-3 py-2">
        <span class="text-body-1 text-medium-emphasis">{{ row.label }}</span>
        <span
          class="d-inline-flex align-center flex-shrink-0 text-body-1 font-weight-medium text-right text-no-wrap"
          :class="row.status && accountActive ? 'text-success' : ''"
        >
          <v-icon
            v-if="row.status && row.value"
            :icon="mdiCircle"
            size="8"
            class="mr-2"
            :color="accountActive ? 'success' : statusColor(profile.status)"
          />
          {{ row.value || '-' }}
        </span>
      </div>
    </div>
  </v-card>
</template>
