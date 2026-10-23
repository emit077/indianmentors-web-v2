<!--
  Student identity for the left column of StudentProfile.

  Section: turns a ProfileView into the shared identity card. Quick Info is Student ID,
  Joined on, Last active, and Account status.

  Use case: Call opens the dialer when a mobile number exists, Email opens a mailto
  link, and Sessions goes to the session list. Buttons stay visible and disabled
  when that contact detail is missing.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import CommonHelpers from '@/utils/helpers/helper-functions';
import ProfileIdentity from '@/components/profile/ProfileIdentity.vue';
import type { ProfileView } from '../config/profile_fields';
import { mdiCalendarBlankOutline, mdiEmailOutline, mdiPhoneOutline } from '@mdi/js';

const props = defineProps<{
  profile: ProfileView;
}>();

const router = useRouter();

const studentId = computed(() => String(props.profile.values.student_id || ''));
const quickInfo = computed(() => [
  { label: 'Student ID', value: studentId.value ? `#${studentId.value}` : '' },
  { label: 'Joined on', value: props.profile.joinedOn },
  { label: 'Last active', value: props.profile.lastActive },
  {
    label: 'Account status',
    value: props.profile.accountStatus,
    status: true,
    active: props.profile.accountActive === true
  }
]);

const actions = computed(() => [
  {
    label: 'Call',
    icon: mdiPhoneOutline,
    disabled: !props.profile.contactMobile,
    run: () => CommonHelpers.launchDialpad(props.profile.contactMobile)
  },
  {
    label: 'Email',
    icon: mdiEmailOutline,
    disabled: !props.profile.contactEmail,
    run: () => {
      if (!props.profile.contactEmail) return;
      window.location.href = `mailto:${props.profile.contactEmail}`;
    }
  },
  {
    label: 'Sessions',
    icon: mdiCalendarBlankOutline,
    disabled: false,
    run: () => router.push({ name: 'SessionList' })
  }
]);
</script>

<template>
  <ProfileIdentity
    :name="String(profile.values.display_name || '')"
    :photo="profile.picture"
    photo-alt="Student photo"
    :actions="actions"
    :quick-info="quickInfo"
  />
</template>
