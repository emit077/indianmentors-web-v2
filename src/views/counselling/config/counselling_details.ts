import type { AppointmentDetailConfig } from '@/utils/scheduling/details';

const detailConfig: AppointmentDetailConfig = {
  singular: 'Counselling',
  listTitle: 'Counsellings',
  listRoute: 'CounsellingList',
  dateKey: 'counselling_date',
  timeKey: 'counselling_time',
  people: [
    { label: 'Student', idKey: 'student', nameKey: 'student_name', codeKey: 'student_code', profile: 'StudentProfile' },
    { label: 'Counsellor', idKey: 'counsellor', nameKey: 'counsellor_name' }
  ],
  facts: [
    { label: 'Mode', key: 'counselling_mode' },
    { label: 'Meeting link or location', key: 'meeting_location_or_link' }
  ],
  confirmations: [{ label: 'Confirmation', key: 'confirmation_status' }],
  notes: [
    { label: 'Remarks', key: 'remarks' },
    { label: 'Outcome', key: 'outcome' }
  ]
};

export default detailConfig;
