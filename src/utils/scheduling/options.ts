import { api } from '@/utils/api/axios';
import URLS from '@/utils/urls';
import type { OptionSource } from './forms';

export interface ScheduleOption {
  title: string;
  value: string;
  students?: ScheduleOption[];
  subjects?: ScheduleOption[];
}

export interface ScheduleOptionSet {
  students: ScheduleOption[];
  tutors: ScheduleOption[];
  subjects: ScheduleOption[];
  staff: ScheduleOption[];
  batches: ScheduleOption[];
  choices: Record<string, string[]>;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function rowsFrom(payload: unknown, keys: string[]) {
  if (Array.isArray(payload)) return payload;
  const record = asRecord(payload);
  if (!record) return [];
  for (const key of keys) {
    if (Array.isArray(record[key])) return record[key] as unknown[];
  }
  return [];
}

function text(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function personTitle(row: unknown) {
  const record = asRecord(row);
  if (!record) return '';
  const user = asRecord(record.user);
  const name = text(user?.full_name) || text(user?.name) || text(record.full_name) || text(record.name) || text(record.display_name);
  const code = text(record.student_id) || text(record.tutor_id);
  return [name, code].filter(Boolean).join(' · ');
}

function uniqueByValue(options: Array<ScheduleOption | null>) {
  const seen = new Set<string>();
  const next: ScheduleOption[] = [];
  for (const option of options) {
    if (!option || seen.has(option.value)) continue;
    seen.add(option.value);
    next.push(option);
  }
  return next;
}

function personOption(row: unknown): ScheduleOption | null {
  const record = asRecord(row);
  const id = text(record?.id);
  if (!id) return null;
  return { title: personTitle(row) || id, value: id };
}

async function loadPeople(url: string, collectionKey: string) {
  const payload = await api.get<unknown>(url, { params: { page: 1, page_size: 100, include_total: false } });
  return uniqueByValue(rowsFrom(payload, [collectionKey]).map(personOption));
}

async function loadSubjects() {
  const payload = await api.get<unknown>(URLS.MASTER_SUBJECTS);
  return uniqueByValue(
    rowsFrom(payload, ['subjects', 'results']).map((row) => {
      const record = asRecord(row);
      const id = text(record?.id);
      const title = text(record?.subject_name) || text(record?.name);
      return id ? { title: title || id, value: id } : null;
    })
  );
}

async function loadStaff() {
  const payload = await api.get<unknown>(URLS.SCHEDULING_STAFF, { params: { page: 1, page_size: 100, include_total: false } });
  return uniqueByValue(
    rowsFrom(payload, ['staff']).map((row) => {
      const record = asRecord(row);
      const id = text(record?.id);
      const title = text(record?.name) || text(record?.email) || text(record?.mobile);
      return id ? { title: title || id, value: id } : null;
    })
  );
}

function detailOptions(value: unknown, titleKey: string) {
  if (!Array.isArray(value)) return [];
  return uniqueByValue(
    value.map((row) => {
      const record = asRecord(row);
      const id = text(record?.id);
      const title = text(record?.[titleKey]) || text(record?.name);
      return id ? { title: title || id, value: id } : null;
    })
  );
}

async function loadBatches() {
  const payload = await api.get<unknown>(URLS.SCHEDULING_BATCH_LIST, {
    params: { page: 1, page_size: 100, include_total: false, is_active: true }
  });
  return uniqueByValue(
    rowsFrom(payload, ['batches']).map((row) => {
      const record = asRecord(row);
      const id = text(record?.id);
      if (!id) return null;
      const title = text(record?.batch_id) || [text(record?.batch_code), text(record?.name)].filter(Boolean).join(' · ') || id;
      return {
        title,
        value: id,
        students: detailOptions(record?.student_details, 'name'),
        subjects: detailOptions(record?.subject_details, 'subject_name')
      };
    })
  );
}

async function loadChoices() {
  const payload = await api.get<unknown>(URLS.SCHEDULING_OPTIONS);
  const record = asRecord(payload);
  const choices: Record<string, string[]> = {};
  if (!record) return choices;
  for (const [key, value] of Object.entries(record)) {
    if (Array.isArray(value) && value.every((item) => typeof item === 'string')) choices[key] = value;
  }
  return choices;
}

export async function loadScheduleOptions(sources: OptionSource[]): Promise<ScheduleOptionSet> {
  const wanted = new Set(sources);
  const [students, tutors, subjects, staff, batches, choices] = await Promise.all([
    wanted.has('students') ? loadPeople(URLS.STUDENT_LIST, 'students').catch(() => []) : Promise.resolve([]),
    wanted.has('tutors') ? loadPeople(URLS.TUTOR_LIST, 'tutors').catch(() => []) : Promise.resolve([]),
    wanted.has('subjects') ? loadSubjects().catch(() => []) : Promise.resolve([]),
    wanted.has('staff') ? loadStaff().catch(() => []) : Promise.resolve([]),
    wanted.has('batches') ? loadBatches().catch(() => []) : Promise.resolve([]),
    loadChoices().catch(() => ({}))
  ]);
  return { students, tutors, subjects, staff, batches, choices };
}
