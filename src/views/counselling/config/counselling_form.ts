import type { ScheduleFormConfig, ScheduleValues } from '@/utils/scheduling/forms';

const text = (values: ScheduleValues, key: string) => String(values[key] ?? '');
const needsPlace = (values: ScheduleValues) =>
  ['Video Call', 'Office Visit', 'Home Visit'].includes(text(values, 'counselling_mode'));
const confirmation = ['Pending Confirmation', 'Confirmed', 'Declined', 'Reschedule Requested'];

const counsellingForm: ScheduleFormConfig = {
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
      showWhen: needsPlace,
      requiredWhen: needsPlace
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
};

export default counsellingForm;
