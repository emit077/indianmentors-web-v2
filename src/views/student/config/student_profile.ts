import { useAuthStore } from '@/stores/auth';
import $keys from '@/constants/keys';
const authStore = useAuthStore();
const user = authStore.getUser();

const adminHeader = {
  pageTitle: 'Students Profile',
  pageDescription: 'Manage and view all student profiles',
  showBackButton: true,
  breadcrumbs: [
    { title: 'Home', disabled: false, to: { name: 'Default' } },
    { title: 'Students', disabled: false, to: { name: 'StudentList' } },
    { title: 'Profile', disabled: true }
  ]
};

const studentHeader = {
  pageTitle: 'My Profile',
  pageDescription: 'View and update your student profile',
  showBackButton: true,
  breadcrumbs: [
    { title: 'Home', disabled: false, to: { name: 'Default' } },
    { title: 'My Profile', disabled: true }
  ]
};

const pageConfig = {
  pageHeaderConfig: user?.account_type === $keys.ACCOUNT_STUDENT ? studentHeader : adminHeader
};

export default pageConfig;
