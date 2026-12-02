import type { AppointmentDetailConfig } from '@/utils/scheduling/details';

const detailConfig: AppointmentDetailConfig = {
  singular: 'Demo',
  listTitle: 'Demos',
  listRoute: 'DemoList',
  dateKey: 'demo_date',
  timeKey: 'demo_time',
  durationKey: 'demo_duration',
  people: [
    { label: 'Student', idKey: 'student', nameKey: 'student_name', codeKey: 'student_code', profile: 'StudentProfile' },
    { label: 'Teacher', idKey: 'teacher', nameKey: 'teacher_name', codeKey: 'teacher_code', profile: 'MentorProfile' },
    { label: 'Recruiter', idKey: 'recruiter', nameKey: 'recruiter_name' },
    { label: 'Admission counsellor', idKey: 'admission_counsellor', nameKey: 'admission_counsellor_name' },
    { label: 'Admission coordinator', idKey: 'admission_coordinator', nameKey: 'admission_coordinator_name' }
  ],
  facts: [
    { label: 'Location', key: 'demo_location' },
    { label: 'Other location', key: 'other_location' }
  ],
  confirmations: [
    { label: 'Teacher confirmation', key: 'teacher_confirmation' },
    { label: 'Student / parent confirmation', key: 'student_confirmation' }
  ],
  notes: [
    { label: 'Subject / topics', key: 'subject_topics' },
    { label: 'Remarks', key: 'remarks' },
    { label: 'Teacher feedback', key: 'teacher_feedback' },
    { label: 'Parent feedback', key: 'parent_feedback' },
    { label: 'Outcome', key: 'outcome' },
    { label: 'Next action', key: 'next_action' }
  ]
};

export default detailConfig;
