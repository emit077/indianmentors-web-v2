import type { ScheduleFormConfig, ScheduleValues } from '@/utils/scheduling/forms';

const text = (values: ScheduleValues, key: string) => String(values[key] ?? '');
const needsOtherLocation = (values: ScheduleValues) => text(values, 'demo_location') === 'Other Location';
const confirmation = ['Pending Confirmation', 'Confirmed', 'Declined', 'Reschedule Requested', 'No Response'];
const sessionFlow = ['Scheduled', 'Rescheduled', 'In Progress', 'Completed', 'No-Show', 'Cancelled'];

const demoForm: ScheduleFormConfig = {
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
      showWhen: needsOtherLocation,
      requiredWhen: needsOtherLocation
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
      options: confirmation
    },
    {
      key: 'student_confirmation',
      label: 'Student / parent confirmation',
      kind: 'select',
      defaultValue: 'Pending Confirmation',
      optionsKey: 'confirmation_status',
      options: confirmation
    }
  ]
};

export default demoForm;
