<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '@/utils/api/axios';
import URLS from '@/utils/urls';
import { decrypt } from '@/utils/helpers/crypto';
import CommonHelpers from '@/utils/helpers/helper-functions';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import ConfigField from '@/components/shared/ConfigField.vue';
import ProfileAreaPanel from '@/components/profile/ProfileAreaPanel.vue';
import ProfileIdentity from '@/components/profile/ProfileIdentity.vue';
import ProfileWorkspace from '@/components/profile/ProfileWorkspace.vue';
import ProfileSectionDialog from '@/components/profile/ProfileSectionDialog.vue';
import type { ProfileField } from '@/components/profile/profileFields';
import pageConfig from './config/mentor_profile';
import male from '@/assets/images/gender/male.png';
import female from '@/assets/images/gender/female.png';
import { mdiAccountOutline, mdiCalendarBlankOutline, mdiEmailOutline, mdiPencilOutline, mdiPhoneOutline } from '@mdi/js';

interface MentorField {
  data: string;
  label: string;
  fieldType: string;
  cols?: number;
}

interface MentorSection {
  title: string;
  sectionKey: string;
  fields: MentorField[];
}

interface EducationRecord {
  id?: string | number;
  year_of_passing?: string;
  grade_or_percentage?: string;
  level?: string;
  institution_name?: string;
  city?: string;
  state?: string;
  board_name?: string;
  medium_of_study?: string;
  status?: string;
  stream_specialization?: string;
  course_name?: string;
}

const sectionNavTitle: Record<string, string> = {
  basic_details: 'Basic',
  contact_details: 'Contact',
  professional_details: 'Professional',
  educations: 'Education',
  address_details: 'Address',
  addresses: 'Address',
  professional_details_advanced: 'Advanced',
  experiences: 'Experience',
  tutoring_preferences: 'Tutoring',
  student_preference: 'Students',
  documents: 'Documents'
};

const mentorSections = (pageConfig.mentorProfileConfig || []) as MentorSection[];
const workspaceTabs = [
  { value: 'profile', title: 'Profile', icon: mdiAccountOutline },
  { value: 'sessions', title: 'Sessions', icon: mdiCalendarBlankOutline }
];

const route = useRoute();
const loading = ref(false);
const saving = ref(false);
const error = ref<string | null>(null);
const tutorData = ref<Record<string, any>>({});
const activeWorkspace = ref('profile');
const activeSection = ref(mentorSections[0]?.sectionKey ?? '');
const editorOpen = ref(false);
const editorTitle = ref('');
const editorFields = ref<ProfileField[]>([]);
const editorValues = ref<Record<string, unknown>>({});
const editorSectionKey = ref('');

const tutorId = computed(() => {
  try {
    return decrypt(String(route.params.id || ''));
  } catch {
    return '';
  }
});

const sectionLinks = computed(() =>
  mentorSections.map((section) => ({
    key: section.sectionKey,
    title: sectionNavTitle[section.sectionKey] || section.title
  }))
);

const photo = computed(() => {
  const uploaded =
    tutorData.value.profile_picture ||
    tutorData.value.profilePicture ||
    tutorData.value.basic_details?.profile_picture;
  if (uploaded) return String(uploaded);
  if (tutorData.value.gender === 'Male') return male;
  if (tutorData.value.gender === 'Female') return female;
  return '';
});

const savePhoto = async (picture: string) => {
  const previous = tutorData.value.profile_picture;
  tutorData.value = { ...tutorData.value, profile_picture: picture };
  saving.value = true;
  try {
    await api.post(URLS.TUTOR_PROFILE_UPDATE, { tutor_table_id: tutorId.value, profile_picture: picture });
  } catch (err: unknown) {
    tutorData.value = { ...tutorData.value, profile_picture: previous };
    const failure = err as { message?: string };
    error.value = failure.message || 'Could not update the profile photo';
  } finally {
    saving.value = false;
  }
};

