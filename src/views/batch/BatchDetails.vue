<!--
  Batch details: one tutor, the students in the batch, teaching-hour progress,
  and the class sessions recorded for this batch.
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { mdiAlertCircleOutline, mdiRefresh } from '@mdi/js';
import AuthSnackbar from '@/components/shared/AuthSnackbar.vue';
import ConfirmationDialog from '@/components/dialog/ConfirmationDialog.vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import { useAuthSnackbar } from '@/composables/useAuthSnackbar';
import { decrypt, encrypt } from '@/utils/helpers/crypto';
import CommonHelpers from '@/utils/helpers/helper-functions';
import {
  asScheduleRecord,
  getScheduling,
  listScheduling,
  schedulingErrorMessage,
  startClassSession,
  type ScheduleRecord
} from '@/utils/scheduling/api';
import { formatScheduleDate } from '@/utils/scheduling/forms';
import ScheduleFormDialog from '@/components/schedule/ScheduleFormDialog.vue';
import batchForm from './config/batch_form';
import BatchHoursProgress from './components/BatchHoursProgress.vue';
import BatchHourStats from './components/BatchHourStats.vue';
import BatchRoster, { type RosterPerson } from './components/BatchRoster.vue';
import BatchSessions, { type BatchSessionItem } from './components/BatchSessions.vue';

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

interface BatchPlan {
  id: number;
  name: string;
  type: string;
  status: string;
  teachingHours: string;
  payable: string;
  start: string;
  end: string;
  classesPerWeek: string;
  grade: string;
  board: string;
  subjects: string;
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
  coordinator: StaffPerson | null;
  counsellor: StaffPerson | null;
  plan: BatchPlan | null;
  created: string;
  createdBy: string;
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

const pageHeaderConfig = computed(() => ({
  pageTitle: batch.value?.code || 'Batch',
  pageDescription: 'Tutor, students, teaching hours, and classes',
  breadcrumbs: [
    { title: 'Home', disabled: false, to: { name: 'Default' } },
    { title: 'Batches', disabled: false, to: { name: 'BatchList' } },
    { title: batch.value?.code || 'Details', disabled: true }
  ]
}));

const tutorPerson = computed(() => rosterFrom(batch.value?.tutor || null, 'MentorProfile'));

const studentPeople = computed(() =>
  (batch.value?.students || []).map((student, index) => {
    const person = rosterFrom(student, 'StudentProfile');
    return person ? { ...person, key: `${person.key}-${index}` } : null;
  }).filter((person): person is RosterPerson => person != null)
);

const team = computed(() => {
  const current = batch.value;
  return [
    { label: 'Academic coordinator', person: current?.coordinator || null },
    { label: 'Academic counsellor', person: current?.counsellor || null }
  ];
});

const bannerSummary = computed(() => {
  const current = batch.value;
  if (!current) return '';
  const tutor = current.tutor?.name || 'No tutor assigned';
  const count = current.students.length;
  const students = count === 1 ? '1 student' : `${count} students`;
  const subjects = current.subjects.join(', ');
  return [tutor, students, subjects].filter(Boolean).join(' · ');
});

const planFacts = computed(() => {
  const current = batch.value;
  if (!current) return [];
  const facts = [
    { label: 'Fee / hour', value: current.fee, color: 'primary' },
    { label: 'Travel allowance', value: current.travel, color: 'warning' }
  ];
  const plan = current.plan;
  if (!plan) return facts;
  const period = [plan.start, plan.end].filter(Boolean).join(' – ');
  return [
    ...facts,
    { label: 'Plan', value: plan.name || '—', color: 'success' },
    { label: 'Type', value: plan.type || '—', color: 'primary' },
    { label: 'Status', value: plan.status || '—', color: plan.status ? statusColor(plan.status) : 'primary' },
    { label: 'Payable', value: plan.payable, color: 'warning' },
    { label: 'Plan hours', value: plan.teachingHours || '—', color: 'success' },
    { label: 'Classes / week', value: plan.classesPerWeek || '—', color: 'primary' },
    { label: 'Grade', value: plan.grade || '—', color: 'secondary' },
    { label: 'Board', value: plan.board || '—', color: 'secondary' },
    { label: 'Subjects on plan', value: plan.subjects || '—', color: 'primary' },
    ...(period ? [{ label: 'Period', value: period, color: 'warning' }] : [])
  ];
});

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('') || '?';
}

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
  const raw = text(value);
  const amount = Number(raw);
  if (!raw || !Number.isFinite(amount)) return '—';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

function clock(value: unknown) {
  const raw = text(value);
  return /^\d{2}:\d{2}/.test(raw) ? raw.slice(0, 5) : raw;
}

