import $keys from '@/utils/keys';
import { useAuthStore } from '@/stores/auth';
const authStore = useAuthStore();
const user = authStore.getUser();
import { encrypt } from '@/utils/helpers/crypto';

const leftDrawerConfig: Record<string, any> = {
  [$keys.ACCOUNT_ADMIN]: {
    drawerItems: [
      { header: 'Dashboard' },
      {
        title: 'Dashboard',
        icon: 'custom-home-trend',
        to: '/dashboard/'
      },
      {
        title: 'Students',
        icon: 'custom-user-1',
        to: '/students'
      },
      {
        title: 'Mentors',
        icon: 'custom-users',
        to: '/dashboard/mentors'
      },
      {
        title: 'Browse Tutors',
        icon: 'custom-search-normal',
        to: '/browse/tutors'
      },
      {
        title: 'Classes',
        icon: 'custom-calendar-check',
        to: '/sessions/list'
      },
      {
        title: 'Payments',
        icon: 'custom-inr-square',
        to: '/dashboard/payments/transactions',
        children: [
          {
            title: 'Transactions',
            icon: 'custom-inr-square',
            to: '/dashboard/payments/transactions'
          },
          {
            title: 'Scheduled Payments',
            icon: 'custom-calendar-check',
            to: '/dashboard/payments/scheduled'
          }
        ]
      },
      {
        title: 'Team',
        icon: 'custom-inr-square',
        to: '/dashboard/payments/transactions',
        children: [
          {
            title: 'Counsellors & Coordinators',
            icon: 'custom-inr-square',
            to: '/dashboard/counsellors/details'
          },
          {
            title: 'Scheduled Payments',
            icon: 'custom-calendar-check',
            to: '/dashboard/payments/scheduled'
          }
        ]
      },
      {
        title: 'Chat',
        icon: 'custom-chat',
        to: '/chat'
      },
      { header: 'Utilities' },
      {
        title: 'Typography',
        icon: 'custom-typography',
        to: '/utils/typography'
      },
      {
        title: 'Colors',
        icon: 'custom-colorpick',
        to: '/utils/colors'
      },
      {
        title: 'Shadows',
        icon: 'custom-shadow',
        to: '/utils/shadows'
      },
      {
        title: 'Icons',
        icon: 'custom-shapes',
        to: '/utils/icons'
      },
      { header: 'Pages' },
      {
        title: 'Login',
        icon: 'custom-shield',
        to: '/auth/login/'
      },
      {
        title: 'Register',
        icon: 'custom-register',
        to: '/auth/register1'
      },
      { header: 'Others' },
      {
        title: 'Sample Page',
        icon: 'custom-sample',
        to: '/starter'
      },
      {
        title: 'Documentation',
        icon: 'custom-support',
        to: 'https://phoenixcoded.gitbook.io/able-pro/v/vue/',
        type: 'external'
      }
    ]
  },
  [$keys.ACCOUNT_STUDENT]: {
    drawerItems: [
      { header: 'Dashboard' },
      {
        title: 'Dashboard',
        icon: 'custom-home-trend',
        to: '/dashboard/'
      },
      {
        title: 'profile',
        icon: 'custom-user-1',
        to: '/students/profile/' + encrypt(user.user_id.toString())
      },
      {
        title: 'Students',
        icon: 'custom-user-1',
        to: '/students'
      },
      {
        title: 'Subscriptions',
        icon: 'custom-flag',
        to: '/dashboard/',
        children: [
          {
            title: 'Subscriptions Plan',
            icon: 'custom-home-trend',
            to: '/subscription/browse'
          }
        ]
      },
      {
        title: 'Browse Tutors',
        icon: 'custom-search-normal',
        to: '/browse/tutors'
      },

      {
        title: 'Classes',
        icon: 'custom-calendar-check',
        to: '/sessions/list'
      },
      {
        title: 'Payments',
        icon: 'custom-inr-square',
        to: '/dashboard/payments/transactions',
        children: [
          {
            title: 'Transactions',
            icon: 'custom-inr-square',
            to: '/dashboard/payments/transactions'
          },
          {
            title: 'Scheduled Payments',
            icon: 'custom-calendar-check',
            to: '/dashboard/payments/scheduled'
          }
        ]
      },

      {
        title: 'Chat',
        icon: 'custom-chat',
        to: '/chat'
      },
      { header: 'Utilities' },
      {
        title: 'Typography',
        icon: 'custom-typography',
        to: '/utils/typography'
      },
      {
        title: 'Colors',
        icon: 'custom-colorpick',
        to: '/utils/colors'
      },
      {
        title: 'Shadows',
        icon: 'custom-shadow',
        to: '/utils/shadows'
      },
      {
        title: 'Icons',
        icon: 'custom-shapes',
        to: '/utils/icons'
      },
    ]
  }
};
const leftDrawerItems = leftDrawerConfig[user.account_type];
export default leftDrawerItems;
