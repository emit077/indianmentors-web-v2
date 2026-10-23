<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '@/utils/api/axios';
import URLS from '@/utils/urls';
import { decrypt } from '@/utils/helpers/crypto';
import ProfileWorkspace from '@/components/profile/ProfileWorkspace.vue';
import ProfileAreaPanel from '@/components/profile/ProfileAreaPanel.vue';
import ProfileSectionBody from '@/components/profile/ProfileSectionBody.vue';
import ProfileRecordDialog from './components/ProfileRecordDialog.vue';
import ProfileSectionDialog from './components/ProfileSectionDialog.vue';
import StudentIdentityPanel from './components/StudentIdentityPanel.vue';
import AuthSnackbar from '@/components/shared/AuthSnackbar.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import pageConfig from './config/student_profile';
import { normalizeStudentProfile, profileSections, type AddressView, type DocumentView, type GuardianView, type ProfileSection } from './config/profile_fields';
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

const studentData = ref<Record<string, any>>({});
const saving = ref(false);
const noticeOpen = ref(false);
const notice = ref('');
const noticeType = ref<'success' | 'error'>('success');
const sectionDialog = ref(false);
const editingSection = ref<ProfileSection | null>(null);
const recordDialog = ref(false);
const recordKind = ref<'address' | 'guardian' | 'document'>('address');
const recordMode = ref<'add' | 'edit'>('add');
const recordSection = ref<ProfileSection | null>(null);
const recordIndex = ref<number | null>(null);
const recordDraft = ref<AddressView | GuardianView | DocumentView | null>(null);
const deleteTarget = ref<{ section: ProfileSection; index: number } | null>(null);
const activeWorkspace = ref<(typeof workspaceTabs)[number]['value']>('profile');
const activeSection = ref(profileSections[0]?.sectionKey ?? '');
const profileView = computed(() => normalizeStudentProfile(studentData.value));
const sectionLinks = computed(() =>
  profileSections.map((section) => ({ key: section.sectionKey, title: section.navTitle }))
);
const sectionValues = computed(() => {
  const values: Record<string, unknown> = {
    addresses: profileView.value.addresses,
    guardians: profileView.value.guardians,
    documents: profileView.value.documents
  };
  for (const section of profileSections) {
    if (section.layout === 'fields') values[section.sectionKey] = profileView.value.values;
  }
  return values;
});

const fetchStudentProfile = async () => {
  if (!studentId.value) {
    error.value = 'Student ID is required';
    return;
  }

  loading.value = true;
  error.value = null;

  try {
    const response = await api.get<Record<string, any>>(URLS.STUDENT_PROFILE, {
      params: { student_table_id: studentId.value }
    });
    if (response && typeof response === 'object' && !('config' in response)) {
      studentData.value = response;
    }
  } catch (err: unknown) {
    console.error('Error fetching student profile:', err);
    const failure = err as { message?: string; response?: { status?: number } };
    error.value = failure.message || 'Failed to load student profile';

    if (failure.response?.status === 404) {
      setTimeout(() => {
        router.push({ name: 'StudentList' });
      }, 2000);
    }
  } finally {
    loading.value = false;
  }
};

const showNotice = (message: string, type: 'success' | 'error') => {
  notice.value = message;
  noticeType.value = type;
  noticeOpen.value = true;
};

const applyFieldPatch = (data: Record<string, any>, patch: Record<string, unknown>, sectionKey?: string) => {
  const stored: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(patch)) {
    if (key === 'tutor_learning_mode') stored.learning_mode = value;
    else if (key === 'tutor_backup_required') stored.backup_tutor_required = value;
    else stored[key] = value;
  }
  const next = { ...data, ...stored };
  const buckets =
    sectionKey === 'academic_details'
      ? ['academic', 'academic_details']
      : sectionKey === 'tutoring_preferences'
        ? ['tutoring_preference', 'tutoring_preferences']
        : sectionKey === 'tutor_preferences'
          ? ['tutor_preference', 'tutor_preferences']
          : [];
  if (buckets.length) {
    const name = buckets.find((item) => next[item] && typeof next[item] === 'object' && !Array.isArray(next[item])) || buckets[0];
    const current = next[name] && typeof next[name] === 'object' && !Array.isArray(next[name]) ? next[name] : {};
    next[name] = { ...current, ...stored };
  }
  return next;
};

