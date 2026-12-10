import $keys from '@/constants/keys';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const user = authStore.getUser();

const dataTableConfig = {
  headers: [
    { title: 'Batch ID', key: 'batch_id', minWidth: '150px', sortable: false },
    { title: 'Tutor', key: 'tutor_name', minWidth: '160px', formatType: $keys.DT_CUSTOM, sortable: false },
    { title: 'Students', key: 'student_count', sortable: false },
    { title: 'Subjects', key: 'subjects', minWidth: '160px', sortable: false },
    { title: 'Status', key: 'status', formatType: $keys.DT_CUSTOM, sortable: false },
    { title: 'Actions', key: 'DT_BTNS', align: 'end', formatType: $keys.DT_CUSTOM, sortable: false }
  ]
};

const profileCardConfig = [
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
];

const profileListConfig = [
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
];

function pageFor(breadcrumbs: { title: string; disabled: boolean; to?: { name: string } }[]) {
  return {
    pageHeaderConfig: {
      pageTitle: 'Batches',
      pageDescription: 'Manage and view tutoring batches',
      showBackButton: true,
      breadcrumbs
    },
    dataTableConfig,
    profileCardConfig,
    profileListConfig
  };
}

const home = { title: 'Home', disabled: false, to: { name: 'Default' } };

const pageConfig = (() => {
  switch (user?.account_type) {
    case $keys.ACCOUNT_STUDENT:
      return pageFor([home]);
    default:
      return pageFor([
        home,
        { title: 'Batches', disabled: true }
      ]);
  }
})();

export default pageConfig;
