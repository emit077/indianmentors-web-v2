import $keys from '@/constants/keys';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const user = authStore.getUser();

const payoutListConfig: Record<string, any> = {
  [$keys.ACCOUNT_ADMIN]: {
    pageHeaderConfig: {
      pageTitle: 'Payouts',
      pageDescription: 'View and manage payouts to mentors and counsellors',
      showBackButton: true,
      breadcrumbs: [
        { title: 'Home', disabled: false, to: { name: 'Default' } },
        { title: 'Payments', disabled: true },
        { title: 'Payouts', disabled: true }
      ]
    },
    dataTableConfig: {
      headers: [
        { title: 'Payout ID', key: 'payout_id', minWidth: '120px', sortable: false },
        { title: 'Payee', key: 'user', minWidth: '140px', align: 'start', formatType: $keys.DT_PROFILE, sortable: false },
        { title: 'Role', key: 'role', sortable: false },
        { title: 'Amount', key: 'amount', minWidth: '100px', formatType: $keys.DT_CUSTOM, sortable: false },
        { title: 'Period', key: 'period', sortable: false },
        { title: 'Paid On', key: 'paid_on', sortable: false },
        { title: 'Status', key: 'status', formatType: $keys.DT_CUSTOM, sortable: false },
        { title: 'Actions', key: 'DT_BTNS', align: 'end', formatType: $keys.DT_CUSTOM, sortable: false }
      ]
    },
    profileCardConfig: [
      { formatType: $keys.DT_PROFILE, label: '', value: 'profile_card', className: 'mb-v-col-md-12 v-col-12' },
      { formatType: $keys.DT_TEXT, label: 'Amount', value: 'amount', className: 'mb-v-col-md-6 v-col-6' },
      { formatType: $keys.DT_TEXT, label: 'Period', value: 'period', className: 'mb-v-col-md-6 v-col-6' },
      { formatType: $keys.DT_TEXT, label: 'Role', value: 'role', className: 'mb-v-col-md-6 v-col-6' },
      { formatType: $keys.DT_TEXT, label: 'Status', value: 'status', className: 'mb-v-col-md-6 v-col-6' },
      { formatType: $keys.DT_CUSTOM, label: 'actionBtn', value: '', className: 'mb-v-col-md-12 v-col-12' }
    ],
    profileListConfig: [
      {
        className: 'mb-v-col-md-4 v-col-4',
        childs: [{ formatType: $keys.DT_PROFILE, label: '', value: 'profile_card', className: '' }]
      },
      {
        className: 'mb-v-col-md-3 v-col-3',
        childs: [
          { formatType: $keys.DT_TEXT, label: 'Amount', value: 'amount', className: '' },
          { formatType: $keys.DT_TEXT, label: 'Period', value: 'period', className: '' }
        ]
      },
      {
        className: 'mb-v-col-md-3 v-col-3',
        childs: [
          { formatType: $keys.DT_TEXT, label: 'Role', value: 'role', className: '' },
          { formatType: $keys.DT_TEXT, label: 'Status', value: 'status', className: '' }
        ]
      },
      {
        className: 'mb-v-col-md-2 v-col-2',
        childs: [{ formatType: $keys.DT_CUSTOM, label: 'actionBtn', value: '', className: '' }]
      }
    ]
  }
};

const pageConfig = payoutListConfig[user.account_type] ?? payoutListConfig[$keys.ACCOUNT_ADMIN];
export default pageConfig;
