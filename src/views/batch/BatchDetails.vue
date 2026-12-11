<!--
  Batch details: one tutor, the students in the batch, teaching-hour progress,
  and the class sessions recorded for this batch.
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { mdiAlertCircleOutline, mdiPencilOutline, mdiPlay, mdiRefresh } from '@mdi/js';
import AuthSnackbar from '@/components/shared/AuthSnackbar.vue';
import ConfirmationDialog from '@/components/dialog/ConfirmationDialog.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import ProfileSectionBody from '@/components/profile/ProfileSectionBody.vue';
import { useAuthSnackbar } from '@/composables/useAuthSnackbar';
import { decrypt, encrypt } from '@/utils/crypto';
import {
  asScheduleRecord,
  getScheduling,
  listScheduling,
  schedulingErrorMessage,
  startClassSession,
  type ScheduleRecord
} from '@/utils/scheduling/api';
import $format from '@/utils/format';
import ScheduleFormDialog from '@/components/schedule/ScheduleFormDialog.vue';
import batchForm from './config/batch_form';
import {
  detailsPageHeader,
  detailSections,
  stakeholderRoles,
  startClassConfirm,
  startClassMessage,
  startClassTitle,
  unassignedLabel
} from './config/batchdetails';
import { hoursLabel } from './components/batchHours';
import BatchRoster, { type RosterGroup, type RosterPerson } from './components/BatchRoster.vue';
import BatchSessionProgress from './components/BatchSessionProgress.vue';
import BatchSessions, { type BatchSessionItem } from './components/BatchSessions.vue';
import {
  fetchStudentSubscription,
  fetchStudentSubscriptions,
  subscriptionFrom,
  type StudentSubscriptionRecord
} from '@/views/subscription/subscriptionApi';

interface PersonLink {
  id: number;
  name: string;
  code: string;
}

interface StaffPerson {
  id: number;
  name: string;
  mobile: string;
  email: string;
}

interface BatchView {
  id: number;
  code: string;
  name: string;
  status: string;
  active: boolean;
  mode: string;
  fee: string;
  travel: string;
  totalHours: number | null;
  deliveredHours: number | null;
  remainingHours: number | null;
  tutor: PersonLink | null;
  students: PersonLink[];
  subjects: string[];
  counsellor: StaffPerson | null;
  admissionCounsellor: StaffPerson | null;
  recruiters: PersonLink[];
  plan: StudentSubscriptionRecord | null;
  created: string;
  createdBy: string;
  endDate: string;
}

const route = useRoute();
const loading = ref(false);
const sessionsLoading = ref(false);
const error = ref<string | null>(null);
const sessionError = ref('');
const batch = ref<BatchView | null>(null);
const editing = ref<ScheduleRecord | null>(null);
const sessions = ref<BatchSessionItem[]>([]);
const sessionPage = ref(1);
const sessionPages = ref(1);
const sessionTotal = ref(0);
const formOpen = ref(false);
const startOpen = ref(false);
const starting = ref(false);
const { visible, message, type, showSuccess, showError } = useAuthSnackbar();