const persist = async (patch: Record<string, unknown>, sectionKey?: string) => {
  const previous = studentData.value;
  studentData.value = applyFieldPatch(previous, patch, sectionKey);
  saving.value = true;
  try {
    await api.post(URLS.STUDENT_PROFILE_UPDATE, { student_table_id: studentId.value, ...patch });
    showNotice('Profile updated', 'success');
    return true;
  } catch (err: unknown) {
    studentData.value = previous;
    const failure = err as { message?: string };
    showNotice(failure.message || 'Could not update the profile', 'error');
    return false;
  } finally {
    saving.value = false;
  }
};

const openSectionEdit = (section: ProfileSection) => {
  editingSection.value = section;
  sectionDialog.value = true;
};

const saveSection = async (values: Record<string, unknown>) => {
  if (!editingSection.value) return;
  const patch: Record<string, unknown> = {};
  for (const field of editingSection.value.fields) patch[field.key] = values[field.key];
  if (await persist(patch, editingSection.value.sectionKey)) sectionDialog.value = false;
};

const collectionKind = (section: ProfileSection) => {
  if (section.layout === 'guardians') return 'guardian' as const;
  if (section.layout === 'documents') return 'document' as const;
  return 'address' as const;
};

const openRecord = (section: ProfileSection, index: number | null) => {
  recordSection.value = section;
  recordKind.value = collectionKind(section);
  recordMode.value = index === null ? 'add' : 'edit';
  recordIndex.value = index;
  if (index === null) recordDraft.value = null;
  else if (section.layout === 'addresses') recordDraft.value = profileView.value.addresses[index];
  else if (section.layout === 'guardians') recordDraft.value = profileView.value.guardians[index];
  else recordDraft.value = profileView.value.documents[index];
  recordDialog.value = true;
};

const addressPayload = (address: AddressView) => ({
  address_type: address.addressType,
  country: address.country,
  state: address.state,
  city: address.city,
  locality: address.locality,
  street_address: address.streetAddress,
  pincode: address.pincode,
  landmark: address.landmark,
  is_primary: address.isPrimary,
  can_travel_to_tutor: address.canTravelToTutor,
  commute_notes: address.commuteNotes
});

const guardianPayload = (guardian: GuardianView) => ({
  name: guardian.name,
  relationship: guardian.relationship,
  mobile_number: guardian.mobileNumber,
  whatsapp_number: guardian.whatsappNumber,
  alternate_contact_number: guardian.alternateContactNumber,
  email: guardian.email,
  profession: guardian.profession,
  job_type: guardian.jobType,
  designation: guardian.designation,
  annual_income_range: guardian.annualIncomeRange,
  is_primary_contact: guardian.isPrimaryContact,
  roles: guardian.roles
});

const documentPayload = (document: DocumentView) => ({
  document_type: document.documentType,
  file: document.file,
  description: document.description,
  uploaded_at: document.uploadedAt
});

const saveRecord = async (record: AddressView | GuardianView | DocumentView) => {
  const section = recordSection.value;
  if (!section) return;
  const index = recordIndex.value;
  let patch: Record<string, unknown> = {};
  if (section.layout === 'addresses') {
    const list = profileView.value.addresses.map(addressPayload);
    const payload = addressPayload(record as AddressView);
    if (recordMode.value === 'add') list.push(payload);
    else if (index !== null) list.splice(index, 1, payload);
    patch = { addresses: list };
  } else if (section.layout === 'guardians') {
    const list = profileView.value.guardians.map(guardianPayload);
    const payload = guardianPayload(record as GuardianView);
    if (recordMode.value === 'add') list.push(payload);
    else if (index !== null) list.splice(index, 1, payload);
    patch = { guardians: list };
  } else {
    const list = profileView.value.documents.map(documentPayload);
    const payload = documentPayload(record as DocumentView);
    if (recordMode.value === 'add') list.push(payload);
    else if (index !== null) list.splice(index, 1, payload);
    patch = { documents: list };
  }
  if (await persist(patch)) recordDialog.value = false;
};

