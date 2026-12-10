import $keys from '@/constants/keys';

const pageConfig = {
  pageHeaderConfig: {
    pageTitle: 'Subscription plans',
    pageDescription: 'Browse and manage created subscription plans',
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
        title: 'Plans',
        disabled: true
      }
    ]
  },
  dataTableConfig: {
    headers: [
      { title: 'Board', key: 'board', minWidth: '90px', sortable: false },
      { title: 'Grade', key: 'grade_name', minWidth: '140px', sortable: false, },
      { title: 'Type', key: 'plan_type', formatType: $keys.DT_CUSTOM, sortable: false },
      { title: 'Mode', key: 'plan_mode', formatType: $keys.DT_CUSTOM, sortable: false },
      { title: 'Location', key: 'location', minWidth: '140px', sortable: false },
      { title: 'Schedule', key: 'schedule', minWidth: '120px', sortable: false },
      { title: 'Price', key: 'price_label', align: 'end', minWidth: '100px', sortable: false },
      { title: 'Actions', key: 'DT_BTNS', align: 'end', formatType: $keys.DT_CUSTOM, sortable: false }
    ]
  },
  profileCardConfig: [
    {
      formatType: $keys.DT_CUSTOM,
      label: 'planTitle',
      value: '',
      className: 'mb-v-col-md-12 v-col-12'
    },
    {
      formatType: $keys.DT_TEXT,
      label: 'Grade',
      value: 'grade_name',
      className: 'mb-v-col-md-6 v-col-6'
    },
    {
      formatType: $keys.DT_TEXT,
      label: 'Location',
      value: 'location',
      className: 'mb-v-col-md-6 v-col-6'
    },
    {
      formatType: $keys.DT_TEXT,
      label: 'Schedule',
      value: 'schedule',
      className: 'mb-v-col-md-6 v-col-6'
    },
    {
      formatType: $keys.DT_TEXT,
      label: 'Price',
      value: 'price_label',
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
          label: 'planTitle',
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
          label: 'Grade',
          value: 'grade_name',
          className: ''
        },
        {
          formatType: $keys.DT_TEXT,
          label: 'Location',
          value: 'location',
          className: ''
        }
      ]
    },
    {
      className: 'mb-v-col-md-3 v-col-3',
      childs: [
        {
          formatType: $keys.DT_TEXT,
          label: 'Schedule',
          value: 'schedule',
          className: ''
        },
        {
          formatType: $keys.DT_TEXT,
          label: 'Price',
          value: 'price_label',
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
