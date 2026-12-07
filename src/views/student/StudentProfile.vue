<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '@/utils/api/axios';
import URLS from '@/utils/urls';
import { decrypt } from '@/utils/helpers/crypto';
import ProfileWorkspace from '@/components/profile/ProfileWorkspace.vue';
import ProfileAreaPanel from '@/components/profile/ProfileAreaPanel.vue';
import ProfileSectionBody from '@/components/profile/ProfileSectionBody.vue';
import ProfileSectionDialog from '@/components/profile/ProfileSectionDialog.vue';
import StudentIdentityPanel, { type StudentQuickAction } from './components/StudentIdentityPanel.vue';
import StudentAvailablePlans from './components/StudentAvailablePlans.vue';
import StudentSessions from './components/StudentSessions.vue';
import ScheduleFormDialog from '@/components/schedule/ScheduleFormDialog.vue';
import type { ScheduleFormConfig } from '@/utils/scheduling/forms';
import counsellingForm from '@/views/counselling/config/counselling_form';
import demoForm from '@/views/demo/config/demo_form';
import virtualInteractionForm from '@/views/virtual-interaction/config/virtual_interaction_form';
import ConfirmationDialog from '@/components/dialog/ConfirmationDialog.vue';
import AuthSnackbar from '@/components/shared/AuthSnackbar.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import pageConfig from './config/student_profile';
import {
  collectionBody,
  normalizeStudentProfile,
  profileSections,
  sectionBody,
  withOptionChoices,
  type ProfileRecord,
  type ProfileSection,
  type StudentProfileBody
} from './config/profile_fields';
import type { ChoiceMap } from '@/utils/choice';
import type { MasterOptionKey } from '@/components/profile/profileFields';
import { valuesFromRecord } from '@/components/profile/profileFields';
import { useAuthStore } from '@/stores/auth';
import $keys from '@/utils/keys';
import { mdiAccountOutline, mdiArrowLeft, mdiCalendarBlankOutline, mdiCogOutline, mdiCreditCardOutline, mdiPencilOutline, mdiPlus } from '@mdi/js';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const error = ref<string | null>(null);
const studentId = computed(() => {
  try {
    return decrypt(String(route.params.id || ''));
  } catch {
    return '';
  }
});

const workspaceTabs = [
  { value: 'profile', title: 'Profile', icon: mdiAccountOutline },
  { value: 'session', title: 'Session', icon: mdiCalendarBlankOutline },
  { value: 'subscription', title: 'Subscription', icon: mdiCreditCardOutline },
  { value: 'setting', title: 'Setting', icon: mdiCogOutline }
] as const;

const authStore = useAuthStore();
const isStudentAccount = computed(() => authStore.getUser()?.account_type === $keys.ACCOUNT_STUDENT);

const activeAction = ref<StudentQuickAction | null>(null);
const scheduleForm = ref<ScheduleFormConfig | null>(null);
const scheduleOpen = ref(false);
const scheduleInitial = ref<Record<string, string>>({});
const scheduleLabels = ref<Record<string, string>>({});

const scheduleFormByAction: Record<string, ScheduleFormConfig> = {
  counselling: counsellingForm,
  'virtual-interaction': virtualInteractionForm,
  demo: demoForm
};

const openStudentAction = (action: StudentQuickAction) => {
  const form = scheduleFormByAction[action.key];
  if (form) {
    scheduleForm.value = form;
    scheduleInitial.value = { student: String(studentData.value.id || '') };
    scheduleLabels.value = { student: String(profileView.value.values.display_name || '') };
    scheduleOpen.value = true;
    return;
  }
  activeAction.value = action;
};

