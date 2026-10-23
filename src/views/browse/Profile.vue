<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '@/utils/api/axios';
import URLS from '@/utils/urls';
import { decrypt } from '@/utils/helpers/crypto';
import CommonHelpers from '@/utils/helpers/helper-functions';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import ProfileIdentity from '@/components/profile/ProfileIdentity.vue';
import ProfileWorkspace from '@/components/profile/ProfileWorkspace.vue';
import pageConfig from './config/profile';
import male from '@/assets/images/gender/male.png';
import female from '@/assets/images/gender/female.png';
import { mdiAccountOutline, mdiMessageTextOutline, mdiPhoneOutline, mdiSchoolOutline, mdiTranslate } from '@mdi/js';

const tutorSections = [
  { key: 'about', title: 'About' },
  { key: 'teaching', title: 'Teaching' },
  { key: 'education', title: 'Education' },
  { key: 'experience', title: 'Experience' },
  { key: 'reviews', title: 'Reviews' }
];

const workspaceTabs = [{ value: 'profile', title: 'Profile', icon: mdiAccountOutline }];

const education = [
  { years: '2025-2026', title: 'M. Tech', place: 'Indian Institute of Information Technology' },
  { years: '2021-2025', title: 'B. Tech', place: 'Indian Institute of Information Technology' }
];

const experience = [
  { years: '2025-2026', title: 'Sr. Assistant Professor', place: 'Indian Institute of Information Technology' },
  { years: '2021-2025', title: 'Assistant Professor', place: 'Indian Institute of Information Technology' }
];

const reviews = Array.from({ length: 5 }, (_, index) => ({
  id: index,
  name: 'Amit Kumar Sahu',
  date: '24/02/2026',
  text: 'Let me tell you what Bhamini Grover is what it actually says on the list incrediblely helpful and you must book a trial lesson now!!!!!!!!!!!!!!!!!!!!!!!!!!'
}));

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const error = ref<string | null>(null);
const tutorData = ref<Record<string, any>>({});
const activeWorkspace = ref('profile');
const activeSection = ref(tutorSections[0].key);

const tutorId = computed(() => {
  try {
    return decrypt(String(route.params.id || ''));
  } catch {
    return '';
  }
});

const displayName = computed(() => String(tutorData.value.name || 'Bhamini Grover'));

const photo = computed(() => {
  if (tutorData.value.gender === 'Male') return male;
  if (tutorData.value.gender === 'Female') return female;
  return '';
});

const locationLabel = computed(() => {
  const place = [tutorData.value.city, tutorData.value.state].filter(Boolean).join(', ');
  return place || 'Raipur, Chhattisgarh';
});

const quickInfo = computed(() => [
  { label: 'Location', value: locationLabel.value },
  { label: 'Rating', value: '4.5' },
  { label: 'Students', value: '45' },
  { label: 'Fee', value: '₹1000 / 60 min' }
]);

const actions = computed(() => [
  {
    label: 'Message',
    icon: mdiMessageTextOutline,
    disabled: false,
    run: () => router.push({ name: 'Chat' })
  },
  {
    label: 'Call',
    icon: mdiPhoneOutline,
    disabled: !tutorData.value.mobile,
    run: () => CommonHelpers.launchDialpad(tutorData.value.mobile)
  }
]);

const fetchTutorProfile = async () => {
  if (!tutorId.value) {
    error.value = 'Tutor ID is required';
    return;
  }

  loading.value = true;
  error.value = null;

  try {
    const response = await api.get<Record<string, any>>(URLS.STUDENT_PROFILE, {
      params: { student_table_id: tutorId.value }
    });
    if (response && typeof response === 'object') tutorData.value = response;
  } catch (err: unknown) {
    console.error('Error fetching tutor profile:', err);
    const failure = err as { message?: string };
    error.value = failure.message || 'Failed to load tutor profile';
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchTutorProfile();
});
</script>

