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

const text = (values: ScheduleValues, key: string) => String(values[key] ?? '');

const counsellingNeedsPlace = (values: ScheduleValues) =>
  ['Video Call', 'Office Visit', 'Home Visit'].includes(text(values, 'counselling_mode'));
const interviewNeedsLink = (values: ScheduleValues) => text(values, 'interview_mode') === 'Video Call';
const demoNeedsOtherLocation = (values: ScheduleValues) => text(values, 'demo_location') === 'Other Location';
const isOffline = (values: ScheduleValues) => text(values, 'session_mode') === 'Offline';

const confirmation = ['Pending Confirmation', 'Confirmed', 'Declined', 'Reschedule Requested'];
const partyConfirmation = [...confirmation, 'No Response'];
const sessionFlow = ['Scheduled', 'Rescheduled', 'In Progress', 'Completed', 'No-Show', 'Cancelled'];

export function formatScheduleDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value || '';
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export const scheduleForms: Record<string, ScheduleFormConfig> = {
  counsellings: {
    title: 'Schedule counselling session',
    editTitle: 'Edit counselling session',
    submitLabel: 'Schedule',
    successMessage: 'Counselling session scheduled.',
    resource: 'counsellings',
    fullscreen: true,
    fields: [
      { key: 'student', label: 'Student name', kind: 'search', source: 'students', required: true },
      {
        key: 'counselling_mode',
        label: 'Counselling mode',
        kind: 'select',
        required: true,
        optionsKey: 'counselling_mode',
        options: ['Audio Call', 'Video Call', 'Office Visit', 'Home Visit']
      },
      { key: 'counselling_date', label: 'Counselling date', kind: 'date', required: true, cols: 6 },
      { key: 'counselling_time', label: 'Counselling time', kind: 'time', required: true, cols: 6 },
      { key: 'counsellor', label: 'Assigned counsellor', kind: 'search', source: 'staff', required: true },
      {
        key: 'meeting_location_or_link',
        label: 'Meeting link or location',
        kind: 'text',
        showWhen: counsellingNeedsPlace,
        requiredWhen: counsellingNeedsPlace
      },
      { key: 'remarks', label: 'Additional remarks', kind: 'textarea' },
      {
        key: 'status',
        label: 'Session status',
        kind: 'select',
        cols: 6,
        defaultValue: 'Scheduled',
        optionsKey: 'counselling_status',
        options: ['Scheduled', 'Rescheduled', 'Completed', 'Cancelled', 'No-Show']
      },
      {
        key: 'confirmation_status',
        label: 'Confirmation status',
        kind: 'select',
        cols: 6,
        defaultValue: 'Pending Confirmation',
        optionsKey: 'counselling_confirmation_status',
        options: confirmation
      }
    ]
  },
  interviews: {
    title: 'Schedule teacher interview',
    editTitle: 'Edit teacher interview',
    submitLabel: 'Schedule',
    successMessage: 'Interview scheduled.',
    resource: 'interviews',
    fullscreen: true,
    fields: [
      { key: 'teacher', label: 'Teacher name', kind: 'search', source: 'tutors', required: true },
      {
        key: 'interview_type',
        label: 'Interview type',
        kind: 'select',
        required: true,
        optionsKey: 'interview_type',
        options: ['Personal Interview', 'Academic Interview', 'Technical Interview', 'Teaching Demo']
      },
      {
        key: 'interview_mode',
        label: 'Interview mode',
        kind: 'select',
        required: true,
        optionsKey: 'interview_mode',
        options: ['Audio Call', 'Video Call', 'In-Person (Office)']
      },
      { key: 'interview_date', label: 'Interview date', kind: 'date', required: true, cols: 6 },
      { key: 'interview_time', label: 'Interview time', kind: 'time', required: true, cols: 6 },
      { key: 'interviewer', label: 'Tutor recruiter (interviewer)', kind: 'search', source: 'staff', required: true },
      {
        key: 'meeting_link',
        label: 'Meeting link',
        kind: 'url',
        showWhen: interviewNeedsLink,
        requiredWhen: interviewNeedsLink
      },
      { key: 'remarks', label: 'Additional remarks', kind: 'textarea' },
      {
        key: 'status',
        label: 'Interview status',
        kind: 'select',
        cols: 6,
        defaultValue: 'Scheduled',
        optionsKey: 'interview_status',
        options: sessionFlow
      },
      {
        key: 'confirmation_status',
        label: 'Confirmation status',
        kind: 'select',
        cols: 6,
        defaultValue: 'Pending Confirmation',
        optionsKey: 'confirmation_status',
        options: partyConfirmation
      }
    ]
  },
  'virtual-interactions': {
    title: 'Schedule virtual interaction',
    editTitle: 'Edit virtual interaction',
    submitLabel: 'Schedule',
    successMessage: 'Virtual interaction scheduled.',
    resource: 'virtual-interactions',
    fullscreen: true,
    fields: [
      { key: 'student', label: 'Student name', kind: 'search', source: 'students', required: true },
      { key: 'teacher', label: 'Assigned teacher', kind: 'search', source: 'tutors', required: true },
      { key: 'interaction_date', label: 'Interaction date', kind: 'date', required: true, cols: 6 },
      { key: 'interaction_time', label: 'Interaction time', kind: 'time', required: true, cols: 6 },
      { key: 'recruiter', label: 'Assigned recruiter', kind: 'search', source: 'staff', required: true },
      { key: 'admission_counsellor', label: 'Admission counsellor', kind: 'search', source: 'staff', required: true },
      { key: 'meeting_link', label: 'Meeting link', kind: 'url', required: true },
      { key: 'subject_topics', label: 'Subject / topics', kind: 'text' },
      { key: 'remarks', label: 'Additional remarks', kind: 'textarea' },
      {
        key: 'status',
        label: 'Interaction status',
        kind: 'select',
        cols: 6,
        defaultValue: 'Scheduled',
        optionsKey: 'interaction_status',
        options: sessionFlow
      },
      {
        key: 'teacher_confirmation',
        label: 'Teacher confirmation',
        kind: 'select',
        cols: 6,
        defaultValue: 'Pending Confirmation',
        optionsKey: 'confirmation_status',
        options: partyConfirmation
      },
      {
        key: 'student_confirmation',
        label: 'Student / parent confirmation',
        kind: 'select',
        defaultValue: 'Pending Confirmation',
        optionsKey: 'confirmation_status',
        options: partyConfirmation
      }
    ]
  },
  demos: {
    title: 'Schedule demo session',
    editTitle: 'Edit demo session',
    submitLabel: 'Schedule',
    successMessage: 'Demo session scheduled.',
    resource: 'demos',
    fullscreen: true,
    fields: [
      { key: 'student', label: 'Student name', kind: 'search', source: 'students', required: true },
      { key: 'teacher', label: 'Assigned teacher', kind: 'search', source: 'tutors', required: true },
      { key: 'demo_date', label: 'Demo date', kind: 'date', required: true, cols: 6 },
      { key: 'demo_time', label: 'Demo time', kind: 'time', required: true, cols: 6 },
      {
        key: 'demo_duration',
        label: 'Demo duration',
        kind: 'select',
        required: true,
        optionsKey: 'demo_duration',
        options: ['30 Minutes', '45 Minutes', '60 Minutes', '90 Minutes']
      },
      { key: 'recruiter', label: 'Assigned recruiter', kind: 'search', source: 'staff', required: true },
      { key: 'admission_counsellor', label: 'Admission counsellor', kind: 'search', source: 'staff', required: true },
      { key: 'admission_coordinator', label: 'Admission coordinator', kind: 'search', source: 'staff', required: true },
      { key: 'subject_topics', label: 'Subject / topics', kind: 'text', required: true },
      {
        key: 'demo_location',
        label: 'Demo location',
        kind: 'select',
        optionsKey: 'demo_location',
        options: ["Student's Residence", "Teacher's Residence", 'Other Location']
      },
      {
        key: 'other_location',
        label: 'Other location',
        kind: 'text',
        showWhen: demoNeedsOtherLocation,
        requiredWhen: demoNeedsOtherLocation
      },
      {
        key: 'status',
        label: 'Demo session status',
        kind: 'select',
        cols: 6,
        defaultValue: 'Scheduled',
        optionsKey: 'demo_status',
        options: sessionFlow
      },
      {
        key: 'teacher_confirmation',
        label: 'Teacher confirmation',
        kind: 'select',
        cols: 6,
        defaultValue: 'Pending Confirmation',
        optionsKey: 'confirmation_status',
        options: partyConfirmation
      },
      {
        key: 'student_confirmation',
        label: 'Student / parent confirmation',
        kind: 'select',
        defaultValue: 'Pending Confirmation',
        optionsKey: 'confirmation_status',
        options: partyConfirmation
      }
    ]
  },
  batches: {
    title: 'Create batch',
    editTitle: 'Edit batch',
    submitLabel: 'Create batch',
    successMessage: 'Batch created.',
    resource: 'batches',
    fields: [
      { key: 'name', label: 'Batch name', kind: 'text' },
      { key: 'tutor', label: 'Tutor', kind: 'search', source: 'tutors', required: true },
      { key: 'students', label: 'Students', kind: 'search', source: 'students', multiple: true, required: true },
      { key: 'subjects', label: 'Subjects', kind: 'search', source: 'subjects', multiple: true, required: true },
      { key: 'reference_code', label: 'Reference code', kind: 'text', placeholder: 'Optional' }
    ]
  },
  sessions: {
    title: 'Add session',
    editTitle: 'Edit session',
    submitLabel: 'Save & submit',
    draftLabel: 'Save as draft',
    successMessage: 'Session saved.',
    resource: 'sessions',
    fields: [
      { key: 'batch', label: 'Batch', kind: 'search', source: 'batches', required: true },
      { key: 'student', label: 'Student name', kind: 'search', source: 'students', required: true },
      {
        key: 'session_mode',
        label: 'Session mode',
        kind: 'select',
        required: true,
        cols: 6,
        optionsKey: 'class_session_mode',
        options: ['Online', 'Offline']
      },
      { key: 'subject', label: 'Subject', kind: 'search', source: 'subjects', required: true, cols: 6 },
      { key: 'topic_covered', label: 'Topic covered', kind: 'text', required: true },
      { key: 'session_date', label: 'Session date', kind: 'date', required: true, cols: 6 },
      { key: 'check_in_time', label: 'Check-in time', kind: 'time', required: true, cols: 6 },
      { key: 'check_out_time', label: 'Check-out time', kind: 'time', required: true, cols: 6 },
      { key: 'location', label: 'Session location', kind: 'location', showWhen: isOffline, requiredWhen: isOffline }
    ]
  }
};
