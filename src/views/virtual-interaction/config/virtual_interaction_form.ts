import type { ScheduleFormConfig } from '@/utils/scheduling/forms';

const confirmation = ['Pending Confirmation', 'Confirmed', 'Declined', 'Reschedule Requested', 'No Response'];
const sessionFlow = ['Scheduled', 'Rescheduled', 'In Progress', 'Completed', 'No-Show', 'Cancelled'];

const virtualInteractionForm: ScheduleFormConfig = {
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

export default virtualInteractionForm;
