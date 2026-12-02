import type { AppointmentDetailConfig } from '@/utils/scheduling/details';

const detailConfig: AppointmentDetailConfig = {
  singular: 'Virtual interaction',
  listTitle: 'Virtual interactions',
  listRoute: 'VirtualInteractionList',
  dateKey: 'interaction_date',
  timeKey: 'interaction_time',
  people: [
    { label: 'Student', idKey: 'student', nameKey: 'student_name', codeKey: 'student_code', profile: 'StudentProfile' },
    { label: 'Teacher', idKey: 'teacher', nameKey: 'teacher_name', codeKey: 'teacher_code', profile: 'MentorProfile' },
    { label: 'Recruiter', idKey: 'recruiter', nameKey: 'recruiter_name' },
    { label: 'Admission counsellor', idKey: 'admission_counsellor', nameKey: 'admission_counsellor_name' }
  ],
  facts: [{ label: 'Meeting link', key: 'meeting_link' }],
  confirmations: [
    { label: 'Teacher confirmation', key: 'teacher_confirmation' },
    { label: 'Student / parent confirmation', key: 'student_confirmation' }
  ],
  notes: [
    { label: 'Subject / topics', key: 'subject_topics' },
    { label: 'Remarks', key: 'remarks' },
    { label: 'Outcome', key: 'outcome' },
    { label: 'Next action', key: 'next_action' }
  ]
};

export default detailConfig;