const onScheduleSaved = (text: string) => {
  showNotice(text, 'success');
};
const studentData = ref<ProfileRecord>({});
const profileExists = ref(false);
const pendingPhoto = ref('');
const masterOptions = ref<Record<MasterOptionKey, ChoiceMap>>({ classes: {}, subjects: {} });
const saving = ref(false);
const noticeOpen = ref(false);
const notice = ref('');
const noticeType = ref<'success' | 'error'>('success');
const editorOpen = ref(false);
const editorMode = ref<'add' | 'edit'>('edit');
const editorSection = ref<ProfileSection | null>(null);
const editorValues = ref<Record<string, unknown>>({});
const editorIndex = ref<number | null>(null);
const deleteTarget = ref<{ section: ProfileSection; index: number } | null>(null);
const activeWorkspace = ref<(typeof workspaceTabs)[number]['value']>('profile');
const activeSection = ref(profileSections[0]?.sectionKey ?? '');
const profileView = computed(() => normalizeStudentProfile(studentData.value));
const optionMaps = computed<Record<MasterOptionKey, ChoiceMap>>(() => ({
  classes: { ...profileView.value.optionLabels.classes, ...masterOptions.value.classes },
  subjects: { ...profileView.value.optionLabels.subjects, ...masterOptions.value.subjects }
}));
const sections = computed(() => withOptionChoices(profileSections, optionMaps.value));
const sectionLinks = computed(() =>
  sections.value.map((section) => ({ key: section.sectionKey, title: section.navTitle }))
);
const studentCity = computed(() => {
  const addresses = profileView.value.addresses;
  const named = addresses.filter((address) => String(address.city || '').trim());
  const primary = named.find((address) => address.is_primary_service_location);
  return String((primary || named[0])?.city || '').trim();
});
const sectionValues = computed(() => {
  const values: Record<string, unknown> = {
    addresses: profileView.value.addresses,
    guardians: profileView.value.guardians,
    subject_requirements: profileView.value.subjectRequirements,
    preferred_time_slots: profileView.value.preferredTimeSlots
  };
  for (const section of sections.value) {
    if (section.layout === 'fields') values[section.sectionKey] = profileView.value.values;
  }
  return values;
});

const apiMessage = (err: unknown, fallback: string) => {
  const failure = err as {
    message?: string;
    response?: { data?: { message?: string; detail?: string; errors?: Record<string, unknown> } };
  };
  const data = failure.response?.data;
  const errors = data?.errors;
  if (errors && typeof errors === 'object') {
    const first = Object.values(errors)[0];
    if (typeof first === 'string') return first;
    if (Array.isArray(first) && first.length) return String(first[0]);
  }
  if (data && typeof data === 'object') {
    const fieldError = Object.values(data).find((value) => Array.isArray(value) || typeof value === 'string');
    if (typeof fieldError === 'string' && fieldError !== data.message) return fieldError;
    if (Array.isArray(fieldError) && fieldError.length) return String(fieldError[0]);
  }
  return data?.message || data?.detail || failure.message || fallback;
};

const choiceMapFrom = (rows: unknown, labelFor: (row: ProfileRecord) => string): ChoiceMap => {
  const map: ChoiceMap = {};
  if (!Array.isArray(rows)) return map;
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const record = row as ProfileRecord;
    if (record.id == null) continue;
    const label = labelFor(record);
    if (label) map[String(record.id)] = label;
  }
  return map;
};

const loadMasterOptions = async () => {
  const [classes, subjects] = await Promise.allSettled([
    api.get<ProfileRecord[]>(URLS.MASTER_CLASSES),
    api.get<ProfileRecord[]>(URLS.MASTER_SUBJECTS)
  ]);
  masterOptions.value = {
    classes:
      classes.status === 'fulfilled'
        ? choiceMapFrom(classes.value, (row) => {
          const className = String(row.class_name || '');
          const grade = String(row.grade_name || '');
          return grade && grade !== className ? `${grade} · ${className}` : className;
        })
        : {},
    subjects:
      subjects.status === 'fulfilled'
        ? choiceMapFrom(subjects.value, (row) => String(row.subject_name || ''))
        : {}
  };
};

const fetchStudentProfile = async (quiet = false) => {
  if (!studentId.value) {
    error.value = 'Student ID is required';
    return;
  }

  if (!quiet) loading.value = true;
  error.value = null;

  try {
    const response = await api.get<ProfileRecord>(URLS.STUDENT_PROFILE, {
      params: { student_table_id: studentId.value }
    });
    if (response && typeof response === 'object' && !('config' in response)) {
      studentData.value = response;
      profileExists.value = true;
      pendingPhoto.value = '';
    }
  } catch (err: unknown) {
    const failure = err as { response?: { status?: number; data?: { message?: string } } };
    const missing = failure.response?.status === 404 || /not found/i.test(failure.response?.data?.message || '');
    if (quiet) return;
    if (missing && isStudentAccount.value) {
      profileExists.value = false;
      studentData.value = {};
      error.value = null;
      return;
    }
    console.error('Error fetching student profile:', err);
    error.value = apiMessage(err, 'Failed to load student profile');
  } finally {
    loading.value = false;
  }
};

const showNotice = (message: string, type: 'success' | 'error') => {
  notice.value = message;
  noticeType.value = type;
  noticeOpen.value = true;
};

