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
        batchInformation: {
          title: 'Batch details',
          sectionKey: 'batch_details',
          editBtn: {
            enabled: true,
            label: 'Edit Batch',
          },
          actions: {
            startClass: {
              enabled: true,
              label: 'Start Class',
            }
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
        batchProgress: {
          title: 'Batch progress',
          sectionKey: 'batch_progress',
          fields: [
            { label: 'Progress', key: 'progress', displayFormat: 'text' }
          ]
        }
      };
  }
})();

export default pageConfig;