const subtitle = computed(() => {
  const place = [tutorData.value.city, tutorData.value.state].filter(Boolean).join(', ');
  return place || String(tutorData.value.account_type || '');
});

const quickInfo = computed(() => {
  const tutorCode = tutorData.value.tutor_id || tutorData.value.basic_details?.tutor_id || '';
  const joined = tutorData.value.signup_date || tutorData.value.basic_details?.signup_date || '';
  const completion = Math.round(Number(tutorData.value.profile_completion_per || 0));
  return [
    { label: 'Tutor ID', value: tutorCode ? `#${tutorCode}` : '' },
    { label: 'Joined on', value: joined ? String(joined) : '' },
    { label: 'Last active', value: 'Just now' },
    { label: 'Profile', value: `${completion}%` }
  ];
});

const actions = computed(() => [
  {
    label: 'Call',
    icon: mdiPhoneOutline,
    disabled: !tutorData.value.mobile,
    run: () => CommonHelpers.launchDialpad(tutorData.value.mobile)
  },
  {
    label: 'Email',
    icon: mdiEmailOutline,
    disabled: !tutorData.value.email,
    run: () => {
      if (!tutorData.value.email) return;
      window.location.href = `mailto:${tutorData.value.email}`;
    }
  }
]);

const educationsFor = (sectionKey: string) => (tutorData.value[sectionKey] || []) as EducationRecord[];

const toFormFields = (section: MentorSection): ProfileField[] =>
  section.fields
    .filter((field) => field.label !== 'Educations')
    .map((field) => ({ key: field.data, label: field.label, cols: field.cols }));

const openEditor = (section: MentorSection) => {
  const bucket = tutorData.value[section.sectionKey];
  const source =
    bucket && typeof bucket === 'object' && !Array.isArray(bucket)
      ? (bucket as Record<string, unknown>)
      : tutorData.value;
  editorTitle.value = section.title;
  editorFields.value = toFormFields(section);
  editorValues.value = { ...source };
  editorSectionKey.value = section.sectionKey;
  editorOpen.value = true;
};

const saveEditor = async (values: Record<string, unknown>) => {
  saving.value = true;
  try {
    await api.post(URLS.TUTOR_PROFILE_UPDATE, { tutor_table_id: tutorId.value, ...values });
    const bucket = tutorData.value[editorSectionKey.value];
    if (bucket && typeof bucket === 'object' && !Array.isArray(bucket)) {
      tutorData.value = {
        ...tutorData.value,
        ...values,
        [editorSectionKey.value]: { ...bucket, ...values }
      };
    } else {
      tutorData.value = { ...tutorData.value, ...values };
    }
    editorOpen.value = false;
  } catch (err: unknown) {
    const failure = err as { message?: string };
    error.value = failure.message || 'Could not update the mentor profile';
  } finally {
    saving.value = false;
  }
};

