import type { AppointmentDetailConfig } from '@/utils/scheduling/details';

const detailConfig: AppointmentDetailConfig = {
  singular: 'Interview',
  listTitle: 'Interviews',
  listRoute: 'InterviewList',
  dateKey: 'interview_date',
  timeKey: 'interview_time',
  people: [
    { label: 'Teacher', idKey: 'teacher', nameKey: 'teacher_name', codeKey: 'teacher_code', profile: 'MentorProfile' },
    { label: 'Interviewer', idKey: 'interviewer', nameKey: 'interviewer_name' }
  ],
  facts: [
    { label: 'Type', key: 'interview_type' },
    { label: 'Mode', key: 'interview_mode' },
    { label: 'Meeting link', key: 'meeting_link' }
  ],
  confirmations: [{ label: 'Confirmation', key: 'confirmation_status' }],
  notes: [
    { label: 'Remarks', key: 'remarks' },
    { label: 'Outcome', key: 'outcome' }
  ]
};

export default detailConfig;