const savePhoto = (photo: string) => {
  if (!profileExists.value) {
    pendingPhoto.value = photo;
    studentData.value = { ...studentData.value, profile_picture: photo };
    showNotice('Photo added. Save personal details to create the profile.', 'success');
    return;
  }
  void persist({ student: { profile_picture: photo } });
};

const persist = async (body: StudentProfileBody) => {
  const creating = !profileExists.value;
  saving.value = true;
  try {
    if (creating) {
      if (!isStudentAccount.value) {
        showNotice('This student does not have a profile yet.', 'error');
        return false;
      }
      await api.post(URLS.STUDENT_PROFILE_CREATE, body);
      profileExists.value = true;
      pendingPhoto.value = '';
    } else {
      await api.patch(URLS.STUDENT_PROFILE_UPDATE, body, {
        params: { student_table_id: studentId.value }
      });
    }
    await fetchStudentProfile(true);
    showNotice(creating ? 'Profile created' : 'Profile saved', 'success');
    return true;
  } catch (err: unknown) {
    showNotice(apiMessage(err, 'Could not save the profile'), 'error');
    return false;
  } finally {
    saving.value = false;
  }
};

const collectionOf = (section: ProfileSection) => {
  if (section.sectionKey === 'addresses') return profileView.value.addresses;
  if (section.sectionKey === 'guardians') return profileView.value.guardians;
  if (section.sectionKey === 'subject_requirements') return profileView.value.subjectRequirements;
  if (section.sectionKey === 'preferred_time_slots') return profileView.value.preferredTimeSlots;
  return null;
};

const recordFor = (section: ProfileSection, index: number | null) => {
  const records = collectionOf(section);
  if (!records) return profileView.value.values;
  if (index === null) return null;
  return records[index] || null;
};

const openEditor = (section: ProfileSection, index: number | null = null) => {
  editorSection.value = section;
  editorIndex.value = index;
  editorMode.value = section.layout === 'fields' || index !== null ? 'edit' : 'add';
  editorValues.value = valuesFromRecord(section.fields, recordFor(section, index));
  editorOpen.value = true;
};

const saveEditor = async (values: ProfileRecord) => {
  const section = editorSection.value;
  if (!section) return;
  const records = collectionOf(section);
  if (!profileExists.value && section.sectionKey !== 'student') {
    showNotice('Save personal details and a profile photo before the other sections.', 'error');
    return;
  }
  if (!records) {
    const body = sectionBody(section, values);
    if (!profileExists.value) {
      if (!pendingPhoto.value.startsWith('data:image')) {
        showNotice('Add a profile photo before creating the profile.', 'error');
        return;
      }
      body.student = { ...(body.student || {}), profile_picture: pendingPhoto.value };
    }
    if (await persist(body)) editorOpen.value = false;
    return;
  }

  const next = records.map((record) => ({ ...record }));
  if (editorMode.value === 'add') next.push(values);
  else if (editorIndex.value !== null) next.splice(editorIndex.value, 1, values);

  if (section.sectionKey === 'subject_requirements') {
    const subjectId = String(values.subject || '');
    const duplicate = next.filter((row) => String(row.subject || '') === subjectId).length > 1;
    if (subjectId && duplicate) {
      showNotice('This subject is already on the profile.', 'error');
      return;
    }
  }
  if (section.sectionKey === 'preferred_time_slots') {
    const clock = (value: unknown) => {
      const match = String(value ?? '').trim().match(/^(\d{2}):(\d{2})(?::(\d{2}))?$/);
      return match ? `${match[1]}:${match[2]}:${match[3] || '00'}` : '';
    };
    const start = clock(values.start_time);
    const end = clock(values.end_time);
    if (start && end && end <= start) {
      showNotice('End time must be after start time.', 'error');
      return;
    }
  }
  if (section.sectionKey === 'addresses' && values.is_primary_service_location === true) {
    const primaryIndex = editorMode.value === 'add' ? next.length - 1 : editorIndex.value;
    next.forEach((row, index) => {
      row.is_primary_service_location = index === primaryIndex;
    });
  }
  if (await persist(collectionBody(section, next))) editorOpen.value = false;
};

const confirmDelete = (section: ProfileSection, index: number) => {
  deleteTarget.value = { section, index };
};

const removeRecord = async () => {
  const target = deleteTarget.value;
  if (!target) return;
  if (!profileExists.value) {
    showNotice('Save personal details and a profile photo before the other sections.', 'error');
    return;
  }
  const records = collectionOf(target.section);
  if (!records) return;
  const next = records.filter((_, index) => index !== target.index);
  if (await persist(collectionBody(target.section, next))) deleteTarget.value = null;
};