function minutesOf(value: unknown) {
  const raw = clock(value);
  const match = /^(\d{2}):(\d{2})$/.exec(raw);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function durationLabel(start: unknown, end: unknown) {
  const from = minutesOf(start);
  const to = minutesOf(end);
  if (from == null || to == null || to <= from) return '';
  const minutes = to - from;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  if (!rest) return `${hours} h`;
  return `${hours} h ${rest} min`;
}

function dateParts(value: unknown) {
  const raw = text(value);
  const label = formatScheduleDate(raw);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return { label, day: '', month: '' };
  const [year, month, day] = raw.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return {
    label,
    day: date.toLocaleDateString('en-GB', { day: '2-digit' }),
    month: date.toLocaleDateString('en-GB', { month: 'short' })
  };
}

function formatStamp(value: unknown) {
  const raw = text(value);
  const date = new Date(raw);
  if (!raw || Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function statusColor(status: string) {
  const value = status.toLowerCase();
  if (value === 'active' || value === 'approved' || value === 'completed') return 'success';
  if (value === 'on hold' || value === 'suspended' || value === 'pending' || value === 'pending approval') return 'warning';
  if (value === 'cancelled' || value === 'discontinued' || value === 'rejected') return 'error';
  if (value === 'expired') return 'secondary';
  return 'primary';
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

function staff(record: ScheduleRecord, idKey: string, nameKey: string, mobileKey: string, emailKey: string): StaffPerson | null {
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

function toPlan(value: unknown): BatchPlan | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  const id = Number(item.id);
  if (!Number.isInteger(id) || id <= 0) return null;
  const payable = money(item.payable_amount);
  return {
    id,
    name: text(item.plan_name) || text(item.plan_type) || 'Subscription',
    type: text(item.plan_type),
    status: text(item.subscription_status),
    teachingHours: text(item.teaching_hours),
    payable: payable !== '—' ? payable : money(item.price),
    start: formatScheduleDate(text(item.start_date)),
    end: formatScheduleDate(text(item.end_date)),
    classesPerWeek: text(item.classes_per_week),
    grade: text(item.grade_name),
    board: text(item.board),
    subjects: text(item.number_of_subjects)
  };
}

function toBatchView(record: ScheduleRecord): BatchView {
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
    coordinator: staff(record, 'academic_coordinator', 'academic_coordinator_name', 'academic_coordinator_mobile', 'academic_coordinator_email'),
    counsellor: staff(record, 'academic_counsellor', 'academic_counsellor_name', 'academic_counsellor_mobile', 'academic_counsellor_email'),
    plan: toPlan(record.subscription_details),
    created: formatStamp(record.created),
    createdBy: text(record.created_by_name)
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
    batch.value = toBatchView(record);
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

const startMessage = computed(() => {
  const label = batch.value?.code || 'this batch';
  return `This creates a class session for ${label}.`;
});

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
      <v-skeleton-loader type="image" />
    </v-col>
    <v-col v-for="index in 4" :key="index" cols="12" sm="6" lg="3">
      <v-skeleton-loader type="article" />
    </v-col>
  </v-row>

  <v-row v-else-if="error" class="justify-center">
    <v-col cols="12" md="8">
      <v-card variant="outlined" class="bg-surface pa-8 text-center" rounded="lg">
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
    <v-row>
      <v-col cols="12">
        <v-card class="batchBanner text-surface overflow-hidden" elevation="0" rounded="lg">
          <v-card-text class="py-6 px-6 px-md-8">
            <v-row align="center">
              <v-col cols="12" md="8">
                <p class="text-body-1 mb-2">Batch</p>
                <h2 class="text-h4 text-sm-h3 text-break mb-2">{{ batch.code }}</h2>
                <p v-if="batch.name" class="text-h6 text-break mb-2">{{ batch.name }}</p>
                <p class="text-body-1 text-break mb-0">{{ bannerSummary }}</p>
                <div class="d-flex flex-wrap ga-2 mt-4">
                  <v-chip v-if="batch.status" size="small" variant="flat" color="surface" class="text-primary">
                    {{ batch.status }}
                  </v-chip>
                  <v-chip v-if="batch.mode" size="small" variant="outlined" color="surface">{{ batch.mode }}</v-chip>
                  <v-chip v-for="subject in batch.subjects" :key="subject" size="small" variant="outlined" color="surface">
                    {{ subject }}
                  </v-chip>
                </div>
                <p v-if="batch.created || batch.createdBy" class="text-body-2 mt-4 mb-0">
                  <span v-if="batch.created">Created {{ batch.created }}</span>
                  <span v-if="batch.created && batch.createdBy"> · </span>
                  <span v-if="batch.createdBy">by {{ batch.createdBy }}</span>
                </p>
              </v-col>
              <v-col cols="12" md="4">
                <div class="d-flex flex-column ga-2">
                  <v-btn color="surface" variant="flat" rounded="md" class="text-primary" block :disabled="!batch.active"
                    @click="askStartClass">
                    <template #prepend>
                      <SvgSprite name="custom-play" style="width: 18px; height: 18px" />
                    </template>
                    Start class
                  </v-btn>
                  <v-btn variant="outlined" color="surface" rounded="md" block @click="formOpen = true">
                    <template #prepend>
                      <SvgSprite name="custom-edit-outline" style="width: 18px; height: 18px" />
                    </template>
                    Edit batch
                  </v-btn>
                </div>
                <p v-if="!batch.active" class="text-body-2 mb-0 mt-3">
                  Classes can be started when the batch is active.
                </p>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <BatchHourStats :total="batch.totalHours" :delivered="batch.deliveredHours" :remaining="batch.remainingHours"
      :classes="sessionsLoading && sessionTotal === 0 ? null : sessionTotal" />

    <v-row>
      <v-col cols="12" md="8">
        <BatchSessions :sessions="sessions" :loading="sessionsLoading" :error="sessionError" :page="sessionPage"
          :pages="sessionPages" :total="sessionTotal" @page="onSessionPage" />
      </v-col>

      <v-col cols="12" md="4">
        <v-row>
          <v-col cols="12">
            <BatchHoursProgress :total="batch.totalHours" :delivered="batch.deliveredHours"
              :remaining="batch.remainingHours" />
          </v-col>
          <v-col cols="12">
            <BatchRoster :tutor="tutorPerson" :students="studentPeople" />
          </v-col>
          <v-col cols="12">
            <v-card variant="outlined" class="bg-surface" rounded="lg">
              <v-card-text class="pb-2">
                <h5 class="text-h5 mb-0">Academic team</h5>
              </v-card-text>
              <v-divider />
              <v-list class="py-0" aria-label="Academic team">
                <v-list-item v-for="member in team" :key="member.label" class="py-4 px-4 px-sm-6">
                  <template #prepend>
                    <v-avatar size="40" variant="tonal" color="secondary" rounded="md">
                      <span class="text-subtitle-1">{{ member.person ? initials(member.person.name) : '—' }}</span>
                    </v-avatar>
                  </template>
                  <h6 class="text-subtitle-1 mb-0 text-break">{{ member.person?.name || 'Not assigned' }}</h6>
                  <span class="text-caption text-lightText">{{ member.label }}</span>
                  <v-btn v-if="member.person?.mobile" variant="text" color="primary" class="px-0" size="small"
                    @click="CommonHelpers.launchDialpad(member.person.mobile)">
                    {{ member.person.mobile }}
                  </v-btn>
                  <a v-if="member.person?.email" class="d-block text-caption text-primary text-decoration-none text-break"
                    :href="`mailto:${member.person.email}`">
                    {{ member.person.email }}
                  </a>
                </v-list-item>
              </v-list>
            </v-card>
          </v-col>
          <v-col cols="12">
            <v-card variant="outlined" class="bg-surface" rounded="lg">
              <v-card-text class="pb-2">
                <h5 class="text-h5 mb-0">Plan and rates</h5>
              </v-card-text>
              <v-divider />
              <v-list class="py-2" aria-label="Plan and rates">
                <v-list-item v-for="fact in planFacts" :key="fact.label" rounded="md" class="px-4 px-sm-6">
                  <template #prepend>
                    <v-avatar size="8" :color="fact.color" />
                  </template>
                  <div class="d-flex justify-space-between align-start ga-3">
                    <span class="text-body-1 flex-shrink-0">{{ fact.label }}</span>
                    <span class="text-body-1 text-right text-break min-width-0">{{ fact.value }}</span>
                  </div>
                </v-list-item>
              </v-list>
              <p v-if="!batch.plan" class="text-body-1 text-lightText px-6 pb-6 mb-0">
                No subscription is linked to this batch.
              </p>
            </v-card>
          </v-col>
        </v-row>
      </v-col>
    </v-row>
  </template>

  <ScheduleFormDialog v-model="formOpen" :config="batchForm" :record="editing" @saved="onSaved" />
  <ConfirmationDialog v-model="startOpen" type="confirm" title="Start this class?" :message="startMessage"
    confirm-text="Start class" :loading="starting" @confirm="confirmStartClass" />
  <AuthSnackbar v-model="visible" :message="message" :type="type" />
</template>

<style lang="scss" scoped>
.batchBanner {
  background: rgb(var(--v-theme-darkprimary));
  position: relative;

  &::after {
    content: '';
    background-image: url(@/assets/images/analytics/img-dropbox-bg.svg);
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 0;
    opacity: 0.5;
    background-position: bottom right;
    background-size: 100%;
    background-repeat: no-repeat;
    pointer-events: none;
  }

  :deep(.v-card-text) {
    position: relative;
    z-index: 1;
  }
}
</style>
