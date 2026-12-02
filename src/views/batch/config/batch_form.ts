import type { ScheduleFormConfig } from '@/utils/scheduling/forms';

const batchForm: ScheduleFormConfig = {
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
};

export default batchForm;
