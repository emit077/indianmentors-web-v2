<template>
  <div class="d-flex align-center gap-3">
    <v-progress-circular :model-value="profileData.profile_completion_per" :rotate="180"
      :size="(parseInt(String(avatarSize)))" :width="0" color="primary">

      <v-avatar :size="avatarSize" color="primary" variant="tonal" class="">
        <v-img :src="studentProfile" :alt="profileData.name" :size="avatarSize" class="" />
        <!-- <v-img v-if="profileData.gender === 'Male'" :src="male" :alt="profileData.name" :size="avatarSize"
          class="mt-1" />
        <v-img v-else-if="profileData.gender === 'Female'" :src="female" :alt="profileData.name" :size="avatarSize"
          class="mt-1" />
        <span v-else class="text-body-1 font-weight-bold"> -- </span> -->
      </v-avatar>

    </v-progress-circular>

    <div class="flex-grow-1 pl-2" style="min-width: 0">
      <div class="d-flex align-center gap-2">
        <div class="flex-grow-1" style="min-width: 0">
          <div class="d-flex align-center">
            <!-- name with link -->
            <div v-if="showNavigation && navRoute" class="text-subtitle-1 font-weight-medium text-truncate "
              style="max-width: 90%">
              <RouterLink class="name-link" :to="navRoute" style="text-decoration: none; display: inline-block">
                {{ profileData.name || 'N/A' }}
              </RouterLink>
            </div>
            <!-- name without link -->
            <div v-else class="text-subtitle-1 font-weight-medium text-truncate">
              {{ profileData.name || 'N/A' }}
            </div>
            <!-- profile verified icon -->
            <v-icon v-if="profileData.is_profile_verified" :icon="mdiCheckDecagram" size="20" class="ml-1"
              color="success" title="Profile Verified" />
          </div>
          <div v-if="showSubtitle && subtitleLine" class="text-body-2 font-weight-medium">
            {{ subtitleLine }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { mdiCheckDecagram } from '@mdi/js';
import studentProfile from '@/assets/images/profile-placeholder.png';
import { encrypt } from '@/utils/crypto';
import $format from '@/utils/format';
import $keys from '@/constants/keys';

// Props interface
interface ProfileData {
  [key: string]: any;
  name?: string;
  is_active?: boolean;
  gender?: string;
  user_table_id?: string;
  student_id?: string;
  id?: string | number;
}

interface Props {
  profileData: ProfileData;
  avatarSize?: number | string;
  showSubtitle?: boolean;
  subtitle?: string;
  showNavigation?: boolean;
  navigationRoute?: string;
  navigationParam?: string;
}

const props = withDefaults(defineProps<Props>(), {
  avatarSize: 50,
  showSubtitle: true,
  showNavigation: true,
  navigationParam: 'id'
});

const subtitleLine = computed(() => {
  const custom = props.subtitle?.trim();
  if (custom) return custom;
  if (props.subtitle === '') return '';
  return $format.mobileFormat(props.profileData.mobile || '');
});

// Emits
const emit = defineEmits<{
  navigate: [data: ProfileData];
  click: [data: ProfileData];
}>();

// Router
const router = useRouter();

const profileRoutes: Record<string, string> = {
  [$keys.ACCOUNT_STUDENT]: 'StudentProfile',
  [$keys.ACCOUNT_TEACHER]: 'MentorProfile'
};

const navRoute = computed(() => {
  const name = props.navigationRoute || profileRoutes[String(props.profileData.account_type || '')] || 'CounsellorDetails';
  if (!router.hasRoute(name)) return null;
  const record = router.getRoutes().find((item) => item.name === name);
  if (!record?.path.includes(':id')) return { name };
  const id = props.navigationParam !== 'id'
    ? props.navigationParam
    : props.profileData.user_id ?? props.profileData.id;
  if (id == null || id === '') return null;
  return { name, params: { id: encrypt(id) } };
});


const handleNavigate = () => {
  emit('navigate', props.profileData);
  emit('click', props.profileData);

  if (props.navigationRoute) {
    const id =
      props.profileData[props.navigationParam] || props.profileData.user_table_id || props.profileData.student_id || props.profileData.id;
    router.push(props.navigationRoute.replace(':id', String(id)));
  }
};
</script>

<style scoped lang="scss">
.name-link {
  color: rgb(var(--v-theme-primary));
  cursor: pointer;
  transition: all 0.2s ease;
  display: inline-block;
  position: relative;

  &:hover {
    color: rgb(var(--v-theme-primary));
    text-decoration: underline !important;
  }

  &:active {
    opacity: 0.9;
  }
}
</style>
