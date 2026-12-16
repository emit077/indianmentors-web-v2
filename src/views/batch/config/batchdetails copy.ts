import type { ProfileSection } from '@/components/profile/profileFields';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const user = authStore.getUser();

const staffFields = [
  { label: 'Batch ID', key: 'batch_id' },
  { label: 'Started on', key: 'created' },
  { label: 'Status', key: 'status' },
  { label: 'End date', key: 'end_date' },
  { label: 'Subject', key: 'subject' },
  { label: 'Pay rate', key: 'pay_rate' },
  { label: 'Travel allowance', key: 'travel_allowance' },
  { label: 'Created by', key: 'created_by' }
];

const studentFields = [
  { label: 'Batch ID', key: 'batch_id' },
  { label: 'Started on', key: 'created' },
  { label: 'Status', key: 'status' },
  { label: 'End date', key: 'end_date' },
  { label: 'Subject', key: 'subject' }
];

const detailsConfig = (() => {
  switch (user?.account_type) {
    default:
      return {
        pageDescription: 'Hours, people, and classes for this batch',
        listTitle: 'Batches',
        sectionsList: [
          {
            title: 'Batch details',
            sectionKey: 'batch_details',
            layout: 'fields',
            editBtn: {
              enabled: true,
              label: 'Edit Batch',
            },
            fields: staffFields
          }, {
            title: 'Subscription details',
            sectionKey: 'subscription_details',
            cols: 6,
          }
        ] as ProfileSection[]
      };
  }
})();

export const pageDescription = detailsConfig.pageDescription;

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
      { title: detailsConfig.listTitle, disabled: false, to: { name: 'BatchList' } },
      { title: code || 'Details', disabled: true }
    ]
  };
}

export function startClassMessage(code: string) {
  return `This creates a class session for ${code || 'this batch'}.`;
}

export const sectionsList = detailsConfig.sectionsList;

export const stakeholderRoles = [
  { key: 'student', role: 'Student' },
  { key: 'tutors', role: 'Tutors' },
  { key: 'academic-counsellor', role: 'Academic counsellor' },
  { key: 'admission-counsellor', role: 'Admission counsellor' },
  { key: 'tutor-recruiter', role: 'Tutor recruiter' }
] as const;
