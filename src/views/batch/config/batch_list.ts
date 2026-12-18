import $keys from '@/constants/keys';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const user = authStore.getUser();

/**
 * Columns and card fields for the batch list.
 * A student account sees their own batches. Staff see every batch.
 * Chosen once when this file loads, from the signed-in account.
 */
const pageConfig = (() => {
  switch (user?.account_type) {
    case $keys.ACCOUNT_STUDENT:
      return {
        pageHeaderConfig: {
          pageTitle: 'My batches',
          pageDescription: 'View your tutoring batches',
          showBackButton: true,
          breadcrumbs: [
            {
              title: 'Home',
              disabled: false,
              to: { name: 'Default' }
            }
          ]
        },
        dataTableConfig: {
          headers: [
            { title: 'Batch ID', key: 'batch_id', minWidth: '150px', sortable: false },
            { title: 'Tutor', key: 'tutor_name', minWidth: '160px', formatType: $keys.DT_CUSTOM, sortable: false },
            { title: 'Class size', key: 'student_count', sortable: false },
            { title: 'Subjects', key: 'subjects', minWidth: '160px', sortable: false },
            { title: 'Status', key: 'status', formatType: $keys.DT_CUSTOM, sortable: false },
            { title: 'Actions', key: 'DT_BTNS', align: 'end', formatType: $keys.DT_CUSTOM, sortable: false }
          ]
        },
        profileCardConfig: [
          {
            formatType: $keys.DT_CUSTOM,
            label: 'batchIdentity',
            value: '',
            className: 'v-col-12'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Tutor ID',
            value: 'tutor_code',
            className: 'v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Class size',
            value: 'student_count',
            className: 'v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Subjects',
            value: 'subjects',
            className: 'v-col-12'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Status',
            value: 'status',
            className: 'v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Mode',
            value: 'batch_mode',
            className: 'v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Hours',
            value: 'batch_hours',
            className: 'v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Fee',
            value: 'fee',
            className: 'v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Started',
            value: 'created',
            className: 'v-col-12'
          },
          {
            formatType: $keys.DT_CUSTOM,
            label: 'actionBtn',
            value: '',
            className: 'v-col-12'
          }
        ],
        profileListConfig: [
          {
            className: 'v-col-12 v-col-md-4',
            childs: [
              {
                formatType: $keys.DT_CUSTOM,
                label: 'batchIdentity',
                value: '',
                className: ''
              }
            ]
          },
          {
            className: 'v-col-12 v-col-md-3',
            childs: [
              {
                formatType: $keys.DT_TEXT,
                label: 'Class size',
                value: 'student_count',
                className: ''
              },
              {
                formatType: $keys.DT_TEXT,
                label: 'Subjects',
                value: 'subjects',
                className: ''
              }
            ]
          },
          {
            className: 'v-col-12 v-col-md-3',
            childs: [
              {
                formatType: $keys.DT_TEXT,
                label: 'Status',
                value: 'status',
                className: ''
              },
              {
                formatType: $keys.DT_TEXT,
                label: 'Mode',
                value: 'batch_mode',
                className: ''
              },
              {
                formatType: $keys.DT_TEXT,
                label: 'Fee',
                value: 'fee',
                className: ''
              },
              {
                formatType: $keys.DT_TEXT,
                label: 'Started',
                value: 'created',
                className: ''
              }
            ]
          },
          {
            className: 'v-col-12 v-col-md-2',
            childs: [
              {
                formatType: $keys.DT_CUSTOM,
                label: 'actionBtn',
                value: '',
                className: ''
              }
            ]
          }
        ]
      };
    default:
      return {
        pageHeaderConfig: {
          pageTitle: 'Batches',
          pageDescription: 'Manage and view tutoring batches',
          showBackButton: true,
          breadcrumbs: [
            {
              title: 'Home',
              disabled: false,
              to: { name: 'Default' }
            },
            {
              title: 'Batches',
              disabled: true
            }
          ]
        },
        dataTableConfig: {
          headers: [
            { title: 'Batch ID', key: 'batch_id', maxWidth: '150px', formatType: $keys.DT_CUSTOM, sortable: false },
            { title: 'Students', key: 'student', maxWidth: '160px', formatType: $keys.DT_PROFILE, sortable: false },
            { title: 'Tutor', key: 'tutor', maxWidth: '160px', formatType: $keys.DT_PROFILE, sortable: false },
            { title: 'Academic counsellor', key: 'academic_counsellor', maxWidth: '160px', formatType: $keys.DT_CUSTOM, sortable: false },
            { title: 'Subjects', key: 'subject', minWidth: '160px', sortable: false },
            { title: 'Status', key: 'batch_status', align: 'center', formatType: $keys.DT_STATUS, sortable: false }
          ]
        },
        profileCardConfig: [
          {
            formatType: $keys.DT_CUSTOM,
            label: 'batchIdentity',
            value: '',
            className: 'v-col-12'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Tutor ID',
            value: 'tutor_code',
            className: 'v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Students',
            value: 'student_count',
            className: 'v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Subjects',
            value: 'subjects',
            className: 'v-col-12'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Status',
            value: 'status',
            className: 'v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Mode',
            value: 'batch_mode',
            className: 'v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Hours',
            value: 'batch_hours',
            className: 'v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Fee / hour',
            value: 'fee',
            className: 'v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Created',
            value: 'created',
            className: 'v-col-12'
          },
          {
            formatType: $keys.DT_CUSTOM,
            label: 'actionBtn',
            value: '',
            className: 'v-col-12'
          }
        ],
        profileListConfig: [
          {
            className: 'v-col-12 v-col-md-4',
            childs: [
              {
                formatType: $keys.DT_CUSTOM,
                label: 'batchIdentity',
                value: '',
                className: ''
              }
            ]
          },
          {
            className: 'v-col-12 v-col-md-3',
            childs: [
              {
                formatType: $keys.DT_TEXT,
                label: 'Students',
                value: 'student_count',
                className: ''
              },
              {
                formatType: $keys.DT_TEXT,
                label: 'Subjects',
                value: 'subjects',
                className: ''
              }
            ]
          },
          {
            className: 'v-col-12 v-col-md-3',
            childs: [
              {
                formatType: $keys.DT_TEXT,
                label: 'Status',
                value: 'status',
                className: ''
              },
              {
                formatType: $keys.DT_TEXT,
                label: 'Mode',
                value: 'batch_mode',
                className: ''
              },
              {
                formatType: $keys.DT_TEXT,
                label: 'Fee / hour',
                value: 'fee',
                className: ''
              },
              {
                formatType: $keys.DT_TEXT,
                label: 'Created',
                value: 'created',
                className: ''
              }
            ]
          },
          {
            className: 'v-col-12 v-col-md-2',
            childs: [
              {
                formatType: $keys.DT_CUSTOM,
                label: 'actionBtn',
                value: '',
                className: ''
              }
            ]
          }
        ]
      };
  }
})();

export default pageConfig;
