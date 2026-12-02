export type ScheduleFieldKind = 'search' | 'staff' | 'select' | 'date' | 'time' | 'text' | 'url' | 'textarea' | 'location';

export type OptionSource = 'students' | 'tutors' | 'subjects' | 'staff' | 'batches';

export type ScheduleResource =
  | 'counsellings'
  | 'interviews'
  | 'virtual-interactions'
  | 'demos'
  | 'batches'
  | 'sessions';

export type ScheduleValue = string | string[];

export type ScheduleValues = Record<string, ScheduleValue>;

export interface ScheduleField {
  key: string;
  label: string;
  kind: ScheduleFieldKind;
  required?: boolean;
  multiple?: boolean;
  options?: string[];
  optionsKey?: string;
  source?: OptionSource;
  cols?: 6 | 12;
  placeholder?: string;
  defaultValue?: string;
  showWhen?: (values: ScheduleValues) => boolean;
  requiredWhen?: (values: ScheduleValues) => boolean;
}

export interface ScheduleFormConfig {
  title: string;
  editTitle: string;
  submitLabel: string;
  draftLabel?: string;
  successMessage: string;
  resource: ScheduleResource;
  /** Full-screen dialog on desktop. Mobile always uses a bottom sheet. */
  fullscreen?: boolean;
  fields: ScheduleField[];
}

export function formatScheduleDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value || '';
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}
