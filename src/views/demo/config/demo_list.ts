import $keys from '@/constants/keys';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const user = authStore.getUser();

const dataTableConfig = {
  headers: [
    { title: 'Demo ID', key: 'reference', minWidth: '130px', sortable: false },
    { title: 'Student', key: 'student_name', minWidth: '160px', formatType: $keys.DT_CUSTOM, sortable: false },
    { title: 'Teacher', key: 'teacher_name', minWidth: '140px', sortable: false },
    { title: 'Schedule', key: 'schedule', minWidth: '180px', sortable: false },
    { title: 'Status', key: 'status', formatType: $keys.DT_CUSTOM, sortable: false },
    { title: 'Actions', key: 'DT_BTNS', align: 'end', formatType: $keys.DT_CUSTOM, sortable: false }
  ]
};

const profileCardConfig = [
  {
    formatType: $keys.DT_CUSTOM,
    label: 'demoIdentity',
    value: '',
    className: 'v-col-12'
  },
  {
    formatType: $keys.DT_TEXT,
    label: 'Teacher',
    value: 'teacher_name',
    className: 'v-col-12'
  },
  {
    formatType: $keys.DT_TEXT,
    label: 'Schedule',
    value: 'schedule',
    className: 'v-col-12'
  },
  {
    formatType: $keys.DT_TEXT,
    label: 'Subject / topics',
    value: 'topics',
    className: 'v-col-12'
  },
  {
    formatType: $keys.DT_TEXT,
    label: 'Location',
    value: 'location',
    className: 'v-col-6'
  },
  {
    formatType: $keys.DT_TEXT,
    label: 'Status',
    value: 'status',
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
        label: 'demoIdentity',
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
        label: 'Teacher',
        value: 'teacher_name',
        className: ''
      },
      {
        formatType: $keys.DT_TEXT,
        label: 'Subject / topics',
        value: 'topics',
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
        label: 'Location',
        value: 'location',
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
      pageTitle: 'Demos',
      pageDescription: 'Manage and view demo sessions',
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
        { title: 'Demos', disabled: true }
      ]);
  }
})();

export default pageConfig;
