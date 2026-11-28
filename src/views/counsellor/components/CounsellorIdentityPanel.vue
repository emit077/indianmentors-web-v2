<!--
  Counsellor identity for the left column of CounsellorDetails.

  Uses the shared ProfileIdentity card. Quick Info is Employee ID, Joined on,
  Last active, and Account status.
-->
<script setup lang="ts">
import { computed } from 'vue';
import CommonHelpers from '@/utils/helpers/helper-functions';
import ProfileIdentity from '@/components/profile/ProfileIdentity.vue';
import { statusColor, type CounsellorProfile } from '../config/counsellor_profile';
import { mdiEmailOutline, mdiPhoneOutline } from '@mdi/js';

const props = defineProps<{
  profile: CounsellorProfile;
}>();

const emit = defineEmits<{
  change: [photo: string];
}>();

const fullName = computed(() => `${props.profile.firstName} ${props.profile.lastName}`.trim());

const quickInfo = computed(() => [
  { label: 'Employee ID', value: props.profile.employeeId },
  { label: 'Joined on', value: props.profile.dateOfJoining },
  { label: 'Last active', value: props.profile.lastActive },
  {
    label: 'Account status',
    value: props.profile.status,
    status: true,
    active: props.profile.status === 'Active',
    color: statusColor(props.profile.status)
  }
]);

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
    run: () => {
      if (!props.profile.email) return;
      window.location.href = `mailto:${props.profile.email}`;
    }
  }
]);
</script>

<template>
  <ProfileIdentity
    :name="fullName"
    :subtitle="profile.designation"
    :photo="profile.picture"
    photo-alt="Counsellor photo"
    editable
    :actions="actions"
    :quick-info="quickInfo"
    @change="emit('change', $event)"
  />
</template>
