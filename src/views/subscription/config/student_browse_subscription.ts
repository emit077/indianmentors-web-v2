import { useAuthStore } from '@/stores/auth';
import $keys from '@/constants/keys';
const authStore = useAuthStore();
const user = authStore.getUser();

const studentProfileConfig: Record<string, any> = {
  /* Admin Profile Config */
  [$keys.ACCOUNT_ADMIN]: {
    pageHeaderConfig: {
      pageTitle: 'Subscription',
      pageDescription: 'Compare learning plans and choose the right fit',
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
          // to: { name: 'StudentList' }
        }
      ]
    },
  },
  /* Student Profile Config */
  [$keys.ACCOUNT_STUDENT]: {
    pageHeaderConfig: {
      pageTitle: 'Subscription',
      pageDescription: 'Compare learning plans and choose the right fit',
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
          // to: { name: 'StudentList' }
        }
      ]
    },
  }
};
const pageConfig = studentProfileConfig[user.account_type];
export default pageConfig;
