import $keys from '@/constants/keys';

const pageConfig = {
  pageHeaderConfig: {
    pageTitle: 'Subscription history',
    pageDescription: 'Every subscription issued to students',
    showBackButton: true,
    breadcrumbs: [
      {
        title: 'Home',
        disabled: false,
        to: { name: 'Default' }
      },
      {
        title: 'Subscription',
        disabled: true
      },
      {
        title: 'Subscription history',
        disabled: true
      }
    ]
  },
  dataTableConfig: {
    headers: [
      { title: 'Student ID', key: 'student_code', minWidth: '90px', sortable: false },
      { title: 'Student', key: 'student_name', minWidth: '140px', sortable: false },
      { title: 'Plan', key: 'plan_name', minWidth: '140px', sortable: false },
      { title: 'Grade & board', key: 'grade_board', minWidth: '140px', sortable: false },
      { title: 'Period', key: 'period', minWidth: '180px', sortable: false },
      { title: 'Payable', key: 'payable_label', align: 'end', minWidth: '100px', sortable: false },
      { title: 'Status', key: 'subscription_status', formatType: $keys.DT_CUSTOM, sortable: false },
      { title: 'Actions', key: 'DT_BTNS', align: 'end', formatType: $keys.DT_CUSTOM, sortable: false }
    ]
  },
  profileCardConfig: [
    {
      formatType: $keys.DT_CUSTOM,
      label: 'historyTitle',
      value: '',
      className: 'mb-v-col-md-12 v-col-12'
    },
    {
      formatType: $keys.DT_TEXT,
      label: 'Student',
      value: 'student_name',
      className: 'mb-v-col-md-6 v-col-6'
    },
    {
      formatType: $keys.DT_TEXT,
      label: 'Grade & board',
      value: 'grade_board',
      className: 'mb-v-col-md-6 v-col-6'
    },
    {
      formatType: $keys.DT_TEXT,
      label: 'Period',
      value: 'period',
      className: 'mb-v-col-md-6 v-col-6'
    },
    {
      formatType: $keys.DT_TEXT,
      label: 'Payable',
      value: 'payable_label',
      className: 'mb-v-col-md-6 v-col-6'
    },
    {
      formatType: $keys.DT_CUSTOM,
      label: 'actionBtn',
      value: '',
      className: 'mb-v-col-md-12 v-col-12'
    }
  ],
  profileListConfig: [
    {
      className: 'mb-v-col-md-4 v-col-4',
      childs: [
        {
          formatType: $keys.DT_CUSTOM,
          label: 'historyTitle',
          value: '',
          className: ''
        }
      ]
    },
    {
      className: 'mb-v-col-md-3 v-col-3',
      childs: [
        {
          formatType: $keys.DT_TEXT,
          label: 'Student',
          value: 'student_name',
          className: ''
        },
        {
          formatType: $keys.DT_TEXT,
          label: 'Grade & board',
          value: 'grade_board',
          className: ''
        }
      ]
    },
    {
      className: 'mb-v-col-md-3 v-col-3',
      childs: [
        {
          formatType: $keys.DT_TEXT,
          label: 'Period',
          value: 'period',
          className: ''
        },
        {
          formatType: $keys.DT_TEXT,
          label: 'Payable',
          value: 'payable_label',
          className: ''
        }
      ]
    },
    {
      className: 'mb-v-col-md-2 v-col-2',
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

export default pageConfig;
