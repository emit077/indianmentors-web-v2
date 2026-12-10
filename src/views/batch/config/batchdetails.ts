import { mdiAccountHeartOutline, mdiPhoneOutline, mdiSchoolOutline } from '@mdi/js';
import type { ProfileSection } from '@/components/profile/profileFields';

export const pageDescription = 'Hours, people, rates, students, and classes';

export const unassignedLabel = 'Not assigned';

export const startClassTitle = 'Start this class?';

export const startClassConfirm = 'Start class';

export function detailsPageHeader(code: string) {
  const title = code || 'Batch';
  return {
    pageTitle: title,
    pageDescription,
    breadcrumbs: [
      { title: 'Home', disabled: false, to: { name: 'Default' } },
      { title: 'Batches', disabled: false, to: { name: 'BatchList' } },
      { title: code || 'Details', disabled: true }
    ]
  };
}

export function startClassMessage(code: string) {
  return `This creates a class session for ${code || 'this batch'}.`;
}

export const detailSections: ProfileSection[] = [
  {
    title: 'Batch details',
    navTitle: 'Batch',
    sectionKey: 'details',
    layout: 'fields',
    fields: [
      { label: 'Batch ID', key: 'batch_id' },
      { label: 'Created on', key: 'created' },
      { label: 'Created by', key: 'created_by' },
      { label: 'Status', key: 'status' },
      { label: 'End date', key: 'end_date' }
    ]
  },
  {
    title: 'Hours and rates',
    navTitle: 'Hours',
    sectionKey: 'rates',
    layout: 'fields',
    fields: [
      { label: 'Total hours', key: 'total_hours' },
      { label: 'Remaining hours', key: 'remaining_hours' },
      { label: 'Subject', key: 'subject' },
      { label: 'Pay rate', key: 'pay_rate' },
      { label: 'Travel allowance', key: 'travel_allowance' }
    ]
  }
];

export const staffRoles = [
  { key: 'tutor', role: 'Tutor', icon: mdiSchoolOutline, fallbackDetail: 'Tutor' },
  { key: 'academic-counsellor', role: 'Academic counsellor', icon: mdiAccountHeartOutline, fallbackDetail: 'Academic counsellor' },
  { key: 'admission-counsellor', role: 'Admission counsellor', icon: mdiPhoneOutline, fallbackDetail: 'Admission counsellor' }
] as const;
