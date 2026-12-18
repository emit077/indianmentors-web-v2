import { api } from '@/utils/axios';
import URLS from '@/constants/urls';
import { LOCATION_AUTO, LOCATION_MANUAL } from '@/utils/geolocation';
import { formatScheduleDate, type ScheduleFormConfig, type ScheduleResource, type ScheduleValues } from './forms';
import type { ScheduleOption } from './options';

export interface ScheduleRecord {
  id: number;
  [key: string]: unknown;
}

export interface ScheduleListRow {
  id: number;
  reference: string;
  name: string;
  student: string;
  teacher: string;
  tutor: string;
  counsellor: string;
  interviewer: string;
  schedule: string;
  status: string;
  students: string;
  verification: string;
  [key: string]: string | number;
}

export interface ScheduleFormState {
  values: ScheduleValues;
  labels: Record<string, string>;
  seeds: Partial<Record<'students' | 'tutors' | 'subjects' | 'staff' | 'batches', ScheduleOption[]>>;
}

interface ResourceSpec {
  list: string;
  create: string;
  detail: (id: number) => string;
  update: (id: number) => string;
  remove: (id: number) => string;
  collection: string;
}

const resources: Record<ScheduleResource, ResourceSpec> = {
  counsellings: {
    list: URLS.SCHEDULING_COUNSELLING_LIST,
    create: URLS.SCHEDULING_COUNSELLING_CREATE,
    detail: URLS.SCHEDULING_COUNSELLING,
    update: URLS.SCHEDULING_COUNSELLING_UPDATE,
    remove: URLS.SCHEDULING_COUNSELLING_DELETE,
    collection: 'counselling_sessions'
  },
  interviews: {
    list: URLS.SCHEDULING_INTERVIEW_LIST,
    create: URLS.SCHEDULING_INTERVIEW_CREATE,
    detail: URLS.SCHEDULING_INTERVIEW,
    update: URLS.SCHEDULING_INTERVIEW_UPDATE,
    remove: URLS.SCHEDULING_INTERVIEW_DELETE,
    collection: 'teacher_interviews'
  },
  'virtual-interactions': {
    list: URLS.SCHEDULING_VIRTUAL_LIST,
    create: URLS.SCHEDULING_VIRTUAL_CREATE,
    detail: URLS.SCHEDULING_VIRTUAL,
    update: URLS.SCHEDULING_VIRTUAL_UPDATE,
    remove: URLS.SCHEDULING_VIRTUAL_DELETE,
    collection: 'virtual_interactions'
  },
  demos: {
    list: URLS.SCHEDULING_DEMO_LIST,
    create: URLS.SCHEDULING_DEMO_CREATE,
    detail: URLS.SCHEDULING_DEMO,
    update: URLS.SCHEDULING_DEMO_UPDATE,
    remove: URLS.SCHEDULING_DEMO_DELETE,
    collection: 'demo_sessions'
  },
  batches: {
    list: URLS.SCHEDULING_BATCH_LIST,
    create: URLS.SCHEDULING_BATCH_CREATE,
    detail: URLS.SCHEDULING_BATCH,
    update: URLS.SCHEDULING_BATCH_UPDATE,
    remove: URLS.SCHEDULING_BATCH_DELETE,
    collection: 'batches'
  },
  sessions: {
    list: URLS.SCHEDULING_CLASS_LIST,
    create: URLS.SCHEDULING_CLASS_CREATE,
    detail: URLS.SCHEDULING_CLASS,
    update: URLS.SCHEDULING_CLASS_UPDATE,
    remove: URLS.SCHEDULING_CLASS_DELETE,
    collection: 'class_sessions'
  }
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function text(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function clock(value: unknown) {
  const raw = text(value);
  return /^\d{2}:\d{2}/.test(raw) ? raw.slice(0, 5) : raw;
}

function schedule(date: unknown, time: unknown, end?: unknown) {
  const when = [formatScheduleDate(text(date)), clock(time), end ? clock(end) : ''].filter(Boolean);
  return when.join(' · ');
}

function option(id: unknown, title: unknown): ScheduleOption | null {
  const value = text(id);
  if (!value) return null;
  return { title: text(title) || value, value };
}

function detailOptions(value: unknown, titleKey: string) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((row) => {
    const record = asRecord(row);
    const next = option(
      record?.id,
      record?.[titleKey] || record?.name || record?.full_name || record?.student_name || record?.subject_name
    );
    return next ? [next] : [];
  });
}

export function schedulingErrorMessage(error: unknown) {
  const data = asRecord((error as { response?: { data?: unknown } })?.response?.data);
  if (!data) return 'Could not reach the server. Try again.';
  const errors = asRecord(data.errors);
  if (errors) {
    const parts = Object.entries(errors).flatMap(([key, value]) => {
      const detail = Array.isArray(value) ? value.map(String).join(' ') : text(value);
      return detail ? [`${key}: ${detail}`] : [];
    });
    if (parts.length) return parts.join(' ');
  }
  return text(data.message) || 'Request failed.';
}

function idText(value: unknown) {
  const direct = text(value);
  if (direct) return direct;
  return text(asRecord(value)?.id);
}

function idList(value: unknown) {
  const rows = Array.isArray(value) ? value : [value];
  return rows.flatMap((item) => {
    const id = idText(item);
    return id ? [id] : [];
  });
}

function uniqueOptions(options: Array<ScheduleOption | null>) {
  const seen = new Set<string>();
  const next: ScheduleOption[] = [];
  for (const option of options) {
    if (!option || seen.has(option.value)) continue;
    seen.add(option.value);
    next.push(option);
  }
  return next;
}

export function formStateFrom(record: Record<string, unknown>): ScheduleFormState {
  const values: ScheduleValues = {};
  for (const [key, value] of Object.entries(record)) {
    if (value == null || key === 'location' || key === 'student_details' || key === 'subject_details') continue;
    if (Array.isArray(value)) {
      const ids = idList(value);
      if (ids.length) values[key] = ids;
      continue;
    }
    if (typeof value === 'object') {
      if (!key.endsWith('_details')) {
        const id = idText(value);
        if (id) values[key] = id;
      }
      continue;
    }
    const raw = text(value);
    values[key] = /^\d{2}:\d{2}:\d{2}$/.test(raw) ? raw.slice(0, 5) : raw;
  }
  const point = asRecord(record.location);
  if (point?.latitude != null) values.latitude = text(point.latitude);
  if (point?.longitude != null) values.longitude = text(point.longitude);
  if (record.location_label) values.location = text(record.location_label);

  const labels: Record<string, string> = {};
  const labelFields: Record<string, string> = {
    student: 'student_name',
    teacher: 'teacher_name',
    tutor: 'tutor_name',
    counsellor: 'counsellor_name',
    interviewer: 'interviewer_name',
    recruiter: 'recruiter_name',
    admission_counsellor: 'admission_counsellor_name',
    admission_coordinator: 'admission_coordinator_name',
    subject: 'subject_name',
    batch: 'batch_code'
  };
  for (const [field, source] of Object.entries(labelFields)) {
    const name = text(record[source]);
    if (name) labels[field] = name;
  }

  const tutorRecord = asRecord(record.tutor);
  const seeds: ScheduleFormState['seeds'] = {
    students: uniqueOptions([
      ...detailOptions(record.student_details, 'name'),
      ...detailOptions(record.students, 'name')
    ]),
    subjects: uniqueOptions([
      ...detailOptions(record.subject_details, 'subject_name'),
      ...detailOptions(record.subjects, 'subject_name'),
      ...detailOptions(record.subjects, 'name')
    ])
  };
  const student = option(record.student, record.student_name);
  const tutor = option(tutorRecord?.id ?? record.tutor, record.tutor_name || tutorRecord?.name || record.teacher_name);
  const teacher = option(record.teacher, record.teacher_name || record.tutor_name);
  const subject = option(record.subject, record.subject_name);
  const batch = option(record.batch, record.batch_code);
  if (student) seeds.students = uniqueOptions([...(seeds.students || []), student]);
  seeds.tutors = uniqueOptions([tutor, teacher]);
  if (subject) seeds.subjects = uniqueOptions([...(seeds.subjects || []), subject]);
  if (batch) seeds.batches = [batch];
  const staff = [
    option(record.counsellor, record.counsellor_name),
    option(record.interviewer, record.interviewer_name),
    option(record.recruiter, record.recruiter_name),
    option(record.admission_counsellor, record.admission_counsellor_name),
    option(record.admission_coordinator, record.admission_coordinator_name)
  ].flatMap((item) => (item ? [item] : []));
  if (staff.length) seeds.staff = staff;
  return { values, labels, seeds };
}

export function payloadFrom(config: ScheduleFormConfig, values: ScheduleValues, intent: 'draft' | 'submit' | 'save') {
  const payload: Record<string, unknown> = {};
  for (const field of config.fields) {
    if (field.showWhen && !field.showWhen(values)) continue;
    if (field.kind === 'location') {
      const latitude = text(values.latitude);
      const longitude = text(values.longitude);
      if (latitude && longitude) {
        payload.location = { latitude: Number(latitude), longitude: Number(longitude) };
        const source = text(values.location_source);
        payload.location_source = source === LOCATION_AUTO || source === LOCATION_MANUAL ? source : LOCATION_MANUAL;
      }
      const label = text(values.location);
      if (label) payload.location_label = label;
      continue;
    }
    const raw = values[field.key];
    if (field.multiple) {
      const ids = (Array.isArray(raw) ? raw : raw ? [String(raw)] : []).map(Number).filter((id) => Number.isFinite(id));
      if (ids.length) payload[field.key] = ids;
      continue;
    }
    const value = text(raw);
    if (!value) continue;
    payload[field.key] = field.source ? Number(value) : value;
  }
  if (intent === 'draft' || intent === 'submit') payload.action = intent;
  return payload;
}

function toListRow(resource: ScheduleResource, record: ScheduleRecord): ScheduleListRow {
  const students = Array.isArray(record.student_details) ? record.student_details.length : 0;
  const base = {
    id: record.id,
    reference: text(record.reference_code) || (resource === 'batches' ? text(record.batch_id) || text(record.batch_code) : '') || `#${record.id}`,
    name: text(record.name) || (resource === 'batches' ? text(record.batch_id) : '') || text(record.batch_code),
    student: text(record.student_name),
    teacher: text(record.teacher_name),
    tutor: text(record.tutor_name),
    counsellor: text(record.counsellor_name) || text(record.admission_counsellor_name),
    interviewer: text(record.interviewer_name),
    schedule: '',
    status: text(record.batch_status) || text(record.status) || (record.is_active === false ? 'Inactive' : resource === 'batches' ? 'Active' : ''),
    students: students ? String(students) : '',
    verification: text(record.parent_verification_status)
  };
  if (resource === 'counsellings') base.schedule = schedule(record.counselling_date, record.counselling_time);
  if (resource === 'interviews') base.schedule = schedule(record.interview_date, record.interview_time);
  if (resource === 'virtual-interactions') base.schedule = schedule(record.interaction_date, record.interaction_time);
  if (resource === 'demos') base.schedule = [schedule(record.demo_date, record.demo_time), text(record.demo_duration)].filter(Boolean).join(' · ');
  if (resource === 'sessions') base.schedule = schedule(record.session_date, record.check_in_time, record.check_out_time);
  if (resource === 'batches') base.tutor = text(record.tutor_name);
  return base;
}

function isRecord(value: unknown): value is ScheduleRecord {
  return Boolean(asRecord(value) && typeof (value as ScheduleRecord).id === 'number');
}

export async function listScheduling(
  resource: ScheduleResource,
  params: {
    search?: string;
    page?: number;
    pageSize?: number;
    signal?: AbortSignal;
    query?: Record<string, string | number | boolean | undefined>;
  }
) {
  const spec = resources[resource];
  const payload = await api.get<unknown>(spec.list, {
    params: {
      ...params.query,
      search: params.search || undefined,
      page: params.page ?? 1,
      page_size: params.pageSize ?? 20,
      include_total: true
    },
    signal: params.signal
  });
  const body = asRecord(payload);
  const collection = body?.[spec.collection];
  const rows = (Array.isArray(collection) ? collection : []).filter(isRecord);
  const total = typeof body?.total === 'number' ? body.total : rows.length;
  const totalPages = typeof body?.total_pages === 'number' ? Math.max(1, body.total_pages || 1) : 1;
  return {
    records: rows,
    rows: rows.map((row) => toListRow(resource, row)),
    total,
    totalPages
  };
}

export function asScheduleRecord(value: unknown): ScheduleRecord | null {
  if (!value || typeof value !== 'object' || !('id' in value)) return null;
  return typeof (value as { id?: unknown }).id === 'number' ? (value as ScheduleRecord) : null;
}

export function getScheduling(resource: ScheduleResource, id: number) {
  return api.get<ScheduleRecord>(resources[resource].detail(id));
}

export function createScheduling(resource: ScheduleResource, body: Record<string, unknown>) {
  return api.post(resources[resource].create, body);
}

export function startClassSession(batchId: number) {
  return createScheduling('sessions', { batch: batchId });
}

export function updateScheduling(resource: ScheduleResource, id: number, body: Record<string, unknown>) {
  return api.patch(resources[resource].update(id), body);
}

export function deleteScheduling(resource: ScheduleResource, id: number) {
  return api.delete(resources[resource].remove(id));
}

export function approveClassSession(id: number) {
  return updateScheduling('sessions', id, { status: 'Approved' });
}

export function verifyClassSession(id: number, parentVerificationStatus: string, disputeNote = '') {
  return api.post(URLS.SCHEDULING_CLASS_VERIFY(id), {
    parent_verification_status: parentVerificationStatus,
    dispute_note: disputeNote
  });
}