<template>
  <ProfileWorkspace
    v-model:workspace="activeWorkspace"
    v-model:section="activeSection"
    :tabs="workspaceTabs"
    :sections="tutorSections"
    :loading="loading"
    :error="error"
    @retry="fetchTutorProfile"
  >
    <template #title>
      <ComponentTitle :config="pageConfig.pageHeaderConfig" />
    </template>
    <template #identity>
      <ProfileIdentity
        :name="displayName"
        subtitle="Mathematics | English"
        :photo="photo"
        photo-alt="Tutor photo"
        :actions="actions"
        :quick-info="quickInfo"
      />
    </template>
    <template #profile>
      <v-card id="about" class="profile-section mb-4 bg-surface" variant="outlined" rounded="md">
        <v-card-item class="px-4 px-md-5 py-3">
          <div class="text-h5 font-weight-medium">About {{ displayName }}</div>
        </v-card-item>
        <v-divider />
        <v-card-text class="pa-4 pa-md-5 text-body-1">
          Hi! I’m Bhamini Grover. I am a dual-degree professional with an M.Tech from IIIT Allahabad and an MBA from
          Symbiosis. With nearly 20 years of combined experience across the technology industry and academia, I provide
          elite-level coaching in Advanced Calculus, Statistics, and Quantitative Logic across all major international
          curricula.
        </v-card-text>
      </v-card>

      <v-card id="teaching" class="profile-section mb-4 bg-surface" variant="outlined" rounded="md">
        <v-card-item class="px-4 px-md-5 py-3">
          <div class="text-h5 font-weight-medium">Teaching</div>
        </v-card-item>
        <v-divider />
        <v-card-text class="pa-4 pa-md-5">
          <div class="d-flex align-center">
            <v-icon class="mr-2" :icon="mdiSchoolOutline" />
            <div class="text-truncate">Mathematics | English</div>
          </div>
          <div class="d-flex align-center mt-3">
            <v-icon class="mr-2" :icon="mdiTranslate" />
            <div class="text-truncate">Hindi (Native), English (Fluent), Tamil (Fluent)</div>
          </div>
        </v-card-text>
      </v-card>

      <v-card id="education" class="profile-section mb-4 bg-surface" variant="outlined" rounded="md">
        <v-card-item class="px-4 px-md-5 py-3">
          <div class="text-h5 font-weight-medium">Education</div>
        </v-card-item>
        <v-divider />
        <v-card-text class="pa-4 pa-md-5">
          <div v-for="item in education" :key="item.years + item.title" class="d-flex mb-4">
            <div class="text-caption text-medium-emphasis flex-shrink-0">{{ item.years }}</div>
            <div class="pl-4">
              <div class="text-subtitle-1 font-weight-medium">{{ item.title }}</div>
              <div class="text-body-2 text-medium-emphasis">{{ item.place }}</div>
            </div>
          </div>
        </v-card-text>
      </v-card>

      <v-card id="experience" class="profile-section mb-4 bg-surface" variant="outlined" rounded="md">
        <v-card-item class="px-4 px-md-5 py-3">
          <div class="text-h5 font-weight-medium">Experience</div>
        </v-card-item>
        <v-divider />
        <v-card-text class="pa-4 pa-md-5">
          <div v-for="item in experience" :key="item.years + item.title" class="d-flex mb-4">
            <div class="text-caption text-medium-emphasis flex-shrink-0">{{ item.years }}</div>
            <div class="pl-4">
              <div class="text-subtitle-1 font-weight-medium">{{ item.title }}</div>
              <div class="text-body-2 text-medium-emphasis">{{ item.place }}</div>
            </div>
          </div>
        </v-card-text>
      </v-card>

      <v-card id="reviews" class="profile-section mb-4 bg-surface" variant="outlined" rounded="md">
        <v-card-item class="px-4 px-md-5 py-3">
          <div class="text-h5 font-weight-medium">What my students say</div>
        </v-card-item>
        <v-divider />
        <v-card-text class="pa-4 pa-md-5">
          <v-row>
            <v-col v-for="review in reviews" :key="review.id" cols="12" md="6">
              <v-card variant="outlined" class="pa-4 h-100">
                <div class="float-right">
                  <SvgSprite name="custom-star" style="width: 18px; height: 18px" />
                  <SvgSprite name="custom-star" style="width: 18px; height: 18px" />
                  <SvgSprite name="custom-star" style="width: 18px; height: 18px" />
                  <SvgSprite name="custom-star" style="width: 18px; height: 18px" />
                  <SvgSprite name="custom-star-outline" style="width: 18px; height: 18px" />
                </div>
                <div class="d-flex align-center">
                  <v-avatar size="50" rounded="sm" color="primary" />
                  <div class="pl-2" style="min-width: 0">
                    <div class="text-subtitle-1 text-truncate">{{ review.name }}</div>
                    <p class="text-caption text-medium-emphasis mb-0">{{ review.date }}</p>
                  </div>
                </div>
                <p class="mt-5 mb-0">{{ review.text }}</p>
              </v-card>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </template>
  </ProfileWorkspace>
</template>
