import $keys from '@/constants/keys';
import { useAuthStore } from '@/stores/auth';
import { encrypt } from '@/utils/crypto';

const authStore = useAuthStore();
const user = authStore.getUser();
const profileId = user?.user_id ?? user?.id;
const profilePath = profileId == null ? '/dashboard/' : `/students/profile/${encrypt(String(profileId))}`;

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
        title: 'Lead',
        icon: 'custom-users',
        to: '/leads/students',
        children: [
          {
            title: 'Student lead',
            icon: 'custom-user-1',
            to: '/leads/students'
          },
          {
            title: 'Tutor lead',
            icon: 'custom-users',
            to: '/leads/tutors'
          },
          {
            title: 'Unidentified',
            icon: 'custom-search-normal',
            to: '/leads/unidentified'
          }
        ]
      },
      {
        title: 'Subscriptions',
        icon: 'custom-flag',
        to: '/dashboard/',
        children: [
          {
            title: 'Subscriptions Plan',
            icon: 'custom-home-trend',
            to: '/subscription/plans'
          },
          {
            title: 'Create Plan',
            icon: 'custom-inr-square',
            to: '/subscription/create'
          },
          {
            title: 'Quotes',
            icon: 'custom-document-text',
            to: '/subscription/quotes'
          },
          {
            title: 'Subscription history',
            icon: 'custom-document-text',
            to: '/subscription/history'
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
        title: 'Counsellings',
        icon: 'custom-call-calling',
        to: '/counsellings'
      },
      {
        title: 'Batches',
        icon: 'custom-users',
        to: '/batches'
      },
      {
        title: 'Demos',
        icon: 'custom-presentation-chart',
        to: '/demos'
      },
      {
        title: 'Virtual interactions',
        icon: 'custom-video-interaction',
        to: '/virtual-interactions'
      },
      {
        title: 'Interviews',
        icon: 'custom-user-add',
        to: '/interviews'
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
          },

        ]
      },
      {
        title: 'Coins',
        icon: 'custom-wallet',
        to: '/coins'
      },
      {
        title: 'Payouts',
        icon: 'custom-inr-square',
        to: '/dashboard/payments/transactions',
        children: [
          {
            title: 'Tutors Payouts',
            icon: 'custom-inr-square',
            to: '/dashboard/payouts'
          },
          {
            title: 'Employee Payouts',
            icon: 'custom-inr-square',
            to: '/dashboard/payouts'
          },
          {
            title: 'Pending Payouts',
            icon: 'custom-calendar-check',
            to: '/dashboard/payouts/pending'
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
      {
        title: 'Formats',
        icon: 'custom-document-text',
        to: '/utils/formats'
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
        to: profilePath
      },
      {
        title: 'Students',
        icon: 'custom-user-1',
        to: '/students'
      },
      {
        title: 'Lead',
        icon: 'custom-users',
        to: '/leads/students',
        children: [
          {
            title: 'Student lead',
            icon: 'custom-user-1',
            to: '/leads/students'
          },
          {
            title: 'Tutor lead',
            icon: 'custom-users',
            to: '/leads/tutors'
          },
          {
            title: 'Unidentified',
            icon: 'custom-search-normal',
            to: '/leads/unidentified'
          }
        ]
      },
      {
        title: 'Subscriptions',
        icon: 'custom-flag',
        to: '/dashboard/',
        children: [
          {
            title: 'Subscriptions Plan',
            icon: 'custom-home-trend',
            to: '/subscription/plans'
          },
          {
            title: 'Create Plan',
            icon: 'custom-inr-square',
            to: '/subscription/create'
          },
          {
            title: 'Quotes',
            icon: 'custom-document-text',
            to: '/subscription/quotes'
          },
          {
            title: 'Subscription history',
            icon: 'custom-document-text',
            to: '/subscription/history'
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
        title: 'Counsellings',
        icon: 'custom-call-calling',
        to: '/counsellings'
      },
      {
        title: 'Batches',
        icon: 'custom-users',
        to: '/batches'
      },
      {
        title: 'Demos',
        icon: 'custom-presentation-chart',
        to: '/demos'
      },
      {
        title: 'Virtual interactions',
        icon: 'custom-video-interaction',
        to: '/virtual-interactions'
      },
      {
        title: 'Interviews',
        icon: 'custom-user-add',
        to: '/interviews'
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
        title: 'Coins',
        icon: 'custom-wallet',
        to: '/coins'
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
      {
        title: 'Formats',
        icon: 'custom-document-text',
        to: '/utils/formats'
      },
    ]
  }
};
const leftDrawerItems = (user && leftDrawerConfig[user.account_type]) || { drawerItems: [] };
export default leftDrawerItems;
