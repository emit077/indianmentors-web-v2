import type { ScheduleFormConfig, ScheduleValues } from '@/utils/scheduling/forms';

const text = (values: ScheduleValues, key: string) => String(values[key] ?? '');
const needsLink = (values: ScheduleValues) => text(values, 'interview_mode') === 'Video Call';
const confirmation = ['Pending Confirmation', 'Confirmed', 'Declined', 'Reschedule Requested', 'No Response'];
const sessionFlow = ['Scheduled', 'Rescheduled', 'In Progress', 'Completed', 'No-Show', 'Cancelled'];

const interviewForm: ScheduleFormConfig = {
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
      showWhen: needsLink,
      requiredWhen: needsLink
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
      options: confirmation
    }
  ]
};

export default interviewForm;
