import { formatScheduleDate } from './forms';
import type { ScheduleRecord } from './api';

export type ProfileRoute = 'StudentProfile' | 'MentorProfile';

export interface DetailPerson {
  label: string;
  name: string;
  code: string;
  id: number | null;
  profile: ProfileRoute | null;
}

export interface DetailLine {
  label: string;
  value: string;
  href: string;
}

export interface AppointmentView {
  title: string;
  reference: string;
  status: string;
  schedule: string;
  people: DetailPerson[];
  facts: DetailLine[];
  confirmations: DetailLine[];
  notes: DetailLine[];
  meta: DetailLine[];
}

interface PersonField {
  label: string;
  idKey: string;
  nameKey: string;
  codeKey?: string;
  profile?: ProfileRoute;
}

interface TextField {
  label: string;
  key: string;
}

export interface AppointmentDetailConfig {
  singular: string;
  listTitle: string;
  listRoute: string;
  dateKey: string;
  timeKey: string;
  durationKey?: string;
  people: PersonField[];
  facts: TextField[];
  confirmations: TextField[];
  notes: TextField[];
}

const sharedMeta: TextField[] = [
  { label: 'Notified by', key: 'notification_method' },
  { label: 'Notified at', key: 'notified_at' },
  { label: 'Created', key: 'created' },
  { label: 'Updated', key: 'modified' }
];

function text(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function clock(value: unknown) {
  const raw = text(value);
  return /^\d{2}:\d{2}/.test(raw) ? raw.slice(0, 5) : raw;
}

export function formatStamp(value: unknown) {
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

export function statusColor(status: string) {
  if (status === 'Approved' || status === 'Completed' || status === 'Confirmed') return 'success';
  if (status === 'Cancelled' || status === 'No-Show' || status === 'Rejected' || status === 'Declined') return 'error';
  if (
    status === 'Scheduled' ||
    status === 'Pending' ||
    status === 'Pending Confirmation' ||
    status === 'Reschedule Requested' ||
    status === 'Rescheduled' ||
    status === 'In Progress'
  ) {
    return 'warning';
  }
  return 'primary';
}

export function linkHref(value: string) {
  return /^https?:\/\//i.test(value) ? value : '';
}

function personId(value: unknown) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function lines(record: ScheduleRecord, fields: TextField[], stampKeys: string[] = []) {
  return fields.flatMap((field) => {
    const raw = text(record[field.key]);
    const value = stampKeys.includes(field.key) ? formatStamp(raw) : raw;
    if (!value) return [];
    return [{ label: field.label, value, href: linkHref(value) }];
  });
}

export function toAppointmentView(config: AppointmentDetailConfig, record: ScheduleRecord): AppointmentView {
  const reference = text(record.reference_code);
  const schedule = [
    formatScheduleDate(text(record[config.dateKey])),
    clock(record[config.timeKey]),
    config.durationKey ? text(record[config.durationKey]) : ''
  ]
    .filter(Boolean)
    .join(' · ');
  return {
    title: reference || config.singular,
    reference,
    status: text(record.status),
    schedule,
    people: config.people.map((field) => ({
      label: field.label,
      name: text(record[field.nameKey]),
      code: field.codeKey ? text(record[field.codeKey]) : '',
      id: personId(record[field.idKey]),
      profile: field.profile && personId(record[field.idKey]) ? field.profile : null
    })),
    facts: lines(record, config.facts),
    confirmations: lines(record, config.confirmations),
    notes: lines(record, config.notes),
    meta: lines(record, sharedMeta, ['notified_at', 'created', 'modified'])
  };
}