const confirmDelete = (section: ProfileSection, index: number) => {
  deleteTarget.value = { section, index };
};

const removeRecord = async () => {
  const target = deleteTarget.value;
  if (!target) return;
  let patch: Record<string, unknown> = {};
  if (target.section.layout === 'addresses') {
    patch = { addresses: profileView.value.addresses.map(addressPayload).filter((_, index) => index !== target.index) };
  } else if (target.section.layout === 'guardians') {
    patch = { guardians: profileView.value.guardians.map(guardianPayload).filter((_, index) => index !== target.index) };
  } else {
    patch = { documents: profileView.value.documents.map(documentPayload).filter((_, index) => index !== target.index) };
  }
  if (await persist(patch)) deleteTarget.value = null;
};

onMounted(() => {
  if (studentId.value) {
    fetchStudentProfile();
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
      <StudentIdentityPanel :profile="profileView" />
    </template>
    <template #profile>
      <v-card v-for="section in profileSections" :id="section.sectionKey" :key="section.sectionKey"
        class="profile-section mb-4 bg-surface" variant="outlined" rounded="md">
        <v-card-item class="px-4 px-md-5 py-3">
          <div class="d-flex align-center justify-space-between ga-3">
            <div class="text-h5 font-weight-medium">{{ section.title }}</div>
            <v-btn v-if="section.layout === 'fields'" variant="text" color="primary" class="text-none"
              :disabled="saving" @click="openSectionEdit(section)">
              <v-icon :icon="mdiPencilOutline" start />
              Edit
            </v-btn>
            <v-btn v-else variant="text" color="primary" class="text-none" :disabled="saving"
              @click="openRecord(section, null)">
              <v-icon :icon="mdiPlus" start />
              Add
            </v-btn>
          </div>
        </v-card-item>
        <v-divider />
        <v-card-text class="pa-4 pa-md-5">
          <ProfileSectionBody :section="section" :values="sectionValues" @edit="openRecord(section, $event)"
            @remove="confirmDelete(section, $event)">
            <template #address_type="{ field, value }">
              <v-chip color="primary" variant="flat" rounded="sm" class="mt-n12 font-weight-bold" size="small">
                {{ value.addressType }}
              </v-chip>
            </template>
          </ProfileSectionBody>
        </v-card-text>
      </v-card>
    </template>
    <template #panel>
      <ProfileAreaPanel v-if="activeWorkspace === 'session'" title="Session"
        message="Sessions for this student will show here." />
      <ProfileAreaPanel v-else-if="activeWorkspace === 'subscription'" title="Subscription"
        message="Subscription details for this student will show here." />
      <ProfileAreaPanel v-else title="Setting" message="Settings for this student will show here." />
    </template>
  </ProfileWorkspace>

  <ProfileSectionDialog v-model="sectionDialog" :section="editingSection" :values="profileView.values" :saving="saving"
    @save="saveSection" />
  <ProfileRecordDialog v-model="recordDialog" :kind="recordKind" :mode="recordMode" :record="recordDraft"
    :saving="saving" @save="saveRecord" />
  <v-dialog :model-value="Boolean(deleteTarget)" max-width="420"
    @update:model-value="deleteTarget = $event ? deleteTarget : null">
    <v-card rounded="md">
      <v-card-title class="text-h6 pa-4">Delete this record?</v-card-title>
      <v-card-text class="text-body-2">This removes it from the student profile.</v-card-text>
      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="text" class="text-none" :disabled="saving" @click="deleteTarget = null">Cancel</v-btn>
        <v-btn color="error" class="text-none" :loading="saving" @click="removeRecord">Delete</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
  <AuthSnackbar v-model="noticeOpen" :message="notice" :type="noticeType" />
</template>
