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
              disabled: false,
              to: { name: 'BatchList' }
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
            { label: 'Status', key: 'batch_status', displayFormat: 'status' },
            { label: 'Subject', key: 'subject', displayFormat: 'text' },
            { label: 'Batch mode', key: 'batch_mode', displayFormat: "status" },
            { label: 'Pay rate', key: 'tuition_fee_per_hour', displayFormat: 'currency' },
            { label: 'Travel allowance', key: 'travel_allowance', displayFormat: 'currency' },
            { label: 'Subscription', key: 'subscription', displayFormat: $keys.CUSTOM },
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
        batchEditForm: {
          title: 'Edit Batch',
          sectionKey: 'batch_edit_form',
          fields: [
            { label: 'Subject', key: 'subject', required: true, editFormat: 'text', cols: 12 },
            { label: 'Batch hours', key: 'batch_hours', required: true, editFormat: 'number', cols: 12 },
            { label: 'Pay rate', key: 'tuition_fee_per_hour', required: true, editFormat: 'currency', cols: 12 },
            { label: 'Travel allowance', key: 'travel_allowance', required: false, editFormat: 'currency', cols: 12 },
          ]
        },
      };
  }
})();

export default pageConfig;