const fetchTutorProfile = async () => {
  if (!tutorId.value) {
    error.value = 'Mentor ID is required';
    return;
  }

  loading.value = true;
  error.value = null;

  try {
    const response = await api.get<Record<string, any>>(URLS.TUTOR_PROFILE, {
      params: { tutor_table_id: tutorId.value }
    });
    if (response) tutorData.value = response;
  } catch (err: unknown) {
    console.error('Error fetching mentor profile:', err);
    const failure = err as { message?: string; response?: { status?: number } };
    error.value =
      failure.response?.status === 404
        ? 'No mentor profile found for this tutor.'
        : failure.message || 'Failed to load mentor profile';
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
    :sections="sectionLinks"
    :loading="loading"
    :error="error"
    @retry="fetchTutorProfile"
  >
    <template #title>
      <ComponentTitle :config="pageConfig.pageHeaderConfig" />
    </template>
    <template #identity>
      <ProfileIdentity
        :name="tutorData.name || 'Mentor'"
        :subtitle="subtitle"
        :photo="photo"
        photo-alt="Mentor photo"
        editable
        :actions="actions"
        :quick-info="quickInfo"
        @change="savePhoto"
      />
    </template>
    <template #profile>
      <v-card
        v-for="section in mentorSections"
        :id="section.sectionKey"
        :key="section.sectionKey"
        class="profile-section mb-4 bg-surface"
        variant="outlined"
        rounded="md"
      >
        <v-card-item class="px-4 px-md-5 py-3">
          <div class="d-flex align-center justify-space-between ga-3">
            <div class="text-h5 font-weight-medium">{{ section.title }}</div>
            <v-btn variant="flat" color="primary" size="small" class="text-none font-weight-medium" :disabled="saving"
              @click="openEditor(section)">
              <v-icon :icon="mdiPencilOutline" start />
              Edit
            </v-btn>
          </div>
        </v-card-item>
        <v-divider />
        <v-card-text class="pa-4 pa-md-5">
          <v-row>
            <template v-for="field in section.fields" :key="field.data">
              <template v-if="field.label === 'Educations'">
                <v-col v-for="edu in educationsFor(section.sectionKey)" :key="edu.id" cols="12">
                  <v-card variant="tonal" color="secondary" rounded="sm" class="mb-3">
                    <v-card-title class="d-flex flex-column flex-sm-row justify-space-between align-start align-sm-center">
                      <div class="mb-2 mb-sm-0 w-100">
                        <v-chip color="primary" size="small" variant="flat" class="mt-1 mt-sm-0 float-right">
                          {{ edu.year_of_passing }} • {{ edu.grade_or_percentage }}
                        </v-chip>
                        <div class="text-subtitle-1 font-weight-medium text-wrap">
                          {{ edu.level }} - {{ edu.institution_name }}
                        </div>
                        <div class="text-body-2 text-medium-emphasis">{{ edu.city }}, {{ edu.state }}</div>
                      </div>
                    </v-card-title>
                    <v-card-text>
                      <v-row>
                        <v-col cols="6" sm="4">
                          <div class="text-caption text-medium-emphasis">Board</div>
                          <div class="text-body-2 font-weight-medium text-wrap">{{ edu.board_name || 'Not provided' }}</div>
                        </v-col>
                        <v-col cols="6" sm="4">
                          <div class="text-caption text-medium-emphasis">Medium</div>
                          <div class="text-body-2 font-weight-medium text-wrap">{{ edu.medium_of_study || 'Not provided' }}</div>
                        </v-col>
                        <v-col cols="6" sm="4">
                          <div class="text-caption text-medium-emphasis">Status</div>
                          <div class="text-body-2 font-weight-medium text-wrap">{{ edu.status || 'Not provided' }}</div>
                        </v-col>
                        <v-col v-if="edu.stream_specialization" cols="12" sm="6">
                          <div class="text-caption text-medium-emphasis">Stream / Specialization</div>
                          <div class="text-body-2 font-weight-medium text-wrap">{{ edu.stream_specialization }}</div>
                        </v-col>
                        <v-col v-if="edu.course_name" cols="12" sm="6">
                          <div class="text-caption text-medium-emphasis">Course</div>
                          <div class="text-body-2 font-weight-medium text-wrap">{{ edu.course_name }}</div>
                        </v-col>
                      </v-row>
                    </v-card-text>
                  </v-card>
                </v-col>
              </template>
              <ConfigField
                v-else
                :config="field"
                :data="tutorData[section.sectionKey] ? tutorData[section.sectionKey] : tutorData"
              />
            </template>
          </v-row>
        </v-card-text>
      </v-card>
    </template>
    <template #panel>
      <ProfileAreaPanel title="Sessions" message="Sessions for this mentor will show here." />
    </template>
  </ProfileWorkspace>
  <ProfileSectionDialog v-model="editorOpen" :title="editorTitle" :fields="editorFields" :values="editorValues"
    :saving="saving" @save="saveEditor" />
</template>
