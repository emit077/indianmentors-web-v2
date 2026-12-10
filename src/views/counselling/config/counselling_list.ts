import $keys from '@/constants/keys';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const user = authStore.getUser();

const dataTableConfig = {
  headers: [
    { title: 'Counselling ID', key: 'reference', minWidth: '150px', sortable: false },
    { title: 'Student', key: 'student_name', minWidth: '160px', formatType: $keys.DT_CUSTOM, sortable: false },
    { title: 'Counsellor', key: 'counsellor', minWidth: '140px', sortable: false },
    { title: 'Schedule', key: 'schedule', minWidth: '160px', sortable: false },
    { title: 'Status', key: 'status', formatType: $keys.DT_CUSTOM, sortable: false },
    { title: 'Actions', key: 'DT_BTNS', align: 'end', formatType: $keys.DT_CUSTOM, sortable: false }
  ]
};

const profileCardConfig = [
  {
    formatType: $keys.DT_CUSTOM,
    label: 'counsellingIdentity',
    value: '',
    className: 'v-col-12'
  },
  {
    formatType: $keys.DT_TEXT,
    label: 'Counsellor',
    value: 'counsellor',
    className: 'v-col-6'
  },
  {
    formatType: $keys.DT_TEXT,
    label: 'Mode',
    value: 'counselling_mode',
    className: 'v-col-6'
  },
  {
    formatType: $keys.DT_TEXT,
    label: 'Schedule',
    value: 'schedule',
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
    label: 'Confirmation',
    value: 'confirmation',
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
        label: 'counsellingIdentity',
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
        label: 'Counsellor',
        value: 'counsellor',
        className: ''
      },
      {
        formatType: $keys.DT_TEXT,
        label: 'Mode',
        value: 'counselling_mode',
        className: ''
      }
    ]
  },
  {
    className: 'v-col-12 v-col-md-3',
    childs: [
      {
        formatType: $keys.DT_TEXT,
        label: 'Schedule',
        value: 'schedule',
        className: ''
      },
      {
        formatType: $keys.DT_TEXT,
        label: 'Status',
        value: 'status',
        className: ''
      },
      {
        formatType: $keys.DT_TEXT,
        label: 'Confirmation',
        value: 'confirmation',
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
      pageTitle: 'Counsellings',
      pageDescription: 'Manage and view counselling sessions',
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
        { title: 'Counsellings', disabled: true }
      ]);
  }
})();

export default pageConfig;
