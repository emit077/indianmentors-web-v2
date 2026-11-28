<!--
  Student identity for the left column of StudentProfile.

  Uses the shared ProfileIdentity card. Quick Info is Student ID,
  Joined on, Last active, and Account status.

  Use case: Call opens the dialer when a mobile number exists, Email opens a mailto
  link, and Sessions goes to the session list. Those buttons stay visible and
  disabled when that contact detail is missing. Staff also get an Actions menu.
  Schedule counselling is the first item, then virtual interaction, demo, quote,
  and batch.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import CommonHelpers from '@/utils/helpers/helper-functions';
import ProfileIdentity from '@/components/profile/ProfileIdentity.vue';
import type { ProfileView } from '../config/profile_fields';
import { useAuthStore } from '@/stores/auth';
import $keys from '@/utils/keys';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import { mdiCalendarBlankOutline, mdiDotsHorizontal, mdiEmailOutline, mdiPhoneOutline } from '@mdi/js';

export interface StudentQuickAction {
  key: string;
  label: string;
  icon: string;
  message: string;
  disabled?: boolean;
  run?: () => void;
}

const props = defineProps<{
  profile: ProfileView;
}>();

const router = useRouter();

const emit = defineEmits<{
  change: [photo: string];
  action: [action: StudentQuickAction];
}>();

const authStore = useAuthStore();
const showQuickActions = computed(() => authStore.getUser()?.account_type !== $keys.ACCOUNT_STUDENT);

const counsellingAction: StudentQuickAction = {
  key: 'counselling',
  label: 'Schedule counselling',
  icon: 'custom-call-calling',
  message: 'Counselling scheduling for this student will show here.'
};

const quickActions: StudentQuickAction[] = [
  {
    key: 'virtual-interaction',
    label: 'Schedule virtual interaction',
    icon: 'custom-video-interaction',
    message: 'Virtual interaction scheduling for this student will show here.'
  },
  {
    key: 'demo',
    label: 'Schedule demo',
    icon: 'custom-presentation-chart',
    message: 'Demo scheduling for this student will show here.'
  },
  {
    key: 'quote',
    label: 'Create quote',
    icon: 'custom-document-text',
    message: 'Quote creation for this student will show here.'
  },
  {
    key: 'batch',
    label: 'Create batch',
    icon: 'custom-users',
    message: 'Batch creation for this student will show here.'
  }
];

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

const menuActions = computed(() => [
  { ...counsellingAction, run: () => emit('action', counsellingAction) },
  ...quickActions.map((action) => ({
    ...action,
    run: () => emit('action', action)
  }))
]);
</script>

<template>
  <ProfileIdentity :name="String(profile.values.display_name || '')" :photo="profile.picture" photo-alt="Student photo"
    editable :actions="actions" :quick-info="quickInfo" @change="emit('change', $event)">
    <template #quickActions>
      <div v-if="showQuickActions" class="text-center flex-grow-1">
        <v-menu location="bottom" offset="8">
          <template #activator="{ props: menu }">
            <v-btn v-bind="menu" icon variant="text" color="secondary" aria-label="Actions" aria-haspopup="menu">
              <v-icon :icon="mdiDotsHorizontal" />
            </v-btn>
          </template>
          <v-list density="comfortable" rounded="md" min-width="260" nav aria-label="Actions">
            <v-list-item v-for="action in menuActions" :key="action.key" rounded="md" @click="action.run?.()">
              <template #prepend>
                <SvgSprite :name="action.icon" class="text-lightText ml-1 mr-3" style="width: 20px; height: 20px" />
              </template>
              <v-list-item-title>{{ action.label }}</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
        <div class="text-caption text-medium-emphasis">Actions</div>
      </div>
    </template>
  </ProfileIdentity>
</template>
