import $keys from '@/constants/keys';
import { useAuthStore } from '@/stores/auth';
const authStore = useAuthStore();
const user = authStore.getUser();

const pageConfig = (() => {
  switch (user?.account_type) {
    default:
      return {
        pageHeaderConfig: {
          pageTitle: 'Batch details',
          pageDescription: 'Hours, people, and classes for this batch',
          showBackButton: true,
          breadcrumbs: [
            {
              title: 'Home',
              disabled: false,
              to: { name: 'Default' }
            },
            {
              title: 'Batches',
              disabled: false
            },
            {
              title: 'Batch details',
              disabled: true
            }
          ]
        },
        batchProgress: {
          title: '',
          sectionKey: 'batch_progress',
          hideDivider: true
        },
        batchInformation: {
          title: 'Batch details',
          sectionKey: 'batch_details',
          editBtn: {
            enabled: true,
            label: 'Edit Batch',
          },
          fields: [
            { label: 'Batch ID', key: 'batch_id', displayFormat: 'text' },
            { label: 'Status', key: 'batch_status', displayFormat: 'chip' },
            { label: 'End date', key: 'end_date', displayFormat: 'date' },
            { label: 'Subject', key: 'subject', displayFormat: 'text' },
            { label: 'Pay rate', key: 'pay_rate', displayFormat: 'currency' },
            { label: 'Travel allowance', key: 'travel_allowance', displayFormat: 'currency' },
            { label: 'Created on', key: 'created', displayFormat: 'date' },
            { label: 'Created by', key: 'created_by', displayFormat: $keys.CUSTOM }
          ]
        },
        studentsInformation: {
          title: 'Users',
          sectionKey: 'students_information',
          cols: 4,
          fields: [
            { label: 'Student', key: 'student', cols: 12, displayFormat: $keys.CUSTOM },
            { label: 'Tutor', key: 'tutor', cols: 12, displayFormat: $keys.CUSTOM },
            { label: 'Academic Counsellor', key: 'academic_counsellor', cols: 12, displayFormat: $keys.CUSTOM },
            { label: 'Academic Coordinator', key: 'academic_coordinator', cols: 12, displayFormat: $keys.CUSTOM },
          ]
        },
        peoplesInformation: {
          title: 'Peoples',
          sectionKey: 'peoples_information',
          cols: 8
        },

      };
  }
})();

export default pageConfig;