const batchId = computed(() => {
  try {
    const value = Number(decrypt(String(route.params.id || '')));
    return Number.isInteger(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
});

const pageHeaderConfig = computed(() => detailsPageHeader(batch.value?.code || ''));

const studentPeople = computed(() =>
  (batch.value?.students || []).map((student, index) => {
    const person = rosterFrom(student, 'StudentProfile');
    return person ? { ...person, key: `${person.key}-${index}` } : null;
  }).filter((person): person is RosterPerson => person != null)
);

function displayValue(value: string) {
  return value && value !== '—' ? value : '';
}

const sectionValues = computed(() => {
  const current = batch.value;
  if (!current) return {};
  const remaining = current.totalHours != null && current.totalHours > 0
    ? hoursLabel(current.remainingHours)
    : '';
  return {
    details: {
      batch_id: current.code,
      created: current.created,
      created_by: current.createdBy,
      status: current.status,
      end_date: current.endDate,
      subject: current.subjects.join(', '),
      pay_rate: displayValue(current.fee),
      travel_allowance: displayValue(current.travel)
    },
    rates: {
      total_hours: displayValue(hoursLabel(current.totalHours)),
      remaining_hours: displayValue(remaining),
      subject: current.subjects.join(', '),
      pay_rate: displayValue(current.fee),
      travel_allowance: displayValue(current.travel)
    }
  };
});

const subscriptionRoute = computed(() => {
  const id = batch.value?.plan?.id;
  if (!id) return null;
  return { name: 'SubscriptionHistoryDetails', params: { id: encrypt(id) } };
});

const subscriptionName = computed(() => batch.value?.plan?.plan_name || batch.value?.plan?.plan_type || '');

function namedPerson(name: string | undefined, detail: string | undefined, to: RosterPerson['to'], key: string): RosterPerson {
  return {
    key,
    name: name || unassignedLabel,
    code: name ? detail || '' : '',
    to: name ? to : null
  };
}

const stakeholderGroups = computed((): RosterGroup[] => {
  const current = batch.value;
  if (!current) return [];
  const tutor = rosterFrom(current.tutor, 'MentorProfile');
  const recruiters = current.recruiters.length
    ? current.recruiters.map((person, index) => namedPerson(person.name, person.code, null, `recruiter-${index}`))
    : [namedPerson(undefined, undefined, null, 'recruiter')];
  const people: Record<string, RosterPerson[]> = {
    student: studentPeople.value.length
      ? studentPeople.value
      : [namedPerson(undefined, undefined, null, 'student')],
    tutors: [namedPerson(tutor?.name, tutor?.code, tutor?.to || null, 'tutor')],
    'academic-counsellor': [namedPerson(current.counsellor?.name, current.counsellor?.mobile, null, 'academic')],
    'admission-counsellor': [namedPerson(current.admissionCounsellor?.name, current.admissionCounsellor?.mobile, null, 'admission')],
    'tutor-recruiter': recruiters
  };
  return stakeholderRoles.map((role) => ({
    key: role.key,
    role: role.role,
    people: people[role.key] || [namedPerson(undefined, undefined, null, role.key)]
  }));
});

function text(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function recordOf(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function hoursValue(value: unknown) {
  if (value == null || value === '') return null;
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : null;
}

function money(value: unknown) {
  return $format.money(value);
}

function clock(value: unknown) {
  return $format.clock(value);
}

function durationLabel(start: unknown, end: unknown) {
  return $format.duration(start, end);
}

function dateParts(value: unknown) {
  return $format.dateParts(value);
}

function formatStamp(value: unknown) {
  return $format.datetime(value, '');
}

function person(idValue: unknown, name: string, code: string): PersonLink | null {
  const id = Number(idValue);
  if (!Number.isInteger(id) || id <= 0) return null;
  return { id, name: name || code || '—', code };
}

function personFrom(value: unknown): PersonLink | null {
  const record = recordOf(value);
  if (!record) return null;
  const user = recordOf(record.user);
  const id = Number(record.id);
  const name = text(record.name) || text(record.full_name) || text(record.student_name) || text(user?.full_name) || text(user?.name);
  const code = text(record.student_id) || text(record.student_code) || text(record.code) || text(record.tutor_id);
  const validId = Number.isInteger(id) && id > 0;
  if (!validId && !name) return null;
  return { id: validId ? id : 0, name: name || code || '—', code };
}

function peopleFrom(value: unknown) {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const people: PersonLink[] = [];
  for (const item of value) {
    const next = personFrom(item);
    if (!next) continue;
    const key = next.id > 0 ? `id:${next.id}` : `name:${next.name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    people.push(next);
  }
  return people;
}

function studentsOf(record: ScheduleRecord) {
  const listed = peopleFrom(record.student_details);
  if (listed.length) return listed;
  const nested = peopleFrom(record.students);
  if (nested.length) return nested;
  const single = person(record.student, text(record.student_name), text(record.student_code));
  return single ? [single] : [];
}

function subjectsOf(record: ScheduleRecord) {
  const names: string[] = [];
  const push = (value: string) => {
    if (value && !names.includes(value)) names.push(value);
  };
  for (const list of [record.subject_details, record.subjects]) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (typeof item === 'string' || typeof item === 'number') {
        const label = text(item);
        if (label && !/^\d+$/.test(label)) push(label);
        continue;
      }
      const row = recordOf(item);
      if (!row) continue;
      push(text(row.subject_name) || text(row.name));
    }
    if (names.length) return names;
  }
  push(text(record.subject_name));
  return names;
}

function staff(record: Record<string, unknown>, idKey: string, nameKey: string, mobileKey: string, emailKey: string): StaffPerson | null {
  const id = Number(record[idKey]);
  const name = text(record[nameKey]);
  if ((!Number.isInteger(id) || id <= 0) && !name) return null;
  return {
    id: Number.isInteger(id) && id > 0 ? id : 0,
    name: name || '—',
    mobile: text(record[mobileKey]),
    email: text(record[emailKey])
  };
}

function nestedRecord(value: unknown): Record<string, unknown> | null {
  return recordOf(value);
}

function recruitersOf(record: ScheduleRecord) {
  const named = [
    text(record.recruiter_name),
    text(record.tutor_recruiter_name),
    text(recordOf(record.tutor)?.recruiter_name),
    text(recordOf(record.student)?.tutor_recruiter_name),
    text(recordOf(record.student_details)?.tutor_recruiter_name)
  ].filter(Boolean);
  const unique = [...new Set(named)];
  return unique.map((name) => ({ id: 0, name, code: '' }));
}

function admissionCounsellorOf(record: ScheduleRecord): StaffPerson | null {
  const fromBatch = staff(record, 'admission_counsellor', 'admission_counsellor_name', 'admission_counsellor_mobile', 'admission_counsellor_email');
  if (fromBatch) return fromBatch;
  const subscription = nestedRecord(record.subscription_details);
  if (subscription) {
    const fromPlan = staff(subscription, 'admission_counsellor', 'admission_counsellor_name', 'admission_counsellor_mobile', 'admission_counsellor_email');
    if (fromPlan) return fromPlan;
  }
  const student = nestedRecord(record.student_details) || nestedRecord(record.student);
  if (student) {
    return staff(student, 'admission_counsellor', 'admission_counsellor_name', 'admission_counsellor_mobile', 'admission_counsellor_email');
  }
  return null;
}

function idOf(value: unknown) {
  if (typeof value === 'number' && Number.isInteger(value) && value > 0) return value;
  if (typeof value === 'string' && /^\d+$/.test(value)) return Number(value);
  const id = Number(recordOf(value)?.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function nestedPlan(record: ScheduleRecord) {
  return subscriptionFrom(record.current_subscription) || subscriptionFrom(record.subscription_details);
}

async function relatedPlan(record: ScheduleRecord) {
  const nested = nestedPlan(record);
  if (nested) return nested;
  const linkedId = idOf(record.subscription);
  if (linkedId) {
    try {
      return await fetchStudentSubscription(linkedId);
    } catch {
      return null;
    }
  }
  const studentId = idOf(record.student) || studentsOf(record).find((student) => student.id > 0)?.id || null;
  if (!studentId) return null;
  try {
    const rows = await fetchStudentSubscriptions(studentId);
    return rows.find((row) => row.subscription_status.toLowerCase() === 'active') || rows[0] || null;
  } catch {
    return null;
  }
}

function toBatchView(record: ScheduleRecord, plan: StudentSubscriptionRecord | null): BatchView {
  const status = text(record.batch_status) || text(record.status);
  const code = text(record.batch_id) || text(record.batch_code) || `#${record.id}`;
  const name = text(record.name);
  return {
    id: record.id,
    code,
    name: name && name !== code ? name : '',
    status,
    active: status.toLowerCase() === 'active',
    mode: text(record.batch_mode),
    fee: money(record.tuition_fee_per_hour),
    travel: money(record.travel_allowance),
    totalHours: hoursValue(record.batch_hours),
    deliveredHours: hoursValue(record.delivered_hours),
    remainingHours: hoursValue(record.remaining_hours),
    tutor: person(record.tutor, text(record.tutor_name), text(record.tutor_code)),
    students: studentsOf(record),
    subjects: subjectsOf(record),
    counsellor: staff(record, 'academic_counsellor', 'academic_counsellor_name', 'academic_counsellor_mobile', 'academic_counsellor_email'),
    admissionCounsellor: admissionCounsellorOf(record),
    recruiters: recruitersOf(record),
    plan,
    created: formatStamp(record.created),
    createdBy: text(record.created_by_name),
    endDate: $format.date(plan?.end_date || record.end_date, '')
  };
}

function toSessionView(record: ScheduleRecord): BatchSessionItem {
  const when = dateParts(record.session_date);
  const start = clock(record.check_in_time);
  const end = clock(record.check_out_time);
  return {
    id: record.id,
    reference: text(record.session_id) || text(record.reference_code) || `#${record.id}`,
    dateLabel: when.label,
    day: when.day,
    month: when.month,
    time: [start, end].filter(Boolean).join(' – '),
    duration: durationLabel(record.check_in_time, record.check_out_time),
    topic: text(record.topic_covered),
    status: text(record.status),
    note: text(record.note),
    student: text(record.student_name),
    subject: text(record.subject_name),
    mode: text(record.session_mode)
  };
}

function profileTo(name: 'StudentProfile' | 'MentorProfile', id: number) {
  return { name, params: { id: encrypt(id) } };
}

function rosterFrom(link: PersonLink | null, profile: 'StudentProfile' | 'MentorProfile'): RosterPerson | null {
  if (!link) return null;
  return {
    key: link.id > 0 ? String(link.id) : link.name,
    name: link.name,
    code: link.code,
    to: link.id > 0 ? profileTo(profile, link.id) : null
  };
}

async function loadSessions() {
  if (!batchId.value) return;
  sessionsLoading.value = true;
  sessionError.value = '';
  try {
    const result = await listScheduling('sessions', {
      page: sessionPage.value,
      pageSize: 10,
      query: { batch: batchId.value }
    });
    sessions.value = result.records.map(toSessionView);
    sessionPages.value = result.totalPages;
    sessionTotal.value = result.total;
  } catch (err) {
    sessions.value = [];
    sessionTotal.value = 0;
    sessionError.value = schedulingErrorMessage(err);
  } finally {
    sessionsLoading.value = false;
  }
}

async function load() {
  error.value = null;
  batch.value = null;
  editing.value = null;
  sessions.value = [];
  sessionTotal.value = 0;
  sessionError.value = '';
  if (!batchId.value) {
    error.value = 'This batch link is not valid.';
    return;
  }
  loading.value = true;
  try {
    const record = asScheduleRecord(await getScheduling('batches', batchId.value));
    if (!record) {
      error.value = 'Batch not found.';
      return;
    }
    editing.value = record;
    batch.value = toBatchView(record, await relatedPlan(record));
    sessionPage.value = 1;
    await loadSessions();
  } catch (err) {
    error.value = schedulingErrorMessage(err);
  } finally {
    loading.value = false;
  }
}

function onSessionPage(next: number) {
  sessionPage.value = next;
  loadSessions();
}

const startMessage = computed(() => startClassMessage(batch.value?.code || ''));

function askStartClass() {
  if (!batch.value?.active) return;
  startOpen.value = true;
}

async function confirmStartClass() {
  if (!batchId.value || starting.value) return;
  starting.value = true;
  try {
    await startClassSession(batchId.value);
    startOpen.value = false;
    showSuccess('Class started.');
    await load();
  } catch (err) {
    showError(schedulingErrorMessage(err));
  } finally {
    starting.value = false;
  }
}

async function onSaved(text: string) {
  showSuccess(text);
  await load();
}

watch(batchId, () => {
  sessionPage.value = 1;
  load();
}, { immediate: true });
</script>

<template>
  <ComponentTitle :config="pageHeaderConfig" />

  <v-row v-if="loading">
    <v-col cols="12">
      <v-skeleton-loader type="article" />
    </v-col>
    <v-col cols="12">
      <v-skeleton-loader type="list-item-avatar-two-line@3" />
    </v-col>
  </v-row>

  <v-row v-else-if="error" class="justify-center">
    <v-col cols="12" md="8">
      <v-card variant="outlined" class="bg-surface pa-8 text-center" rounded="md">
        <v-icon :icon="mdiAlertCircleOutline" size="64" color="error" class="mb-4" />
        <h2 class="text-h6 mb-3">Could not open this batch</h2>
        <p class="text-body-1 text-lightText mb-6">{{ error }}</p>
        <v-btn color="primary" variant="flat" rounded="md" @click="load">
          <template #prepend>
            <v-icon :icon="mdiRefresh" />
          </template>
          Retry
        </v-btn>
      </v-card>
    </v-col>
  </v-row>

  <template v-else-if="batch">
    <ProfileSectionBody v-for="section in detailSections" :key="section.sectionKey" :section="section"
      :values="sectionValues">
      <template v-if="section.sectionKey === 'details'" #card-actions>
        <div class="d-flex flex-column flex-sm-row ga-2">
          <v-btn variant="flat" color="primary" size="small" class="text-none font-weight-medium"
            :disabled="!batch.active" @click="askStartClass">
            <v-icon :icon="mdiPlay" start />
            Start class
          </v-btn>
          <v-btn variant="flat" color="primary" size="small" class="text-none font-weight-medium"
            @click="formOpen = true">
            <v-icon :icon="mdiPencilOutline" start />
            Edit
          </v-btn>
        </div>
      </template>
    </ProfileSectionBody>
    <v-row class="mb-4">
      <v-col cols="12" md="5">
        <v-card variant="outlined" class="bg-surface h-100">
          <v-card-text class="pa-4 pa-md-5">
            <div class="text-caption text-medium-emphasis mb-1">Subscription</div>
            <div class="text-h6 text-break mb-3">{{ subscriptionName || 'No subscription linked' }}</div>
            <v-btn v-if="subscriptionRoute" variant="text" color="primary" class="text-none px-0"
              :to="subscriptionRoute">
              Open subscription
            </v-btn>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" md="7">
        <BatchSessionProgress :total="batch.totalHours" :delivered="batch.deliveredHours"
          :remaining="batch.remainingHours" />
      </v-col>
    </v-row>

    <BatchRoster :groups="stakeholderGroups" class="mb-4" />

    <p v-if="!batch.active" class="text-body-2 text-medium-emphasis mb-4">
      Classes can be started when the batch is active.
    </p>

    <BatchSessions :sessions="sessions" :loading="sessionsLoading" :error="sessionError" :page="sessionPage"
      :pages="sessionPages" :total="sessionTotal" @page="onSessionPage" />
  </template>

  <ScheduleFormDialog v-model="formOpen" :config="batchForm" :record="editing" @saved="onSaved" />
  <ConfirmationDialog v-model="startOpen" type="confirm" :title="startClassTitle" :message="startMessage"
    :confirm-text="startClassConfirm" :loading="starting" @confirm="confirmStartClass" />
  <AuthSnackbar v-model="visible" :message="message" :type="type" />
</template>
