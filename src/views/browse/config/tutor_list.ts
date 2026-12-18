import $keys from '@/constants/keys';
import { useAuthStore } from '@/stores/auth';
import URLS from '@/constants/urls';

const authStore = useAuthStore();
const user = authStore.getUser();

const pageConfig = (() => {
  switch (user?.account_type) {
    case $keys.ACCOUNT_STUDENT:
      return {
        API_URL: URLS.STUDENT_LIST,
        SEARCH_LABEL: 'Search Tutors',
        pageHeaderConfig: {
          pageTitle: 'Browse Tutors',
          pageDescription: 'Manage and view all student profiles',
          showBackButton: true,
          breadcrumbs: [
            {
              title: 'Home',
              disabled: false,
              to: { name: 'Default' }
            },
            {
              title: 'Browse Tutors',
              disabled: true
            }
          ]
        },
        profileCardConfig: [
          {
            formatType: $keys.DT_PROFILE,
            label: '',
            value: 'profile_card',
            className: 'mb-v-col-md-12 v-col-12'
          },
          {
            formatType: $keys.DT_CUSTOM,
            label: 'classAndBoard',
            value: '',
            className: 'mb-v-col-md-6 v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Phone',
            value: 'mobile',
            className: 'mb-v-col-md-6 v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Signup Date',
            value: 'signup_date',
            className: 'mb-v-col-md-6 v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'City',
            value: 'city',
            className: 'mb-v-col-md-6 v-col-6'
          },
          {
            formatType: $keys.DT_CUSTOM,
            label: 'actionBtn',
            value: '',
            className: 'mb-v-col-md-12 v-col-12'
          }
        ]
      };
    case $keys.ACCOUNT_ADMIN:
    default:
      return {
        API_URL: URLS.STUDENT_LIST,
        SEARCH_LABEL: 'Search Tutors',
        pageHeaderConfig: {
          pageTitle: 'Browse Tutors',
          pageDescription: 'Manage and view all tutor profiles',
          showBackButton: true,
          breadcrumbs: [
            {
              title: 'Home',
              disabled: false,
              to: { name: 'Default' }
            }
          ]
        },
        profileCardConfig: [
          {
            formatType: $keys.DT_PROFILE,
            label: '',
            value: 'profile_card',
            className: 'mb-v-col-md-12 v-col-12'
          },
          {
            formatType: $keys.DT_CUSTOM,
            label: 'classAndBoard',
            value: '',
            className: 'mb-v-col-md-6 v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Phone',
            value: 'mobile',
            className: 'mb-v-col-md-6 v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'Signup Date',
            value: 'signup_date',
            className: 'mb-v-col-md-6 v-col-6'
          },
          {
            formatType: $keys.DT_TEXT,
            label: 'City',
            value: 'city',
            className: 'mb-v-col-md-6 v-col-6'
          },
          {
            formatType: $keys.DT_CUSTOM,
            label: 'actionBtn',
            value: '',
            className: 'mb-v-col-md-12 v-col-12'
          }
        ]
      };
  }
})();

export default pageConfig;