onMounted(() => {
  void loadMasterOptions();
  if (studentId.value) {
    void fetchStudentProfile();
  } else {
    error.value = 'Student ID is required';
  }
});
</script>

<template>
  <ProfileWorkspace v-model:workspace="activeWorkspace" v-model:section="activeSection" :tabs="workspaceTabs"
    :sections="sectionLinks" :loading="loading" :error="error" error-action-label="Back to Student List"
    :error-icon="mdiArrowLeft" @retry="router.push({ name: 'StudentList' })">
    <template #title>
      <ComponentTitle :config="pageConfig.pageHeaderConfig" />
    </template>
    <template #identity>
      <StudentIdentityPanel :profile="profileView" @change="savePhoto" @action="openStudentAction"
        @sessions="activeWorkspace = 'session'" />
    </template>
    <template #profile>
      <v-alert v-if="!profileExists && !loading && !error" type="info" variant="tonal" class="mb-4" rounded="md">
        Name, mobile, email, and country come from signup. Add a profile photo, then save personal details to create
        the profile.
      </v-alert>
      <template v-for="section in sections" :key="section.sectionKey">
        <ProfileSectionBody :section="section" :values="sectionValues" @edit="openEditor(section, $event)"
          @remove="confirmDelete(section, $event)">
          <template #card-actions>
            <v-btn v-if="section.layout === 'fields'" variant="flat" color="primary" size="small"
              class="text-none font-weight-medium" :disabled="saving" @click="openEditor(section)">
              <v-icon :icon="mdiPencilOutline" start />
              Edit
            </v-btn>
            <v-btn v-else variant="flat" color="primary" size="small" class="text-none font-weight-medium"
              :disabled="saving" @click="openEditor(section, null)">
              <v-icon :icon="mdiPlus" start />
              Add
            </v-btn>
          </template>
        </ProfileSectionBody>
      </template>
      <!-- <v-card v-for="section in profileSections" :id="section.sectionKey" :key="section.sectionKey"
        class="profile-section mb-4 bg-surface" variant="outlined" rounded="md">
        <v-card-item class="px-4 px-md-5 py-3">
          <div class="d-flex align-center justify-space-between ga-3">
            <div class="text-h5 font-weight-medium">{{ section.title }}</div>
            <v-btn v-if="section.layout === 'fields'" variant="text" color="primary" class="text-none"
              :disabled="saving" @click="openEditor(section)">
              <v-icon :icon="mdiPencilOutline" start />
              Edit
            </v-btn>
            <v-btn v-else variant="text" color="primary" class="text-none" :disabled="saving"
              @click="openEditor(section, null)">
              <v-icon :icon="mdiPlus" start />
              Add
            </v-btn>
          </div>
        </v-card-item>
        <v-divider />
        <v-card-text class="pa-4 pa-md-5">

        </v-card-text>
      </v-card> -->
    </template>
    <template #panel>
      <StudentSessions v-if="activeWorkspace === 'session'" :student-id="studentId" />
      <StudentAvailablePlans v-else-if="activeWorkspace === 'subscription'" :student-id="studentId"
        :class-id="String(profileView.values.class_name || '')" :board="String(profileView.values.board || '')"
        :city="studentCity" />
      <ProfileAreaPanel v-else title="Setting" message="Settings for this student will show here." />
    </template>
  </ProfileWorkspace>

  <ProfileSectionDialog v-model="editorOpen" :title="editorSection?.title" :fields="editorSection?.fields || []"
    :values="editorValues" :mode="editorMode" :saving="saving" @save="saveEditor" />
  <ConfirmationDialog :model-value="Boolean(deleteTarget)" type="delete" title="Delete this record?"
    message="This removes it from the student profile." :loading="saving"
    @update:model-value="deleteTarget = $event ? deleteTarget : null" @confirm="removeRecord" />
  <ConfirmationDialog :model-value="Boolean(activeAction)" type="info" :title="activeAction?.label || ''"
    :message="activeAction?.message || ''" confirm-text="Close"
    @update:model-value="activeAction = $event ? activeAction : null" @confirm="activeAction = null" />
  <ScheduleFormDialog v-model="scheduleOpen" :config="scheduleForm" :initial-values="scheduleInitial"
    :labels="scheduleLabels" @saved="onScheduleSaved" />
  <AuthSnackbar v-model="noticeOpen" :message="notice" :type="noticeType" />
</template>
