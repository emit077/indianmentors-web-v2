import type { ScheduleFormConfig } from '@/utils/scheduling/forms';

const sessionForm: ScheduleFormConfig = {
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
    { key: 'check_out_time', label: 'Check-out time', kind: 'time', required: true, cols: 6 }
  ]
};

export default sessionForm;
